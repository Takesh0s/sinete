"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { TypeBadge } from "@/components/Badges";
import { Button } from "@/components/Button";
import { Field, TextArea } from "@/components/Field";
import { Icon, type IconName } from "@/components/Icon";
import { Meter } from "@/components/Meter";
import { Stamp } from "@/components/Stamp";
import { type ApiClientError, api } from "@/lib/client-api";
import {
  ATTRIBUTES,
  ATTRIBUTE_LABEL,
  BOX_TYPE_LABEL,
  HIKE_TYPES,
  HIKE_TYPE_LABEL,
  PLANTABLE_TYPES,
  STAMP_COLORS,
  STAMP_COLOR_LABEL,
  STAMP_GLYPHS,
  STAMP_ORIGINS,
  STAMP_ORIGIN_LABEL,
  STEP_KINDS,
  STEP_KIND_LABEL,
  PLANTABLE_VISIBILITIES,
  VISIBILITY_LABEL,
  type Attribute,
  type HikeType,
  type StampColor,
  type StampOrigin,
  type StepKind,
  type Visibility,
} from "@/lib/domain";
import { formatDuration, formatKm } from "@/lib/format";

export interface WizardStep {
  id: string;
  kind: StepKind;
  text: string;
  fromLandmark: string;
  paces: string;
  bearing: string;
}

export interface WizardState {
  name: string;
  type: (typeof PLANTABLE_TYPES)[number];
  visibility: (typeof PLANTABLE_VISIBILITIES)[number];
  placeName: string;
  city: string;
  approxLat: number | null;
  approxLng: number | null;
  hikeType: HikeType;
  distanceKm: string;
  durationMin: string;
  difficulty: number;
  terrain: number;
  size: string;
  stampColor: StampColor;
  stampGlyph: string;
  stampOrigin: StampOrigin;
  attributes: Attribute[];
  intro: string;
  hint: string;
  parentBoxSlug: string;
  steps: WizardStep[];
}

const STAGES = [
  ["Local", "Onde a caixa vai ficar"],
  ["Pista", "Como chegar até ela"],
  ["Carimbo", "Tipo, carimbo e atributos"],
  ["Revisão", "Conferir e publicar"],
] as const;

const HEADINGS = [
  [
    "Onde a caixa vai ficar?",
    "Diga o parque, a praça ou a trilha. O ponto exato nunca é pedido: quem acha a caixa é quem segue a pista.",
  ],
  [
    "Escreva a pista",
    "Monte a pista passo a passo. Cada passo pode ser um marco, uma contagem de passos ou um rumo de bússola.",
  ],
  [
    "O carimbo e os detalhes",
    "Escolha a impressão que representa o seu carimbo e conte para quem a caixa é indicada.",
  ],
  [
    "Confira antes de publicar",
    "É assim que a caixa vai aparecer para a comunidade. Você pode editar depois.",
  ],
] as const;

const TIPS = [
  "Use “passos”, não “paces” — e diga se é passada normal.",
  "Prefira marcos que não mudam (postes numerados, placas, pedras grandes).",
  "Esconda em locais públicos, sem cavar nem mover pedras grandes.",
  "Teste a pista com alguém que nunca foi ao local.",
];

const ATTRIBUTE_ICON: Record<Attribute, IconName> = {
  bussola: "bussola",
  acessivel: "acessivel",
  criancas: "crianca",
  pets: "pata",
};
const VISIBILITY_ICON: Partial<Record<Visibility, IconName>> = {
  boca_a_boca: "cadeado",
};

let counter = 0;
export const newStep = (kind: StepKind = "marco"): WizardStep => ({
  id: `s${Date.now().toString(36)}${counter++}`,
  kind,
  text: "",
  fromLandmark: "",
  paces: "",
  bearing: "",
});

/** Final sentence of a step, as it will be read on the trail. */
export function stepText(step: WizardStep): string {
  if (step.kind === "rumo") {
    if (!step.paces && !step.bearing && !step.fromLandmark) return "";
    return `Partindo ${step.fromLandmark.trim() || "…"}, ande ${step.paces || "…"} passos a ${step.bearing || "…"}°.`;
  }
  if (step.kind === "passos") {
    if (!step.paces && !step.text.trim()) return "";
    const rest = step.text.trim();
    return `Ande ${step.paces || "…"} passos${rest ? ` ${rest.replace(/\.$/, "")}` : ""}.`;
  }
  return step.text.trim();
}

function hikeLabel(s: WizardState): string {
  return [
    HIKE_TYPE_LABEL[s.hikeType],
    s.distanceKm ? `${formatKm(Number(s.distanceKm.replace(",", ".")) || 0)} km` : null,
    s.durationMin ? formatDuration(Number(s.durationMin) || 0) : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

function MeterInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="meter" role="radiogroup" aria-label={label}>
      <span className="meter__label" style={{ minWidth: 92 }}>
        {label}
      </span>
      <span className="meter__scale" style={{ gap: 5 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${label} ${n} de 5`}
            className={n <= value ? "meter__sq meter__sq--on" : "meter__sq"}
            onClick={() => onChange(n)}
          />
        ))}
      </span>
    </div>
  );
}

function Chips<T extends string>({
  options,
  value,
  onChange,
  label,
  icons,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  label: (v: T) => string;
  icons?: Partial<Record<T, IconName>>;
}) {
  return (
    <div className="wrap">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          className={value === o ? "chip is-on" : "chip"}
          aria-pressed={value === o}
          onClick={() => onChange(o)}
        >
          {icons?.[o] && <Icon name={icons[o]!} size={14} />}
          {label(o)}
        </button>
      ))}
    </div>
  );
}

export function PlantWizard({
  initial,
  editingSlug,
  alreadyPublished,
  ownBoxes,
}: {
  initial: WizardState;
  editingSlug: string | null;
  alreadyPublished: boolean;
  ownBoxes: { slug: string; name: string }[];
}) {
  const router = useRouter();
  const [s, setS] = useState<WizardState>(initial);
  const [stage, setStage] = useState(0);
  const [slug, setSlug] = useState(editingSlug);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);

  const set = <K extends keyof WizardState>(key: K, value: WizardState[K]) => {
    setS((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };
  const setStep = (id: string, patch: Partial<WizardStep>) =>
    set(
      "steps",
      s.steps.map((st) => (st.id === id ? { ...st, ...patch } : st)),
    );
  const moveStep = (index: number, delta: number) => {
    const next = [...s.steps];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target]!, next[index]!];
    set("steps", next);
  };

  function stageProblems(index: number): Record<string, string> {
    const p: Record<string, string> = {};
    if (index === 0) {
      if (s.name.trim().length < 3) p.name = "Dê um nome à caixa.";
      if (s.placeName.trim().length < 2) p.placeName = "Informe o parque, praça ou trilha.";
      if (s.city.trim().length < 2) p.city = "Informe a cidade.";
      if (s.type === "bonus" && !s.parentBoxSlug) p.parentBoxSlug = "Escolha a caixa-mãe do bônus.";
    }
    if (index === 1 && !s.steps.some((st) => stepText(st)))
      p.steps = "Adicione pelo menos um passo.";
    return p;
  }

  function goTo(next: number) {
    if (next > stage) {
      for (let i = stage; i < next; i++) {
        const problems = stageProblems(i);
        if (Object.keys(problems).length) {
          setErrors(problems);
          setStage(i);
          setMessage("Complete os campos destacados para continuar.");
          return;
        }
      }
    }
    setErrors({});
    setMessage(null);
    setStage(next);
    window.scrollTo({ top: 0 });
  }

  function payload(publish: boolean) {
    const num = (v: string) => (v.trim() === "" ? null : Number(v.replace(",", ".")));
    return {
      name: s.name,
      type: s.type,
      visibility: s.visibility,
      placeName: s.placeName,
      city: s.city,
      approxLat: s.approxLat,
      approxLng: s.approxLng,
      hikeType: s.hikeType,
      distanceKm: num(s.distanceKm),
      durationMin: num(s.durationMin),
      difficulty: s.difficulty,
      terrain: s.terrain,
      size: s.size,
      stampColor: s.stampColor,
      stampGlyph: s.stampGlyph,
      stampOrigin: s.stampOrigin,
      attributes: s.attributes,
      intro: s.intro,
      hint: s.hint,
      parentBoxSlug: s.type === "bonus" ? s.parentBoxSlug : null,
      steps: s.steps
        .map((st) => ({
          kind: st.kind,
          text: stepText(st),
          fromLandmark: st.kind === "rumo" ? st.fromLandmark : null,
          paces: st.kind === "rumo" || st.kind === "passos" ? num(st.paces) : null,
          bearing: st.kind === "rumo" ? num(st.bearing) : null,
        }))
        .filter((st) => st.text),
      publish,
    };
  }

  async function save(publish: boolean) {
    if (publish) {
      for (let i = 0; i < 3; i++) {
        const problems = stageProblems(i);
        if (Object.keys(problems).length) {
          setErrors(problems);
          setStage(i);
          setMessage("Complete os campos destacados para publicar.");
          return;
        }
      }
    } else if (
      s.name.trim().length < 3 ||
      s.placeName.trim().length < 2 ||
      s.city.trim().length < 2
    ) {
      setErrors(stageProblems(0));
      setStage(0);
      setMessage("Para salvar o rascunho, informe pelo menos o nome, o local e a cidade.");
      return;
    }
    setBusy(true);
    setErrors({});
    setMessage(null);
    try {
      const result = slug
        ? await api<{ slug: string }>("PUT", `/boxes/${slug}`, payload(publish))
        : await api<{ slug: string }>("POST", "/boxes", payload(publish));
      if (publish || alreadyPublished) {
        router.push(`/caixa/${result.slug}`);
        router.refresh();
        return;
      }
      setSlug(result.slug);
      setSaved(true);
      // Keep the form as it is; only the address changes so a reload reopens this draft.
      window.history.replaceState(null, "", `/plantar?caixa=${result.slug}`);
    } catch (err) {
      const e = err as ApiClientError;
      setErrors(e.fields ?? {});
      setMessage(e.message);
      const keys = Object.keys(e.fields ?? {});
      if (
        keys.some((k) =>
          ["name", "placeName", "city", "parentBoxSlug", "distanceKm", "durationMin"].includes(k),
        )
      )
        setStage(0);
      else if (keys.some((k) => k.startsWith("steps") || k === "intro" || k === "hint"))
        setStage(1);
    } finally {
      setBusy(false);
    }
  }

  function locate() {
    if (!navigator.geolocation) {
      setMessage("Seu navegador não informa a localização. Sem problema: usamos a cidade.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // Rounded on the device already: ~1 km. The server rounds again.
        setS((prev) => ({
          ...prev,
          approxLat: Math.round(pos.coords.latitude * 100) / 100,
          approxLng: Math.round(pos.coords.longitude * 100) / 100,
        }));
        setLocating(false);
      },
      () => {
        setLocating(false);
        setMessage("Não foi possível obter a localização. Sem problema: usamos a cidade.");
      },
      { enableHighAccuracy: false, timeout: 8000 },
    );
  }

  const secret = s.type === "misterio" || s.type === "bonus";
  const [title, lead] = HEADINGS[stage]!;
  const filledSteps = s.steps.filter((st) => stepText(st));

  return (
    <div className="plant">
      <nav className="plant__stages" aria-label="Etapas">
        <p className="eyebrow only-desktop">
          {alreadyPublished ? "Editar caixa" : "Plantar caixa"}
        </p>
        <ol>
          {STAGES.map(([name, hint], i) => (
            <li key={name}>
              <button
                type="button"
                className={i === stage ? "plant__stage is-active" : "plant__stage"}
                aria-current={i === stage ? "step" : undefined}
                onClick={() => goTo(i)}
              >
                <span
                  className={`num-circle ${i < stage ? "num-circle--done" : i === stage ? "num-circle--active" : ""}`}
                >
                  {i < stage ? <Icon name="check" size={14} /> : i + 1}
                </span>
                <span className="plant__stage-text">
                  <span className="strong">{name}</span>
                  <span className="small muted">{hint}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p className="mono-s brand only-mobile">
          Passo {stage + 1} de 4 · {STAGES[stage]![1]}
        </p>
      </nav>

      <div className="plant__main">
        <header className="stack" style={{ "--gap": "10px" } as React.CSSProperties}>
          <h1 className="h1">{title}</h1>
          <p className="body-l muted">{lead}</p>
        </header>

        {message && (
          <p className="note note--error" role="alert">
            <Icon name="alerta" /> {message}
          </p>
        )}
        {saved && (
          <p className="note note--ok" role="status">
            <Icon name="check" /> Rascunho salvo. Só você consegue vê-lo, em Meu livro › Minhas
            caixas.
          </p>
        )}

        {stage === 0 && (
          <div className="stack" style={{ "--gap": "24px" } as React.CSSProperties}>
            <Field
              label="Nome da caixa"
              name="name"
              placeholder="Ex.: Caixa do Pequi"
              value={s.name}
              onChange={(e) => set("name", e.target.value)}
              error={errors.name}
              maxLength={60}
            />
            <fieldset className="stack" style={{ "--gap": "10px" } as React.CSSProperties}>
              <legend className="label">Tipo de caixa</legend>
              <div className="wrap" style={{ marginTop: 10 }}>
                {PLANTABLE_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={s.type === t ? "type-pick is-on" : "type-pick"}
                    aria-pressed={s.type === t}
                    onClick={() => set("type", t)}
                  >
                    <TypeBadge type={t} />
                  </button>
                ))}
              </div>
              <p className="field__help">
                {s.type === "tradicional" && "A pista leva direto à caixa."}
                {s.type === "misterio" &&
                  "O local não aparece no site: é preciso resolver um enigma para saber onde começar."}
                {s.type === "bonus" && "A pista só aparece para quem já achou a caixa-mãe."}
                {s.type === "microbox" && "Caixa bem pequena, sem espaço para lápis nem almofada."}
              </p>
            </fieldset>
            {s.type === "bonus" && (
              <div className={errors.parentBoxSlug ? "field field--error" : "field"}>
                <label className="label" htmlFor="parent">
                  Caixa-mãe
                </label>
                <select
                  id="parent"
                  className="field__input"
                  value={s.parentBoxSlug}
                  onChange={(e) => set("parentBoxSlug", e.target.value)}
                >
                  <option value="">Escolha uma das suas caixas</option>
                  {ownBoxes.map((b) => (
                    <option key={b.slug} value={b.slug}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <p
                  className={
                    errors.parentBoxSlug ? "field__help field__help--error" : "field__help"
                  }
                >
                  {errors.parentBoxSlug ??
                    (ownBoxes.length
                      ? "A pista do bônus fica “dentro” desta caixa."
                      : "Você precisa ter uma caixa publicada para criar um bônus.")}
                </p>
              </div>
            )}
            <div className="form-pair">
              <Field
                label="Parque, praça ou trilha"
                name="placeName"
                placeholder="Ex.: Parque Olhos d'Água"
                value={s.placeName}
                onChange={(e) => set("placeName", e.target.value)}
                error={errors.placeName}
                help={secret ? "Fica guardado, mas não aparece para ninguém." : undefined}
                maxLength={100}
              />
              <Field
                label="Cidade"
                name="city"
                placeholder="Ex.: Brasília, DF"
                value={s.city}
                onChange={(e) => set("city", e.target.value)}
                error={errors.city}
                maxLength={80}
              />
            </div>
            {!secret && (
              <div className="note note--sunken" style={{ alignItems: "center" }}>
                <Icon name="pin" />
                <span className="grow">
                  {s.approxLat != null
                    ? "Região marcada, com cerca de 1 km de imprecisão de propósito."
                    : "Está no local? Marque a região para a caixa aparecer no ponto certo do mapa (com cerca de 1 km de imprecisão)."}
                </span>
                {s.approxLat != null ? (
                  <button
                    type="button"
                    className="small brand"
                    onClick={() => setS((p) => ({ ...p, approxLat: null, approxLng: null }))}
                  >
                    Remover
                  </button>
                ) : (
                  <Button variant="secondary" size="sm" onClick={locate} disabled={locating}>
                    {locating ? "Localizando…" : "Marcar região"}
                  </Button>
                )}
              </div>
            )}
            <fieldset className="stack" style={{ "--gap": "10px" } as React.CSSProperties}>
              <legend className="label">Tipo de trilha</legend>
              <div style={{ marginTop: 10 }}>
                <Chips
                  options={HIKE_TYPES}
                  value={s.hikeType}
                  onChange={(v) => set("hikeType", v)}
                  label={(v) => HIKE_TYPE_LABEL[v]}
                />
              </div>
            </fieldset>
            <div className="form-trio">
              <Field
                label="Distância (km)"
                name="distanceKm"
                inputMode="decimal"
                placeholder="0,9"
                value={s.distanceKm}
                onChange={(e) => set("distanceKm", e.target.value)}
                error={errors.distanceKm}
                help="Ida e volta"
              />
              <Field
                label="Duração (min)"
                name="durationMin"
                inputMode="numeric"
                placeholder="20"
                value={s.durationMin}
                onChange={(e) => set("durationMin", e.target.value)}
                error={errors.durationMin}
              />
              <Field
                label="Tamanho"
                name="size"
                placeholder="Pequena (pote 500 ml)"
                value={s.size}
                onChange={(e) => set("size", e.target.value)}
                maxLength={40}
              />
            </div>
          </div>
        )}

        {stage === 1 && (
          <div className="stack" style={{ "--gap": "20px" } as React.CSSProperties}>
            <Field
              label="Introdução"
              name="intro"
              placeholder="Ex.: Uma caixa pequena para quem está começando…"
              help="Aparece antes dos passos"
              value={s.intro}
              onChange={(e) => set("intro", e.target.value)}
              error={errors.intro}
              maxLength={600}
            />

            <ol className="stack" style={{ "--gap": "12px" } as React.CSSProperties}>
              {s.steps.map((st, i) => (
                <li
                  key={st.id}
                  className={
                    st.kind === "rumo" || st.kind === "passos"
                      ? "step-card step-card--structured"
                      : "step-card"
                  }
                >
                  <div className="step-card__head">
                    <span className="num-circle">{i + 1}</span>
                    <div
                      className="wrap grow"
                      role="radiogroup"
                      aria-label={`Tipo do passo ${i + 1}`}
                    >
                      {STEP_KINDS.map((k) => (
                        <button
                          key={k}
                          type="button"
                          role="radio"
                          aria-checked={st.kind === k}
                          className={st.kind === k ? "chip chip--sm is-on" : "chip chip--sm"}
                          onClick={() => setStep(st.id, { kind: k })}
                        >
                          {STEP_KIND_LABEL[k]}
                        </button>
                      ))}
                    </div>
                    <div className="step-card__tools">
                      <button
                        type="button"
                        aria-label="Mover para cima"
                        disabled={i === 0}
                        onClick={() => moveStep(i, -1)}
                      >
                        <Icon name="chevron-baixo" className="flip" />
                      </button>
                      <button
                        type="button"
                        aria-label="Mover para baixo"
                        disabled={i === s.steps.length - 1}
                        onClick={() => moveStep(i, 1)}
                      >
                        <Icon name="chevron-baixo" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remover passo ${i + 1}`}
                        onClick={() =>
                          set(
                            "steps",
                            s.steps.filter((x) => x.id !== st.id),
                          )
                        }
                      >
                        <Icon name="lixeira" />
                      </button>
                    </div>
                  </div>

                  {st.kind === "rumo" && (
                    <div className="step-card__fields">
                      <label>
                        <span className="label muted">Partindo…</span>
                        <input
                          className="field__input field__input--sm"
                          value={st.fromLandmark}
                          placeholder="da placa Mirante"
                          onChange={(e) => setStep(st.id, { fromLandmark: e.target.value })}
                          maxLength={80}
                        />
                      </label>
                      <label>
                        <span className="label muted">Passos</span>
                        <input
                          className="field__input field__input--sm"
                          inputMode="numeric"
                          value={st.paces}
                          placeholder="18"
                          onChange={(e) =>
                            setStep(st.id, { paces: e.target.value.replace(/\D/g, "") })
                          }
                        />
                      </label>
                      <label>
                        <span className="label muted">Rumo</span>
                        <input
                          className="field__input field__input--sm"
                          inputMode="numeric"
                          value={st.bearing}
                          placeholder="310"
                          onChange={(e) =>
                            setStep(st.id, {
                              bearing: e.target.value.replace(/\D/g, "").slice(0, 3),
                            })
                          }
                        />
                      </label>
                      <span className="small muted row">
                        <Icon name="bussola" size={16} /> Magnético
                      </span>
                    </div>
                  )}
                  {st.kind === "passos" && (
                    <div className="step-card__fields step-card__fields--two">
                      <label>
                        <span className="label muted">Passos</span>
                        <input
                          className="field__input field__input--sm"
                          inputMode="numeric"
                          value={st.paces}
                          placeholder="40"
                          onChange={(e) =>
                            setStep(st.id, { paces: e.target.value.replace(/\D/g, "") })
                          }
                        />
                      </label>
                      <label>
                        <span className="label muted">Por onde</span>
                        <input
                          className="field__input field__input--sm"
                          value={st.text}
                          placeholder="pela margem, com a água à sua esquerda"
                          onChange={(e) => setStep(st.id, { text: e.target.value })}
                          maxLength={300}
                        />
                      </label>
                    </div>
                  )}
                  {st.kind === "rumo" || st.kind === "passos" ? (
                    <p className="mono step-card__preview">
                      {stepText(st) || "Preencha os campos para ver o passo."}
                    </p>
                  ) : (
                    <textarea
                      className="step-card__text mono"
                      rows={2}
                      value={st.text}
                      aria-label={`Texto do passo ${i + 1}`}
                      placeholder={
                        st.kind === "marco"
                          ? "Ex.: Comece no estacionamento 4, ao lado da quadra de areia."
                          : "Ex.: A caixa está entre as raízes do pequizeiro, sob uma pedra chata."
                      }
                      onChange={(e) => setStep(st.id, { text: e.target.value })}
                      maxLength={500}
                    />
                  )}
                </li>
              ))}
            </ol>
            {errors.steps && (
              <p className="field__help field__help--error" role="alert">
                {errors.steps}
              </p>
            )}
            <div>
              <Button
                variant="ghost"
                icon="mais"
                onClick={() =>
                  set("steps", [...s.steps, newStep(s.steps.length ? "texto" : "marco")])
                }
                disabled={s.steps.length >= 30}
              >
                Adicionar passo
              </Button>
            </div>

            <TextArea
              label="Dica extra (spoiler, opcional)"
              name="hint"
              placeholder="Ex.: A raiz parece uma cadeira virada para o lago."
              help="Fica borrada na página da caixa até a pessoa tocar para revelar."
              value={s.hint}
              onChange={(e) => set("hint", e.target.value)}
              maxLength={300}
              rows={2}
            />

            <div className="tips">
              <p className="mono-s">Dicas para uma boa pista</p>
              <ul>
                {TIPS.map((t) => (
                  <li key={t} className="small">
                    · {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {stage === 2 && (
          <div className="stack" style={{ "--gap": "28px" } as React.CSSProperties}>
            <fieldset className="stack" style={{ "--gap": "12px" } as React.CSSProperties}>
              <legend className="label">Desenho do carimbo</legend>
              <div className="glyphs" style={{ marginTop: 12 }}>
                {STAMP_GLYPHS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={s.stampGlyph === g ? "glyph is-on" : "glyph"}
                    aria-pressed={s.stampGlyph === g}
                    aria-label={`Desenho: ${g}`}
                    onClick={() => set("stampGlyph", g)}
                  >
                    <Icon name={g} size={24} />
                  </button>
                ))}
              </div>
              <p className="field__help">
                Escolha o símbolo mais parecido com o seu carimbo. O envio da foto da impressão
                chega numa próxima etapa.
              </p>
            </fieldset>
            <fieldset className="stack" style={{ "--gap": "10px" } as React.CSSProperties}>
              <legend className="label">Cor da tinta</legend>
              <div className="wrap" style={{ marginTop: 10 }}>
                {STAMP_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={s.stampColor === c ? "chip is-on" : "chip"}
                    aria-pressed={s.stampColor === c}
                    onClick={() => set("stampColor", c)}
                  >
                    <span className={`ink-dot stamp--${c}`} /> {STAMP_COLOR_LABEL[c]}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="stack" style={{ "--gap": "10px" } as React.CSSProperties}>
              <legend className="label">Carimbo</legend>
              <div style={{ marginTop: 10 }}>
                <Chips
                  options={STAMP_ORIGINS}
                  value={s.stampOrigin}
                  onChange={(v) => set("stampOrigin", v)}
                  label={(v) => STAMP_ORIGIN_LABEL[v]}
                />
              </div>
            </fieldset>
            <fieldset className="stack" style={{ "--gap": "12px" } as React.CSSProperties}>
              <legend className="label">Dificuldade e terreno</legend>
              <div
                className="stack"
                style={{ "--gap": "12px", marginTop: 12 } as React.CSSProperties}
              >
                <MeterInput
                  label="Dificuldade"
                  value={s.difficulty}
                  onChange={(n) => set("difficulty", n)}
                />
                <MeterInput label="Terreno" value={s.terrain} onChange={(n) => set("terrain", n)} />
              </div>
              <p className="field__help">
                Dificuldade é o quanto a pista faz pensar; terreno é o quanto o caminho cansa.
              </p>
            </fieldset>
            <fieldset className="stack" style={{ "--gap": "10px" } as React.CSSProperties}>
              <legend className="label">Atributos</legend>
              <div className="wrap" style={{ marginTop: 10 }}>
                {ATTRIBUTES.map((a) => {
                  const on = s.attributes.includes(a);
                  return (
                    <button
                      key={a}
                      type="button"
                      className={on ? "attr attr--pick is-on" : "attr attr--pick"}
                      aria-pressed={on}
                      onClick={() =>
                        set(
                          "attributes",
                          on ? s.attributes.filter((x) => x !== a) : [...s.attributes, a],
                        )
                      }
                    >
                      <Icon name={ATTRIBUTE_ICON[a]} /> {ATTRIBUTE_LABEL[a]}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <fieldset className="stack" style={{ "--gap": "10px" } as React.CSSProperties}>
              <legend className="label">Quem pode ver a pista</legend>
              <div style={{ marginTop: 10 }}>
                <Chips
                  options={PLANTABLE_VISIBILITIES}
                  value={s.visibility}
                  onChange={(v) => set("visibility", v)}
                  label={(v) => VISIBILITY_LABEL[v]}
                  icons={VISIBILITY_ICON}
                />
              </div>
              <p className="field__help">
                {s.visibility === "publica" && "Aparece no mapa e na busca para todo mundo."}
                {s.visibility === "boca_a_boca" &&
                  "Não aparece na busca: só abre para quem receber o link de você."}
              </p>
            </fieldset>
          </div>
        )}

        {stage === 3 && (
          <div className="stack" style={{ "--gap": "20px" } as React.CSSProperties}>
            <section className="panel panel--soft stack">
              <div className="row between">
                <h2 className="h3">A pista</h2>
                <button type="button" className="small brand" onClick={() => goTo(1)}>
                  Editar
                </button>
              </div>
              {s.intro && <p className="muted">{s.intro}</p>}
              {filledSteps.length ? (
                <ol>
                  {filledSteps.map((st, i) => (
                    <li key={st.id} className="clue-step">
                      <span className="num-circle">{i + 1}</span>
                      <p className="mono">{stepText(st)}</p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="field__help field__help--error">A pista ainda não tem passos.</p>
              )}
            </section>
            <section className="panel panel--soft stack">
              <div className="row between">
                <h2 className="h3">Detalhes</h2>
                <button type="button" className="small brand" onClick={() => goTo(2)}>
                  Editar
                </button>
              </div>
              <dl className="review">
                <div>
                  <dt className="small muted">Tipo</dt>
                  <dd>{BOX_TYPE_LABEL[s.type]}</dd>
                </div>
                <div>
                  <dt className="small muted">Local</dt>
                  <dd>
                    {secret
                      ? "Secreto (não aparece no site)"
                      : `${s.placeName || "—"} · ${s.city || "—"}`}
                  </dd>
                </div>
                <div>
                  <dt className="small muted">Trilha</dt>
                  <dd>{hikeLabel(s)}</dd>
                </div>
                <div>
                  <dt className="small muted">Carimbo</dt>
                  <dd>{STAMP_ORIGIN_LABEL[s.stampOrigin]}</dd>
                </div>
                <div>
                  <dt className="small muted">Quem pode ver</dt>
                  <dd>{VISIBILITY_LABEL[s.visibility]}</dd>
                </div>
                <div>
                  <dt className="small muted">Atributos</dt>
                  <dd>
                    {s.attributes.length
                      ? s.attributes.map((a) => ATTRIBUTE_LABEL[a]).join(", ")
                      : "Nenhum"}
                  </dd>
                </div>
              </dl>
            </section>
            <div className="tips">
              <p className="mono-s">Antes de publicar</p>
              <ul>
                <li className="small">
                  · A caixa já está escondida, em local público e sem cavar?
                </li>
                <li className="small">
                  · O pote é à prova d’água e tem livro de registro e carimbo?
                </li>
                <li className="small">· Alguém que nunca foi ao local testou a pista?</li>
              </ul>
            </div>
          </div>
        )}

        <div className="action-bar">
          {alreadyPublished ? (
            <Button
              variant="secondary"
              onClick={() => (stage > 0 ? goTo(stage - 1) : router.back())}
            >
              Voltar
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => save(false)} disabled={busy}>
              <span className="only-desktop">Salvar rascunho</span>
              <span className="only-mobile">Rascunho</span>
            </Button>
          )}
          {stage < 3 ? (
            <Button icon="seta-direita" onClick={() => goTo(stage + 1)}>
              Continuar<span className="only-desktop"> para {STAGES[stage + 1]![0]}</span>
            </Button>
          ) : (
            <Button icon="check" onClick={() => save(true)} disabled={busy}>
              {busy ? "Salvando…" : alreadyPublished ? "Salvar alterações" : "Publicar caixa"}
            </Button>
          )}
        </div>
      </div>

      <aside className="plant__preview" aria-label="Prévia">
        <p className="mono-s muted only-desktop">Prévia</p>
        <div className="box-card box-card--static">
          <div className="box-card__art">
            <span className="box-card__perforation" aria-hidden />
            <Stamp color={s.stampColor} glyph={s.stampGlyph} size={104} />
            <span className="box-card__type">
              <TypeBadge type={s.type} />
            </span>
          </div>
          <div className="box-card__body">
            <p className="h3">{s.name.trim() || "Sua caixa"}</p>
            <p className="box-card__meta">
              <Icon name="pin" size={16} />
              <span>
                {s.type === "misterio"
                  ? "Local secreto · resolva o enigma"
                  : s.type === "bonus"
                    ? `Pista dentro da ${ownBoxes.find((b) => b.slug === s.parentBoxSlug)?.name ?? "caixa-mãe"}`
                    : `${s.placeName.trim() || "Parque ou trilha"} · ${s.city.trim() || "Cidade"}`}
              </span>
            </p>
            <p className="box-card__meta">
              <Icon name="passos" size={16} />
              <span>
                {s.type === "misterio"
                  ? "Comece pelo enigma"
                  : s.type === "bonus"
                    ? "Ache a caixa-mãe primeiro"
                    : hikeLabel(s)}
              </span>
            </p>
            <div className="box-card__meters">
              <Meter label="Dificuldade" level={s.difficulty} />
              <Meter label="Terreno" level={s.terrain} />
            </div>
            <div className="box-card__foot">
              <span className="small muted">por você</span>
              <span className="mono-s ok">{alreadyPublished ? "Publicada" : "Rascunho"}</span>
            </div>
          </div>
        </div>
        <p className="note note--sunken">
          <Icon name="misterio" />
          <span>As coordenadas exatas nunca são publicadas — só a pista.</span>
        </p>
      </aside>
    </div>
  );
}
