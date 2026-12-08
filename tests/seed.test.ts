import { sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { db } from "@/db";
import { assertSafeToSeed, DEMO_EMAIL, DEMO_PASSWORD, demoPassword } from "@/db/seed";
import { verifyPassword } from "@/lib/auth/password";

describe("database and demo seed", () => {
  it("applies the schema and loads the demo community", async () => {
    const { rows } = await db.execute<{
      users: number;
      boxes: number;
      drafts: number;
      logs: number;
    }>(sql`
      select
        (select count(*)::int from users) as users,
        (select count(*)::int from boxes) as boxes,
        (select count(*)::int from boxes where published_at is null) as drafts,
        (select count(*)::int from logs) as logs`);
    expect(rows[0]).toMatchObject({ users: 14, drafts: 1 });
    expect(rows[0]!.boxes).toBeGreaterThanOrEqual(20);
    expect(rows[0]!.logs).toBeGreaterThan(40);
  });

  it("stores the demo password only as an Argon2id hash", async () => {
    const { rows } = await db.execute<{ password_hash: string }>(
      sql`select password_hash from users where email = ${DEMO_EMAIL}`,
    );
    const hash = rows[0]!.password_hash;
    expect(hash.startsWith("$argon2id$")).toBe(true);
    expect(await verifyPassword(hash, DEMO_PASSWORD)).toBe(true);
  });

  it("keeps secret boxes at their city center", async () => {
    const { rows } = await db.execute<{ off: number }>(sql`
      select count(*)::int as off from boxes
      where type in ('misterio', 'bonus', 'carona')
        and (approx_lat::numeric(8, 4), approx_lng::numeric(8, 4)) <> all (
          select v.lat::numeric(8, 4), v.lng::numeric(8, 4)
          from (values (-15.7939, -47.8828)) as v(lat, lng))`);
    expect(rows[0]!.off).toBe(0);
  });

  it("refuses to erase a database that is not local, unless forced", () => {
    expect(() => assertSafeToSeed("postgresql://u:p@localhost:5432/db", "test")).not.toThrow();
    expect(() => assertSafeToSeed("postgresql://u:p@db.neon.tech/db", "development")).toThrow();
    expect(() => assertSafeToSeed("postgresql://u:p@localhost:5432/db", "production")).toThrow();
    expect(() =>
      assertSafeToSeed("postgresql://u:p@db.neon.tech/db", "development", true),
    ).not.toThrow();
  });

  it("never uses the public demo password outside a local database", () => {
    const local = "postgresql://u:p@localhost:5432/db";
    const remote = "postgresql://u:p@aws-0-sa-east-1.pooler.supabase.com:5432/postgres";
    expect(demoPassword(local, "")).toBe(DEMO_PASSWORD);
    expect(() => demoPassword(remote, "")).toThrow(/SEED_DEMO_PASSWORD/);
    expect(() => demoPassword(remote, "curta demais")).toThrow(/15 caracteres/);
    expect(demoPassword(remote, "  uma frase longa e privada  ")).toBe("uma frase longa e privada");
  });
});
