import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, type User } from "@/db/schema";
import { slugify } from "@/lib/format";
import { boxFiltersSchema, type BoxFilters, type BoxInput } from "@/lib/validation/boxes";

export async function userByName(trailName: string): Promise<User> {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.slug, slugify(trailName)));
  if (!user) throw new Error(`Seed user not found: ${trailName}`);
  return user;
}

export function filters(query: Record<string, string> = {}): BoxFilters {
  return boxFiltersSchema.parse(query);
}

export function boxInput(overrides: Partial<BoxInput> = {}): BoxInput {
  return {
    name: "Caixa de Teste",
    type: "tradicional",
    visibility: "publica",
    placeName: "Parque de Teste",
    city: "Brasília, DF",
    hikeType: "passeio",
    distanceKm: 1,
    durationMin: 20,
    difficulty: 2,
    terrain: 2,
    stampColor: "lacre",
    stampGlyph: "bussola",
    stampOrigin: "mao",
    attributes: [],
    steps: [{ kind: "texto", text: "Olhe embaixo do banco." }],
    publish: true,
    ...overrides,
  };
}
