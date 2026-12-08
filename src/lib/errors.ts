/** Errors that are safe to show to the person using the site. */
export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const unauthorized = (msg = "Entre na sua conta para continuar.") =>
  new AppError(401, "unauthorized", msg);
export const forbidden = (msg = "Você não tem permissão para fazer isso.") =>
  new AppError(403, "forbidden", msg);
export const notFound = (msg = "Não encontramos o que você procura.") =>
  new AppError(404, "not_found", msg);
export const conflict = (msg: string, fields?: Record<string, string>) =>
  new AppError(409, "conflict", msg, fields);
export const invalid = (msg: string, fields?: Record<string, string>) =>
  new AppError(422, "invalid", msg, fields);
export const signupsClosed = () =>
  new AppError(403, "signups_closed", "O cadastro ainda não está aberto ao público.");
export const tooMany = (msg = "Muitas tentativas. Aguarde alguns minutos e tente de novo.") =>
  new AppError(429, "rate_limited", msg);

/** PostgreSQL unique_violation (23505), also when wrapped by Drizzle in `cause`. */
export function isUniqueViolation(err: unknown): boolean {
  for (let e: unknown = err; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    if ((e as { code?: unknown }).code === "23505") return true;
  }
  return false;
}
