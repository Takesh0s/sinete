import { and, asc, eq, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { boxes, clueSteps, logs, users, wishlist, type User } from "@/db/schema";
import {
  BOX_TYPE_LABEL,
  GOLD_SEAL_MIN_AVG,
  GOLD_SEAL_MIN_VOTES,
  HIDDEN_LOCATION_TYPES,
  HIKE_TYPE_LABEL,
  type Attribute,
  type BoxStatus,
  type BoxType,
  type HikeType,
  type Sort,
  type StampColor,
  type StampOrigin,
  type StepKind,
  type Visibility,
} from "@/lib/domain";
import { forbidden, invalid, notFound } from "@/lib/errors";
import { formatDuration, formatKm, slugify, todayInBrazil } from "@/lib/format";
import { findCity, normalize, roundApprox, splitCityState } from "@/lib/geo";
import type { BoxFilters, BoxInput } from "@/lib/validation/boxes";

/* ───────────── Public shapes ───────────── */

export interface BoxSummary {
  slug: string;
  name: string;
  type: BoxType;
  typeLabel: string;
  status: BoxStatus;
  isDraft: boolean;
  /** Privacy-aware: never contains the place of a mystery, bonus or carona box. */
  locationLabel: string;
  hikeLabel: string;
  difficulty: number;
  terrain: number;
  stampColor: StampColor;
  stampGlyph: string;
  owner: { trailName: string; slug: string };
  findCount: number;
  avgRating: number | null;
  ratingCount: number;
  goldSeal: boolean;
  foundByViewer: boolean;
  distanceKm: number | null;
  /** Approximate (~1 km) position for the map; null when the location is secret. */
  marker: { lat: number; lng: number } | null;
  series: { name: string; index: number; total: number } | null;
}

export interface BoxLogEntry {
  id: string;
  kind: "achado" | "tentativa";
  foundOn: string;
  author: { trailName: string; slug: string; stampColor: StampColor; stampGlyph: string };
  /** null when the author chose "só o dono" and the viewer is someone else. */
  message: string | null;
  messageHidden: boolean;
}

export interface BoxDetail extends BoxSummary {
  visibility: Visibility;
  placeName: string | null;
  cityLabel: string | null;
  intro: string | null;
  steps: { position: number; kind: StepKind; text: string }[];
  /** Why the clue is not shown, when it is not. */
  clueLocked: null | { reason: "bonus"; parent: { name: string; slug: string } | null };
  hasHint: boolean;
  hint: string | null;
  clueUpdatedAt: string;
  plantedOn: string | null;
  lastFoundOn: string | null;
  size: string | null;
  stampOrigin: StampOrigin;
  attributes: Attribute[];
  hikeType: HikeType;
  attemptCount: number;
  logs: BoxLogEntry[];
  seriesBoxes: {
    slug: string;
    name: string;
    index: number;
    stampColor: StampColor;
    stampGlyph: string;
    foundByViewer: boolean;
    current: boolean;
  }[];
  viewer: { isOwner: boolean; found: boolean; wishlisted: boolean; loggedIn: boolean };
}

export interface BoxList {
  items: BoxSummary[];
  total: number;
  /** Where distances are measured from, e.g. "Brasília, DF". */
  origin: string | null;
  /** City the text search resolved to, if any. */
  matchedCity: string | null;
}

/* ───────────── Query building ───────────── */

interface Origin {
  lat: number;
  lng: number;
  label: string;
}

interface BoxRow extends Record<string, unknown> {
  id: string;
  slug: string;
  name: string;
  owner_id: string;
  type: BoxType;
  status: BoxStatus;
  visibility: Visibility;
  published_at: string | null;
  place_name: string;
  city: string;
  state: string | null;
  approx_lat: number | null;
  approx_lng: number | null;
  hike_type: HikeType;
  distance_km: number | null;
  duration_min: number | null;
  difficulty: number;
  terrain: number;
  size: string | null;
  stamp_color: StampColor;
  stamp_glyph: string;
  stamp_origin: StampOrigin;
  attributes: Attribute[];
  intro: string | null;
  hint: string | null;
  clue_updated_at: string;
  planted_on: string | null;
  parent_box_id: string | null;
  series_id: string | null;
  series_index: number | null;
  owner_name: string;
  owner_slug: string;
  series_name: string | null;
  series_total: number | null;
  parent_name: string | null;
  parent_slug: string | null;
  find_count: number;
  attempt_count: number;
  avg_rating: number | null;
  rating_count: number;
  last_found_on: string | null;
  found_by_viewer: boolean;
  tried_by_viewer: boolean;
  dist: number | null;
  total?: number;
}

const ACCENTS_FROM = "áàâãäéèêëíìîïóòôõöúùûüç";
const ACCENTS_TO = "aaaaaeeeeiiiiooooouuuuc";
const plain = (col: SQL) => sql`translate(lower(${col}), ${ACCENTS_FROM}, ${ACCENTS_TO})`;

function baseCte(viewer: User | null, origin: Origin | null): SQL {
  const viewerId = viewer?.id ?? null;
  // Secret boxes get no distance at all, so sorting by proximity cannot hint at where they are.
  const dist = origin
    ? sql`case when b.type in ('misterio', 'bonus', 'carona') then null else (6371 * 2 * asin(sqrt(
        power(sin(radians(b.approx_lat - ${origin.lat}) / 2), 2) +
        cos(radians(${origin.lat})) * cos(radians(b.approx_lat)) *
        power(sin(radians(b.approx_lng - ${origin.lng}) / 2), 2)))) end`
    : sql`null::float8`;
  const byViewer = (kind: "achado" | "tentativa") =>
    viewerId
      ? sql`exists(select 1 from logs l where l.box_id = b.id and l.user_id = ${viewerId} and l.kind = ${kind})`
      : sql`false`;

  return sql`
    with base as (
      select
        b.id, b.slug, b.name, b.owner_id, b.type, b.status, b.visibility, b.published_at,
        b.place_name, b.city, b.state, b.approx_lat, b.approx_lng, b.hike_type, b.distance_km,
        b.duration_min, b.difficulty, b.terrain, b.size, b.stamp_color, b.stamp_glyph,
        b.stamp_origin, b.attributes, b.intro, b.hint,
        to_char(b.clue_updated_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as clue_updated_at,
        b.planted_on::text as planted_on, b.parent_box_id, b.series_id, b.series_index,
        u.trail_name as owner_name, u.slug as owner_slug,
        s.name as series_name, s.total as series_total,
        p.name as parent_name, p.slug as parent_slug,
        (select count(*)::int from logs l where l.box_id = b.id and l.kind = 'achado') as find_count,
        (select count(*)::int from logs l where l.box_id = b.id and l.kind = 'tentativa') as attempt_count,
        (select avg(l.rating)::float8 from logs l where l.box_id = b.id and l.rating is not null) as avg_rating,
        (select count(l.rating)::int from logs l where l.box_id = b.id) as rating_count,
        (select max(l.found_on)::text from logs l where l.box_id = b.id and l.kind = 'achado') as last_found_on,
        ${byViewer("achado")} as found_by_viewer,
        ${byViewer("tentativa")} as tried_by_viewer,
        ${dist} as dist
      from boxes b
      join users u on u.id = b.owner_id
      left join series s on s.id = b.series_id
      left join boxes p on p.id = b.parent_box_id
    )`;
}

/*
 * Visibility model, applied to every read and write:
 * - "publica": listed and reachable by anyone once published.
 * - "boca_a_boca": not listed anywhere, reachable by whoever has the link.
 * - "clube": only the owner until club membership is verified (the club feature).
 * Drafts are only ever seen by their owner.
 */

/** Published boxes this viewer may find in listings and series: public ones and their own. */
function discoverableSql(viewer: User | null, alias = ""): SQL {
  const col = (name: string) => sql.raw(alias ? `${alias}.${name}` : name);
  const mine = viewer ? sql`${col("owner_id")} = ${viewer.id}` : sql`false`;
  return sql`(${col("published_at")} is not null and (${col("visibility")} = 'publica' or ${mine}))`;
}

/** Boxes this viewer may open by link (and therefore log, wishlist or see in a series). */
function reachableSql(viewer: User | null, alias = ""): SQL {
  const col = (name: string) => sql.raw(alias ? `${alias}.${name}` : name);
  const mine = viewer ? sql`${col("owner_id")} = ${viewer.id}` : sql`false`;
  return sql`((${col("published_at")} is not null and ${col("visibility")} <> 'clube') or ${mine})`;
}

/** Same rule as `reachableSql`, for a row already loaded. */
export function canReach(
  box: { publishedAt: Date | string | null; visibility: Visibility; ownerId: string },
  viewer: User | null,
): boolean {
  if (viewer?.id === box.ownerId) return true;
  return box.publishedAt != null && box.visibility !== "clube";
}

function listableWhere(viewer: User | null): SQL {
  return discoverableSql(viewer);
}

const HIDDEN_SQL = sql`type in ('misterio', 'bonus', 'carona')`;

function orderBy(sort: Sort, hasOrigin: boolean): SQL {
  switch (sort) {
    case "achadas":
      return sql`find_count desc, published_at desc`;
    case "avaliadas":
      return sql`avg_rating desc nulls last, rating_count desc, published_at desc`;
    case "proximas":
      if (hasOrigin) return sql`dist asc nulls last, published_at desc`;
    // falls through
    case "novas":
    default:
      return sql`published_at desc nulls last, name asc`;
  }
}

function toSummary(row: BoxRow): BoxSummary {
  const hidden = HIDDEN_LOCATION_TYPES.includes(row.type);
  const cityLabel = row.state ? `${row.city}, ${row.state}` : row.city;
  const distance = !hidden && row.dist != null ? Math.round(row.dist * 10) / 10 : null;

  let locationLabel: string;
  let hikeLabel: string;
  if (row.type === "misterio") {
    locationLabel = "Local secreto · resolva o enigma";
    hikeLabel = "Comece pelo enigma";
  } else if (row.type === "bonus") {
    locationLabel = `Pista dentro da ${row.parent_name ?? "caixa-mãe"}`;
    hikeLabel = "Ache a caixa-mãe primeiro";
  } else if (row.type === "carona") {
    locationLabel = `Visto por último: ${row.place_name}`;
    hikeLabel = "Viaja de caixa em caixa";
  } else {
    locationLabel =
      distance != null && distance >= 0.1
        ? `${row.place_name} · ${formatKm(distance)} km daqui`
        : `${row.place_name} · ${cityLabel}`;
    hikeLabel = [
      HIKE_TYPE_LABEL[row.hike_type],
      row.distance_km != null ? `${formatKm(row.distance_km)} km` : null,
      row.duration_min != null ? formatDuration(row.duration_min) : null,
    ]
      .filter(Boolean)
      .join(" · ");
  }

  return {
    slug: row.slug,
    name: row.name,
    type: row.type,
    typeLabel: BOX_TYPE_LABEL[row.type],
    status: row.status,
    isDraft: row.published_at == null,
    locationLabel,
    hikeLabel,
    difficulty: row.difficulty,
    terrain: row.terrain,
    stampColor: row.stamp_color,
    stampGlyph: row.stamp_glyph,
    owner: { trailName: row.owner_name, slug: row.owner_slug },
    findCount: row.find_count,
    avgRating: row.avg_rating != null ? Math.round(row.avg_rating * 10) / 10 : null,
    ratingCount: row.rating_count,
    goldSeal:
      row.avg_rating != null &&
      row.avg_rating >= GOLD_SEAL_MIN_AVG &&
      row.rating_count >= GOLD_SEAL_MIN_VOTES,
    foundByViewer: row.found_by_viewer,
    distanceKm: distance,
    marker:
      !hidden && row.approx_lat != null && row.approx_lng != null
        ? { lat: row.approx_lat, lng: row.approx_lng }
        : null,
    series:
      row.series_name && row.series_index && row.series_total
        ? { name: row.series_name, index: row.series_index, total: row.series_total }
        : null,
  };
}

async function runBoxQuery(cte: SQL, where: SQL, order: SQL, limit: number): Promise<BoxRow[]> {
  const result = await db.execute<BoxRow>(
    sql`${cte} select base.*, count(*) over()::int as total from base where ${where} order by ${order} limit ${limit}`,
  );
  return result.rows;
}

/* ───────────── Listing ───────────── */

export async function listBoxes(filters: BoxFilters, viewer: User | null): Promise<BoxList> {
  const searchedCity = findCity(filters.q);
  const origin: Origin | null = searchedCity
    ? {
        lat: searchedCity.lat,
        lng: searchedCity.lng,
        label: `${searchedCity.name}, ${searchedCity.state}`,
      }
    : viewer?.lat != null && viewer.lng != null
      ? {
          lat: viewer.lat,
          lng: viewer.lng,
          label: viewer.state ? `${viewer.city}, ${viewer.state}` : viewer.city,
        }
      : null;

  const where: SQL[] = [listableWhere(viewer)];

  // The city and place of a secret box are never searchable, otherwise search would reveal
  // them: a mystery box only shows up in a city search by its name or in unfiltered lists.
  if (searchedCity) {
    where.push(
      sql`(not (${HIDDEN_SQL}) and ${plain(sql`city`)} = ${normalize(searchedCity.name)})`,
    );
  } else if (filters.q) {
    const term = `%${normalize(filters.q).replace(/[%_]/g, "")}%`;
    where.push(sql`(
      ${plain(sql`name`)} like ${term}
      or (not (${HIDDEN_SQL}) and (${plain(sql`city`)} like ${term} or ${plain(sql`place_name`)} like ${term}))
    )`);
  }
  if (filters.tipo.length) where.push(sql`type::text in ${filters.tipo}`);
  if (filters.dif.length) {
    const ranges: SQL[] = [];
    if (filters.dif.includes("facil")) ranges.push(sql`difficulty <= 2`);
    if (filters.dif.includes("media")) ranges.push(sql`difficulty = 3`);
    if (filters.dif.includes("dificil")) ranges.push(sql`difficulty >= 4`);
    where.push(sql`(${sql.join(ranges, sql` or `)})`);
  }
  for (const attribute of filters.attr) where.push(sql`${attribute} = any(attributes)`);
  if (filters.trilha.length) {
    where.push(sql`(hike_type::text in ${filters.trilha} and not (${HIDDEN_SQL}))`);
  }
  if (filters.ativas) where.push(sql`status = 'ativa'`);
  if (filters.mao) where.push(sql`stamp_origin = 'mao'`);
  if (filters.ouro) {
    where.push(
      sql`(avg_rating >= ${GOLD_SEAL_MIN_AVG} and rating_count >= ${GOLD_SEAL_MIN_VOTES})`,
    );
  }
  if (filters.semAchadas) where.push(sql`not found_by_viewer`);
  if (filters.semTentadas) where.push(sql`not tried_by_viewer`);
  if (filters.semSumidas) where.push(sql`status <> 'sumida'`);
  if (filters.semParadas) {
    where.push(
      sql`coalesce(last_found_on::date, planted_on::date, published_at::date) >= (current_date - interval '1 year')`,
    );
  }
  if (filters.km && origin) where.push(sql`(dist is null or dist <= ${filters.km})`);

  const sort: Sort = filters.ordem ?? (origin ? "proximas" : "novas");
  const rows = await runBoxQuery(
    baseCte(viewer, origin),
    sql.join(where, sql` and `),
    orderBy(sort, origin != null),
    filters.limite ?? 12,
  );

  return {
    items: rows.map(toSummary),
    total: rows[0]?.total ?? 0,
    origin: origin?.label ?? null,
    matchedCity: searchedCity ? `${searchedCity.name}, ${searchedCity.state}` : null,
  };
}

export async function listRecentBoxes(viewer: User | null, limit = 4): Promise<BoxSummary[]> {
  const rows = await runBoxQuery(
    baseCte(viewer, null),
    sql`published_at is not null and visibility = 'publica'`,
    sql`published_at desc`,
    limit,
  );
  return rows.map(toSummary);
}

export async function listBoxesByOwner(owner: User, includeDrafts: boolean): Promise<BoxSummary[]> {
  const rows = await runBoxQuery(
    baseCte(owner, null),
    includeDrafts
      ? sql`owner_id = ${owner.id}`
      : sql`owner_id = ${owner.id} and published_at is not null and visibility = 'publica'`,
    sql`published_at desc nulls first, name asc`,
    200,
  );
  return rows.map(toSummary);
}

/* ───────────── Detail ───────────── */

async function loadRow(slug: string, viewer: User | null): Promise<BoxRow> {
  const origin =
    viewer?.lat != null && viewer.lng != null
      ? { lat: viewer.lat, lng: viewer.lng, label: viewer.city }
      : null;
  const rows = await runBoxQuery(baseCte(viewer, origin), sql`slug = ${slug}`, sql`name`, 1);
  const row = rows[0];
  if (!row) throw notFound("Esta caixa não existe ou foi removida.");

  const reachable = canReach(
    { publishedAt: row.published_at, visibility: row.visibility, ownerId: row.owner_id },
    viewer,
  );
  if (!reachable) throw notFound("Esta caixa não existe ou foi removida.");
  return row;
}

export async function getBox(slug: string, viewer: User | null): Promise<BoxDetail> {
  const row = await loadRow(slug, viewer);
  const summary = toSummary(row);
  const isOwner = viewer?.id === row.owner_id;
  const hidden = HIDDEN_LOCATION_TYPES.includes(row.type);

  // Bonus boxes: the clue lives "inside" the parent box.
  let clueLocked: BoxDetail["clueLocked"] = null;
  if (row.type === "bonus" && !isOwner) {
    let foundParent = false;
    if (viewer && row.parent_box_id) {
      const found = await db
        .select({ id: logs.id })
        .from(logs)
        .where(
          and(
            eq(logs.boxId, row.parent_box_id),
            eq(logs.userId, viewer.id),
            eq(logs.kind, "achado"),
          ),
        )
        .limit(1);
      foundParent = found.length > 0;
    }
    if (!foundParent) {
      clueLocked = {
        reason: "bonus",
        parent:
          row.parent_name && row.parent_slug
            ? { name: row.parent_name, slug: row.parent_slug }
            : null,
      };
    }
  }

  const [steps, logRows, seriesRows, wish] = await Promise.all([
    clueLocked
      ? Promise.resolve([])
      : db
          .select({ position: clueSteps.position, kind: clueSteps.kind, text: clueSteps.text })
          .from(clueSteps)
          .where(eq(clueSteps.boxId, row.id))
          .orderBy(asc(clueSteps.position)),
    db
      .select({
        id: logs.id,
        kind: logs.kind,
        foundOn: logs.foundOn,
        message: logs.message,
        messageVisibility: logs.messageVisibility,
        userId: logs.userId,
        trailName: users.trailName,
        slug: users.slug,
        stampColor: users.stampColor,
        stampGlyph: users.stampGlyph,
      })
      .from(logs)
      .innerJoin(users, eq(users.id, logs.userId))
      .where(eq(logs.boxId, row.id))
      .orderBy(sql`${logs.foundOn} desc, ${logs.createdAt} desc`)
      .limit(30),
    row.series_id
      ? db.execute<{
          slug: string;
          name: string;
          series_index: number;
          stamp_color: StampColor;
          stamp_glyph: string;
          found: boolean;
        }>(sql`
          select b.slug, b.name, b.series_index, b.stamp_color, b.stamp_glyph,
            ${viewer ? sql`exists(select 1 from logs l where l.box_id = b.id and l.user_id = ${viewer.id} and l.kind = 'achado')` : sql`false`} as found
          from boxes b
          where b.series_id = ${row.series_id}
            and (b.id = ${row.id} or ${discoverableSql(viewer, "b")})
          order by b.series_index`)
      : Promise.resolve({ rows: [] }),
    viewer
      ? db
          .select({ boxId: wishlist.boxId })
          .from(wishlist)
          .where(and(eq(wishlist.userId, viewer.id), eq(wishlist.boxId, row.id)))
      : Promise.resolve([]),
  ]);

  return {
    ...summary,
    visibility: row.visibility,
    placeName: hidden ? null : row.place_name,
    cityLabel: hidden ? null : row.state ? `${row.city}, ${row.state}` : row.city,
    intro: clueLocked ? null : row.intro,
    steps,
    clueLocked,
    hasHint: !clueLocked && !!row.hint,
    hint: clueLocked ? null : row.hint,
    clueUpdatedAt: row.clue_updated_at,
    plantedOn: row.planted_on,
    lastFoundOn: row.last_found_on,
    size: row.size,
    stampOrigin: row.stamp_origin,
    attributes: row.attributes,
    hikeType: row.hike_type,
    attemptCount: row.attempt_count,
    logs: logRows.map((l) => {
      const canRead = l.messageVisibility === "todos" || isOwner || viewer?.id === l.userId;
      return {
        id: l.id,
        kind: l.kind,
        foundOn: l.foundOn,
        author: {
          trailName: l.trailName,
          slug: l.slug,
          stampColor: l.stampColor,
          stampGlyph: l.stampGlyph,
        },
        message: canRead ? l.message : null,
        messageHidden: !canRead && !!l.message,
      };
    }),
    seriesBoxes: seriesRows.rows.map((s) => ({
      slug: s.slug,
      name: s.name,
      index: s.series_index,
      stampColor: s.stamp_color,
      stampGlyph: s.stamp_glyph,
      foundByViewer: s.found,
      current: s.slug === row.slug,
    })),
    viewer: {
      isOwner,
      found: row.found_by_viewer,
      wishlisted: wish.length > 0,
      loggedIn: viewer != null,
    },
  };
}

/* ───────────── Planting ───────────── */

async function uniqueSlug(name: string, ignoreId?: string): Promise<string> {
  const base = slugify(name) || "caixa";
  const existing = await db
    .select({ slug: boxes.slug, id: boxes.id })
    .from(boxes)
    .where(sql`${boxes.slug} = ${base} or ${boxes.slug} like ${base + "-%"}`);
  const taken = new Set(existing.filter((e) => e.id !== ignoreId).map((e) => e.slug));
  if (!taken.has(base)) return base;
  for (let i = 2; i < 500; i++) if (!taken.has(`${base}-${i}`)) return `${base}-${i}`;
  return `${base}-${Date.now()}`;
}

/** Spreads boxes of the same city a little so their map pins do not stack. */
function scatter(seed: string): { dLat: number; dLng: number } {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const a = ((h >>> 0) % 1000) / 1000;
  const b = ((Math.imul(h, 31) >>> 0) % 1000) / 1000;
  return { dLat: (a - 0.5) * 0.08, dLng: (b - 0.5) * 0.08 };
}

async function buildBoxValues(input: BoxInput, owner: User, slug: string) {
  const { city, state } = splitCityState(input.city);
  const known = findCity(input.city);
  const hidden = HIDDEN_LOCATION_TYPES.includes(input.type);

  let approxLat: number | null = null;
  let approxLng: number | null = null;
  if (hidden) {
    // Secret boxes only ever carry their city center.
    approxLat = known?.lat ?? null;
    approxLng = known?.lng ?? null;
  } else if (input.approxLat != null && input.approxLng != null) {
    approxLat = roundApprox(input.approxLat);
    approxLng = roundApprox(input.approxLng);
  } else if (known) {
    const { dLat, dLng } = scatter(slug);
    approxLat = roundApprox(known.lat + dLat);
    approxLng = roundApprox(known.lng + dLng);
  }

  let parentBoxId: string | null = null;
  if (input.type === "bonus") {
    if (!input.parentBoxSlug) {
      if (input.publish)
        throw invalid("Confira os campos destacados.", {
          parentBoxSlug: "Escolha a caixa-mãe do bônus.",
        });
    } else {
      const [parent] = await db
        .select({ id: boxes.id, ownerId: boxes.ownerId })
        .from(boxes)
        .where(eq(boxes.slug, input.parentBoxSlug))
        .limit(1);
      if (!parent || parent.ownerId !== owner.id) {
        throw invalid("Confira os campos destacados.", {
          parentBoxSlug: "A caixa-mãe precisa ser uma caixa sua.",
        });
      }
      parentBoxId = parent.id;
    }
  }

  return {
    name: input.name,
    type: input.type,
    visibility: input.visibility,
    placeName: input.placeName,
    city,
    state,
    approxLat,
    approxLng,
    hikeType: input.hikeType,
    distanceKm: input.distanceKm ?? null,
    durationMin: input.durationMin ?? null,
    difficulty: input.difficulty,
    terrain: input.terrain,
    size: input.size ?? null,
    stampColor: input.stampColor,
    stampGlyph: input.stampGlyph,
    stampOrigin: input.stampOrigin,
    attributes: [...new Set(input.attributes)],
    intro: input.intro ?? null,
    hint: input.hint ?? null,
    parentBoxId,
    clueUpdatedAt: new Date(),
  };
}

function assertPublishable(input: BoxInput): void {
  if (input.publish && input.steps.length === 0) {
    throw invalid("Uma caixa precisa de pelo menos um passo na pista para ser publicada.", {
      steps: "Adicione pelo menos um passo.",
    });
  }
}

export async function createBox(
  input: BoxInput,
  owner: User,
): Promise<{ slug: string; isDraft: boolean }> {
  assertPublishable(input);
  const slug = await uniqueSlug(input.name);
  const values = await buildBoxValues(input, owner, slug);
  await db.transaction(async (tx) => {
    const [box] = await tx
      .insert(boxes)
      .values({
        ...values,
        slug,
        ownerId: owner.id,
        publishedAt: input.publish ? new Date() : null,
        plantedOn: input.publish ? todayInBrazil() : null,
      })
      .returning({ id: boxes.id });
    if (input.steps.length) {
      await tx.insert(clueSteps).values(
        input.steps.map((s, i) => ({
          boxId: box!.id,
          position: i + 1,
          kind: s.kind,
          text: s.text,
          fromLandmark: s.fromLandmark ?? null,
          paces: s.paces ?? null,
          bearing: s.bearing ?? null,
        })),
      );
    }
  });
  return { slug, isDraft: !input.publish };
}

export async function updateBox(
  slug: string,
  input: BoxInput,
  owner: User,
): Promise<{ slug: string; isDraft: boolean }> {
  assertPublishable(input);
  const [existing] = await db.select().from(boxes).where(eq(boxes.slug, slug)).limit(1);
  if (!existing) throw notFound("Esta caixa não existe ou foi removida.");
  if (existing.ownerId !== owner.id) throw forbidden("Só quem plantou a caixa pode editá-la.");

  const values = await buildBoxValues(input, owner, slug);
  const wasDraft = existing.publishedAt == null;
  await db.transaction(async (tx) => {
    await tx
      .update(boxes)
      .set({
        ...values,
        publishedAt: existing.publishedAt ?? (input.publish ? new Date() : null),
        plantedOn: existing.plantedOn ?? (input.publish ? todayInBrazil() : null),
      })
      .where(eq(boxes.id, existing.id));
    await tx.delete(clueSteps).where(eq(clueSteps.boxId, existing.id));
    if (input.steps.length) {
      await tx.insert(clueSteps).values(
        input.steps.map((s, i) => ({
          boxId: existing.id,
          position: i + 1,
          kind: s.kind,
          text: s.text,
          fromLandmark: s.fromLandmark ?? null,
          paces: s.paces ?? null,
          bearing: s.bearing ?? null,
        })),
      );
    }
  });
  return { slug, isDraft: wasDraft && !input.publish };
}

/** Raw data of the owner's own box, to refill the planting form. */
export async function getBoxForEditing(slug: string, owner: User) {
  const [box] = await db.select().from(boxes).where(eq(boxes.slug, slug)).limit(1);
  if (!box || box.ownerId !== owner.id) return null;
  const steps = await db
    .select()
    .from(clueSteps)
    .where(eq(clueSteps.boxId, box.id))
    .orderBy(asc(clueSteps.position));
  let parentBoxSlug: string | null = null;
  if (box.parentBoxId) {
    const [parent] = await db
      .select({ slug: boxes.slug })
      .from(boxes)
      .where(eq(boxes.id, box.parentBoxId));
    parentBoxSlug = parent?.slug ?? null;
  }
  return { box, steps, parentBoxSlug };
}

/* ───────────── Wishlist ("Quero achar") ───────────── */

export async function setWishlisted(slug: string, viewer: User, wanted: boolean): Promise<boolean> {
  const row = await loadRow(slug, viewer);
  if (wanted) {
    await db.insert(wishlist).values({ userId: viewer.id, boxId: row.id }).onConflictDoNothing();
  } else {
    await db
      .delete(wishlist)
      .where(and(eq(wishlist.userId, viewer.id), eq(wishlist.boxId, row.id)));
  }
  return wanted;
}

export async function listWishlist(viewer: User): Promise<BoxSummary[]> {
  const ids = await db
    .select({ boxId: wishlist.boxId })
    .from(wishlist)
    .where(eq(wishlist.userId, viewer.id));
  if (ids.length === 0) return [];
  const rows = await runBoxQuery(
    baseCte(viewer, null),
    sql`id in ${ids.map((i) => i.boxId)} and (${reachableSql(viewer)})`,
    sql`name asc`,
    200,
  );
  return rows.map(toSummary);
}
