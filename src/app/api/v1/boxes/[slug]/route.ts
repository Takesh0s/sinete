import { parseBody, requireUser, route } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { boxSchema } from "@/lib/validation/boxes";
import { getBox, updateBox } from "@/server/boxes";

type Params = { slug: string };

export const GET = route<Params>(async (_req, { params, user }) => getBox(params.slug, user));

export const PUT = route<Params>(async (req, { params, user }) => {
  const me = requireUser(user);
  rateLimit(`box-write:${me.id}`, 30, 60 * 60_000);
  return updateBox(params.slug, await parseBody(req, boxSchema), me);
});
