"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { BoxType } from "@/lib/domain";
import { TypeBadge } from "./Badges";
import { Icon } from "./Icon";
import { MapIllustration, MapPin } from "./MapIllustration";

export interface MapMarker {
  slug: string;
  name: string;
  type: BoxType;
  lat: number;
  lng: number;
  found: boolean;
  meta: string;
}

/**
 * Places approximate positions on the illustrated map (relative to each other, not to scale).
 * The top band is left free for the caption.
 */
function project(markers: MapMarker[]): Map<string, { x: number; y: number }> {
  const out = new Map<string, { x: number; y: number }>();
  if (markers.length === 0) return out;
  const lats = markers.map((m) => m.lat);
  const lngs = markers.map((m) => m.lng);
  const minLat = Math.min(...lats);
  const minLng = Math.min(...lngs);
  const spanLat = Math.max(...lats) - minLat;
  const spanLng = Math.max(...lngs) - minLng;
  for (const m of markers) {
    const fx = spanLng > 0 ? (m.lng - minLng) / spanLng : 0.5;
    const fy = spanLat > 0 ? (m.lat - minLat) / spanLat : 0.5;
    out.set(m.slug, { x: 10 + fx * 80, y: 36 + (1 - fy) * 52 });
  }
  return out;
}

export function BoxMap({ markers, className = "" }: { markers: MapMarker[]; className?: string }) {
  const [selected, setSelected] = useState<string | null>(null);
  const positions = useMemo(() => project(markers), [markers]);
  const current = markers.find((m) => m.slug === selected) ?? null;

  return (
    <div className={`map ${className}`}>
      <MapIllustration />
      <span className="map__caption mono-s">Mapa ilustrado · posições aproximadas</span>
      {markers.map((m) => {
        const pos = positions.get(m.slug)!;
        const isSelected = m.slug === selected;
        return (
          <button
            key={m.slug}
            type="button"
            className={isSelected ? "map__pin is-selected" : "map__pin"}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            aria-label={`${m.name}${m.found ? " (já achei)" : ""}`}
            aria-pressed={isSelected}
            onClick={() => setSelected(isSelected ? null : m.slug)}
          >
            <MapPin tone={m.found ? "found" : "box"} selected={isSelected} />
          </button>
        );
      })}
      {current && (
        <div className="map__popup" role="dialog" aria-label={current.name}>
          <button
            type="button"
            className="map__close"
            aria-label="Fechar"
            onClick={() => setSelected(null)}
          >
            <Icon name="fechar" size={16} />
          </button>
          <TypeBadge type={current.type} />
          <p className="h3">{current.name}</p>
          <p className="mono-s muted">{current.meta}</p>
          <Link href={`/caixa/${current.slug}`} className="link row">
            Ver caixa <Icon name="seta-direita" size={16} />
          </Link>
        </div>
      )}
    </div>
  );
}
