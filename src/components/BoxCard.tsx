import Link from "next/link";
import { plural } from "@/lib/format";
import type { BoxSummary } from "@/server/boxes";
import { TypeBadge } from "./Badges";
import { Icon } from "./Icon";
import { Meter } from "./Meter";
import { Stamp } from "./Stamp";

/** "Card de caixa" from the design system. */
export function BoxCard({ box }: { box: BoxSummary }) {
  return (
    <Link href={`/caixa/${box.slug}`} className="box-card">
      <div className="box-card__art">
        <span className="box-card__perforation" aria-hidden />
        <Stamp color={box.stampColor} glyph={box.stampGlyph} size={104} />
        <span className="box-card__type">
          <TypeBadge type={box.type} />
        </span>
        {box.foundByViewer && (
          <span className="box-card__found">
            <Icon name="check" size={12} />
            Achei
          </span>
        )}
        {box.isDraft && <span className="box-card__found box-card__found--draft">Rascunho</span>}
      </div>
      <div className="box-card__body">
        <h3 className="h3">{box.name}</h3>
        <p className="box-card__meta">
          <Icon name="pin" size={16} />
          <span>{box.locationLabel}</span>
        </p>
        <p className="box-card__meta">
          <Icon name="passos" size={16} />
          <span>{box.hikeLabel}</span>
        </p>
        <div className="box-card__meters">
          <Meter label="Dificuldade" level={box.difficulty} />
          <Meter label="Terreno" level={box.terrain} />
        </div>
        <div className="box-card__foot">
          <span className="small muted">por {box.owner.trailName}</span>
          <span className="mono-s ok">{plural(box.findCount, "achado", "achados")}</span>
        </div>
      </div>
    </Link>
  );
}
