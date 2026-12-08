# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.1] - 2026-12-08

### Security

- Public sign-up stays closed unless `SIGNUPS_OPEN` is `"true"`, until accounts for people under 18 require a guardian's confirmation. The sign-up page explains why while it is closed ([#51](https://github.com/Takesh0s/sinete/issues/51)).
- Seeding a database that is not local requires a private demo password in `SEED_DEMO_PASSWORD`, so the demo password published in the README never works on a deployed site ([#53](https://github.com/Takesh0s/sinete/issues/53)).
- Only esbuild may run an install script when dependencies are installed ([#52](https://github.com/Takesh0s/sinete/issues/52)).

### Fixed

- The migration and seed scripts show why they failed on Windows instead of exiting without a message ([#53](https://github.com/Takesh0s/sinete/issues/53)).

### Changed

- Development moves to Node.js 26. Node.js 22.22 or newer is required, and CI keeps testing on Node.js 22 ([#52](https://github.com/Takesh0s/sinete/issues/52)).
- Dependabot no longer proposes major updates of `@types/node`, which follows the oldest supported Node.js version ([#45](https://github.com/Takesh0s/sinete/issues/45)).
- Development dependencies updated, including ESLint 10, `actions/setup-node` 7.2 and a security fix in `minimatch`.

## [0.1.0] - 2026-12-03

### Added

- Project setup with Next.js, TypeScript, ESLint, Prettier, commit hooks and a CI pipeline.
- Contribution guide, code of conduct, security policy, issue and pull request templates, and automated security scanning.
- PostgreSQL schema with database constraints, row level security, versioned migrations and a demo community seed.
- Sign-up, sign-in and sign-out with Argon2id passwords, server-side sessions and rate limiting per IP and per account.
- REST API (`/api/v1`) for boxes, logs, wishlist, logbook and community stats, with privacy rules enforced on the server.
- Design system with the Figma tokens in light and dark modes, core components, a responsive header with a mobile tab bar and a Content Security Policy.
- Sign-in and sign-up pages, and a privacy page.
- Home page with community stats and recently planted boxes, and placeholder pages for upcoming sections.
- Explore page with search, filters, sorting and an illustrated map.
- Box page with the clue, spoiler hint, offline download and printing, logbook and series progress.
- Logging flow to record finds and attempts, including other boxes of the same series.
- Four-step planting wizard with drafts, a clue builder and editing of published boxes.
- Logbook with stamp pages, attempts, planted boxes, wishlist and private-by-default visibility.
- Documentation in English, Portuguese and Spanish, architecture overview, decision records and screenshots.

[Unreleased]: https://github.com/Takesh0s/sinete/compare/v0.1.1...HEAD
[0.1.1]: https://github.com/Takesh0s/sinete/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/Takesh0s/sinete/releases/tag/v0.1.0
