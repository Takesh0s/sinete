"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { Icon } from "@/components/Icon";
import { Stamp } from "@/components/Stamp";
import { type ApiClientError, api } from "@/lib/client-api";
import { PASSWORD_MIN_LENGTH } from "@/lib/validation/auth";

const NEXT_STEPS = [
  ["Crie a conta", "Nome de trilha, e-mail e cidade. Leva um minuto."],
  ["Faça seu carimbo", "Esculpa um carimbo de assinatura — o guia em Aprenda mostra como."],
  ["Ache sua primeira caixa", "Comece pelas caixas “Passeio” perto de você e com nota alta."],
];

export function RegisterForm({ next, today }: { next: string; today: string }) {
  const router = useRouter();
  const [trailName, setTrailName] = useState("");
  const [city, setCity] = useState("");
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
      await api("POST", "/auth/register", {
        trailName: data.get("trailName"),
        email: data.get("email"),
        password: data.get("password"),
        city: data.get("city"),
        clubName: data.get("clubName"),
        acceptTerms: data.get("acceptTerms") === "on",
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
    <div className="auth">
      <form className="panel panel--lift auth__form" onSubmit={submit} noValidate>
        <header className="stack" style={{ "--gap": "8px" } as React.CSSProperties}>
          <p className="eyebrow">Criar conta</p>
          <h1 className="h1">Escolha seu nome de trilha</h1>
          <p className="muted">
            É gratuito. Você só precisa de conta para sinetar caixas, plantar as suas e participar
            de encontros — as pistas são abertas para todos.
          </p>
        </header>

        {message && !Object.keys(errors).length && (
          <p className="note note--error" role="alert">
            <Icon name="alerta" /> {message}
          </p>
        )}

        <Field
          label="Nome de trilha"
          name="trailName"
          placeholder="Ex.: Sabiá Curioso"
          help="Único e público. É como você assina os livros das caixas."
          error={errors.trailName}
          value={trailName}
          onChange={(e) => setTrailName(e.target.value)}
          autoComplete="nickname"
          maxLength={40}
          required
        />
        <Field
          label="E-mail"
          name="email"
          type="email"
          placeholder="voce@email.com"
          help="Nunca aparece no site."
          error={errors.email}
          autoComplete="email"
          required
        />
        <Field
          label="Senha"
          name="password"
          type="password"
          placeholder={`Mínimo de ${PASSWORD_MIN_LENGTH} caracteres`}
          help="Uma frase curta que só você conheça funciona bem."
          error={errors.password}
          autoComplete="new-password"
          required
        />
        <div className="auth__pair">
          <Field
            label="Cidade"
            name="city"
            placeholder="Ex.: Brasília, DF"
            help="Para mostrar caixas perto de você"
            error={errors.city}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            autoComplete="address-level2"
            required
          />
          <Field
            label="Clube (opcional)"
            name="clubName"
            placeholder="Ex.: Clube Ipê do Cerrado"
            help="Aparece no seu livro de registro se ele for público"
            error={errors.clubName}
          />
        </div>

        <div className="stack" style={{ "--gap": "6px" } as React.CSSProperties}>
          <label className="check">
            <input type="checkbox" name="acceptTerms" />
            <span>
              Li e aceito o código de conduta e os termos de uso, e li a{" "}
              <Link href="/privacidade" className="link">
                política de privacidade
              </Link>
            </span>
          </label>
          {errors.acceptTerms && (
            <p className="field__help field__help--error" role="alert">
              {errors.acceptTerms}
            </p>
          )}
        </div>

        <p className="note">
          <Icon name="grupo" />
          <span>
            Menor de 16 anos? A conta é criada junto com um responsável ou pelo painel do clube, e
            as buscas são sempre feitas com alguém de 16 anos ou mais.
          </span>
        </p>

        <Button type="submit" icon="seta-direita" block disabled={busy}>
          {busy ? "Criando…" : "Criar minha conta"}
        </Button>
        <p className="small muted" style={{ textAlign: "center" }}>
          Já tem conta?{" "}
          <Link href={`/entrar?next=${encodeURIComponent(next)}`} className="link">
            Entrar
          </Link>
        </p>
      </form>

      <aside className="auth__side">
        <p className="mono-s muted">Como vai ficar no livro da caixa</p>
        <div className="book-page book-page--ruled auth__preview">
          <Stamp color="tinta" glyph="passos" size={104} rotate={-4} />
          <p className="signature">
            {trailName.trim() || "Sabiá Curioso"}
            <br />
            {city.trim() || "Brasília, DF"}
            <br />
            {today}
          </p>
        </div>
        <ol className="auth__steps">
          {NEXT_STEPS.map(([title, text], i) => (
            <li key={title}>
              <span className="auth__n">{i + 1}</span>
              <div>
                <p className="h3">{title}</p>
                <p className="muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}
