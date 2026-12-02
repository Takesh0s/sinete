import "dotenv/config";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { afterAll, beforeAll } from "vitest";

// Vitest sets NODE_ENV=test, which makes src/db use TEST_DATABASE_URL.
beforeAll(async () => {
  const { getDb } = await import("@/db");
  const { seed } = await import("@/db/seed");
  await migrate(getDb(), { migrationsFolder: "./drizzle" });
  await seed(() => {});
});

afterAll(async () => {
  const { getPool } = await import("@/db");
  await getPool().end();
});
