import { requireUser, route } from "@/lib/http";
import { getLogbook } from "@/server/logbook";

export const GET = route(async (_req, { user }) => getLogbook(requireUser(user), false));
