/**
 * Makes request data safe to write to the logs: line breaks become spaces and other control
 * characters are removed, so a crafted URL cannot forge extra log lines (log injection).
 */
export function sanitizeForLog(value: unknown): string {
  return String(value)
    .replace(/[\r\n]+/g, " ")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .slice(0, 500);
}
