import { route } from "@/lib/http";
import { getSiteStats } from "@/server/stats";

export const GET = route(async () => getSiteStats());
