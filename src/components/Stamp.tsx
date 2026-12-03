import type { CSSProperties } from "react";
import type { StampColor } from "@/lib/domain";
import { Icon } from "./Icon";

/** "Impressão de carimbo": the inked impression of a hand-carved stamp. */
export function Stamp({
  color,
  glyph,
  size = 112,
  rotate = 0,
  faded = false,
  className = "",
}: {
  color: StampColor;
  glyph: string;
  size?: number;
  rotate?: number;
  faded?: boolean;
  className?: string;
}) {
  const style = {
    "--stamp-size": `${size}px`,
    transform: rotate ? `rotate(${rotate}deg)` : undefined,
  } as CSSProperties;
  return (
    <span
      className={`stamp stamp--${color} ${faded ? "stamp--faded" : ""} ${className}`}
      style={style}
      aria-hidden
    >
      <svg viewBox="0 0 112 112" fill="none">
        <circle cx="56" cy="56" r="54" stroke="currentColor" strokeWidth="4" />
        <circle
          cx="56"
          cy="56"
          r="45.25"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
      </svg>
      <Icon name={glyph} size={Math.round(size * 0.39)} />
    </span>
  );
}
