/**
 * Writes one structured log line per event. JSON keeps every value inside its own field, so
 * request data cannot forge extra log lines (log injection), and log tools can parse entries.
 */
export function logError(scope: string, details: Record<string, unknown>, err: unknown): void {
  console.error(
    JSON.stringify({
      level: "error",
      time: new Date().toISOString(),
      scope,
      ...details,
      error:
        err instanceof Error
          ? { name: err.name, message: err.message, stack: err.stack }
          : { message: String(err) },
    }),
  );
}
