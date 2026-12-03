import { beforeEach, describe, expect, it } from "vitest";
import { assertWithinLimit, rateLimit, recordHit, resetRateLimits } from "@/lib/rate-limit";

describe("rate limiting", () => {
  beforeEach(() => resetRateLimits());

  it("blocks after the limit and keeps keys separate", () => {
    for (let i = 0; i < 3; i++) rateLimit("a", 3, 60_000);
    expect(() => rateLimit("a", 3, 60_000)).toThrowError(/Muitas tentativas/);
    expect(() => rateLimit("b", 3, 60_000)).not.toThrow();
  });

  it("login: only failed attempts count", () => {
    for (let i = 0; i < 20; i++) assertWithinLimit("login", 8); // successful logins record nothing
    for (let i = 0; i < 8; i++) recordHit("login", 60_000);
    expect(() => assertWithinLimit("login", 8)).toThrow();
  });
});
