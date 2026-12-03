import type { Metadata } from "next";
import Link from "next/link";
import { BoxCard } from "@/components/BoxCard";
import { BoxMap } from "@/components/BoxMap";
import { ButtonLink } from "@/components/Button";
import { getCurrentUser } from "@/lib/auth/session";
import { plural } from "@/lib/format";
import { toMarkers } from "@/lib/map";
import { boxFiltersSchema } from "@/lib/validation/boxes";
import { listBoxes } from "@/server/boxes";
import { ExploreFilters } from "./ExploreFilters";
import "@/styles/pages/explore.css";

export const metadata: Metadata = { title: "Explorar caixas" };

type Search = Record<string, string | string[] | undefined>;
const PAGE = 12;

export default async function ExplorePage({ searchParams }: { searchParams: Promise<Search> }) {
  const raw = await searchParams;
  const flat = Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v.join(",") : (v ?? "")]),
  );
  const filters = boxFiltersSchema.parse(flat);
  const user = await getCurrentUser();
  const list = await listBoxes(filters, user);

  const activeCount =
    filters.tipo.length +
    filters.dif.length +
    filters.attr.length +
    filters.trilha.length +
    [
      filters.ativas,
      filters.mao,
      filters.ouro,
      filters.semAchadas,
      filters.semTentadas,
      filters.semSumidas,
      filters.semParadas,
      filters.km != null,
    ].filter(Boolean).length;

  const limit = filters.limite ?? PAGE;
  const more = new URLSearchParams(Object.entries(flat).filter(([, v]) => v !== ""));
  more.set("limite", String(Math.min(60, limit + PAGE)));

  return (
    <div className="container explore">
      <header className="explore__head">
        <p className="eyebrow">Explorar</p>
        <h1 className="h1">Encontre sua próxima caixa</h1>
      </header>

      <ExploreFilters
        filters={filters}
        loggedIn={user != null}
        origin={list.origin}
        activeCount={activeCount}
      />

      <div className="explore__results">
        <BoxMap markers={toMarkers(list.items)} className="explore__map" />

        <p className="explore__count" role="status">
          <span className="h2">{plural(list.total, "caixa", "caixas")}</span>
          {list.matchedCity ? (
            <span className="muted"> em {list.matchedCity}</span>
          ) : filters.q ? (
            <span className="muted"> para “{filters.q}”</span>
          ) : null}
        </p>

        {list.items.length ? (
          <div className="card-grid">
            {list.items.map((box) => (
              <BoxCard key={box.slug} box={box} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p className="h3">Nenhuma caixa por aqui… ainda</p>
            <p>Tente outra cidade, afrouxe os filtros ou plante a primeira caixa da região.</p>
            <div className="wrap" style={{ justifyContent: "center" }}>
              <ButtonLink href="/explorar" variant="secondary">
                Limpar busca
              </ButtonLink>
              <ButtonLink href="/plantar" icon="mais">
                Plantar caixa
              </ButtonLink>
            </div>
          </div>
        )}

        {list.total > list.items.length && limit < 60 && (
          <div className="explore__more">
            <Link href={`/explorar?${more}`} scroll={false} className="btn btn--secondary btn--md">
              Carregar mais caixas
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
