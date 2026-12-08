import { afterEach, describe, expect, it, vi } from "vitest";
import { runScript } from "@/db/run-script";

afterEach(() => {
  process.exitCode = undefined;
  vi.restoreAllMocks();
});

describe("database scripts", () => {
  it("closes the pool and keeps exit code 0 on success", async () => {
    const cleanup = vi.fn(async () => {});
    await runScript(async () => {}, cleanup);
    expect(cleanup).toHaveBeenCalledOnce();
    expect(process.exitCode).toBeUndefined();
  });

  it("prints the error, closes the pool and exits with code 1 without process.exit", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const exit = vi.spyOn(process, "exit");
    const cleanup = vi.fn(async () => {});
    await runScript(async () => {
      throw new Error("self-signed certificate");
    }, cleanup);
    expect(error).toHaveBeenCalledWith(
      expect.objectContaining({ message: "self-signed certificate" }),
    );
    expect(cleanup).toHaveBeenCalledOnce();
    expect(process.exitCode).toBe(1);
    expect(exit).not.toHaveBeenCalled();
  });
});
