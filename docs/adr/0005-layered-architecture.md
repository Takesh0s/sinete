# 0005. Keep business rules in a service layer

- **Status:** Accepted
- **Date:** 2026-11-19

## Context

The same rules must hold whether a page is rendered on the server, the browser calls the API, or the future mobile app does. Rules such as "a bonus clue is hidden until the parent box is found" are easy to forget if they are scattered across pages and route handlers.

## Decision

The code is organized in layers that only depend downwards:

1. **Presentation**: pages, layouts and components in `src/app` and `src/components`. They render data and collect input.
2. **API**: route handlers in `src/app/api/v1`. They parse and validate input with Zod, resolve the current user and translate errors into a consistent JSON envelope.
3. **Services**: business rules in `src/server`. Every function receives the current user and enforces authorization and privacy.
4. **Data**: the Drizzle schema, migrations and connection in `src/db`.

Server components call the services directly; the browser goes through the API. UI components never import the database.

## Alternatives considered

- **Logic inside route handlers.** Fewer files, but the pages would need to duplicate it or call their own API over HTTP.
- **A separate domain package with repositories.** Cleaner in theory, but too much structure for the current size of the project.

## Consequences

- Business rules are tested once, at the service layer, without HTTP or a browser.
- A new client (the mobile app) only needs the API.
- Services know about the database, so swapping the ORM would touch them.
