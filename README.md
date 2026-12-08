<p align="center">
  <img src="docs/assets/emblem.svg" alt="Sinete emblem: a wax seal with a compass rose" width="96" height="96">
</p>

<h1 align="center">Sinete</h1>

<p align="center">
  The Brazilian letterboxing community: hide boxes, follow clues and collect hand-carved stamps along the country's trails.
</p>

<p align="center">
  <strong>English</strong> · <a href="README.pt-BR.md">Português</a> · <a href="README.es.md">Español</a>
</p>

<p align="center">
  <a href="https://github.com/Takesh0s/sinete/actions/workflows/ci.yml"><img src="https://github.com/Takesh0s/sinete/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-a3312a" alt="License: AGPL-3.0"></a>
  <img src="https://img.shields.io/badge/Next.js-16-1f2a36?logo=nextdotjs" alt="Next.js 16">
  <img src="https://img.shields.io/badge/TypeScript-strict-2f5d3a?logo=typescript&logoColor=white" alt="TypeScript strict">
  <img src="https://img.shields.io/badge/PostgreSQL-16-1f2a36?logo=postgresql&logoColor=white" alt="PostgreSQL 16">
</p>

![Sinete home page on desktop](docs/assets/screenshots/home.png)

## About

**Letterboxing** is an outdoor treasure hunt that started in England in the 1850s. Someone hides a waterproof box with a logbook and a hand-carved rubber stamp in a park or along a trail, then publishes a clue made of landmarks, paces and compass bearings. Whoever finds it stamps the box's logbook with their own signature stamp and takes the box's stamp in their personal logbook.

**Sinete** aims to be the first platform built for the Brazilian letterboxing community. It is open to everyone and was born in a Pathfinder club (_Desbravadores_), where letterboxing has its own specialty, so privacy and the safety of younger members are built in from the start.

> **Status:** web prototype under active development. The core experience is complete and backed by a real database; community features, guides and the club dashboard are planned for upcoming releases. Text in the interface is in Brazilian Portuguese.

## Features

| Area                    | What it does                                                                                                                                         |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Accounts**            | Sign up with a trail name, sign in and sign out.                                                                                                     |
| **Explore**             | Search by city, park or name; filter by box type, difficulty, attributes, trail type, status and distance; sort; browse on an illustrated map.       |
| **Box page**            | Step-by-step clue, spoiler hint, offline download and printing, logbook, series progress and a "want to find" list.                                  |
| **Logging ("sinetar")** | Record a find or an attempt, the box condition, a private rating and a message for everyone or only the owner, plus other boxes of the same series.  |
| **Planting**            | Four-step wizard with drafts, a clue builder (landmark, paces, bearing, free text), stamp, attributes and visibility. Published boxes can be edited. |
| **Logbook**             | Collected stamps laid out as book pages, attempts, planted boxes, wishlist, signature stamp and public or private visibility.                        |
| **Everywhere**          | Responsive layout for desktop and phones, light and dark modes, semantic markup and full keyboard navigation.                                        |

<table>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/explore.png" alt="Explore page with filters and map"></td>
    <td width="50%"><img src="docs/assets/screenshots/plant-dark.png" alt="Planting wizard in dark mode"></td>
  </tr>
  <tr>
    <td><img src="docs/assets/screenshots/logbook.png" alt="Logbook with collected stamps"></td>
    <td><img src="docs/assets/screenshots/mobile.png" alt="Box page, explore page and logging flow on mobile"></td>
  </tr>
</table>

## Privacy by design

In letterboxing the clue is the game, and members of any age take part. These rules are enforced on the server and covered by tests:

- The exact hiding place of a box is **never collected or stored**, only a position rounded to about 1 km.
- Mystery, bonus and hitchhiker boxes never expose their place, distance or map marker, not even through search.
- The clue of a bonus box is only shown to people who found its parent box.
- Ratings are private; the API only returns averages. E-mail addresses never leave the server.
- Every read and write follows the same visibility rules, and logbooks start private.

Accounts for people under 18 will require a guardian's confirmation before the site opens to the public (see the [roadmap](#roadmap)).

Read more in the [architecture overview](docs/ARCHITECTURE.md#privacy-model) and in [ADR 0003](docs/adr/0003-store-only-approximate-locations.md).

## Tech stack

| Layer          | Technology                                                                                                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework      | [Next.js 16](https://nextjs.org) (App Router), [React 19](https://react.dev)                                                                                                    |
| Language       | [TypeScript](https://www.typescriptlang.org) in strict mode                                                                                                                     |
| Database       | [PostgreSQL 16](https://www.postgresql.org) with [Drizzle ORM](https://orm.drizzle.team) and versioned migrations                                                               |
| Validation     | [Zod](https://zod.dev)                                                                                                                                                          |
| Authentication | Server-side sessions in HttpOnly cookies, [Argon2id](https://github.com/napi-rs/node-rs) password hashing                                                                       |
| Styling        | Hand-written CSS on top of the design tokens from Figma                                                                                                                         |
| Quality        | [Vitest](https://vitest.dev), [ESLint](https://eslint.org), [Prettier](https://prettier.io), [commitlint](https://commitlint.js.org), [Husky](https://typicode.github.io/husky) |
| CI             | GitHub Actions, CodeQL and Dependabot                                                                                                                                           |

The reasoning behind these choices is recorded in the [Architecture Decision Records](docs/adr/README.md).

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) 26, as in [`.nvmrc`](.nvmrc) (22.22 or newer also works)
- [Docker](https://www.docker.com), or any PostgreSQL 16 instance

### Run locally

```bash
git clone https://github.com/Takesh0s/sinete.git
cd sinete

docker compose up -d     # start PostgreSQL
cp .env.example .env     # create the environment file
npm install              # install dependencies and Git hooks
npm run db:setup         # apply migrations and load the demo data
npm run dev              # start the development server
```

Open <http://localhost:3000> and sign in with the demo account **`sabia@sinete.dev`** / **`trilha do cerrado`**.

To preview the mobile layout, use your browser's device mode at 412 × 917 (Android) or 440 × 956 (iOS).

### Environment variables

| Variable            | Description                                                    |
| ------------------- | -------------------------------------------------------------- |
| `DATABASE_URL`      | PostgreSQL connection string used by the application           |
| `TEST_DATABASE_URL` | Database used by the test suite. **It is wiped on every run.** |
| `APP_URL`           | Public URL of the site, used for absolute links                |

## Scripts

| Command                                   | Description                                          |
| ----------------------------------------- | ---------------------------------------------------- |
| `npm run dev`                             | Start the development server                         |
| `npm run build` / `npm start`             | Build and run the production server                  |
| `npm test`                                | Run the test suite                                   |
| `npm run lint` / `npm run lint:fix`       | Check (and fix) lint issues                          |
| `npm run format` / `npm run format:check` | Format (or check) the code with Prettier             |
| `npm run typecheck`                       | Type-check the project                               |
| `npm run db:generate`                     | Create a migration after changing `src/db/schema.ts` |
| `npm run db:migrate`                      | Apply pending migrations                             |
| `npm run db:seed`                         | **Erase all data** and load the demo community       |
| `npm run db:setup`                        | Run `db:migrate` and `db:seed`                       |

## Project structure

```
src/
  app/          Routes, layouts and the REST API (/api/v1)
  components/   Design-system components
  db/           Schema, migrations runner and demo seed
  lib/          Auth, validation, domain vocabulary and helpers
  server/       Business rules (services)
  styles/       Design tokens, base, components and page styles
  proxy.ts      Content Security Policy for every page
tests/          Unit and service tests
docs/           Architecture, decision records and screenshots
```

See the [architecture overview](docs/ARCHITECTURE.md) for the layers, data model and request lifecycle.

## API

All routes are under `/api/v1` and return `{ "data": … }` on success or `{ "error": { "code", "message", "fields?" } }` on failure.

| Method and route                       | Auth     | Description                                                |
| -------------------------------------- | -------- | ---------------------------------------------------------- |
| `POST /auth/register`                  | —        | Create an account and start a session                      |
| `POST /auth/login`                     | —        | Start a session (8 failed attempts lock it for 15 minutes) |
| `POST /auth/logout`                    | —        | End the current session                                    |
| `GET /me`                              | optional | Current user, or `null`                                    |
| `PATCH /me`                            | required | Update the signature stamp and logbook visibility          |
| `GET /me/logbook`                      | required | Full logbook of the current user                           |
| `GET /boxes`                           | optional | List boxes with the same filters as the Explore page       |
| `POST /boxes`                          | required | Create a box, as a draft or published                      |
| `GET /boxes/:slug`                     | optional | Box details                                                |
| `PUT /boxes/:slug`                     | owner    | Update a box                                               |
| `POST /boxes/:slug/logs`               | required | Log a find or an attempt                                   |
| `PUT` / `DELETE /boxes/:slug/wishlist` | required | Add to or remove from the wishlist                         |
| `GET /stats`                           | —        | Community statistics                                       |

`GET /api/health` checks the database connection for uptime monitoring.

## Deployment

1. Provision a PostgreSQL database (for example Neon, Supabase or Railway).
2. Set `DATABASE_URL`, `APP_URL` and `CLIENT_IP_HEADER` on your hosting platform (for example Vercel, where the header is `x-real-ip`). On Supabase, use the pooler connection string, set `DATABASE_CA_CERT` with the certificate from **Database settings › SSL configuration**, and turn the **Data API** off: Sinete talks to PostgreSQL directly and every table has row level security without policies. Leave `SIGNUPS_OPEN` unset, which keeps public sign-up closed, until accounts for people under 18 require a guardian's confirmation.
3. Run `npm run db:migrate` against the production database.
4. Deploy with `npm run build` as the build command.

> [!WARNING]
> Never run `npm run db:seed` in production: it erases all existing data. The script refuses to run against a database that is not local unless you pass `--force`, and then it also needs `SEED_DEMO_PASSWORD` (15 characters or more), so the public demo password never works on a deployed site.

## Roadmap

- [ ] Accounts for people under 18 confirmed by a guardian
- [ ] Export and delete my account; privacy policy
- [ ] Report and moderate content
- [ ] Community: meetups, forum, postal exchanges, hitchhiker tracking and private messages
- [ ] Learn: guides and glossary
- [ ] Clubs: counselor dashboard to follow the letterboxing specialties
- [ ] Upload a photo of the stamp impression
- [ ] Password reset and e-mail confirmation
- [ ] Interactive map (OpenStreetMap) that keeps positions approximate
- [ ] Shared rate limiting across instances (Redis)
- [ ] Mobile app built on the same API

Planned work is tracked in [issues](https://github.com/Takesh0s/sinete/issues), sprints on the [project board](https://github.com/users/Takesh0s/projects/4) and releases as [milestones](https://github.com/Takesh0s/sinete/milestones).

## Contributing

Contributions are welcome. The project follows Git Flow, Conventional Commits and reviewed pull requests; read the [contributing guide](CONTRIBUTING.md) before opening one, and please follow the [code of conduct](CODE_OF_CONDUCT.md). Security issues should be reported privately as described in the [security policy](SECURITY.md).

## License

Sinete is free software licensed under the [GNU Affero General Public License v3.0](LICENSE). You may use, study, change and share it; if you run a modified version as a public service, you must make its source code available under the same license.

© 2026 [Luiz Phillipe de Souza Santos](https://github.com/Takesh0s)
