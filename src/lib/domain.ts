/**
 * Domain vocabulary shared by the server and the UI.
 * Keys are stored in the database; labels are what people read (pt-BR).
 */

export const BOX_TYPES = [
  "tradicional",
  "misterio",
  "bonus",
  "serie",
  "carona",
  "microbox",
] as const;
export type BoxType = (typeof BOX_TYPES)[number];
export const BOX_TYPE_LABEL: Record<BoxType, string> = {
  tradicional: "Tradicional",
  misterio: "Mistério",
  bonus: "Bônus",
  serie: "Série",
  carona: "Carona",
  microbox: "Microbox",
};
/** Types a letterboxer can pick when planting (series and caronas have their own flows). */
export const PLANTABLE_TYPES = ["tradicional", "misterio", "bonus", "microbox"] as const;

/** Boxes whose whereabouts are part of the game and must never be shown. */
export const HIDDEN_LOCATION_TYPES: readonly BoxType[] = ["misterio", "bonus", "carona"];

export const BOX_STATUSES = ["ativa", "indisponivel", "aposentada", "incerta", "sumida"] as const;
export type BoxStatus = (typeof BOX_STATUSES)[number];
export const BOX_STATUS_LABEL: Record<BoxStatus, string> = {
  ativa: "Ativa",
  indisponivel: "Indisponível",
  aposentada: "Aposentada",
  incerta: "Incerta",
  sumida: "Possivelmente sumida",
};

export const VISIBILITIES = ["publica", "boca_a_boca", "clube"] as const;
export type Visibility = (typeof VISIBILITIES)[number];
export const VISIBILITY_LABEL: Record<Visibility, string> = {
  publica: "Pública",
  boca_a_boca: "Boca a boca",
  clube: "Só meu clube",
};
/**
 * Visibilities a letterboxer can choose. "clube" stays in the database for the future club
 * feature, but club membership is not verified yet, so nobody can pick it for now.
 */
export const PLANTABLE_VISIBILITIES = [
  "publica",
  "boca_a_boca",
] as const satisfies readonly Visibility[];

export const HIKE_TYPES = ["na_porta", "passeio", "caminhada", "trilha", "travessia"] as const;
export type HikeType = (typeof HIKE_TYPES)[number];
export const HIKE_TYPE_LABEL: Record<HikeType, string> = {
  na_porta: "Na porta",
  passeio: "Passeio",
  caminhada: "Caminhada",
  trilha: "Trilha",
  travessia: "Travessia",
};

export const STAMP_COLORS = ["lacre", "tinta", "mata"] as const;
export type StampColor = (typeof STAMP_COLORS)[number];
export const STAMP_COLOR_LABEL: Record<StampColor, string> = {
  lacre: "Lacre",
  tinta: "Tinta",
  mata: "Mata",
};

export const STAMP_GLYPHS = [
  "bussola",
  "passos",
  "sol",
  "estrela",
  "misterio",
  "serie",
  "pin",
  "caixa",
  "bandeira",
  "pata",
  "mapa",
  "livro",
  "troca",
  "grupo",
  "enigma",
  "reparo",
] as const;
export type StampGlyph = (typeof STAMP_GLYPHS)[number];

export const STAMP_ORIGINS = ["mao", "sob_medida", "comprado"] as const;
export type StampOrigin = (typeof STAMP_ORIGINS)[number];
export const STAMP_ORIGIN_LABEL: Record<StampOrigin, string> = {
  mao: "Esculpido à mão",
  sob_medida: "Sob medida",
  comprado: "Comprado",
};

export const ATTRIBUTES = ["bussola", "acessivel", "criancas", "pets"] as const;
export type Attribute = (typeof ATTRIBUTES)[number];
export const ATTRIBUTE_LABEL: Record<Attribute, string> = {
  bussola: "Precisa de bússola",
  acessivel: "Acessível (PcD)",
  criancas: "Bom para crianças",
  pets: "Aceita pets",
};

export const STEP_KINDS = ["marco", "passos", "rumo", "texto"] as const;
export type StepKind = (typeof STEP_KINDS)[number];
export const STEP_KIND_LABEL: Record<StepKind, string> = {
  marco: "Marco",
  passos: "Passos",
  rumo: "Rumo",
  texto: "Texto",
};

export const LOG_KINDS = ["achado", "tentativa"] as const;
export type LogKind = (typeof LOG_KINDS)[number];

export const BOX_CONDITIONS = ["otimo", "manutencao", "molhada", "livro_cheio"] as const;
export type BoxCondition = (typeof BOX_CONDITIONS)[number];
export const BOX_CONDITION_LABEL: Record<BoxCondition, string> = {
  otimo: "Em ótimo estado",
  manutencao: "Precisa de manutenção",
  molhada: "Molhada",
  livro_cheio: "Livro cheio",
};

export const SORTS = ["proximas", "novas", "achadas", "avaliadas"] as const;
export type Sort = (typeof SORTS)[number];
export const SORT_LABEL: Record<Sort, string> = {
  proximas: "Mais próximas",
  novas: "Mais novas",
  achadas: "Mais achadas",
  avaliadas: "Melhor avaliadas",
};

/** "Lacre de Ouro" (gold seal): community favorite, earned through private votes. */
export const GOLD_SEAL_MIN_AVG = 4.5;
export const GOLD_SEAL_MIN_VOTES = 5;
