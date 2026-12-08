/**
 * Public sign-up stays closed unless SIGNUPS_OPEN is exactly "true". Accounts for people
 * under 18 still need a guardian's confirmation (#19), and the site is presented to a
 * Pathfinder club, so a missing or mistyped variable must keep sign-up closed.
 */
export function signupsOpen(): boolean {
  return process.env.SIGNUPS_OPEN === "true";
}
