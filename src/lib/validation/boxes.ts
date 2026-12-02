import { z } from "zod";
import {
  ATTRIBUTES,
  BOX_TYPES,
  HIKE_TYPES,
  PLANTABLE_TYPES,
  SORTS,
  STAMP_COLORS,
  STAMP_GLYPHS,
  STAMP_ORIGINS,
  STEP_KINDS,
  PLANTABLE_VISIBILITIES,
} from "@/lib/domain";
import { optionalText, trimmed } from "./shared";

export const clueStepSchema = z.object({
  kind: z.enum(STEP_KINDS),
  text: trimmed(500).min(1, "Escreva o passo."),
  fromLandmark: optionalText(80),
  paces: z.coerce.number().int().min(1).max(5000).nullable().optional(),
  bearing: z.coerce.number().int().min(0).max(360).nullable().optional(),
});
export type ClueStepInput = z.infer<typeof clueStepSchema>;

export const boxSchema = z.object({
  name: trimmed(60).min(3, "Dê um nome à caixa."),
  type: z.enum(PLANTABLE_TYPES),
  visibility: z.enum(PLANTABLE_VISIBILITIES),
  placeName: trimmed(100).min(2, "Informe o parque, praça ou trilha."),
  city: trimmed(80).min(2, "Informe a cidade."),
  // Optional approximate position (browser geolocation). Rounded to ~1 km on the server.
  approxLat: z.coerce.number().min(-90).max(90).nullable().optional(),
  approxLng: z.coerce.number().min(-180).max(180).nullable().optional(),
  hikeType: z.enum(HIKE_TYPES),
  distanceKm: z.coerce.number().min(0).max(200).nullable().optional(),
  durationMin: z.coerce.number().int().min(0).max(2880).nullable().optional(),
  difficulty: z.coerce.number().int().min(1).max(5),
  terrain: z.coerce.number().int().min(1).max(5),
  size: optionalText(40),
  stampColor: z.enum(STAMP_COLORS),
  stampGlyph: z.enum(STAMP_GLYPHS),
  stampOrigin: z.enum(STAMP_ORIGINS),
  attributes: z.array(z.enum(ATTRIBUTES)).max(ATTRIBUTES.length).default([]),
  intro: optionalText(600),
  hint: optionalText(300),
  parentBoxSlug: optionalText(80),
  steps: z.array(clueStepSchema).max(30, "Máximo de 30 passos."),
  publish: z.boolean().default(false),
});
export type BoxInput = z.infer<typeof boxSchema>;

const csv = <T extends string>(values: readonly T[]) =>
  z
    .string()
    .optional()
    .transform((v) =>
      (v ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter((s): s is T => (values as readonly string[]).includes(s)),
    );
const flag = z
  .string()
  .optional()
  .transform((v) => v === "1" || v === "true");

/** Query string of /explorar and GET /api/v1/boxes. */
export const boxFiltersSchema = z.object({
  q: z.string().trim().max(80).optional(),
  tipo: csv(BOX_TYPES),
  dif: csv(["facil", "media", "dificil"] as const),
  attr: csv(ATTRIBUTES),
  trilha: csv(HIKE_TYPES),
  ativas: flag,
  mao: flag,
  ouro: flag,
  semAchadas: flag,
  semTentadas: flag,
  semSumidas: flag,
  semParadas: flag,
  km: z.coerce.number().min(1).max(500).optional().catch(undefined),
  ordem: z.enum(SORTS).optional().catch(undefined),
  limite: z.coerce.number().int().min(1).max(60).optional().catch(undefined),
});
export type BoxFilters = z.infer<typeof boxFiltersSchema>;
