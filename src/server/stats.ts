import { sql } from "drizzle-orm";
import { db } from "@/db";

export interface SiteStats {
  boxes: number;
  states: number;
  finds: number;
}

export async function getSiteStats(): Promise<SiteStats> {
  const result = await db.execute<{ boxes: number; states: number; finds: number }>(sql`
    select
      (select count(*)::int from boxes where published_at is not null and visibility = 'publica') as boxes,
      (select count(distinct state)::int from boxes where published_at is not null and state is not null) as states,
      (select count(*)::int from logs where kind = 'achado') as finds`);
  return result.rows[0] ?? { boxes: 0, states: 0, finds: 0 };
}
