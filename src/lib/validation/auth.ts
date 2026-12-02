import { z } from "zod";
import { STAMP_COLORS, STAMP_GLYPHS } from "@/lib/domain";
import { optionalText, trimmed } from "./shared";

/**
 * NIST SP 800-63B-4: when a password is the only factor it must have at least 15 characters,
 * and composition rules (a digit, a letter…) are not required. A short phrase works well.
 */
export const PASSWORD_MIN_LENGTH = 15;

export const registerSchema = z.object({
  trailName: trimmed(40)
    .min(3, "Use pelo menos 3 caracteres.")
    .regex(/^[\p{L}\p{N} .'-]+$/u, "Use só letras, números e espaços."),
  email: z.string().trim().toLowerCase().email("E-mail inválido.").max(200),
  password: z
    .string()
    .min(
      PASSWORD_MIN_LENGTH,
      `Use pelo menos ${PASSWORD_MIN_LENGTH} caracteres. Uma frase curta funciona bem.`,
    )
    .max(200, "Máximo de 200 caracteres."),
  city: trimmed(80).min(2, "Informe sua cidade."),
  clubName: optionalText(80),
  acceptTerms: z.literal(true, { message: "É preciso aceitar o código de conduta." }),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("E-mail inválido."),
  password: z.string().min(1, "Informe a senha.").max(200),
});

export const profileSchema = z
  .object({
    stampColor: z.enum(STAMP_COLORS),
    stampGlyph: z.enum(STAMP_GLYPHS),
    logbookPublic: z.boolean(),
  })
  .partial();
export type ProfileInput = z.infer<typeof profileSchema>;
