import { afterEach, describe, expect, it, vi } from "vitest";
import { logError } from "@/lib/log";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("structured logging", () => {
  it("writes each error as a single JSON line, even with line breaks in request data", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    logError(
      "api",
      { method: "GET", path: "/api/v1/boxes\r\n[api] forged line" },
      new Error("boom"),
    );
    expect(spy).toHaveBeenCalledTimes(1);
    const line = spy.mock.calls[0]![0] as string;
    expect(line).not.toMatch(/[\r\n]/);
    const entry = JSON.parse(line);
    expect(entry).toMatchObject({
      level: "error",
      scope: "api",
      path: "/api/v1/boxes\r\n[api] forged line",
      error: { name: "Error", message: "boom" },
    });
  });

  it("describes values that are not errors", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    logError("api", {}, "plain failure");
    expect(JSON.parse(spy.mock.calls[0]![0] as string).error).toEqual({ message: "plain failure" });
  });
});
