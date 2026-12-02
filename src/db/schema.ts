import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  doublePrecision,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

/* ───────────── Enums ───────────── */

export const boxTypeEnum = pgEnum("box_type", [
  "tradicional",
  "misterio",
  "bonus",
  "serie",
  "carona",
  "microbox",
]);
export const boxStatusEnum = pgEnum("box_status", [
  "ativa",
  "indisponivel",
  "aposentada",
  "incerta",
  "sumida",
]);
export const visibilityEnum = pgEnum("clue_visibility", ["publica", "boca_a_boca", "clube"]);
export const hikeTypeEnum = pgEnum("hike_type", [
  "na_porta",
  "passeio",
  "caminhada",
  "trilha",
  "travessia",
]);
export const stampColorEnum = pgEnum("stamp_color", ["lacre", "tinta", "mata"]);
export const stampOriginEnum = pgEnum("stamp_origin", ["mao", "sob_medida", "comprado"]);
export const stepKindEnum = pgEnum("clue_step_kind", ["marco", "passos", "rumo", "texto"]);
export const logKindEnum = pgEnum("log_kind", ["achado", "tentativa"]);
export const boxConditionEnum = pgEnum("box_condition", [
  "otimo",
  "manutencao",
  "molhada",
  "livro_cheio",
]);
export const messageVisibilityEnum = pgEnum("message_visibility", ["todos", "dono"]);

/* ───────────── Tables ─────────────
 * Row Level Security is on for every table and no policy is defined: the app connects as
 * the owner of the tables, which bypasses RLS, while roles such as Supabase's `anon` and
 * `authenticated` (Data API) can read or change nothing.
 */

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    trailName: text("trail_name").notNull(),
    slug: text("slug").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    city: text("city").notNull(),
    state: text("state"),
    // Coordinates of the user's city center, used only for the "X km daqui" label.
    lat: doublePrecision("lat"),
    lng: doublePrecision("lng"),
    clubName: text("club_name"),
    stampColor: stampColorEnum("stamp_color").notNull().default("tinta"),
    stampGlyph: text("stamp_glyph").notNull().default("passos"),
    // Private by default: members choose to publish their logbook.
    logbookPublic: boolean("logbook_public").notNull().default(false),
    acceptedTermsAt: timestamp("accepted_terms_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("users_email_uq").on(t.email),
    uniqueIndex("users_slug_uq").on(t.slug),
    uniqueIndex("users_trail_name_uq").on(sql`lower(${t.trailName})`),
  ],
).enableRLS();

export const sessions = pgTable(
  "sessions",
  {
    // SHA-256 of the random token kept in the cookie; the raw token is never stored.
    id: text("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
).enableRLS();

export const series = pgTable(
  "series",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    total: smallint("total").notNull(),
  },
  (t) => [
    uniqueIndex("series_slug_uq").on(t.slug),
    check("series_total_ck", sql`${t.total} between 1 and 100`),
  ],
).enableRLS();

export const boxes = pgTable(
  "boxes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: boxTypeEnum("type").notNull().default("tradicional"),
    status: boxStatusEnum("status").notNull().default("ativa"),
    visibility: visibilityEnum("visibility").notNull().default("publica"),
    // null = draft, not listed anywhere but "Minhas caixas".
    publishedAt: timestamp("published_at", { withTimezone: true }),

    placeName: text("place_name").notNull(),
    city: text("city").notNull(),
    state: text("state"),
    // Approximate position only (rounded to ~1 km on write). The exact hiding
    // place is never stored: finding it is what the clue is for.
    approxLat: doublePrecision("approx_lat"),
    approxLng: doublePrecision("approx_lng"),

    hikeType: hikeTypeEnum("hike_type").notNull().default("passeio"),
    distanceKm: doublePrecision("distance_km"),
    durationMin: integer("duration_min"),
    difficulty: smallint("difficulty").notNull().default(1),
    terrain: smallint("terrain").notNull().default(1),
    size: text("size"),

    stampColor: stampColorEnum("stamp_color").notNull().default("lacre"),
    stampGlyph: text("stamp_glyph").notNull().default("bussola"),
    stampOrigin: stampOriginEnum("stamp_origin").notNull().default("mao"),
    attributes: text("attributes")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),

    intro: text("intro"),
    hint: text("hint"),
    clueUpdatedAt: timestamp("clue_updated_at", { withTimezone: true }).notNull().defaultNow(),
    plantedOn: date("planted_on"),

    // Bonus boxes: the clue is shown only to people who have found the parent box.
    parentBoxId: uuid("parent_box_id").references((): AnyPgColumn => boxes.id, {
      onDelete: "set null",
    }),
    seriesId: uuid("series_id").references(() => series.id, { onDelete: "set null" }),
    seriesIndex: smallint("series_index"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("boxes_slug_uq").on(t.slug),
    index("boxes_owner_idx").on(t.ownerId),
    index("boxes_city_idx").on(t.city),
    index("boxes_published_idx").on(t.publishedAt),
    check("boxes_difficulty_ck", sql`${t.difficulty} between 1 and 5`),
    check("boxes_terrain_ck", sql`${t.terrain} between 1 and 5`),
    check("boxes_distance_ck", sql`${t.distanceKm} is null or ${t.distanceKm} between 0 and 200`),
    check(
      "boxes_duration_ck",
      sql`${t.durationMin} is null or ${t.durationMin} between 0 and 2880`,
    ),
    check("boxes_series_index_ck", sql`${t.seriesIndex} is null or ${t.seriesIndex} >= 1`),
  ],
).enableRLS();

export const clueSteps = pgTable(
  "clue_steps",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    boxId: uuid("box_id")
      .notNull()
      .references(() => boxes.id, { onDelete: "cascade" }),
    position: smallint("position").notNull(),
    kind: stepKindEnum("kind").notNull().default("texto"),
    text: text("text").notNull(),
    fromLandmark: text("from_landmark"),
    paces: integer("paces"),
    bearing: smallint("bearing"),
  },
  (t) => [
    uniqueIndex("clue_steps_box_pos_uq").on(t.boxId, t.position),
    check("clue_steps_paces_ck", sql`${t.paces} is null or ${t.paces} between 1 and 5000`),
    check("clue_steps_bearing_ck", sql`${t.bearing} is null or ${t.bearing} between 0 and 360`),
  ],
).enableRLS();

export const logs = pgTable(
  "logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    boxId: uuid("box_id")
      .notNull()
      .references(() => boxes.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: logKindEnum("kind").notNull(),
    foundOn: date("found_on").notNull(),
    condition: boxConditionEnum("condition"),
    // Private vote: only ever exposed as an average.
    rating: smallint("rating"),
    message: text("message"),
    messageVisibility: messageVisibilityEnum("message_visibility").notNull().default("todos"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("logs_box_idx").on(t.boxId),
    index("logs_user_idx").on(t.userId),
    // A letterboxer can find a box only once (attempts are unlimited).
    uniqueIndex("logs_one_find_per_user_uq")
      .on(t.boxId, t.userId)
      .where(sql`${t.kind} = 'achado'`),
    check("logs_rating_ck", sql`${t.rating} is null or ${t.rating} between 1 and 5`),
  ],
).enableRLS();

export const wishlist = pgTable(
  "wishlist",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    boxId: uuid("box_id")
      .notNull()
      .references(() => boxes.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.boxId] })],
).enableRLS();

/* ───────────── Relations ───────────── */

export const usersRelations = relations(users, ({ many }) => ({
  boxes: many(boxes),
  logs: many(logs),
}));

export const seriesRelations = relations(series, ({ many, one }) => ({
  boxes: many(boxes),
  owner: one(users, { fields: [series.ownerId], references: [users.id] }),
}));

export const boxesRelations = relations(boxes, ({ one, many }) => ({
  owner: one(users, { fields: [boxes.ownerId], references: [users.id] }),
  series: one(series, { fields: [boxes.seriesId], references: [series.id] }),
  parent: one(boxes, {
    fields: [boxes.parentBoxId],
    references: [boxes.id],
    relationName: "bonus",
  }),
  steps: many(clueSteps),
  logs: many(logs),
}));

export const clueStepsRelations = relations(clueSteps, ({ one }) => ({
  box: one(boxes, { fields: [clueSteps.boxId], references: [boxes.id] }),
}));

export const logsRelations = relations(logs, ({ one }) => ({
  box: one(boxes, { fields: [logs.boxId], references: [boxes.id] }),
  user: one(users, { fields: [logs.userId], references: [users.id] }),
}));

export type User = typeof users.$inferSelect;
export type Box = typeof boxes.$inferSelect;
export type ClueStep = typeof clueSteps.$inferSelect;
export type Log = typeof logs.$inferSelect;
export type Series = typeof series.$inferSelect;
