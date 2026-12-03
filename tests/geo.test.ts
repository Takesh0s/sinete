import { describe, expect, it } from "vitest";
import { findCity, haversineKm, roundApprox, splitCityState } from "@/lib/geo";

describe("geo helpers", () => {
  it("finds cities regardless of accents, case and separators", () => {
    expect(findCity("brasilia")?.state).toBe("DF");
    expect(findCity("Brasília - DF")?.name).toBe("Brasília");
    expect(findCity("sao paulo, sp")?.name).toBe("São Paulo");
    expect(findCity("Cidade Inventada")).toBeNull();
    expect(findCity("")).toBeNull();
  });

  it("splits free-form city input into city and state", () => {
    expect(splitCityState("Curitiba, PR")).toEqual({ city: "Curitiba", state: "PR" });
    expect(splitCityState("Alto Paraíso, GO")).toEqual({ city: "Alto Paraíso", state: "GO" });
    expect(splitCityState("Vila Nova")).toEqual({ city: "Vila Nova", state: null });
  });

  it("measures great-circle distances", () => {
    const brasilia = findCity("Brasília")!;
    const goiania = findCity("Goiânia")!;
    expect(haversineKm(brasilia.lat, brasilia.lng, goiania.lat, goiania.lng)).toBeCloseTo(173, -1);
    expect(haversineKm(brasilia.lat, brasilia.lng, brasilia.lat, brasilia.lng)).toBe(0);
  });

  it("never keeps more precision than about one kilometer", () => {
    expect(roundApprox(-15.793912345)).toBe(-15.79);
    expect(roundApprox(-47.886)).toBe(-47.89);
  });
});
