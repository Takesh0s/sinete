import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { db } from "@/db";
import { boxes } from "@/db/schema";
import { todayInBrazil } from "@/lib/format";
import { logSchema } from "@/lib/validation/logs";
import { boxSchema } from "@/lib/validation/boxes";
import { createBox, getBox, setWishlisted } from "@/server/boxes";
import { getLogbook } from "@/server/logbook";
import { createLog } from "@/server/logs";
import { boxInput, userByName } from "./helpers";

const find = (extra: Record<string, unknown> = {}) =>
  logSchema.parse({ kind: "achado", foundOn: todayInBrazil(), ...extra });

describe("logging a find", () => {
  it("records the find, clears the wishlist and logs series siblings", async () => {
    const sabia = await userByName("Sabiá Curioso");
    await setWishlisted("caixa-do-ipe-amarelo", sabia, true);
    const result = await createLog(
      "caixa-do-ipe-amarelo",
      find({
        rating: 5,
        condition: "otimo",
        message: "Achei!",
        alsoFound: ["ipe-branco-da-ponte", "ipe-roxo-da-entrada", "caixa-do-mirante"],
      }),
      sabia,
    );
    // Ipê Roxo was already found and Caixa do Mirante is not in the series, so only Ipê Branco is added.
    expect(result.alsoFound.map((b) => b.slug)).toEqual(["ipe-branco-da-ponte"]);

    const box = await getBox("caixa-do-ipe-amarelo", sabia);
    expect(box.viewer.found).toBe(true);
    expect(box.viewer.wishlisted).toBe(false);
    expect(box.findCount).toBe(13);
    expect(box.logs[0]!.author.trailName).toBe("Sabiá Curioso");

    // Finding the parent box unlocks the bonus clue.
    expect((await getBox("bonus-do-buriti", sabia)).clueLocked).toBeNull();

    const book = await getLogbook(sabia, false);
    expect(book.finds.map((f) => f.slug)).toEqual(
      expect.arrayContaining(["caixa-do-ipe-amarelo", "ipe-branco-da-ponte"]),
    );
  });

  it("rejects duplicate finds, own boxes and impossible dates", async () => {
    const sabia = await userByName("Sabiá Curioso");
    await expect(createLog("caixa-do-ipe-amarelo", find(), sabia)).rejects.toMatchObject({
      status: 409,
    });
    await expect(createLog("caixa-da-nascente", find(), sabia)).rejects.toMatchObject({
      status: 403,
    });
    await expect(
      createLog("caixa-do-pequi", find(), await userByName("Tatu Viajante")),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      createLog("caixa-da-cachoeira", find({ foundOn: "2999-01-01" }), sabia),
    ).rejects.toMatchObject({ status: 422 });
    await expect(
      createLog("caixa-da-cachoeira", find({ foundOn: "2020-01-01" }), sabia),
    ).rejects.toMatchObject({ status: 422 });
  });

  it("refuses to log a box the person cannot open", async () => {
    const owner = await userByName("Coruja Andarilha");
    const box = await createBox(boxSchema.parse(boxInput({ name: "Clube Fechado" })), owner);
    await db.update(boxes).set({ visibility: "clube" }).where(eq(boxes.slug, box.slug));
    await expect(
      createLog(box.slug, find(), await userByName("Seriema Azul")),
    ).rejects.toMatchObject({ status: 404 });
  });

  it("turns two simultaneous finds into one find and a conflict", async () => {
    const owner = await userByName("Coruja Andarilha");
    const box = await createBox(boxSchema.parse(boxInput({ name: "Corrida Paralela" })), owner);
    const finder = await userByName("Seriema Azul");
    const results = await Promise.allSettled([
      createLog(box.slug, find(), finder),
      createLog(box.slug, find(), finder),
    ]);
    const rejected = results.filter((r) => r.status === "rejected");
    expect(rejected).toHaveLength(1);
    expect((rejected[0] as PromiseRejectedResult).reason).toMatchObject({ status: 409 });
  });

  it("allows repeated attempts and never stores their vote", async () => {
    const sabia = await userByName("Sabiá Curioso");
    const attempt = logSchema.parse({
      kind: "tentativa",
      foundOn: todayInBrazil(),
      rating: 1,
      message: "Nada ainda.",
    });
    await createLog("caixa-da-cachoeira", attempt, sabia);
    await createLog("caixa-da-cachoeira", attempt, sabia);
    const box = await getBox("caixa-da-cachoeira", sabia);
    expect(box.attemptCount).toBe(2);
    expect(box.ratingCount).toBe(0);
    expect(box.viewer.found).toBe(false);
  });

  it("hides owner-only messages from everyone else", async () => {
    const tatu = await userByName("Tatu Viajante");
    await createLog(
      "caixa-da-cachoeira",
      find({ message: "A tampa está rachada.", messageVisibility: "dono" }),
      tatu,
    );
    const asVisitor = await getBox("caixa-da-cachoeira", null);
    const hidden = asVisitor.logs.find((l) => l.author.trailName === "Tatu Viajante")!;
    expect(hidden.message).toBeNull();
    expect(hidden.messageHidden).toBe(true);
    const asOwner = await getBox("caixa-da-cachoeira", await userByName("Ema Veloz"));
    expect(asOwner.logs.find((l) => l.author.trailName === "Tatu Viajante")!.message).toMatch(
      /rachada/,
    );
  });
});
