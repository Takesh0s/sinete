import { describe, expect, it } from "vitest";
import { sanitizeForLog } from "@/lib/log";

describe("log sanitizing", () => {
  it("keeps request data on a single log line", () => {
    expect(sanitizeForLog("/api/v1/boxes\r\n[api] GET /fake 200")).toBe(
      "/api/v1/boxes [api] GET /fake 200",
    );
    expect(sanitizeForLog("a\u0000b\u001bc")).toBe("abc");
  });

  it("limits the length of logged values", () => {
    expect(sanitizeForLog("x".repeat(2000))).toHaveLength(500);
  });
});
