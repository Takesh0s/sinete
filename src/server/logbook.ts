import { sql } from "drizzle-orm";
import { db } from "@/db";
import type { User } from "@/db/schema";
import type { BoxType, StampColor } from "@/lib/domain";
import { listBoxesByOwner, listWishlist, type BoxSummary } from "./boxes";

export interface LogbookEntry {
  slug: string;
  name: string;
  type: BoxType;
  stampColor: StampColor;
  stampGlyph: string;
  foundOn: string;
  state: string | null;
}

export interface Logbook {
  finds: LogbookEntry[];
  attempts: LogbookEntry[];
  planted: BoxSummary[];
  wishlist: BoxSummary[];
  counts: { planted: number; finds: number; attempts: number; wishlist: number };
}

/**
 * A person's logbook. When someone else is looking (`publicView`), mystery
 * boxes are left out — knowing who solved them is a hint — and so are
 * attempts, drafts and the wishlist.
 */
export async function getLogbook(owner: User, publicView: boolean): Promise<Logbook> {
  const result = await db.execute<{
    slug: string;
    name: string;
    type: BoxType;
    stamp_color: StampColor;
    stamp_glyph: string;
    found_on: string;
    state: string | null;
    kind: "achado" | "tentativa";
  }>(sql`
    select b.slug, b.name, b.type, b.stamp_color, b.stamp_glyph, l.found_on::text as found_on,
           b.state, l.kind
    from logs l
    join boxes b on b.id = l.box_id
    where l.user_id = ${owner.id} and b.published_at is not null
      and ${publicView ? sql`b.visibility = 'publica'` : sql`(b.visibility <> 'clube' or b.owner_id = ${owner.id})`}
    order by l.found_on desc, l.created_at desc`);

  const toEntry = (r: (typeof result.rows)[number]): LogbookEntry => ({
    slug: r.slug,
    name: r.name,
    type: r.type,
    stampColor: r.stamp_color,
    stampGlyph: r.stamp_glyph,
    foundOn: r.found_on,
    state: r.type === "misterio" || r.type === "bonus" || r.type === "carona" ? null : r.state,
  });

  let finds = result.rows.filter((r) => r.kind === "achado").map(toEntry);
  let attempts = result.rows.filter((r) => r.kind === "tentativa").map(toEntry);
  if (publicView) {
    finds = finds.filter((f) => f.type !== "misterio");
    attempts = [];
  }

  const [planted, wished] = await Promise.all([
    listBoxesByOwner(owner, !publicView),
    publicView ? Promise.resolve([]) : listWishlist(owner),
  ]);

  return {
    finds,
    attempts,
    planted,
    wishlist: wished,
    counts: {
      planted: planted.filter((p) => !p.isDraft).length,
      finds: finds.length,
      attempts: attempts.length,
      wishlist: wished.length,
    },
  };
}
