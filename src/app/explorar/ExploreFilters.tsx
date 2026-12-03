"use client";

import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { TypeBadge } from "@/components/Badges";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import {
  ATTRIBUTES,
  ATTRIBUTE_LABEL,
  BOX_TYPES,
  HIKE_TYPES,
  HIKE_TYPE_LABEL,
  SORTS,
  SORT_LABEL,
} from "@/lib/domain";
import type { BoxFilters } from "@/lib/validation/boxes";

const MULTI = ["tipo", "dif", "attr", "trilha"] as const;
const FLAGS = [
  "ativas",
  "mao",
  "ouro",
  "semAchadas",
  "semTentadas",
  "semSumidas",
  "semParadas",
] as const;

function Check({
  name,
  value,
  label,
  checked,
}: {
  name: string;
  value?: string;
  label: string;
  checked: boolean;
}) {
  return (
    <label className="check">
      <input type="checkbox" name={name} value={value ?? "1"} defaultChecked={checked} />
      <span>{label}</span>
    </label>
  );
}

/**
 * Search box, sort and filter panel of /explorar. Filters live in the URL so a
 * search can be shared, bookmarked and rendered on the server.
 */
export function ExploreFilters({
  filters,
  loggedIn,
  origin,
  activeCount,
}: {
  filters: BoxFilters;
  loggedIn: boolean;
  origin: string | null;
  activeCount: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const form = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [km, setKm] = useState(filters.km ?? 100);
  const [pending, startTransition] = useTransition();

  function apply() {
    if (!form.current) return;
    const data = new FormData(form.current);
    const params = new URLSearchParams();
    const q = String(data.get("q") ?? "").trim();
    if (q) params.set("q", q);
    for (const key of MULTI) {
      const values = data.getAll(key).map(String);
      if (values.length) params.set(key, values.join(","));
    }
    for (const key of FLAGS) if (data.get(key)) params.set(key, "1");
    const range = Number(data.get("km"));
    if (origin && range && range < 100) params.set("km", String(range));
    const sort = String(data.get("ordem") ?? "");
    if (sort && sort !== "padrao") params.set("ordem", sort);
    startTransition(() =>
      router.replace(params.size ? `${pathname}?${params}` : pathname, { scroll: false }),
    );
  }

  function clear() {
    form.current
      ?.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')
      .forEach((input) => (input.checked = false));
    setKm(100);
    startTransition(() =>
      router.replace(filters.q ? `${pathname}?q=${encodeURIComponent(filters.q)}` : pathname, {
        scroll: false,
      }),
    );
  }

  return (
    <form
      ref={form}
      id="filtros"
      className="explore-form"
      aria-busy={pending}
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
      onChange={(e) => {
        const target = e.target as unknown as HTMLInputElement;
        if (target.name !== "q" && target.type !== "range") apply();
      }}
    >
      <div className="explore-search">
        <div className="field grow">
          <label className="label" htmlFor="q">
            Onde?
          </label>
          <input
            id="q"
            name="q"
            className="field__input"
            placeholder="Cidade, parque ou trilha"
            defaultValue={filters.q ?? ""}
            enterKeyHint="search"
          />
          <p className="field__help only-desktop">Ex.: Parque da Cidade, Brasília</p>
        </div>
        <Button type="submit" icon="busca">
          Buscar
        </Button>
      </div>

      <div className="explore-toolbar">
        <button
          type="button"
          className="chip"
          aria-expanded={open}
          aria-controls="painel-filtros"
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name="filtro" size={16} />
          Filtros{activeCount ? ` · ${activeCount}` : ""}
        </button>
        <label className="explore-sort">
          <span className="small muted">Ordenar por</span>
          <select name="ordem" defaultValue={filters.ordem ?? "padrao"} aria-label="Ordenar por">
            <option value="padrao">{origin ? "Mais próximas" : "Mais novas"}</option>
            {SORTS.filter(
              (s) => s !== (origin ? "proximas" : "novas") && (origin || s !== "proximas"),
            ).map((s) => (
              <option key={s} value={s}>
                {SORT_LABEL[s]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <aside
        id="painel-filtros"
        className={open ? "filters panel is-open" : "filters panel"}
        aria-label="Filtros"
      >
        <div className="row between">
          <h2 className="h3 row">
            <Icon name="filtro" size={20} /> Filtros
          </h2>
          <button type="button" className="small brand" onClick={clear}>
            Limpar
          </button>
        </div>

        <fieldset>
          <legend className="label">Tipo de caixa</legend>
          <div className="wrap">
            {BOX_TYPES.map((t) => (
              <label key={t} className="type-toggle">
                <input
                  type="checkbox"
                  name="tipo"
                  value={t}
                  defaultChecked={filters.tipo.includes(t)}
                />
                <TypeBadge type={t} />
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Dificuldade</legend>
          <Check
            name="dif"
            value="facil"
            label="Fácil (1–2)"
            checked={filters.dif.includes("facil")}
          />
          <Check
            name="dif"
            value="media"
            label="Média (3)"
            checked={filters.dif.includes("media")}
          />
          <Check
            name="dif"
            value="dificil"
            label="Difícil (4–5)"
            checked={filters.dif.includes("dificil")}
          />
        </fieldset>

        <fieldset>
          <legend className="label">Atributos</legend>
          {ATTRIBUTES.map((a) => (
            <Check
              key={a}
              name="attr"
              value={a}
              label={ATTRIBUTE_LABEL[a]}
              checked={filters.attr.includes(a)}
            />
          ))}
        </fieldset>

        <fieldset>
          <legend className="label">Tipo de trilha</legend>
          <div className="wrap">
            {HIKE_TYPES.map((h) => (
              <label key={h} className="chip">
                <input
                  type="checkbox"
                  name="trilha"
                  value={h}
                  defaultChecked={filters.trilha.includes(h)}
                />
                {HIKE_TYPE_LABEL[h]}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Situação</legend>
          <Check name="ativas" label="Só caixas ativas" checked={filters.ativas} />
          <Check name="mao" label="Só carimbo feito à mão" checked={filters.mao} />
          <Check name="ouro" label="Só com Lacre de Ouro" checked={filters.ouro} />
        </fieldset>

        <fieldset>
          <legend className="label">Ocultar</legend>
          {loggedIn && (
            <Check name="semAchadas" label="Que eu já achei" checked={filters.semAchadas} />
          )}
          {loggedIn && (
            <Check name="semTentadas" label="Que eu já tentei" checked={filters.semTentadas} />
          )}
          <Check name="semSumidas" label="Possivelmente sumidas" checked={filters.semSumidas} />
          <Check name="semParadas" label="Sem achados há 1 ano" checked={filters.semParadas} />
        </fieldset>

        {origin && (
          <fieldset>
            <legend className="label">Distância</legend>
            <input
              type="range"
              name="km"
              min={5}
              max={100}
              step={5}
              value={km}
              onChange={(e) => setKm(Number(e.target.value))}
              onPointerUp={apply}
              onKeyUp={apply}
              className="range"
              aria-label="Distância máxima em km"
            />
            <p className="mono-s muted">
              {km >= 100 ? `Qualquer distância de ${origin}` : `Até ${km} km de ${origin}`}
            </p>
          </fieldset>
        )}

        <Button
          type="button"
          variant="secondary"
          block
          className="only-mobile"
          onClick={() => setOpen(false)}
        >
          Ver resultados
        </Button>
      </aside>
    </form>
  );
}
