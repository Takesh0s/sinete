import { NextResponse } from "next/server";
import { SESSION_COOKIE, clearSessionCookie, invalidateSessionToken } from "@/lib/auth/session";
import { route } from "@/lib/http";

export const POST = route(async (req) => {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (token) await invalidateSessionToken(token);
  await clearSessionCookie();
  return NextResponse.json({ data: { ok: true } });
});
