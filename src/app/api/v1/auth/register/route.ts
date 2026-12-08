import { createSession, setSessionCookie } from "@/lib/auth/session";
import { signupsClosed } from "@/lib/errors";
import { signupsOpen } from "@/lib/features";
import { clientIp, parseBody, route } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validation/auth";
import { registerUser, toPublicUser } from "@/server/users";

export const POST = route(async (req) => {
  if (!signupsOpen()) throw signupsClosed();
  rateLimit(`register:${clientIp(req)}`, 10, 60 * 60_000);
  const input = await parseBody(req, registerSchema);
  const user = await registerUser(input);
  const session = await createSession(user.id);
  await setSessionCookie(session.token, session.expiresAt);
  return { user: toPublicUser(user) };
});
