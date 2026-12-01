# 0002. Adopt Git Flow, protected branches and Conventional Commits

- **Status:** Accepted
- **Date:** 2026-11-19

## Context

Sinete is meant to be presented to the regional Pathfinder association and used by clubs. Releases must be predictable, every change must be reviewed by someone other than its author, and the history must explain why the code is the way it is.

## Decision

- Use **Git Flow**: `main` holds tagged releases, `develop` integrates finished work, and work happens in `feature/*`, `fix/*`, `chore/*` and `docs/*` branches. Releases go through `release/*` and urgent fixes through `hotfix/*`.
- **Protect** `main` and `develop`: pull requests only, at least one approving review, green CI, resolved conversations, no force pushes.
- Merge pull requests with a **merge commit**, so the history of each branch is preserved.
- Write commits in **Conventional Commits** format, enforced locally by a commit-msg hook and in CI by commitlint.
- Version releases with **Semantic Versioning** and keep a [changelog](../../CHANGELOG.md).

## Alternatives considered

- **GitHub Flow (trunk-based).** Simpler and ideal for continuous deployment, but it does not give the club a stable `main` to present while the next version is still being integrated.
- **Squash merges.** A tidier `develop`, but it loses the small, reviewed commits inside each pull request.

## Consequences

- The history and the changelog can be read by people who did not write the code.
- More ceremony per change: a branch, a pull request and a review for everything, including small fixes.
- Releases require a back-merge of `main` into `develop`.
