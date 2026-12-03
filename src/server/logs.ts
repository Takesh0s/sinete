import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { boxes, logs, wishlist, type User } from "@/db/schema";
import { conflict, forbidden, invalid, isUniqueViolation, notFound } from "@/lib/errors";
import { todayInBrazil } from "@/lib/format";
import type { LogInput } from "@/lib/validation/logs";
import { canReach } from "./boxes";

export interface LogResult {
  kind: "achado" | "tentativa";
  box: { slug: string; name: string };
  /** Other boxes of the same series registered in the same submission. */
  alsoFound: { slug: string; name: string }[];
}

/**
 * "Sinetar": registers a find (F) or an attempt for the logged-in letterboxer.
 * A find is unique per person and box; attempts can be repeated.
 */
export async function createLog(slug: string, input: LogInput, user: User): Promise<LogResult> {
  const [box] = await db.select().from(boxes).where(eq(boxes.slug, slug)).limit(1);
  // Same visibility rule as the box page: a box you cannot open cannot be logged either.
  if (!box || box.publishedAt == null || !canReach(box, user)) {
    throw notFound("Esta caixa não existe ou foi removida.");
  }
  if (box.ownerId === user.id)
    throw forbidden("Você plantou esta caixa — não dá para sinetar a própria caixa.");

  const today = todayInBrazil();
  if (input.foundOn > today) {
    throw invalid("Confira os campos destacados.", { foundOn: "A data não pode estar no futuro." });
  }
  if (box.plantedOn && input.foundOn < box.plantedOn) {
    throw invalid("Confira os campos destacados.", {
      foundOn: "A caixa ainda não tinha sido plantada nesta data.",
    });
  }

  const isFind = input.kind === "achado";

  const run = db.transaction(async (tx) => {
    if (isFind) {
      const already = await tx
        .select({ id: logs.id })
        .from(logs)
        .where(and(eq(logs.boxId, box.id), eq(logs.userId, user.id), eq(logs.kind, "achado")))
        .limit(1);
      if (already.length)
        throw conflict("Você já sinetou esta caixa. Ela está no seu livro de registro.");
    }

    await tx.insert(logs).values({
      boxId: box.id,
      userId: user.id,
      kind: input.kind,
      foundOn: input.foundOn,
      condition: isFind ? (input.condition ?? null) : null,
      rating: isFind ? (input.rating ?? null) : null,
      message: input.message ?? null,
      messageVisibility: input.messageVisibility,
    });

    const alsoFound: { slug: string; name: string }[] = [];
    if (isFind) {
      await tx
        .delete(wishlist)
        .where(and(eq(wishlist.userId, user.id), eq(wishlist.boxId, box.id)));

      // Siblings of the same series found on the same outing.
      if (box.seriesId && input.alsoFound.length) {
        const siblings = await tx
          .select({
            id: boxes.id,
            slug: boxes.slug,
            name: boxes.name,
            ownerId: boxes.ownerId,
            publishedAt: boxes.publishedAt,
            visibility: boxes.visibility,
          })
          .from(boxes)
          .where(
            and(
              eq(boxes.seriesId, box.seriesId),
              inArray(boxes.slug, input.alsoFound),
              sql`${boxes.publishedAt} is not null`,
              sql`${boxes.id} <> ${box.id}`,
            ),
          );
        for (const sibling of siblings) {
          if (sibling.ownerId === user.id || !canReach(sibling, user)) continue;
          const inserted = await tx
            .insert(logs)
            .values({
              boxId: sibling.id,
              userId: user.id,
              kind: "achado",
              foundOn: input.foundOn,
              messageVisibility: "todos",
            })
            .onConflictDoNothing()
            .returning({ id: logs.id });
          if (inserted.length) {
            alsoFound.push({ slug: sibling.slug, name: sibling.name });
            await tx
              .delete(wishlist)
              .where(and(eq(wishlist.userId, user.id), eq(wishlist.boxId, sibling.id)));
          }
        }
      }
    }

    return { kind: input.kind, box: { slug: box.slug, name: box.name }, alsoFound };
  });
  // Two submissions at the same time both pass the check above; the unique index decides.
  return run.catch((err: unknown) => {
    if (isUniqueViolation(err)) {
      throw conflict("Você já sinetou esta caixa. Ela está no seu livro de registro.");
    }
    throw err;
  });
}
