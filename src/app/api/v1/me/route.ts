import { parseBody, requireUser, route } from "@/lib/http";
import { profileSchema } from "@/lib/validation/auth";
import { toPublicUser, updateProfile } from "@/server/users";

export const GET = route(async (_req, { user }) => ({ user: user ? toPublicUser(user) : null }));

export const PATCH = route(async (req, { user }) => {
  const me = requireUser(user);
  const input = await parseBody(req, profileSchema);
  return { user: toPublicUser(await updateProfile(me.id, input)) };
});
