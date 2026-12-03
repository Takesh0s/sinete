import { afterEach, describe, expect, it, vi } from "vitest";
import {
  formatCount,
  formatDate,
  formatDuration,
  formatKm,
  initials,
  monthRange,
  plural,
  relativeDays,
  slugify,
} from "@/lib/format";

describe("format helpers", () => {
  afterEach(() => vi.useRealTimers());

  it("builds URL-safe slugs from Portuguese names", () => {
    expect(slugify("Caixa do Ipê Amarelo")).toBe("caixa-do-ipe-amarelo");
    expect(slugify("  Trilha do Cerrado 2/5 ")).toBe("trilha-do-cerrado-2-5");
    expect(slugify("Ação & Coração!")).toBe("acao-coracao");
  });

  it("derives initials from trail names", () => {
    expect(initials("Sabiá Curioso")).toBe("SC");
    expect(initials("Lobo-guará")).toBe("LG");
    expect(initials("Coruja")).toBe("CO");
  });

  it("formats calendar dates without timezone shifts", () => {
    expect(formatDate("2026-11-05")).toBe("05/11/2026");
    expect(formatDate(null)).toBe("—");
  });

  it("labels logbook pages with a month range", () => {
    expect(monthRange(["2026-11-05", "2026-10-12"])).toBe("OUT–NOV 2026");
    expect(monthRange(["2026-09-01", "2026-09-30"])).toBe("SET 2026");
    expect(monthRange([])).toBe("");
  });

  it("formats distances, durations and counts in pt-BR", () => {
    expect(formatKm(3.42)).toBe("3,4");
    expect(formatKm(120)).toBe("120");
    expect(formatDuration(30)).toBe("30 min");
    expect(formatDuration(100)).toBe("1h40");
    expect(formatDuration(120)).toBe("2h");
    expect(formatCount(9310)).toBe("9.310");
    expect(plural(1, "achado", "achados")).toBe("1 achado");
    expect(plural(12, "achado", "achados")).toBe("12 achados");
  });

  it("describes how long ago a box was last found", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-19T15:00:00Z"));
    expect(relativeDays("2026-11-19")).toBe("hoje");
    expect(relativeDays("2026-11-18")).toBe("ontem");
    expect(relativeDays("2026-11-09")).toBe("há 10 dias");
    expect(relativeDays("2026-08-19")).toBe("há 3 meses");
    expect(relativeDays(null)).toBe("ainda não foi achada");
  });
});
