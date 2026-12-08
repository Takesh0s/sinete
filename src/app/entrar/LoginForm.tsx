"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { Icon } from "@/components/Icon";
import { type ApiClientError, api } from "@/lib/client-api";

export function LoginForm({ next, signupsOpen }: { next: string; signupsOpen: boolean }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setErrors({});
    setMessage(null);
    try {
      await api("POST", "/auth/login", {
        email: data.get("email"),
        password: data.get("password"),
      });
      router.push(next);
      router.refresh();
    } catch (err) {
      const e2 = err as ApiClientError;
      setErrors(e2.fields ?? {});
      setMessage(e2.message);
      setBusy(false);
    }
  }

  return (
    <form className="panel panel--lift auth__form auth__form--narrow" onSubmit={submit} noValidate>
      <header className="stack" style={{ "--gap": "8px" } as React.CSSProperties}>
        <p className="eyebrow">Entrar</p>
        <h1 className="h1">Bem-vindo de volta à trilha</h1>
        <p className="muted">
          Entre para sinetar caixas, plantar as suas e abrir seu livro de registro.
        </p>
      </header>
      {message && !Object.keys(errors).length && (
        <p className="note note--error" role="alert">
          <Icon name="alerta" /> {message}
        </p>
      )}
      <Field
        label="E-mail"
        name="email"
        type="email"
        placeholder="voce@email.com"
        error={errors.email}
        autoComplete="email"
        required
      />
      <Field
        label="Senha"
        name="password"
        type="password"
        placeholder="Sua senha"
        error={errors.password}
        autoComplete="current-password"
        required
      />
      <Button type="submit" icon="seta-direita" block disabled={busy}>
        {busy ? "Entrando…" : "Entrar"}
      </Button>
      {signupsOpen && (
        <p className="small muted" style={{ textAlign: "center" }}>
          Ainda não tem conta?{" "}
          <Link href={`/criar-conta?next=${encodeURIComponent(next)}`} className="link">
            Criar conta
          </Link>
        </p>
      )}
    </form>
  );
}
