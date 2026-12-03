# 0006. Write CSS by hand on top of design tokens

- **Status:** Accepted
- **Date:** 2026-11-19

## Context

Sinete has its own visual identity, "paper, ink and trail", designed in Figma with a token system (colors in light and dark modes, type scale, spacing, radii and effects) and a component library. The website must match the design closely, on desktop and on phones with notches and punch-hole cameras.

## Decision

- Mirror the Figma tokens as **CSS custom properties** in `src/styles/tokens.css`, with dark mode as an override that follows the system or the person's choice.
- Write **plain CSS**: global base and component styles, plus one stylesheet per page in `src/styles/pages`.
- Respect safe areas with `env(safe-area-inset-*)` and `viewport-fit=cover`.

## Alternatives considered

- **Tailwind CSS.** Fast to write, but the design's custom tokens would be duplicated in configuration, and long class lists make the markup harder to review.
- **A component library (MUI, Chakra).** Ready-made accessibility, but fighting its look to match the design would cost more than writing the components.

## Consequences

- No CSS runtime and no extra dependency.
- A token change in Figma maps to one line in `tokens.css`.
- Class names must be kept consistent by convention (block, element and modifier naming).
