import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { users, type User } from "@/db/schema";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { conflict, invalid, isUniqueViolation } from "@/lib/errors";
import { slugify } from "@/lib/format";
import { findCity, splitCityState } from "@/lib/geo";
import type { ProfileInput, RegisterInput } from "@/lib/validation/auth";

/** What other people (and the browser) may know about an account. Never the e-mail. */
export interface PublicUser {
  trailName: string;
  slug: string;
  city: string;
  state: string | null;
  clubName: string | null;
  stampColor: User["stampColor"];
  stampGlyph: string;
  logbookPublic: boolean;
  memberSince: string;
}

export function toPublicUser(user: User): PublicUser {
  return {
    trailName: user.trailName,
    slug: user.slug,
    city: user.city,
    state: user.state,
    clubName: user.clubName,
    stampColor: user.stampColor,
    stampGlyph: user.stampGlyph,
    logbookPublic: user.logbookPublic,
    memberSince: user.createdAt.toISOString(),
  };
}

export async function registerUser(input: RegisterInput): Promise<User> {
  const slug = slugify(input.trailName);
  if (slug.length < 3)
    throw invalid("Confira os campos destacados.", { trailName: "Escolha outro nome de trilha." });

  const taken = await db
    .select({ email: users.email, slug: users.slug })
    .from(users)
    .where(
      sql`${users.email} = ${input.email} or ${users.slug} = ${slug} or lower(${users.trailName}) = ${input.trailName.toLowerCase()}`,
    );
  // This tells whether an e-mail has an account. It becomes a generic message once sign-up
  // confirms the address by e-mail (backlog: password reset and e-mail confirmation);
  // until then the per-IP sign-up limit keeps it slow to abuse.
  if (taken.some((t) => t.email === input.email)) {
    throw conflict("Confira os campos destacados.", {
      email: "Já existe uma conta com este e-mail.",
    });
  }
  if (taken.length > 0) {
    throw conflict("Confira os campos destacados.", {
      trailName: "Este nome de trilha já está em uso.",
    });
  }

  const { city, state } = splitCityState(input.city);
  const known = findCity(input.city);
  // Two sign-ups at the same time pass the check above; the unique indexes decide.
  const [user] = await db
    .insert(users)
    .values({
      trailName: input.trailName,
      slug,
      email: input.email,
      passwordHash: await hashPassword(input.password),
      city,
      state,
      lat: known?.lat ?? null,
      lng: known?.lng ?? null,
      clubName: input.clubName ?? null,
      acceptedTermsAt: new Date(),
    })
    .returning()
    .catch((err: unknown) => {
      if (isUniqueViolation(err))
        throw conflict("Este e-mail ou nome de trilha acabou de ser usado.");
      throw err;
    });
  return user!;
}

// Verified even when the e-mail does not exist, so response time does not reveal accounts.
const DUMMY_HASH =
  "$argon2id$v=19$m=19456,t=2,p=1$c2luZXRlLWR1bW15LXNhbHQ$8v3wJY7mJm1n0s9S7l4k2l0sQy2o3o0Qm8cQm3mQx2A";

export async function authenticate(email: string, password: string): Promise<User | null> {
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const ok = await verifyPassword(user?.passwordHash ?? DUMMY_HASH, password);
  return user && ok ? user : null;
}

export async function updateProfile(userId: string, input: ProfileInput): Promise<User> {
  if (Object.values(input).every((v) => v === undefined)) {
    throw invalid("Nada para atualizar.");
  }
  const [user] = await db.update(users).set(input).where(eq(users.id, userId)).returning();
  return user!;
}

export async function getUserBySlug(slug: string): Promise<User | null> {
  const [user] = await db.select().from(users).where(eq(users.slug, slug)).limit(1);
  return user ?? null;
}
