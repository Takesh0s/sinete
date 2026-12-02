import { NextResponse, type NextRequest } from "next/server";
import { ZodError, type ZodType } from "zod";
import type { User } from "@/db/schema";
import { getCurrentUser } from "./auth/session";
import { AppError, forbidden, invalid, unauthorized } from "./errors";
import { sanitizeForLog } from "./log";

type Handler<P> = (req: NextRequest, ctx: { params: P; user: User | null }) => Promise<unknown>;

function zodFields(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}

/**
 * Wraps a route handler: resolves the session, blocks cross-site writes,
 * and turns thrown errors into a consistent JSON envelope.
 *   success → { data }            error → { error: { code, message, fields? } }
 */
export function route<P = Record<string, never>>(handler: Handler<P>) {
  return async (req: NextRequest, ctx: { params: Promise<P> }) => {
    try {
      if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) assertSameOrigin(req);
      const user = await getCurrentUser();
      const data = await handler(req, { params: await ctx.params, user });
      if (data instanceof Response) return data;
      return NextResponse.json({ data }, { status: req.method === "POST" ? 201 : 200 });
    } catch (err) {
      if (err instanceof ZodError) {
        const fields = zodFields(err);
        return NextResponse.json(
          { error: { code: "invalid", message: "Confira os campos destacados.", fields } },
          { status: 422 },
        );
      }
      if (err instanceof AppError) {
        return NextResponse.json(
          { error: { code: err.code, message: err.message, fields: err.fields } },
          { status: err.status },
        );
      }
      console.error("[api]", sanitizeForLog(req.method), sanitizeForLog(req.nextUrl.pathname), err);
      return NextResponse.json(
        { error: { code: "internal", message: "Algo deu errado do nosso lado. Tente de novo." } },
        { status: 500 },
      );
    }
  };
}

/**
 * CSRF defense for cookie-authenticated writes, on top of SameSite=Lax cookies: a browser
 * always sends Origin on cross-site writes, and it must be the site's own origin (APP_URL).
 * Requests without Origin come from non-browser clients, which carry no session cookie.
 */
function assertSameOrigin(req: NextRequest): void {
  const origin = req.headers.get("origin");
  if (!origin) return;
  const allowed = process.env.APP_URL ? new URL(process.env.APP_URL).host : req.headers.get("host");
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    throw forbidden("Origem não permitida.");
  }
  if (host !== allowed) throw forbidden("Origem não permitida.");
}

export function requireUser(user: User | null): User {
  if (!user) throw unauthorized();
  return user;
}

export async function parseBody<T>(req: NextRequest, schema: ZodType<T>): Promise<T> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    throw invalid("Corpo da requisição inválido.");
  }
  return schema.parse(json);
}

/**
 * Client IP for rate limiting. Only a header that the hosting provider overwrites can be
 * trusted (CLIENT_IP_HEADER); X-Forwarded-For as sent by the client is never used, since
 * anyone could change it on every request to escape the limits.
 */
export function clientIp(req: NextRequest): string {
  const header = process.env.CLIENT_IP_HEADER?.trim();
  if (!header) return "unknown";
  return req.headers.get(header)?.split(",")[0]?.trim() || "unknown";
}
