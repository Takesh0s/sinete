import { normalize } from "./geo";

export function slugify(text: string): string {
  return normalize(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function initials(name: string): string {
  const words = name
    .trim()
    .split(/[\s-]+/)
    .filter(Boolean);
  const first = words[0]?.[0] ?? "?";
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : (words[0]?.[1] ?? "");
  return (first + last).toUpperCase();
}

/** `2026-11-05` → `05/11/2026` (dates are plain calendar days, no timezone math). */
export function formatDate(iso: string | Date | null | undefined): string {
  if (!iso) return "—";
  const s = typeof iso === "string" ? iso.slice(0, 10) : toIsoDate(iso);
  const [y, m, d] = s.split("-");
  return `${d}/${m}/${y}`;
}

export function formatShortDate(iso: string): string {
  const [, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}`;
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Today in Brazil, regardless of where the server runs. */
export function todayInBrazil(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

export function relativeDays(iso: string | null | undefined): string {
  if (!iso) return "ainda não foi achada";
  const today = new Date(todayInBrazil() + "T00:00:00Z").getTime();
  const then = new Date(iso.slice(0, 10) + "T00:00:00Z").getTime();
  const days = Math.max(0, Math.round((today - then) / 86_400_000));
  if (days === 0) return "hoje";
  if (days === 1) return "ontem";
  if (days < 30) return `há ${days} dias`;
  if (days < 60) return "há 1 mês";
  if (days < 365) return `há ${Math.floor(days / 30)} meses`;
  return days < 730 ? "há 1 ano" : `há ${Math.floor(days / 365)} anos`;
}

const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];
const MONTHS_SHORT = [
  "JAN",
  "FEV",
  "MAR",
  "ABR",
  "MAI",
  "JUN",
  "JUL",
  "AGO",
  "SET",
  "OUT",
  "NOV",
  "DEZ",
];

export function monthYear(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return `${MONTHS[d.getMonth()]} de ${d.getFullYear()}`;
}

/** Range label for a logbook page, e.g. `OUT–NOV 2026`. */
export function monthRange(isoDates: string[]): string {
  if (isoDates.length === 0) return "";
  const sorted = [...isoDates].sort();
  const first = sorted[0]!;
  const last = sorted[sorted.length - 1]!;
  const a = MONTHS_SHORT[Number(first.slice(5, 7)) - 1];
  const b = MONTHS_SHORT[Number(last.slice(5, 7)) - 1];
  const year = last.slice(0, 4);
  return a === b ? `${a} ${year}` : `${a}–${b} ${year}`;
}

export function formatKm(km: number): string {
  return km.toLocaleString("pt-BR", {
    minimumFractionDigits: km < 100 ? 1 : 0,
    maximumFractionDigits: km < 100 ? 1 : 0,
  });
}

export function formatDuration(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
}

export function formatCount(n: number): string {
  return n.toLocaleString("pt-BR");
}

export function plural(n: number, one: string, many: string): string {
  return `${formatCount(n)} ${n === 1 ? one : many}`;
}
