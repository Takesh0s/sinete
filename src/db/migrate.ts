import "dotenv/config";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { getDb, getPool } from "./index";
import { runScript } from "./run-script";

void runScript(
  async () => {
    await migrate(getDb(), { migrationsFolder: "./drizzle" });
    console.log("✔ Migrações aplicadas");
  },
  () => getPool().end(),
);
