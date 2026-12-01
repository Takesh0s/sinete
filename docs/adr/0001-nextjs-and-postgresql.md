# 0001. Use Next.js as a full-stack framework with PostgreSQL

- **Status:** Accepted
- **Date:** 2026-11-19

## Context

Sinete starts as a responsive website and will later get a mobile app. The project is maintained by a single developer, so every extra service to deploy and operate has a real cost. Box pages should render on the server so they load fast on phones in parks with weak signal and can be shared as links. The data is relational and full of rules: letterboxers, boxes, clue steps, finds and attempts, series and wishlists, with constraints such as "one find per person per box".

## Decision

- **Next.js (App Router) with React and TypeScript in strict mode** for both the interface and the back end, deployed as a single application.
- **PostgreSQL** as the database, accessed through **Drizzle ORM**, with versioned SQL migrations in `drizzle/`.
- A **versioned REST API** (`/api/v1`) exposing the same business rules, so the future mobile app can reuse them.

## Alternatives considered

- **Spring Boot API + React single-page app.** Strong typing and a familiar ecosystem, but two applications to build, deploy and keep in sync, and no server rendering without extra work.
- **Backend-as-a-service (Supabase, Firebase).** Fast to start, but the privacy rules (hidden locations, private votes, bonus clues) would live in row-level security policies or client code, which are harder to test and easier to get wrong. It also ties the project to one vendor.
- **Prisma instead of Drizzle.** Mature tooling, but a heavier runtime and less direct control over the SQL needed for distance sorting and privacy-aware listings.

## Consequences

- One codebase, one deployment and one language from the database to the UI.
- Server components can call the service layer directly, while the browser and the future app use the REST API.
- The project depends on a Node.js runtime and a managed PostgreSQL in production.
