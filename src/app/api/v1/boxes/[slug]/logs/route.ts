import { parseBody, requireUser, route } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { logSchema } from "@/lib/validation/logs";
import { createLog } from "@/server/logs";

export const POST = route<{ slug: string }>(async (req, { params, user }) => {
  const me = requireUser(user);
  rateLimit(`log:${me.id}`, 60, 60 * 60_000);
  return createLog(params.slug, await parseBody(req, logSchema), me);
});
