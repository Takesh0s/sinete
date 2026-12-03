import { parseBody, requireUser, route } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { boxFiltersSchema, boxSchema } from "@/lib/validation/boxes";
import { createBox, listBoxes } from "@/server/boxes";

export const GET = route(async (req, { user }) => {
  const filters = boxFiltersSchema.parse(Object.fromEntries(req.nextUrl.searchParams));
  return listBoxes(filters, user);
});

export const POST = route(async (req, { user }) => {
  const me = requireUser(user);
  rateLimit(`box-write:${me.id}`, 30, 60 * 60_000);
  return createBox(await parseBody(req, boxSchema), me);
});
