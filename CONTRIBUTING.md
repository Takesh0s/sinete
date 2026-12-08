# Contributing to Sinete

Thank you for helping build the Brazilian letterboxing community. This guide explains how work flows from an idea to a release, so every change stays reviewable, traceable and safe.

By participating you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Table of contents

- [Getting started](#getting-started)
- [How work is planned](#how-work-is-planned)
- [Branching model](#branching-model)
- [Commit messages](#commit-messages)
- [Pull requests](#pull-requests)
- [Code review](#code-review)
- [Coding standards](#coding-standards)
- [Releases and hotfixes](#releases-and-hotfixes)

## Getting started

Requirements: Node.js 26, as in [`.nvmrc`](.nvmrc) (22.22 or newer also works), and Docker.

```bash
git clone https://github.com/Takesh0s/sinete.git
cd sinete
docker compose up -d
cp .env.example .env
npm install          # also installs the Git hooks
npm run db:setup
npm run dev
```

npm only runs the install scripts of packages listed under `allowScripts` in `package.json`. When a new dependency needs one, read what the script does before approving it with `npm install-scripts approve <package>`, and explain why in the pull request.

`npm install` sets up two Git hooks with [Husky](https://typicode.github.io/husky):

- **pre-commit** runs ESLint and Prettier on the staged files ([lint-staged](https://github.com/lint-staged/lint-staged)).
- **commit-msg** rejects messages that do not follow [Conventional Commits](#commit-messages).

## How work is planned

Every change starts with an **issue**. Work is planned in two-week **sprints** on the [Sinete project board](https://github.com/users/Takesh0s/projects/4), where each sprint is an iteration of the `Sprint` field, and each release is a GitHub **milestone** (for example `v0.1.0`).

1. **Backlog.** New ideas and bugs become issues, created from one of the [issue templates](.github/ISSUE_TEMPLATE). Each issue gets an issue type (Feature, Bug or Task), one `type:` label with the finer category, one or more `area:` labels and, once triaged, a `priority:` label. Pull requests have no issue type, so they carry the same `type:` label.
2. **Sprint planning.** Issues that meet the _Definition of Ready_ get the current sprint on the board and the milestone of the release they belong to.
3. **In progress.** Whoever takes an issue assigns themselves, moves it to _In progress_ and opens a branch for it.
4. **In review.** A pull request links the issue (`Closes #123`); the board moves the issue to _In review_ and the pull request waits for approval.
5. **Done.** The pull request is merged, the issue closes automatically and the board moves both to _Done_.

**Definition of Ready**: the problem is clear, acceptance criteria are written, and the design is linked when there is UI.

**Definition of Done**: acceptance criteria are met, CI is green, the change is reviewed and approved, tests cover new business rules, and the changelog and documentation are updated.

### Labels

| Group    | Labels                                                                                                                  |
| -------- | ----------------------------------------------------------------------------------------------------------------------- |
| Type     | `type: feature`, `type: bug`, `type: docs`, `type: chore`, `type: ci`, `type: refactor`, `type: test`, `type: security` |
| Area     | `area: backend`, `area: frontend`, `area: database`, `area: design-system`, `area: infra`                               |
| Priority | `priority: high`, `priority: medium`, `priority: low`                                                                   |
| Other    | `dependencies`, `status: blocked`, `good first issue`, `help wanted`                                                    |

## Branching model

Sinete follows [Git Flow](https://nvie.com/posts/a-successful-git-branching-model/). The reasoning is recorded in [ADR 0002](docs/adr/0002-git-flow-and-conventional-commits.md).

```mermaid
gitGraph
  commit id: "initial"
  branch develop
  checkout develop
  branch feature/12-explore-filters
  commit id: "feat"
  commit id: "test"
  checkout develop
  merge feature/12-explore-filters
  branch release/0.2.0
  commit id: "chore(release)"
  checkout main
  merge release/0.2.0 tag: "v0.2.0"
  checkout develop
  merge main
```

| Branch                                        | Created from | Merges into                             | Purpose                                            |
| --------------------------------------------- | ------------ | --------------------------------------- | -------------------------------------------------- |
| `main`                                        | —            | —                                       | Production. Every commit is a tagged release.      |
| `develop`                                     | `main`       | —                                       | Integration of finished work for the next release. |
| `feature/<issue>-<slug>`                      | `develop`    | `develop`                               | New features.                                      |
| `fix/<issue>-<slug>`                          | `develop`    | `develop`                               | Bug fixes found before a release.                  |
| `chore/<issue>-<slug>`, `docs/<issue>-<slug>` | `develop`    | `develop`                               | Tooling, refactoring and documentation.            |
| `release/<version>`                           | `develop`    | `main`, then `main` back into `develop` | Prepare a release: version bump and changelog.     |
| `hotfix/<version>`                            | `main`       | `main`, then `main` back into `develop` | Urgent fixes to production.                        |

Branch names use lowercase and hyphens and start with the issue number, for example `feature/12-explore-filters`.

`main` and `develop` are protected: changes only arrive through pull requests with an approving review and green CI. Force pushes and deletions are blocked.

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org), are written in English and in the imperative mood.

```
<type>(<scope>): <short summary>

<body: what changed and why, wrapped at 100 characters>

Refs: #123
```

| Type       | Use for                                                 |
| ---------- | ------------------------------------------------------- |
| `feat`     | A new user-facing feature                               |
| `fix`      | A bug fix                                               |
| `docs`     | Documentation only                                      |
| `style`    | Formatting with no change in behavior                   |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `perf`     | Performance improvement                                 |
| `test`     | Adding or fixing tests                                  |
| `build`    | Dependencies and build configuration                    |
| `ci`       | CI configuration                                        |
| `chore`    | Maintenance that does not touch application code        |

Common scopes: `auth`, `boxes`, `logs`, `logbook`, `explore`, `plant`, `db`, `api`, `ui`, `deps`. Breaking changes add `!` after the type (`feat(api)!: …`) and a `BREAKING CHANGE:` footer.

Keep commits small and focused: a reviewer should be able to understand each one on its own.

## Pull requests

- Target `develop`. Only `release/*` and `hotfix/*` branches target `main`.
- Fill in the [pull request template](.github/pull_request_template.md) and link the issue with `Closes #123`.
- Keep pull requests focused on one issue. Large changes are split into several pull requests.
- Add screenshots (desktop and mobile, light and dark) for UI changes.
- Add an entry to [`CHANGELOG.md`](CHANGELOG.md) under **Unreleased**.
- Pull requests are merged with **Create a merge commit**, which keeps the history of each feature branch, and the branch is deleted afterwards.

## Code review

Every pull request needs **at least one approval** from someone other than the author.

Reviewers check:

- **Correctness**: the acceptance criteria are met and edge cases are handled.
- **Privacy and safety**: no exact box locations, e-mails or private votes are exposed, every read and write goes through the box visibility rules, and personal data stays private by default.
- **Security**: input is validated with a schema, authorization is checked on the server for each object, and new endpoints that write data are rate limited.
- **Architecture**: the change respects the layers described in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
- **Tests**: new business rules are covered.
- **Readability**: names are clear and comments explain _why_, not _what_.

Use GitHub's suggestion feature for small changes, and mark comments as optional with a `nit:` prefix. Authors resolve every conversation before merging.

## Coding standards

- **TypeScript in strict mode.** Avoid `any`; validate external input with [Zod](https://zod.dev) at the boundary.
- **Layers.** Pages and API routes are thin. Business rules live in `src/server`, data access goes through Drizzle in `src/db`, and shared helpers live in `src/lib`. UI components never talk to the database.
- **Privacy by default.** Privacy rules are enforced on the server, never only in the UI. See [ADR 0003](docs/adr/0003-store-only-approximate-locations.md).
- **Language.** Code, comments, commits and documentation are in English. Text shown to users is in Brazilian Portuguese.
- **Styling.** Use the design tokens in `src/styles/tokens.css`. No hard-coded colors outside the tokens.
- **Accessibility.** Interactive elements are reachable by keyboard and have accessible names.
- **Formatting and linting** are automatic: run `npm run lint:fix` and `npm run format` before pushing.
- **Architecture decisions** that are hard to reverse are recorded as an [ADR](docs/adr/README.md).

## Releases and hotfixes

Versions follow [Semantic Versioning](https://semver.org).

**Release**

1. Create `release/x.y.z` from `develop`.
2. Bump `version` in `package.json` and move the **Unreleased** entries of the changelog to a new `[x.y.z]` section.
3. Open a pull request into `main`. After approval, merge it.
4. Tag the merge commit as `vx.y.z` and publish a GitHub release with the changelog notes.
5. Open a pull request from `main` into `develop` to bring the release commits back.

**Hotfix**

1. Create `hotfix/x.y.z` from `main`, fix the problem and bump the patch version.
2. Open a pull request into `main`, merge, tag and release.
3. Merge `main` back into `develop`.
