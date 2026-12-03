import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { ATTRIBUTES, PLANTABLE_TYPES, type Attribute } from "@/lib/domain";
import { getBoxForEditing, listBoxesByOwner } from "@/server/boxes";
import { PlantWizard, type WizardState, type WizardStep } from "./PlantWizard";
import "@/styles/pages/plant.css";

export const metadata: Metadata = { title: "Plantar caixa" };

export default async function PlantPage({
  searchParams,
}: {
  searchParams: Promise<{ caixa?: string }>;
}) {
  const { caixa } = await searchParams;
  const user = await getCurrentUser();
  if (!user)
    redirect(`/entrar?next=${encodeURIComponent(caixa ? `/plantar?caixa=${caixa}` : "/plantar")}`);

  const own = await listBoxesByOwner(user, false);
  const ownBoxes = own
    .filter((b) => b.type !== "bonus" && b.slug !== caixa)
    .map((b) => ({ slug: b.slug, name: b.name }));

  let initial: WizardState = {
    name: "",
    type: "tradicional",
    visibility: "publica",
    placeName: "",
    city: user.state ? `${user.city}, ${user.state}` : user.city,
    approxLat: null,
    approxLng: null,
    hikeType: "passeio",
    distanceKm: "",
    durationMin: "",
    difficulty: 2,
    terrain: 2,
    size: "",
    stampColor: "lacre",
    stampGlyph: "bussola",
    stampOrigin: "mao",
    attributes: [],
    intro: "",
    hint: "",
    parentBoxSlug: "",
    steps: [{ id: "s1", kind: "marco", text: "", fromLandmark: "", paces: "", bearing: "" }],
  };
  let alreadyPublished = false;

  if (caixa) {
    const existing = await getBoxForEditing(caixa, user);
    if (!existing) notFound();
    const { box, steps, parentBoxSlug } = existing;
    // Series and caronas are created by their own flows; they are edited as traditional boxes here.
    const type = (PLANTABLE_TYPES as readonly string[]).includes(box.type)
      ? (box.type as WizardState["type"])
      : "tradicional";
    alreadyPublished = box.publishedAt != null;
    initial = {
      name: box.name,
      type,
      // "Só meu clube" is not offered until club membership is verified; boca a boca keeps
      // such a box out of every listing.
      visibility: box.visibility === "clube" ? "boca_a_boca" : box.visibility,
      placeName: box.placeName,
      city: box.state ? `${box.city}, ${box.state}` : box.city,
      approxLat: null,
      approxLng: null,
      hikeType: box.hikeType,
      distanceKm: box.distanceKm != null ? String(box.distanceKm).replace(".", ",") : "",
      durationMin: box.durationMin != null ? String(box.durationMin) : "",
      difficulty: box.difficulty,
      terrain: box.terrain,
      size: box.size ?? "",
      stampColor: box.stampColor,
      stampGlyph: box.stampGlyph,
      stampOrigin: box.stampOrigin,
      attributes: box.attributes.filter((a): a is Attribute =>
        (ATTRIBUTES as readonly string[]).includes(a),
      ),
      intro: box.intro ?? "",
      hint: box.hint ?? "",
      parentBoxSlug: parentBoxSlug ?? "",
      steps: (steps.length
        ? steps
        : [
            {
              id: "s1",
              kind: "marco" as const,
              text: "",
              fromLandmark: null,
              paces: null,
              bearing: null,
            },
          ]
      ).map((st): WizardStep => {
        const structured =
          st.kind === "rumo"
            ? st.paces != null && st.bearing != null
            : st.kind === "passos"
              ? st.paces != null
              : true;
        return {
          id: st.id,
          // Steps written as free text stay free text, so nothing is lost when editing.
          kind: structured ? st.kind : "texto",
          text:
            st.kind === "passos" && structured
              ? st.text.replace(/^Ande \d+ passos ?/, "").replace(/\.$/, "")
              : st.kind === "rumo" && structured
                ? ""
                : st.text,
          fromLandmark: st.fromLandmark ?? "",
          paces: st.paces != null ? String(st.paces) : "",
          bearing: st.bearing != null ? String(st.bearing) : "",
        };
      }),
    };
  }

  return (
    <div className="container page">
      <PlantWizard
        key={caixa ?? "nova"}
        initial={initial}
        editingSlug={caixa ?? null}
        alreadyPublished={alreadyPublished}
        ownBoxes={ownBoxes}
      />
    </div>
  );
}
