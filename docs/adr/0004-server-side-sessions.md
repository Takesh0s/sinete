# 0004. Use server-side sessions in HttpOnly cookies

- **Status:** Accepted
- **Date:** 2026-11-19

## Context

Letterboxers sign in to log finds, plant boxes and manage their logbook. Accounts must be easy to sign out of and revoke, and credentials must survive a database leak as well as possible.

## Decision

- **Sessions are stored in the database.** The browser receives a random 256-bit token in an `HttpOnly`, `SameSite=Lax` cookie (`Secure` in production). The database keeps only its **SHA-256 hash**, so a leaked table cannot be used to sign in.
- Sessions last 30 days and are **renewed** when they are used in their second half.
- Passwords are hashed with **Argon2id** using OWASP-recommended parameters.
- Requests that change data must come from the **same origin** (Origin header check), which complements `SameSite` against CSRF.
- **Failed sign-ins are rate limited** per IP and e-mail and per e-mail alone, and the error message is the same for an unknown e-mail and a wrong password.
- In production the cookie is named `__Host-sinete_session`, which browsers only accept when it is `Secure`, host-only and set for `/`.

## Alternatives considered

- **JWT in local storage.** Stateless, but tokens cannot be revoked before they expire and are readable by any script that runs on the page.
- **Third-party authentication (Auth.js, Clerk).** Less code to maintain, but another dependency and less control over how data of minors is handled.

## Consequences

- Signing out invalidates the session immediately.
- Every authenticated request costs one indexed database lookup.
- The rate limiter is in memory and must move to a shared store (such as Redis) before running more than one instance.
- The future mobile app can reuse the same session table with bearer tokens.
