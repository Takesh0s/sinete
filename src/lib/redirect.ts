/** Only allow redirects to paths of this site (never to another origin). */
export function safeNext(next: string | string[] | undefined, fallback = "/livro"): string {
  const value = Array.isArray(next) ? next[0] : next;
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\"))
    return fallback;
  return value;
}
