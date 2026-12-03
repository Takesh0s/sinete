import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LogbookView } from "@/components/LogbookView";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Meu livro" };

export default async function MyLogbookPage({
  searchParams,
}: {
  searchParams: Promise<{ aba?: string; p?: string; ordem?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar?next=/livro");
  return <LogbookView owner={user} isOwner basePath="/livro" search={await searchParams} />;
}
