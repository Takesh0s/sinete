# Architecture

This document describes how Sinete is built: its layers, data model, privacy model and the way code moves from a pull request to production. The reasoning behind each major choice is recorded in the [Architecture Decision Records](adr/README.md).

## Contents

- [Overview](#overview)
- [Layers](#layers)
- [Project structure](#project-structure)
- [Request lifecycle](#request-lifecycle)
- [Data model](#data-model)
- [Privacy model](#privacy-model)
- [Security](#security)
- [Front end](#front-end)
- [Testing](#testing)
- [Continuous integration](#continuous-integration)

## Overview

Sinete is a single [Next.js](https://nextjs.org) application that serves both the website and a versioned REST API, backed by PostgreSQL ([ADR 0001](adr/0001-nextjs-and-postgresql.md)).

```mermaid
flowchart LR
  subgraph Clients
    B[Browser<br/>desktop and mobile]
    A[Mobile app<br/>planned]
  end
  subgraph Next.js application
    P[Pages and layouts<br/>server components]
    R[REST API<br/>/api/v1]
    S[Services<br/>business rules]
  end
  DB[(PostgreSQL)]

  B -->|HTML| P
  B -->|JSON| R
  A -.->|JSON| R
  P --> S
  R --> S
  S -->|Drizzle ORM| DB
```

## Layers

Dependencies only point downwards ([ADR 0005](adr/0005-layered-architecture.md)).

| Layer        | Location                    | Responsibility                                                        |
| ------------ | --------------------------- | --------------------------------------------------------------------- |
| Presentation | `src/app`, `src/components` | Render pages, collect input, call the API from the browser            |
| API          | `src/app/api/v1`            | Validate input with Zod, resolve the session, map errors to JSON      |
| Services     | `src/server`                | Business rules, authorization and privacy                             |
| Data         | `src/db`                    | Schema, migrations, connection and demo seed                          |
| Shared       | `src/lib`                   | Domain vocabulary, validation schemas, auth, formatting, HTTP helpers |

Rules that keep the layers honest:

- UI components never import from `src/db`.
- Route handlers contain no business rules: they call a service and return its result.
- Every service function receives the current user (or `null`) and decides what that user may see or do.

## Project structure

```
src/
  app/                 Routes (App Router)
    api/v1/            REST API route handlers
    caixa/[slug]/      Box page and logging flow ("sinetar")
    explorar/          Explore page with filters and map
    plantar/           Planting wizard
    livro/, u/[slug]/  Own and public logbooks
  components/          Design-system components (Button, BoxCard, Stamp, Chrome…)
  db/                  Drizzle schema, connection, migrations runner and seed
  lib/
    auth/              Password hashing and sessions
    validation/        Zod schemas per domain (auth, boxes, logs)
    domain.ts          Domain vocabulary and pt-BR labels
  server/              Services: boxes, logs, logbook, users, stats
  styles/              Tokens, base, components, shared and per-page stylesheets
tests/                 Service and helper tests (Vitest, real PostgreSQL)
drizzle/               Generated SQL migrations
docs/                  Architecture, ADRs and screenshots
```

## Request lifecycle

Logging a find ("sinetar") from the browser:

```mermaid
sequenceDiagram
  actor U as Letterboxer
  participant F as SinetarForm (client)
  participant R as POST /api/v1/boxes/:slug/logs
  participant H as route() helper
  participant S as createLog service
  participant DB as PostgreSQL

  U->>F: Confirms the find
  F->>R: JSON body + session cookie
  R->>H: Same-origin check, resolve session
  H->>R: Current user
  R->>R: Validate body (Zod logSchema)
  R->>S: createLog(slug, input, user)
  S->>DB: Transaction: check rules, insert log,<br/>clear wishlist, log series siblings
  DB-->>S: OK
  S-->>R: Result
  R-->>F: 201 { data }
  F-->>U: "Sinetada!"
```

Errors thrown anywhere in the chain are converted by the `route()` helper into `{ "error": { "code", "message", "fields?" } }` with the right HTTP status. Unexpected errors are logged on the server and returned as a generic message.

## Data model

```mermaid
erDiagram
  USERS ||--o{ SESSIONS : has
  USERS ||--o{ BOXES : plants
  USERS ||--o{ SERIES : owns
  USERS ||--o{ LOGS : writes
  USERS ||--o{ WISHLIST : wants
  SERIES ||--o{ BOXES : groups
  BOXES ||--o{ CLUE_STEPS : has
  BOXES ||--o{ LOGS : receives
  BOXES ||--o{ WISHLIST : "is wanted in"
  BOXES |o--o{ BOXES : "parent of (bonus)"

  USERS {
    uuid id PK
    text trail_name UK
    text slug UK
    text email UK
    text password_hash
    text city
    float lat "city center only"
    boolean logbook_public
  }
  BOXES {
    uuid id PK
    text slug UK
    enum type "tradicional, misterio, bonus, serie, carona, microbox"
    enum visibility "publica, boca_a_boca, clube"
    timestamptz published_at "null = draft"
    float approx_lat "rounded to ~1 km"
    float approx_lng "rounded to ~1 km"
    smallint difficulty
    smallint terrain
  }
  CLUE_STEPS {
    uuid id PK
    smallint position
    enum kind "marco, passos, rumo, texto"
    text text
  }
  LOGS {
    uuid id PK
    enum kind "achado, tentativa"
    date found_on
    smallint rating "private"
    enum message_visibility "todos, dono"
  }
```

Notable constraints:

- A partial unique index allows **one find per person per box**, while attempts are unlimited.
- Trail names are unique **case-insensitively**.
- Deleting a user cascades to their sessions, boxes, logs and wishlist.

## Privacy model

Privacy is enforced in the service layer and covered by tests ([ADR 0003](adr/0003-store-only-approximate-locations.md)). One visibility rule decides what a person can discover (listings, series, public logbooks) and what they can reach by link (box page, logging, wishlist), so no path shows more than the box page would.

| Data                                     | Who can see it                                                             |
| ---------------------------------------- | -------------------------------------------------------------------------- |
| Exact hiding place                       | Nobody. It is never collected.                                             |
| Approximate position (~1 km)             | Everyone, except for mystery, bonus and carona boxes                       |
| Place of mystery, bonus and carona boxes | Nobody through the API, search or map                                      |
| Clue of a bonus box                      | Its owner and people who logged the parent box                             |
| Drafts                                   | Their owner                                                                |
| Boxes with "boca a boca" visibility      | Anyone with the link, never in search                                      |
| Boxes with "só meu clube" visibility     | Their owner only, until club membership is verified                        |
| Individual ratings                       | Nobody. Only the average is returned.                                      |
| E-mail address                           | Nobody. It never leaves the server.                                        |
| Logbook                                  | Private by default; if made public, only finds of public non-mystery boxes |

## Security

- Passwords hashed with **Argon2id**; sessions as hashed tokens in `HttpOnly` cookies ([ADR 0004](adr/0004-server-side-sessions.md)).
- **Same-origin check** against `APP_URL` on every request that changes data, on top of `SameSite=Lax` cookies; in production the cookie uses the `__Host-` prefix.
- **Rate limiting** of failed sign-ins (8 per 15 minutes per IP and e-mail, 20 per hour per e-mail), sign-ups, logging, planting and the wishlist. The client IP comes only from a header the hosting provider sets (`CLIENT_IP_HEADER`), never from a client-supplied `X-Forwarded-For`.
- **Input validation** with Zod on every API route; invalid query parameters are ignored instead of failing.
- **Open-redirect protection** on `?next=` parameters.
- Security headers: a nonce-based **Content-Security-Policy** set in `src/proxy.ts`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy` and `Permissions-Policy`.
- **Database constraints** (`CHECK`, unique and foreign keys) back the validation, and TLS certificates are always verified when connecting to a managed database (`DATABASE_CA_CERT` for providers with their own CA).
- **Row level security** is enabled on every table with no policies: the app connects as the table owner, so hosted REST layers (such as Supabase's Data API) cannot read or change anything even if left on.
- Passwords need at least 15 characters and no composition rules, following NIST SP 800-63B-4.
- Parameterized SQL everywhere, through Drizzle's query builder and `sql` template.

## Front end

- **Server components by default.** Client components are used only where there is interaction (filters, forms, menus, map popups).
- **Responsive by design:** one site for desktop and phones. On phones the header becomes an app bar and a bottom tab bar, both clear of the camera cutout and the gesture area thanks to `env(safe-area-inset-*)`.
- **Design tokens** from Figma as CSS custom properties, with a dark mode that follows the system or the person's choice ([ADR 0006](adr/0006-css-with-design-tokens.md)).
- **Accessibility:** semantic landmarks, a skip link, keyboard-reachable controls, visible focus and `prefers-reduced-motion` support.
- **Filters live in the URL**, so searches can be shared and are rendered on the server.

## Testing

| Level   | Tool                | What it covers                                                    |
| ------- | ------------------- | ----------------------------------------------------------------- |
| Unit    | Vitest              | Formatting and geographic helpers, rate limiter                   |
| Service | Vitest + PostgreSQL | Business rules, authorization and privacy against a real database |
| Static  | TypeScript, ESLint  | Types, React rules, accessibility lint rules                      |

Service tests run against a dedicated database (`TEST_DATABASE_URL`) that is migrated and seeded before each run, so they exercise the real SQL instead of mocks.

## Continuous integration

Every pull request and every push to `main` and `develop` runs the [CI workflow](../.github/workflows/ci.yml):

| Job                    | Checks                                                                            |
| ---------------------- | --------------------------------------------------------------------------------- |
| Lint, format and types | ESLint, Prettier and `tsc --noEmit`                                               |
| Commit messages        | Conventional Commits in every commit of the pull request                          |
| Tests                  | Migrations are in sync with the schema, then the full test suite on PostgreSQL 16 |
| Build                  | Production build of the application                                               |

The [Security workflow](../.github/workflows/security.yml) runs CodeQL on the code and on the workflows, every week and on every pull request, and reviews new dependencies in pull requests. All actions are pinned to a commit SHA.

Dependabot opens weekly pull requests against `develop` for npm packages and monthly ones for GitHub Actions.
