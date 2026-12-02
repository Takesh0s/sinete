import { z } from "zod";

/** Trimmed string with a maximum length and a pt-BR error message. */
export const trimmed = (max: number) => z.string().trim().max(max, `Máximo de ${max} caracteres.`);

/** Optional free text: empty strings become `null`. */
export const optionalText = (max: number) =>
  trimmed(max)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();

/** Calendar date in ISO format (YYYY-MM-DD). */
export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.");
