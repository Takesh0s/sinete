import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { formatDate, todayInBrazil } from "@/lib/format";
import { safeNext } from "@/lib/redirect";
import { RegisterForm } from "./RegisterForm";
import "@/styles/pages/auth.css";

export const metadata: Metadata = { title: "Criar conta" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = safeNext((await searchParams).next, "/explorar");
  if (await getCurrentUser()) redirect(next);
  return (
    <div className="container page">
      <RegisterForm next={next} today={formatDate(todayInBrazil())} />
    </div>
  );
}
