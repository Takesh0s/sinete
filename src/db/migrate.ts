import "dotenv/config";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { getDb, getPool } from "./index";

async function main() {
  await migrate(getDb(), { migrationsFolder: "./drizzle" });
  console.log("✔ Migrações aplicadas");
  await getPool().end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
