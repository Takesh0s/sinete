import Link from "next/link";
import type { User } from "@/db/schema";
import { formatDate, monthRange, monthYear, plural } from "@/lib/format";
import { getLogbook, type LogbookEntry } from "@/server/logbook";
import { Avatar } from "./Avatar";
import { Pill } from "./Badges";
import { BoxCard } from "./BoxCard";
import { ButtonLink } from "./Button";
import { Icon } from "./Icon";
import { PrintButton, PublicToggle, SignatureStamp } from "./LogbookControls";
import { Stamp } from "./Stamp";
import "@/styles/pages/logbook.css";

const PER_PAGE = 4;
const TILT = [-5, 4, -2, 6];

type Tab = "carimbos" | "tentativas" | "caixas" | "quero";

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

function BookPage({ number, entries }: { number: number; entries: LogbookEntry[] }) {
  return (
    <div className="logbook__page">
      <p className="row between mono-s muted">
        <span>Página {number}</span>
        <span>{monthRange(entries.map((e) => e.foundOn))}</span>
      </p>
      <ul className="logbook__stamps">
        {entries.map((e, i) => (
          <li key={e.slug}>
            <Link href={`/caixa/${e.slug}`} className="logbook__stamp">
              <Stamp color={e.stampColor} glyph={e.stampGlyph} size={112} rotate={TILT[i % 4]} />
              <span className="strong">{e.name}</span>
              <span className="mono-s muted">{formatDate(e.foundOn)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "Meu livro": a person's logbook. `isOwner` unlocks private tabs and controls. */
export async function LogbookView({
  owner,
  isOwner,
  basePath,
  search,
}: {
  owner: User;
  isOwner: boolean;
  basePath: string;
  search: { aba?: string; p?: string; ordem?: string };
}) {
  const book = await getLogbook(owner, !isOwner);
  const tab: Tab =
    (["carimbos", "tentativas", "caixas", "quero"] as const).find((t) => t === search.aba) ??
    "carimbos";
  const byState = search.ordem === "estado";

  const finds = byState
    ? [...book.finds].sort(
        (a, b) =>
          (a.state ?? "zz").localeCompare(b.state ?? "zz") || b.foundOn.localeCompare(a.foundOn),
      )
    : book.finds;
  const pages = chunk(finds, PER_PAGE);
  const spreads = Math.max(1, Math.ceil(pages.length / 2));
  const spread = Math.min(spreads, Math.max(1, Number(search.p) || 1));
  const left = pages[(spread - 1) * 2];
  const right = pages[(spread - 1) * 2 + 1];
  const href = (params: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries({
      aba: tab === "carimbos" ? undefined : tab,
      ordem: byState ? "estado" : undefined,
      ...params,
    }))
      if (v) q.set(k, v);
    return q.size ? `${basePath}?${q}` : basePath;
  };

  const tabs: [Tab, string, number][] = isOwner
    ? [
        ["carimbos", "Carimbos coletados", book.counts.finds],
        ["tentativas", "Tentativas", book.counts.attempts],
        ["caixas", "Minhas caixas", book.planted.length],
        ["quero", "Quero achar", book.counts.wishlist],
      ]
    : [
        ["carimbos", "Carimbos coletados", book.counts.finds],
        ["caixas", "Caixas plantadas", book.planted.length],
      ];

  const counters: [number, string][] = [
    [book.counts.planted, "Plantadas"],
    [book.counts.finds, "Encontradas"],
    ...(isOwner
      ? ([
          [book.counts.attempts, "Tentativas"],
          [book.counts.wishlist, "Quero achar"],
        ] as [number, string][])
      : []),
  ];

  return (
    <>
      <section className="band logbook__head">
        <div className="container logbook__head-grid">
          <span className="logbook__avatar only-desktop">
            <Avatar name={owner.trailName} size={120} />
          </span>
          <div className="stack" style={{ "--gap": "14px" } as React.CSSProperties}>
            <div className="stack" style={{ "--gap": "6px" } as React.CSSProperties}>
              <p className="eyebrow">{isOwner ? "Meu livro de registro" : "Livro de registro"}</p>
              <h1 className="logbook__name">{owner.trailName}</h1>
              <p className="muted">
                {[
                  owner.state ? `${owner.city}, ${owner.state}` : owner.city,
                  `letterboxer desde ${monthYear(owner.createdAt)}`,
                  owner.clubName,
                ]
                  .filter(Boolean)
                  .join("  ·  ")}
              </p>
            </div>
            {isOwner && (
              <div className="wrap no-print">
                <PublicToggle initial={owner.logbookPublic} />
                <span className="small muted">
                  {owner.logbookPublic
                    ? "· caixas mistério ficam sempre ocultas"
                    : "· só você vê seus achados até tornar o livro público"}
                </span>
              </div>
            )}
            <dl className="logbook__counters">
              {counters.map(([value, label]) => (
                <div key={label}>
                  <dd>{value}</dd>
                  <dt className="label muted">{label}</dt>
                </div>
              ))}
            </dl>
          </div>
          <div className="logbook__signature">
            <Stamp color={owner.stampColor} glyph={owner.stampGlyph} size={148} rotate={-4} />
            <p className="small muted">
              {isOwner ? "Meu carimbo de assinatura" : "Carimbo de assinatura"}
            </p>
            {isOwner && <SignatureStamp color={owner.stampColor} glyph={owner.stampGlyph} />}
          </div>
        </div>
      </section>

      <div className="logbook__tabs no-print">
        <nav className="container tabs" aria-label="Seções do livro">
          {tabs.map(([key, label, count]) => (
            <Link
              key={key}
              href={key === "carimbos" ? basePath : `${basePath}?aba=${key}`}
              scroll={false}
              className={tab === key ? "tabs__tab is-active" : "tabs__tab"}
              aria-current={tab === key ? "page" : undefined}
            >
              {label} <span className="mono-s">{count}</span>
            </Link>
          ))}
        </nav>
      </div>

      <section className="container logbook__body">
        {tab === "carimbos" &&
          (finds.length === 0 ? (
            <div className="empty">
              <Stamp color="tinta" glyph="passos" size={72} faded />
              <p className="h3">
                {isOwner ? "Seu livro ainda está em branco" : "Nenhum carimbo por aqui ainda"}
              </p>
              {isOwner && (
                <>
                  <p>Ache sua primeira caixa e o carimbo dela aparece aqui.</p>
                  <ButtonLink href="/explorar" icon="seta-direita">
                    Explorar caixas
                  </ButtonLink>
                </>
              )}
            </div>
          ) : (
            <>
              <div className="logbook__toolbar">
                <h2 className="h2">
                  {pages.length > 1 && right
                    ? `Páginas ${(spread - 1) * 2 + 1}–${(spread - 1) * 2 + 2}`
                    : `Página ${(spread - 1) * 2 + 1}`}{" "}
                  de {pages.length}
                </h2>
                <div className="wrap no-print">
                  <Link
                    href={href({ ordem: undefined, p: undefined })}
                    scroll={false}
                    className={byState ? "chip" : "chip is-on"}
                  >
                    Por data
                  </Link>
                  <Link
                    href={href({ ordem: "estado", p: undefined })}
                    scroll={false}
                    className={byState ? "chip is-on" : "chip"}
                  >
                    Por estado
                  </Link>
                  <PrintButton />
                </div>
              </div>
              <div className="logbook__spread">
                {left && <BookPage number={(spread - 1) * 2 + 1} entries={left} />}
                {right && <BookPage number={(spread - 1) * 2 + 2} entries={right} />}
              </div>
              {spreads > 1 && (
                <nav className="row between no-print" aria-label="Páginas do livro">
                  {spread > 1 ? (
                    <Link
                      href={href({ p: String(spread - 1) })}
                      scroll={false}
                      className="strong row"
                    >
                      <Icon name="seta-esquerda" size={16} /> Páginas anteriores
                    </Link>
                  ) : (
                    <span />
                  )}
                  {spread < spreads && (
                    <Link
                      href={href({ p: String(spread + 1) })}
                      scroll={false}
                      className="strong row brand"
                    >
                      Próximas páginas <Icon name="seta-direita" size={16} />
                    </Link>
                  )}
                </nav>
              )}
            </>
          ))}

        {tab === "tentativas" &&
          (book.attempts.length === 0 ? (
            <div className="empty">
              <p className="h3">Nenhuma tentativa registrada</p>
              <p>
                Quando você procurar uma caixa e não achar, registre: ajuda o dono e conta a
                história.
              </p>
            </div>
          ) : (
            <ul className="panel panel--soft panel--tight">
              {book.attempts.map((a, i) => (
                <li
                  key={`${a.slug}-${i}`}
                  className="log"
                  style={i === 0 ? { borderTop: 0, paddingTop: 0 } : undefined}
                >
                  <Stamp color={a.stampColor} glyph="misterio" size={44} faded />
                  <div className="grow">
                    <Link href={`/caixa/${a.slug}`} className="strong">
                      {a.name}
                    </Link>
                    <p className="mono-s muted">{formatDate(a.foundOn)}</p>
                  </div>
                  <Pill>Tentativa</Pill>
                </li>
              ))}
            </ul>
          ))}

        {tab === "caixas" &&
          (book.planted.length === 0 ? (
            <div className="empty">
              <p className="h3">
                {isOwner ? "Você ainda não plantou nenhuma caixa" : "Nenhuma caixa plantada ainda"}
              </p>
              {isOwner && (
                <ButtonLink href="/plantar" icon="mais">
                  Plantar caixa
                </ButtonLink>
              )}
            </div>
          ) : (
            <>
              <div className="logbook__toolbar">
                <h2 className="h2">{plural(book.planted.length, "caixa", "caixas")}</h2>
                {isOwner && (
                  <ButtonLink href="/plantar" size="sm" icon="mais">
                    Plantar caixa
                  </ButtonLink>
                )}
              </div>
              <div className="card-grid">
                {book.planted.map((box) => (
                  <BoxCard key={box.slug} box={box} />
                ))}
              </div>
            </>
          ))}

        {tab === "quero" &&
          (book.wishlist.length === 0 ? (
            <div className="empty">
              <p className="h3">Sua lista está vazia</p>
              <p>Toque em “Quero achar” na página de uma caixa para guardá-la aqui.</p>
              <ButtonLink href="/explorar" icon="seta-direita">
                Explorar caixas
              </ButtonLink>
            </div>
          ) : (
            <div className="card-grid">
              {book.wishlist.map((box) => (
                <BoxCard key={box.slug} box={box} />
              ))}
            </div>
          ))}
      </section>
    </>
  );
}
