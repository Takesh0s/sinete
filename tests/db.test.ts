import { describe, expect, it } from "vitest";
import { poolConfig } from "@/db";

const CA = "-----BEGIN CERTIFICATE-----\\nMIIB\\n-----END CERTIFICATE-----";

describe("database connection", () => {
  it("uses plain connections for a local database", () => {
    expect(poolConfig("postgresql://u:p@localhost:5432/db", "").ssl).toBeUndefined();
  });

  it("always verifies the certificate of managed databases", () => {
    expect(poolConfig("postgresql://u:p@ep-x.sa-east-1.aws.neon.tech/db", "").ssl).toBe(true);
    const supabase = poolConfig(
      "postgresql://u:p@aws-0-sa-east-1.pooler.supabase.com:6543/postgres",
      CA,
    );
    expect(supabase.ssl).toEqual({
      ca: "-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----",
    });
  });

  it("does not let sslmode in the URL turn verification off", () => {
    const config = poolConfig("postgresql://u:p@db.example.com/db?sslmode=no-verify", "");
    expect(config.ssl).toBe(true);
    expect(config.connectionString).not.toContain("sslmode");
    expect(
      poolConfig("postgresql://u:p@db.example.com/db?sslmode=disable", "").ssl,
    ).toBeUndefined();
  });
});
