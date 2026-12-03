"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/Button";
import { Field, TextArea } from "@/components/Field";
import { Icon } from "@/components/Icon";
import { Stamp } from "@/components/Stamp";
import { type ApiClientError, api } from "@/lib/client-api";
import {
  BOX_CONDITIONS,
  BOX_CONDITION_LABEL,
  type BoxCondition,
  type StampColor,
} from "@/lib/domain";
import { formatDate } from "@/lib/format";

interface Props {
  box: {
    slug: string;
    name: string;
    place: string | null;
    stampColor: StampColor;
    stampGlyph: string;
  };
  me: { trailName: string; cityLabel: string; stampColor: StampColor; stampGlyph: string };
  siblings: { slug: string; label: string }[];
  seriesName: string | null;
  today: string;
}

type Kind = "achado" | "tentativa";
type Phase = "resultado" | "registro" | "pronto";

const CHECKLIST = [
  "Fechei bem os saquinhos e a tampa",
  "Reescondi a caixa como encontrei (ou melhor)",
  "Ninguém viu o esconderijo",
];

function Stepper({ phase }: { phase: Phase }) {
  const steps: [string, Phase[]][] = [
    ["Resultado", ["registro", "pronto"]],
    ["Carimbos", ["pronto"]],
    ["Registro", []],
  ];
  const activeIndex = phase === "resultado" ? 0 : phase === "registro" ? 1 : 3;
  return (
    <ol className="stepper" aria-label="Etapas">
      {steps.map(([label, doneWhen], i) => {
        const done = doneWhen.includes(phase) || phase === "pronto";
        const active = i === activeIndex;
        return (
          <li
            key={label}
            className={done || active ? "stepper__step is-reached" : "stepper__step"}
            aria-current={active ? "step" : undefined}
          >
            <span
              className={`num-circle ${done ? "num-circle--done" : active ? "num-circle--active" : ""}`}
            >
              {done ? <Icon name="check" size={14} /> : i + 1}
            </span>
            <span>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function SinetarForm({ box, me, siblings, seriesName, today }: Props) {
  const [phase, setPhase] = useState<Phase>("resultado");
  const [kind, setKind] = useState<Kind>("achado");
  const [foundOn, setFoundOn] = useState(today);
  const [condition, setCondition] = useState<BoxCondition>("otimo");
  const [rating, setRating] = useState(0);
  const [visibility, setVisibility] = useState<"todos" | "dono">("todos");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [alsoFound, setAlsoFound] = useState<string[]>([]);

  const isFind = kind === "achado";

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setErrors({});
    setMessage(null);
    try {
      const result = await api<{ alsoFound: { slug: string; name: string }[] }>(
        "POST",
        `/boxes/${box.slug}/logs`,
        {
          kind,
          foundOn,
          condition: isFind ? condition : null,
          rating: isFind && rating ? rating : null,
          message: data.get("message"),
          messageVisibility: visibility,
          alsoFound: isFind ? data.getAll("alsoFound") : [],
        },
      );
      setAlsoFound(result.alsoFound.map((b) => b.name));
      setPhase("pronto");
      window.scrollTo({ top: 0 });
    } catch (err) {
      const e2 = err as ApiClientError;
      setErrors(e2.fields ?? {});
      setMessage(e2.message);
    } finally {
      setBusy(false);
    }
  }

  const spread = (
    <div className={phase === "pronto" ? "spread is-stamped" : "spread"}>
      <div className="spread__page">
        <p className="mono-s brand">No livro da caixa</p>
        <p className="small muted">Seu carimbo de assinatura</p>
        <div className="spread__body">
          <Stamp color={me.stampColor} glyph={me.stampGlyph} size={104} rotate={-6} />
          <p className="signature">
            {me.trailName}
            <br />
            {me.cityLabel}
            <br />
            {formatDate(foundOn)}
          </p>
        </div>
      </div>
      <div className="spread__page spread__page--ruled">
        <p className="mono-s brand">No meu livro</p>
        <p className="small muted">Carimbo da caixa</p>
        <div className="spread__body">
          <p className="signature">
            {box.name}
            {box.place && (
              <>
                <br />
                {box.place}
              </>
            )}
          </p>
          <Stamp color={box.stampColor} glyph={box.stampGlyph} size={104} rotate={6} />
        </div>
      </div>
    </div>
  );

  if (phase === "pronto") {
    return (
      <div className="sinetar">
        <Stepper phase={phase} />
        <header className="stack" style={{ "--gap": "8px" } as React.CSSProperties}>
          <h1 className="h1">{isFind ? "Sinetada!" : "Tentativa registrada"}</h1>
          <p className="body-l muted">
            {isFind
              ? `${box.name} agora está no seu livro de registro.`
              : "Faz parte do jogo. Seu registro ajuda o dono a saber como anda a caixa — e você pode voltar quando quiser."}
          </p>
        </header>
        {isFind && spread}
        {alsoFound.length > 0 && (
          <p className="note note--ok">
            <Icon name="serie" />
            <span>Também registramos da mesma série: {alsoFound.join(", ")}.</span>
          </p>
        )}
        <div className="wrap">
          <ButtonLink href="/livro" icon="livro">
            Ver meu livro
          </ButtonLink>
          <ButtonLink href={`/caixa/${box.slug}`} variant="secondary">
            Voltar para a caixa
          </ButtonLink>
        </div>
      </div>
    );
  }

  if (phase === "resultado") {
    return (
      <div className="sinetar">
        <Link href={`/caixa/${box.slug}`} className="small muted row only-desktop">
          <Icon name="seta-esquerda" size={14} /> Voltar para {box.name}
        </Link>
        <Stepper phase={phase} />
        <header className="stack" style={{ "--gap": "8px" } as React.CSSProperties}>
          <h1 className="h1">Como foi a busca?</h1>
          <p className="body-l muted">
            Achados e tentativas ficam separados no seu livro. Tentar e não achar também conta
            história.
          </p>
        </header>
        <div className="result-options" role="radiogroup" aria-label="Resultado da busca">
          {(
            [
              [
                "achado",
                "carimbo",
                "Encontrei e carimbei",
                "Conta como achado (F) e o carimbo entra no seu livro.",
              ],
              [
                "tentativa",
                "misterio",
                "Procurei e não achei",
                "Fica como tentativa. O dono é avisado pelo registro.",
              ],
            ] as const
          ).map(([value, icon, title, text]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={kind === value}
              className={kind === value ? "result-option is-on" : "result-option"}
              onClick={() => setKind(value)}
            >
              <Icon name={icon} size={28} />
              <span className="h3">{title}</span>
              <span className="small muted">{text}</span>
            </button>
          ))}
        </div>
        <div className="action-bar">
          <ButtonLink href={`/caixa/${box.slug}`} variant="secondary">
            Voltar
          </ButtonLink>
          <Button icon="seta-direita" onClick={() => setPhase("registro")}>
            Continuar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form className="sinetar" onSubmit={submit} noValidate>
      <Stepper phase={phase} />
      <header className="stack" style={{ "--gap": "8px" } as React.CSSProperties}>
        <h1 className="h1">
          {isFind ? "Sinetar a " : "Tentativa na "}
          {box.name}
        </h1>
        <p className="body-l muted">
          {isFind
            ? "O registro é duplo: seu carimbo fica no livro da caixa, e o carimbo da caixa vai para o seu livro. Aqui você guarda a versão digital dos dois."
            : "Conte o que aconteceu, sem revelar o esconderijo. Isso ajuda o dono a conferir se a caixa continua lá."}
        </p>
      </header>

      {isFind && spread}

      <section
        className="panel panel--soft stack"
        style={{ "--gap": "24px" } as React.CSSProperties}
      >
        <h2 className="h2">Seu registro</h2>

        <p className={isFind ? "note note--ok" : "note note--sunken"}>
          <Icon name={isFind ? "check" : "misterio"} />
          <span className="grow">
            <span className="muted">Resultado: </span>
            <strong>
              {isFind
                ? "Encontrei e carimbei · conta como achado (F)"
                : "Procurei e não achei · conta como tentativa"}
            </strong>
          </span>
          <button type="button" className="small brand" onClick={() => setPhase("resultado")}>
            Alterar
          </button>
        </p>

        {message && !Object.keys(errors).length && (
          <p className="note note--error" role="alert">
            <Icon name="alerta" /> {message}
          </p>
        )}

        <div className="stack" style={{ "--gap": "8px" } as React.CSSProperties}>
          <Field
            label={isFind ? "Data do achado" : "Data da tentativa"}
            name="foundOn"
            type="date"
            value={foundOn}
            max={today}
            onChange={(e) => setFoundOn(e.target.value)}
            help={isFind ? "Quando você encontrou a caixa" : "Quando você procurou"}
            error={errors.foundOn}
            required
          />
          <p className="small muted">
            Menores de 16 anos: vá sempre com alguém de 16 anos ou mais, como um responsável ou
            conselheiro.
          </p>
        </div>

        {isFind && (
          <>
            <fieldset className="stack" style={{ "--gap": "10px" } as React.CSSProperties}>
              <legend className="label">Como estava a caixa?</legend>
              <div className="wrap" style={{ marginTop: 10 }}>
                {BOX_CONDITIONS.map((c) => (
                  <label key={c} className="chip">
                    <input
                      type="radio"
                      name="condition"
                      checked={condition === c}
                      onChange={() => setCondition(c)}
                    />
                    {BOX_CONDITION_LABEL[c]}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="stack" style={{ "--gap": "10px" } as React.CSSProperties}>
              <legend className="label">Sua avaliação</legend>
              <div
                className="wrap"
                style={{ marginTop: 10, "--gap": "12px" } as React.CSSProperties}
              >
                <span className="rating" role="radiogroup" aria-label="Nota de 1 a 5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={rating === n}
                      aria-label={`${n} ${n === 1 ? "estrela" : "estrelas"}`}
                      className={n <= rating ? "rating__star is-on" : "rating__star"}
                      onClick={() => setRating(rating === n ? 0 : n)}
                    >
                      <Icon name="estrela" size={28} />
                    </button>
                  ))}
                </span>
                <span className="small muted row">
                  <Icon name="cadeado" size={14} /> Seu voto não é mostrado para ninguém. Ele ajuda
                  a escolher o Lacre de Ouro.
                </span>
              </div>
            </fieldset>

            {siblings.length > 0 && (
              <fieldset className="series-check">
                <legend className="strong row">
                  <Icon name="serie" /> Achou outras caixas da série {seriesName} no mesmo dia?
                </legend>
                {siblings.map((s) => (
                  <label key={s.slug} className="check">
                    <input type="checkbox" name="alsoFound" value={s.slug} />
                    <span>{s.label}</span>
                  </label>
                ))}
              </fieldset>
            )}
          </>
        )}

        <TextArea
          label="Mensagem para o dono"
          name="message"
          placeholder={
            isFind
              ? "Conte como foi a busca, sem revelar o esconderijo"
              : "Até onde você chegou? O que não bateu com a pista?"
          }
          help="Evite spoilers: não descreva o local exato"
          error={errors.message}
          maxLength={600}
        />

        <div className="wrap">
          <span className="small muted">Quem pode ler a mensagem:</span>
          <label className="chip">
            <input
              type="radio"
              name="visibility"
              checked={visibility === "todos"}
              onChange={() => setVisibility("todos")}
            />
            Todos
          </label>
          <label className="chip">
            <input
              type="radio"
              name="visibility"
              checked={visibility === "dono"}
              onChange={() => setVisibility("dono")}
            />
            <Icon name="cadeado" size={14} /> Só o dono da caixa
          </label>
        </div>

        {isFind && (
          <fieldset className="trail-check">
            <legend className="mono-s ok">Antes de sair da trilha</legend>
            {CHECKLIST.map((item) => (
              <label key={item} className="check">
                <input type="checkbox" />
                <span>{item}</span>
              </label>
            ))}
          </fieldset>
        )}
      </section>

      <div className="action-bar">
        <Button variant="secondary" onClick={() => setPhase("resultado")}>
          Voltar
        </Button>
        <Button type="submit" icon={isFind ? "carimbo" : "check"} disabled={busy}>
          {busy ? "Registrando…" : isFind ? "Confirmar e sinetar" : "Registrar tentativa"}
        </Button>
      </div>
    </form>
  );
}
