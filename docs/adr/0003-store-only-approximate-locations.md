# 0003. Store only approximate box locations

- **Status:** Accepted
- **Date:** 2026-11-19

## Context

In letterboxing the clue _is_ the game: a box is found by following landmarks, paces and compass bearings, not coordinates. Publishing exact positions would spoil the game and lead people to the box without passing by the trail. Some types are secret by nature: the starting point of a **mystery** box is a riddle, a **bonus** box is only revealed inside another box, and a **carona** (hitchhiker) travels from box to box. Many members are minors, so location data deserves extra care.

## Decision

- The exact hiding place is **never collected or stored**. A box keeps only a position rounded to two decimal places (about 1 km), used to place it on the map and to compute "X km away".
- **Mystery, bonus and carona boxes** store only the center of their city. The API never returns their place, distance or map marker, and text search ignores their place name.
- The clue of a **bonus** box is returned only to people who have logged its parent box.
- These rules are enforced in the **service layer** and covered by automated tests, never only in the UI.

## Alternatives considered

- **Store exact coordinates and hide them in the UI.** One API mistake would leak every hiding place.
- **No location at all.** Simpler, but the map and "boxes near you" are central to discovering boxes.

## Consequences

- A data leak cannot reveal where boxes are hidden.
- Distances are approximate by up to about 1 km.
- Map pins of boxes in the same city are spread slightly so they do not stack.
