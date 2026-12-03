# Architecture Decision Records

An Architecture Decision Record (ADR) captures one important decision: the context, what was decided, the alternatives and the consequences. ADRs are never deleted. When a decision changes, a new ADR supersedes the old one.

| #                                                 | Decision                                                    | Status   |
| ------------------------------------------------- | ----------------------------------------------------------- | -------- |
| [0001](0001-nextjs-and-postgresql.md)             | Use Next.js as a full-stack framework with PostgreSQL       | Accepted |
| [0002](0002-git-flow-and-conventional-commits.md) | Adopt Git Flow, protected branches and Conventional Commits | Accepted |
| [0003](0003-store-only-approximate-locations.md)  | Store only approximate box locations                        | Accepted |
| [0004](0004-server-side-sessions.md)              | Use server-side sessions in HttpOnly cookies                | Accepted |
| [0005](0005-layered-architecture.md)              | Keep business rules in a service layer                      | Accepted |
| [0006](0006-css-with-design-tokens.md)            | Write CSS by hand on top of design tokens                   | Accepted |

## Adding an ADR

1. Copy [`template.md`](template.md) to `NNNN-short-title.md`, using the next number.
2. Fill it in and open a pull request together with the change it describes.
3. Add it to the table above.
