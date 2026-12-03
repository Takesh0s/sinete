import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { GoldSeal, Pill, StatusBadge, TypeBadge } from "@/components/Badges";
import { BoxMap } from "@/components/BoxMap";
import { ButtonLink } from "@/components/Button";
import { Icon, type IconName } from "@/components/Icon";
import { Meter } from "@/components/Meter";
import { Stamp } from "@/components/Stamp";
import { Stars } from "@/components/Stars";
import { getCurrentUser } from "@/lib/auth/session";
import { ATTRIBUTE_LABEL, STAMP_ORIGIN_LABEL, type Attribute } from "@/lib/domain";
import { AppError } from "@/lib/errors";
import { formatDate, plural, relativeDays } from "@/lib/format";
import { toMarkers } from "@/lib/map";
import { getBox, type BoxDetail } from "@/server/boxes";
import { ClueTools, Spoiler, WishButton } from "./BoxActions";
import "@/styles/pages/box.css";

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string): Promise<BoxDetail> {
  try {
    return await getBox(slug, await getCurrentUser());
  } catch (err) {
    if (err instanceof AppError && err.status === 404) notFound();
    throw err;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const box = await getBox(slug, null);
    return {
      title: box.name,
      description: `${box.typeLabel} · ${box.locationLabel} · plantada por ${box.owner.trailName}`,
    };
  } catch {
    return { title: "Caixa" };
  }
}

const ATTRIBUTE_ICON: Record<Attribute, IconName> = {
  bussola: "bussola",
  acessivel: "acessivel",
  criancas: "crianca",
  pets: "pata",
};

function clueAsText(box: BoxDetail): string {
  return [
    `${box.name} — Sinete`,
    box.locationLabel,
    "",
    box.intro ?? "",
    "",
    ...box.steps.map((s) => `${s.position}. ${s.text}`),
    "",
    "Rumos magnéticos. Um passo = uma passada normal (cerca de 70 cm).",
    "Deixe a trilha como encontrou — ou melhor.",
  ].join("\n");
}

export default async function BoxPage({ params }: Props) {
  const { slug } = await params;
  const box = await load(slug);
  const sinetarHref = box.viewer.loggedIn
    ? `/caixa/${box.slug}/sinetar`
    : `/entrar?next=${encodeURIComponent(`/caixa/${box.slug}/sinetar`)}`;

  return (
    <article className="container page box">
      <nav className="crumbs" aria-label="Você está em">
        <Link href="/explorar">Explorar</Link>
        {box.cityLabel && (
          <>
            <span>/</span>
            <Link href={`/explorar?q=${encodeURIComponent(box.cityLabel)}`}>{box.cityLabel}</Link>
          </>
        )}
        {box.placeName && (
          <>
            <span>/</span>
            <span>{box.placeName}</span>
          </>
        )}
      </nav>

      <header className="box__head">
        {box.isDraft && (
          <p className="note">
            <Icon name="olho-fechado" />
            <span>
              Esta caixa é um <strong>rascunho</strong>: só você consegue vê-la.{" "}
              <Link href={`/plantar?caixa=${box.slug}`} className="link">
                Continuar plantando
              </Link>
            </span>
          </p>
        )}
        <div className="wrap">
          <TypeBadge type={box.type} />
          {box.series && box.type !== "serie" && <TypeBadge type="serie" />}
          <StatusBadge status={box.status} />
          {box.goldSeal && <GoldSeal />}
        </div>
        <h1 className="box__title">{box.name}</h1>
        <div className="box__meta">
          <Link
            href={`/u/${box.owner.slug}`}
            className="row"
            style={{ "--gap": "10px" } as React.CSSProperties}
          >
            <Avatar name={box.owner.trailName} />
            <span className="stack" style={{ "--gap": "0px" } as React.CSSProperties}>
              <span className="small muted">Plantada por</span>
              <span className="strong">{box.owner.trailName}</span>
            </span>
          </Link>
          {box.avgRating != null && (
            <span className="row small muted">
              <Stars value={box.avgRating} />
              {box.avgRating.toLocaleString("pt-BR", { minimumFractionDigits: 1 })} ·{" "}
              {plural(box.ratingCount, "avaliação", "avaliações")}
            </span>
          )}
          <Meter label="Dificuldade" level={box.difficulty} />
          <Meter label="Terreno" level={box.terrain} />
          <span className="row small muted">
            <Icon name="pin" size={16} />
            {box.placeName ? `${box.placeName} · ${box.cityLabel}` : box.locationLabel}
          </span>
        </div>
      </header>

      <div className="box__layout">
        {/* Stamp + main actions: first thing on mobile, top of the side column on desktop */}
        <section className="box__stamp" aria-label="Carimbo da caixa">
          <div className="box__stamp-art">
            <Stamp color={box.stampColor} glyph={box.stampGlyph} size={140} />
            <p className="small muted">
              {STAMP_ORIGIN_LABEL[box.stampOrigin] === "Esculpido à mão"
                ? `Carimbo esculpido à mão por ${box.owner.trailName}`
                : `Carimbo ${STAMP_ORIGIN_LABEL[box.stampOrigin].toLowerCase()}`}
            </p>
          </div>
          <div className="stack no-print" style={{ "--gap": "10px" } as React.CSSProperties}>
            {box.viewer.isOwner ? (
              <ButtonLink
                href={`/plantar?caixa=${box.slug}`}
                variant="secondary"
                icon="reparo"
                block
              >
                Editar caixa
              </ButtonLink>
            ) : box.viewer.found ? (
              <p className="note note--ok">
                <Icon name="check" />
                <span>
                  Você sinetou esta caixa.{" "}
                  <Link href="/livro" className="link">
                    Ver no meu livro
                  </Link>
                </span>
              </p>
            ) : box.isDraft ? null : (
              <>
                <ButtonLink href={sinetarHref} icon="carimbo" block>
                  Sinetar esta caixa
                </ButtonLink>
                {box.viewer.loggedIn && (
                  <WishButton slug={box.slug} initial={box.viewer.wishlisted} />
                )}
              </>
            )}
          </div>
        </section>

        <div className="box__main">
          <section className="panel box__clue" aria-labelledby="pista">
            <div className="row between">
              <h2 className="h2" id="pista">
                A pista
              </h2>
              <span className="mono-s muted">Atualizada em {formatDate(box.clueUpdatedAt)}</span>
            </div>

            {box.clueLocked ? (
              <div className="empty">
                <Icon name="cadeado" size={28} />
                <p className="h3">A pista está dentro de outra caixa</p>
                <p>
                  Esta é uma caixa bônus. Para ler a pista, primeiro ache e sinete{" "}
                  {box.clueLocked.parent ? (
                    <Link href={`/caixa/${box.clueLocked.parent.slug}`} className="link">
                      {box.clueLocked.parent.name}
                    </Link>
                  ) : (
                    "a caixa-mãe"
                  )}
                  .
                </p>
              </div>
            ) : (
              <>
                {box.intro && <p className="body-l muted">{box.intro}</p>}
                <ol>
                  {box.steps.map((step) => (
                    <li key={step.position} className="clue-step">
                      <span className="num-circle">{step.position}</span>
                      <p className="mono">{step.text}</p>
                    </li>
                  ))}
                </ol>
                {box.steps.length === 0 && (
                  <p className="muted">Esta caixa ainda não tem passos na pista.</p>
                )}
                <p className="note">
                  <Icon name="bussola" />
                  <span>
                    Rumos magnéticos (não precisa ajustar declinação). Um passo = uma passada
                    normal, cerca de 70 cm.
                  </span>
                </p>
                {box.hint && <Spoiler hint={box.hint} />}
                <ClueTools name={box.name} text={clueAsText(box)} />
              </>
            )}
          </section>

          <section className="panel box__log" aria-labelledby="registro">
            <div className="row between">
              <h2 className="h2" id="registro">
                Livro de registro
              </h2>
              <span className="mono-s muted">
                {plural(box.findCount, "achado", "achados")} ·{" "}
                {plural(box.attemptCount, "tentativa", "tentativas")}
              </span>
            </div>
            {box.logs.length === 0 ? (
              <p className="muted">
                Ninguém sinetou esta caixa ainda. Que tal ser a primeira pessoa?
              </p>
            ) : (
              <ul className={box.logs.length > 5 ? "log-list log-list--long" : "log-list"}>
                {box.logs.map((log) => (
                  <li key={log.id} className="log">
                    <Avatar name={log.author.trailName} />
                    <div className="grow stack" style={{ "--gap": "4px" } as React.CSSProperties}>
                      <p className="wrap">
                        <Link href={`/u/${log.author.slug}`} className="strong">
                          {log.author.trailName}
                        </Link>
                        <span className="mono-s muted">{formatDate(log.foundOn)}</span>
                        <Pill tone={log.kind === "achado" ? "ok" : "neutral"}>
                          {log.kind === "achado" ? "Sinetou" : "Tentativa"}
                        </Pill>
                      </p>
                      {log.message && <p className="muted">{log.message}</p>}
                      {log.messageHidden && (
                        <p className="small muted row">
                          <Icon name="cadeado" size={14} /> Mensagem só para o dono da caixa
                        </p>
                      )}
                    </div>
                    {log.kind === "achado" && (
                      <Stamp
                        color={log.author.stampColor}
                        glyph={log.author.stampGlyph}
                        size={44}
                      />
                    )}
                  </li>
                ))}
              </ul>
            )}
            {box.logs.length > 5 && (
              <label className="log-more link">
                <input type="checkbox" className="sr-only" />
                <span className="log-more__open">
                  Ver os {box.logs.length} registros mais recentes
                </span>
                <span className="log-more__close">Mostrar menos</span>
              </label>
            )}
          </section>

          {box.series && box.seriesBoxes.length > 0 && (
            <section className="panel panel--tight box__series" aria-labelledby="serie">
              <div className="row between">
                <h2 className="h3" id="serie">
                  Série {box.series.name}
                </h2>
                <span className="mono-s muted">
                  {box.series.index} de {box.series.total}
                </span>
              </div>
              <ol className="series">
                {box.seriesBoxes.map((s) => (
                  <li key={s.slug}>
                    <Link
                      href={`/caixa/${s.slug}`}
                      className={s.current ? "series__item is-current" : "series__item"}
                      title={s.name}
                    >
                      <Stamp
                        color={s.stampColor}
                        glyph={s.stampGlyph}
                        size={44}
                        faded={!s.current && !s.foundByViewer}
                      />
                      <span
                        className={`mono-s ${s.foundByViewer ? "ok" : s.current ? "brand" : "muted"}`}
                      >
                        {s.index}/{box.series!.total}
                        {s.foundByViewer ? " ✓" : ""}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
              <p className="small muted">
                Achar caixas de uma série em sequência ajuda a cumprir o requisito 5 da
                especialidade.
              </p>
            </section>
          )}
        </div>

        <aside className="box__side">
          <section className="panel panel--tight box__info" aria-label="Informações">
            {(
              [
                ["calendario", "Plantada em", formatDate(box.plantedOn)],
                ["passos", "Último achado", relativeDays(box.lastFoundOn)],
                ["caixa", "Tamanho", box.size ?? "Não informado"],
              ] as const
            ).map(([icon, label, value]) => (
              <p key={label} className="row between">
                <span className="row small muted">
                  <Icon name={icon} size={16} /> {label}
                </span>
                <span className="strong">{value}</span>
              </p>
            ))}
          </section>

          <section className="panel panel--tight stack" aria-labelledby="atributos">
            <h2 className="h3" id="atributos">
              Atributos
            </h2>
            <ul className="wrap">
              <li className="attr">
                <Icon name="passos" /> {box.hikeLabel}
              </li>
              {box.attributes.map((a) => (
                <li key={a} className="attr">
                  <Icon name={ATTRIBUTE_ICON[a]} /> {ATTRIBUTE_LABEL[a]}
                </li>
              ))}
              <li className="attr">
                <Icon name="carimbo" /> Carimbo {STAMP_ORIGIN_LABEL[box.stampOrigin].toLowerCase()}
              </li>
            </ul>
          </section>

          {box.marker ? (
            <BoxMap markers={toMarkers([box])} className="box__map no-print" />
          ) : (
            <p className="note note--sunken">
              <Icon name="olho-fechado" />
              <span>O local desta caixa faz parte do jogo e não aparece no mapa.</span>
            </p>
          )}
        </aside>
      </div>
    </article>
  );
}
