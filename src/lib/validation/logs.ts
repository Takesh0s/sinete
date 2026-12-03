import { z } from "zod";
import { BOX_CONDITIONS, LOG_KINDS } from "@/lib/domain";
import { isoDate, optionalText } from "./shared";

export const logSchema = z.object({
  kind: z.enum(LOG_KINDS),
  foundOn: isoDate,
  condition: z.enum(BOX_CONDITIONS).nullable().optional(),
  rating: z.coerce.number().int().min(1).max(5).nullable().optional(),
  message: optionalText(600),
  messageVisibility: z.enum(["todos", "dono"]).default("todos"),
  alsoFound: z.array(z.string().max(80)).max(20).default([]),
});
export type LogInput = z.infer<typeof logSchema>;
