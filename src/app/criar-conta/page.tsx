import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/Button";
import { getCurrentUser } from "@/lib/auth/session";
import { signupsOpen } from "@/lib/features";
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
      {signupsOpen() ? (
        <RegisterForm next={next} today={formatDate(todayInBrazil())} />
      ) : (
        <SignupsClosed next={next} />
      )}
    </div>
  );
}

function SignupsClosed({ next }: { next: string }) {
  return (
    <section className="panel panel--lift auth__form auth__form--narrow">
      <header className="stack" style={{ "--gap": "8px" } as React.CSSProperties}>
        <p className="eyebrow">Criar conta</p>
        <h1 className="h1">O cadastro abre em breve</h1>
      </header>
      <p>
        O Sinete ainda está em demonstração. As contas de quem tem menos de 18 anos vão precisar da
        confirmação de um responsável, e o cadastro aberto ao público só começa quando esse recurso
        estiver pronto.
      </p>
      <p className="note">
        <span>
          Já tem uma conta de teste? Entre normalmente. Quem quiser acompanhar o projeto encontra o
          código e as novidades no{" "}
          <a href="https://github.com/Takesh0s/sinete" className="link">
            GitHub
          </a>
          .
        </span>
      </p>
      <ButtonLink href={`/entrar?next=${encodeURIComponent(next)}`} icon="seta-direita" block>
        Entrar
      </ButtonLink>
      <p className="small muted" style={{ textAlign: "center" }}>
        Saiba como cuidamos dos dados na página de{" "}
        <Link href="/privacidade" className="link">
          privacidade
        </Link>
        .
      </p>
    </section>
  );
}
