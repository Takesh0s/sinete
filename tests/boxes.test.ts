import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { db } from "@/db";
import { boxes, type User } from "@/db/schema";
import { boxSchema } from "@/lib/validation/boxes";
import {
  createBox,
  getBox,
  getBoxForEditing,
  listBoxes,
  setWishlisted,
  updateBox,
} from "@/server/boxes";
import { todayInBrazil } from "@/lib/format";
import { logSchema } from "@/lib/validation/logs";
import { getLogbook } from "@/server/logbook";
import { createLog } from "@/server/logs";
import { getSiteStats } from "@/server/stats";
import { boxInput, filters, userByName } from "./helpers";

/** Club-only boxes cannot be planted through the API yet, so tests set the visibility directly. */
async function clubOnlyBox(owner: User, name: string) {
  const box = await createBox(boxSchema.parse(boxInput({ name })), owner);
  await db.update(boxes).set({ visibility: "clube" }).where(eq(boxes.slug, box.slug));
  return box;
}

describe("explore", () => {
  it("lists only published boxes and measures distance from the searched city", async () => {
    const list = await listBoxes(filters({ q: "brasilia", limite: "60" }), null);
    expect(list.matchedCity).toBe("Brasília, DF");
    expect(list.total).toBe(list.items.length);
    expect(list.items.some((b) => b.name === "Caixa do Pequi")).toBe(false); // draft
    expect(list.items.every((b) => !b.isDraft)).toBe(true);
    const ipe = list.items.find((b) => b.slug === "caixa-do-ipe-amarelo")!;
    expect(ipe.locationLabel).toMatch(/km daqui$/);
    expect(ipe.findCount).toBe(12);
    expect(ipe.avgRating).toBe(4.6);
    expect(ipe.goldSeal).toBe(true);
  });

  it("never reveals the location of mystery, bonus and carona boxes", async () => {
    const list = await listBoxes(filters({ limite: "60" }), await userByName("Sabiá Curioso"));
    for (const box of list.items.filter((b) => ["misterio", "bonus", "carona"].includes(b.type))) {
      expect(box.marker).toBeNull();
      expect(box.distanceKm).toBeNull();
      expect(box.locationLabel).not.toMatch(/Paranoá|Parque da Cidade/);
    }
    // Searching by the secret place must not find the box either.
    const leak = await listBoxes(filters({ q: "Paranoá" }), null);
    expect(leak.items).toHaveLength(0);
  });

  it("applies type, difficulty, attribute and gold seal filters", async () => {
    const micro = await listBoxes(filters({ tipo: "microbox,misterio" }), null);
    expect(micro.items.map((b) => b.type).sort()).toEqual(["microbox", "misterio"]);

    const hard = await listBoxes(filters({ dif: "dificil", limite: "60" }), null);
    expect(hard.items.length).toBeGreaterThan(0);
    expect(hard.items.every((b) => b.difficulty >= 4)).toBe(true);

    const accessible = await listBoxes(filters({ attr: "acessivel", limite: "60" }), null);
    expect(accessible.items.map((b) => b.slug)).toContain("pequeno-grande-segredo");
    expect(accessible.items.map((b) => b.slug)).not.toContain("caixa-do-ipe-amarelo");

    const gold = await listBoxes(filters({ ouro: "1", limite: "60" }), null);
    expect(gold.items.length).toBeGreaterThan(0);
    expect(gold.items.every((b) => b.goldSeal)).toBe(true);
  });

  it("hides boxes already found and respects the distance radius", async () => {
    const sabia = await userByName("Sabiá Curioso");
    const all = await listBoxes(filters({ limite: "60" }), sabia);
    expect(all.items.find((b) => b.slug === "o-guardiao-do-lago")!.foundByViewer).toBe(true);
    const fresh = await listBoxes(filters({ semAchadas: "1", limite: "60" }), sabia);
    expect(fresh.items.some((b) => b.foundByViewer)).toBe(false);

    const near = await listBoxes(filters({ km: "50", limite: "60" }), sabia);
    expect(near.items.some((b) => b.slug === "segredo-do-ibirapuera")).toBe(false);
    const sorted = near.items.map((b) => b.distanceKm).filter((d): d is number => d != null);
    expect(sorted).toEqual([...sorted].sort((a, b) => a - b));
  });

  it("ignores invalid query parameters instead of failing", async () => {
    const list = await listBoxes(
      filters({ tipo: "x'; drop table boxes;--", ordem: "nada", km: "abc" }),
      null,
    );
    expect(list.items.length).toBeGreaterThan(0);
  });
});

describe("box detail", () => {
  it("returns clue, logs and series without exposing anyone's vote", async () => {
    const box = await getBox("caixa-do-ipe-amarelo", null);
    expect(box.steps).toHaveLength(4);
    expect(box.hint).toMatch(/cadeira/);
    expect(box.attemptCount).toBe(1);
    expect(box.seriesBoxes.map((s) => s.index)).toEqual([1, 2, 3, 4, 5]);
    expect(JSON.stringify(box.logs)).not.toMatch(/rating/);
    expect(box.viewer).toEqual({
      isOwner: false,
      found: false,
      wishlisted: false,
      loggedIn: false,
    });
  });

  it("locks a bonus clue until the parent box is found", async () => {
    const sabia = await userByName("Sabiá Curioso");
    const locked = await getBox("bonus-do-buriti", sabia);
    expect(locked.clueLocked?.parent?.slug).toBe("caixa-do-ipe-amarelo");
    expect(locked.steps).toHaveLength(0);
    expect(locked.intro).toBeNull();
    expect(locked.hint).toBeNull();
    expect(locked.placeName).toBeNull();

    const tatu = await userByName("Tatu Viajante"); // has found the parent box
    const open = await getBox("bonus-do-buriti", tatu);
    expect(open.clueLocked).toBeNull();
    expect(open.steps.length).toBeGreaterThan(0);
  });

  it("shows drafts only to their owner", async () => {
    await expect(getBox("caixa-do-pequi", null)).rejects.toMatchObject({ status: 404 });
    await expect(getBox("caixa-do-pequi", await userByName("Tatu Viajante"))).rejects.toMatchObject(
      { status: 404 },
    );
    const mine = await getBox("caixa-do-pequi", await userByName("Sabiá Curioso"));
    expect(mine.isDraft).toBe(true);
    expect(mine.viewer.isOwner).toBe(true);
  });
});

describe("planting", () => {
  it("publishes with a unique slug and stores only an approximate position", async () => {
    const sabia = await userByName("Sabiá Curioso");
    const input = boxSchema.parse(boxInput({ approxLat: -15.793912345, approxLng: -47.882798765 }));
    const first = await createBox(input, sabia);
    const second = await createBox(input, sabia);
    expect(first.slug).toBe("caixa-de-teste");
    expect(second.slug).toBe("caixa-de-teste-2");

    const box = await getBox(first.slug, null);
    expect(box.marker).toEqual({ lat: -15.79, lng: -47.88 });
    expect(box.plantedOn).not.toBeNull();
  });

  it("never stores more than the city center for a mystery box", async () => {
    const sabia = await userByName("Sabiá Curioso");
    const { slug } = await createBox(
      boxSchema.parse(
        boxInput({ name: "Enigma de Teste", type: "misterio", approxLat: -15.9, approxLng: -47.7 }),
      ),
      sabia,
    );
    const stored = await getBoxForEditing(slug, sabia);
    expect(stored!.box.approxLat).toBeCloseTo(-15.7939, 3);
    expect((await getBox(slug, null)).marker).toBeNull();
  });

  it("saves a draft without steps but refuses to publish without a clue", async () => {
    const sabia = await userByName("Sabiá Curioso");
    const draft = await createBox(
      boxSchema.parse(boxInput({ name: "Rascunho Vazio", steps: [], publish: false })),
      sabia,
    );
    expect(draft.isDraft).toBe(true);
    await expect(
      updateBox(
        draft.slug,
        boxSchema.parse(boxInput({ name: "Rascunho Vazio", steps: [], publish: true })),
        sabia,
      ),
    ).rejects.toMatchObject({ status: 422 });
    const published = await updateBox(
      draft.slug,
      boxSchema.parse(boxInput({ name: "Rascunho Vazio" })),
      sabia,
    );
    expect(published.isDraft).toBe(false);
    expect((await getBox(draft.slug, null)).steps).toHaveLength(1);
  });

  it("lets only the owner edit and requires an own parent box for bonuses", async () => {
    const tatu = await userByName("Tatu Viajante");
    await expect(
      updateBox("caixa-da-nascente", boxSchema.parse(boxInput()), tatu),
    ).rejects.toMatchObject({ status: 403 });
    await expect(
      createBox(
        boxSchema.parse(
          boxInput({ name: "Bônus Alheio", type: "bonus", parentBoxSlug: "caixa-do-ipe-amarelo" }),
        ),
        tatu,
      ),
    ).rejects.toMatchObject({ status: 422 });
  });

  it("keeps word-of-mouth boxes out of search and club boxes to their owner", async () => {
    const sabia = await userByName("Sabiá Curioso");
    const secret = await createBox(
      boxSchema.parse(boxInput({ name: "Boca a Boca", visibility: "boca_a_boca" })),
      sabia,
    );
    const club = await clubOnlyBox(sabia, "Só do Clube");
    const publicList = await listBoxes(filters({ limite: "60" }), null);
    expect(publicList.items.map((b) => b.slug)).not.toContain(secret.slug);
    expect(publicList.items.map((b) => b.slug)).not.toContain(club.slug);
    expect((await getBox(secret.slug, null)).name).toBe("Boca a Boca"); // anyone with the link can open it
    expect((await getBox(club.slug, sabia)).name).toBe("Só do Clube");
    // Club membership is self-declared, so typing the same club name must not open the box.
    const sameClubName = { ...(await userByName("Tatu Viajante")), clubName: sabia.clubName };
    await expect(getBox(club.slug, sameClubName)).rejects.toMatchObject({ status: 404 });
  });

  it("does not accept club-only visibility until membership is verified", () => {
    expect(boxSchema.safeParse(boxInput({ visibility: "clube" as "publica" })).success).toBe(false);
  });

  it("never reveals the city of a secret box through search", async () => {
    const sabia = await userByName("Sabiá Curioso");
    const mystery = await createBox(
      boxSchema.parse(
        boxInput({ name: "Enigma das Sete Pedras", type: "misterio", city: "Goiânia, GO" }),
      ),
      sabia,
    );
    const byCity = await listBoxes(filters({ q: "goiania", limite: "60" }), null);
    expect(byCity.items.map((b) => b.slug)).not.toContain(mystery.slug);
    const byText = await listBoxes(filters({ q: "goian", limite: "60" }), null);
    expect(byText.items.map((b) => b.slug)).not.toContain(mystery.slug);
    const byName = await listBoxes(filters({ q: "sete pedras" }), null);
    expect(byName.items.map((b) => b.slug)).toContain(mystery.slug);
  });

  it("lists club-only siblings of a series to their owner only", async () => {
    const sabia = await userByName("Sabiá Curioso");
    const box = await getBox("caixa-do-ipe-amarelo", sabia);
    const sibling = box.seriesBoxes.find((s) => !s.current)!;
    await db.update(boxes).set({ visibility: "clube" }).where(eq(boxes.slug, sibling.slug));
    const owner = await userByName(box.owner.trailName);
    expect((await getBox(box.slug, null)).seriesBoxes.map((s) => s.slug)).not.toContain(
      sibling.slug,
    );
    expect((await getBox(box.slug, owner)).seriesBoxes.map((s) => s.slug)).toContain(sibling.slug);
    await db.update(boxes).set({ visibility: "publica" }).where(eq(boxes.slug, sibling.slug));
  });
});

describe("wishlist, logbook and stats", () => {
  it("adds to and removes from the wishlist", async () => {
    const sabia = await userByName("Sabiá Curioso");
    await setWishlisted("caixa-do-mirante", sabia, true);
    await setWishlisted("caixa-do-mirante", sabia, true); // idempotent
    expect((await getBox("caixa-do-mirante", sabia)).viewer.wishlisted).toBe(true);
    await setWishlisted("caixa-do-mirante", sabia, false);
    expect((await getBox("caixa-do-mirante", sabia)).viewer.wishlisted).toBe(false);
  });

  it("hides mysteries, attempts, drafts and wishlist in the public logbook", async () => {
    const sabia = await userByName("Sabiá Curioso");
    const mine = await getLogbook(sabia, false);
    expect(mine.finds.some((f) => f.type === "misterio")).toBe(true);
    expect(mine.attempts.length).toBeGreaterThan(0);
    expect(mine.planted.some((p) => p.isDraft)).toBe(true);

    const pub = await getLogbook(sabia, true);
    expect(pub.finds.some((f) => f.type === "misterio")).toBe(false);
    expect(pub.attempts).toHaveLength(0);
    expect(pub.planted.some((p) => p.isDraft)).toBe(false);
    expect(pub.wishlist).toHaveLength(0);
  });

  it("lists only public boxes in someone else's view of a logbook", async () => {
    const sabia = await userByName("Sabiá Curioso");
    const finder = await userByName("Tatu Viajante");
    const box = await createBox(
      boxSchema.parse(boxInput({ name: "Achado Boca a Boca", visibility: "boca_a_boca" })),
      sabia,
    );
    await createLog(
      box.slug,
      logSchema.parse({ kind: "achado", foundOn: todayInBrazil() }),
      finder,
    );
    expect((await getLogbook(finder, false)).finds.map((f) => f.slug)).toContain(box.slug);
    expect((await getLogbook(finder, true)).finds.map((f) => f.slug)).not.toContain(box.slug);
  });

  it("computes site stats from the database", async () => {
    const stats = await getSiteStats();
    expect(stats.boxes).toBeGreaterThanOrEqual(20);
    expect(stats.states).toBe(3);
    expect(stats.finds).toBeGreaterThan(40);
  });
});
