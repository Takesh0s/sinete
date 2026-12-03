import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { LogbookView } from "@/components/LogbookView";
import { Stamp } from "@/components/Stamp";
import { getCurrentUser } from "@/lib/auth/session";
import { getUserBySlug } from "@/server/users";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ aba?: string; p?: string; ordem?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const owner = await getUserBySlug((await params).slug);
  return { title: owner ? `Livro de ${owner.trailName}` : "Livro de registro" };
}

export default async function PublicLogbookPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const [owner, viewer] = await Promise.all([getUserBySlug(slug), getCurrentUser()]);
  if (!owner) notFound();
  if (viewer?.id === owner.id) redirect("/livro");

  if (!owner.logbookPublic) {
    return (
      <div className="container page">
        <div className="empty" style={{ marginBlock: 48 }}>
          <Stamp color={owner.stampColor} glyph={owner.stampGlyph} size={96} />
          <h1 className="h2" style={{ color: "var(--text-primary)" }}>
            {owner.trailName}
          </h1>
          <p>Este livro de registro é particular.</p>
        </div>
      </div>
    );
  }
  return (
    <LogbookView
      owner={owner}
      isOwner={false}
      basePath={`/u/${owner.slug}`}
      search={await searchParams}
    />
  );
}
