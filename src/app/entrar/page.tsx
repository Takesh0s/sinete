import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { signupsOpen } from "@/lib/features";
import { safeNext } from "@/lib/redirect";
import { LoginForm } from "./LoginForm";
import "@/styles/pages/auth.css";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = safeNext((await searchParams).next, "/livro");
  if (await getCurrentUser()) redirect(next);
  return (
    <div className="container page">
      <LoginForm next={next} signupsOpen={signupsOpen()} />
    </div>
  );
}
