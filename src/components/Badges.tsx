import { BOX_STATUS_LABEL, BOX_TYPE_LABEL, type BoxStatus, type BoxType } from "@/lib/domain";
import { Icon, type IconName } from "./Icon";

const TYPE_ICON: Record<BoxType, IconName> = {
  tradicional: "caixa",
  misterio: "misterio",
  bonus: "mais",
  serie: "serie",
  carona: "troca",
  microbox: "busca",
};

export function TypeBadge({ type, muted = false }: { type: BoxType; muted?: boolean }) {
  return (
    <span className={`badge badge--type badge--${type} ${muted ? "badge--muted" : ""}`}>
      <Icon name={TYPE_ICON[type]} size={14} />
      {BOX_TYPE_LABEL[type]}
    </span>
  );
}

export function StatusBadge({ status }: { status: BoxStatus }) {
  return (
    <span className={`badge badge--status badge--status-${status}`}>
      <span className="badge__dot" />
      {BOX_STATUS_LABEL[status]}
    </span>
  );
}

export function GoldSeal() {
  return (
    <span className="badge badge--gold" title="Favorita da comunidade: nota média 4,5 ou mais">
      <span className="badge__star">
        <Icon name="estrela" size={12} />
      </span>
      Lacre de Ouro
    </span>
  );
}

export function Pill({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "ok" | "brand" | "warn";
}) {
  return <span className={`pill pill--${tone}`}>{children}</span>;
}
