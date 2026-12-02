import { tooMany } from "./errors";

/**
 * Fixed-window, in-memory rate limiter. Enough to slow down password guessing
 * on a single instance; swap for Redis/Upstash when running several instances.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

function current(key: string, now: number) {
  const bucket = buckets.get(key);
  return bucket && bucket.resetAt >= now ? bucket : null;
}

/** Throws when `key` already used up its allowance (does not count by itself). */
export function assertWithinLimit(key: string, limit: number): void {
  const bucket = current(key, Date.now());
  if (bucket && bucket.count >= limit) throw tooMany();
}

/** Counts one event for `key`. */
export function recordHit(key: string, windowMs: number): void {
  const now = Date.now();
  const bucket = current(key, now);
  if (bucket) bucket.count += 1;
  else buckets.set(key, { count: 1, resetAt: now + windowMs });
  if (buckets.size > 10_000) {
    for (const [k, b] of buckets) if (b.resetAt < now) buckets.delete(k);
  }
}

/** Counts and enforces in one go. */
export function rateLimit(key: string, limit: number, windowMs: number): void {
  assertWithinLimit(key, limit);
  recordHit(key, windowMs);
}

export function resetRateLimits(): void {
  buckets.clear();
}
