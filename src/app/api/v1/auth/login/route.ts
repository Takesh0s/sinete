import { NextResponse } from "next/server";
import { createSession, setSessionCookie } from "@/lib/auth/session";
import { unauthorized } from "@/lib/errors";
import { clientIp, parseBody, route } from "@/lib/http";
import { assertWithinLimit, recordHit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation/auth";
import { authenticate, toPublicUser } from "@/server/users";

export const POST = route(async (req) => {
  const input = await parseBody(req, loginSchema);
  // Only failed attempts count: 8 wrong passwords lock that e-mail + IP for 15 minutes, and
  // 20 lock the e-mail for an hour whatever the IP, so rotating addresses does not help.
  const ipKey = `login:${clientIp(req)}:${input.email}`;
  const accountKey = `login:account:${input.email}`;
  assertWithinLimit(ipKey, 8);
  assertWithinLimit(accountKey, 20);
  const user = await authenticate(input.email, input.password);
  if (!user) {
    recordHit(ipKey, 15 * 60_000);
    recordHit(accountKey, 60 * 60_000);
    // Same message for unknown e-mail and wrong password, on purpose.
    throw unauthorized("E-mail ou senha incorretos.");
  }
  const session = await createSession(user.id);
  await setSessionCookie(session.token, session.expiresAt);
  return NextResponse.json({ data: { user: toPublicUser(user) } });
});
