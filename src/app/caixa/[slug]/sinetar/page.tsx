import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { AppError } from "@/lib/errors";
import { todayInBrazil } from "@/lib/format";
import { getBox } from "@/server/boxes";
import { SinetarForm } from "./SinetarForm";
import "@/styles/pages/log-flow.css";

export const metadata: Metadata = { title: "Sinetar caixa" };

export default async function SinetarPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/entrar?next=${encodeURIComponent(`/caixa/${slug}/sinetar`)}`);

  const box = await getBox(slug, user).catch((err) => {
    if (err instanceof AppError && err.status === 404) notFound();
    throw err;
  });
  // Nothing to register: own box, draft, or already found.
  if (box.viewer.isOwner || box.viewer.found || box.isDraft) redirect(`/caixa/${slug}`);

  return (
    <div className="container page">
      <SinetarForm
        box={{
          slug: box.slug,
          name: box.name,
          place: box.placeName,
          stampColor: box.stampColor,
          stampGlyph: box.stampGlyph,
        }}
        me={{
          trailName: user.trailName,
          cityLabel: user.state ? `${user.city}, ${user.state}` : user.city,
          stampColor: user.stampColor,
          stampGlyph: user.stampGlyph,
        }}
        siblings={box.seriesBoxes
          .filter((s) => !s.current && !s.foundByViewer)
          .map((s) => ({
            slug: s.slug,
            label: `${s.index}/${box.series?.total ?? 5} · ${s.name}`,
          }))}
        seriesName={box.series?.name ?? null}
        today={todayInBrazil()}
      />
    </div>
  );
}
