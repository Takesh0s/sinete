import { describe, expect, it } from "vitest";
import { createSession, invalidateSessionToken, validateSessionToken } from "@/lib/auth/session";
import { AppError, isUniqueViolation } from "@/lib/errors";
import { registerSchema } from "@/lib/validation/auth";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/db/seed";
import { authenticate, registerUser, toPublicUser, updateProfile } from "@/server/users";

const valid = {
  trailName: "Gralha Azul",
  email: "Gralha@Exemplo.com ",
  password: "pinhao no inverno",
  city: "Curitiba, PR",
  acceptTerms: true as const,
};

describe("registration", () => {
  it("creates the account, normalizes the e-mail and resolves the city", async () => {
    const user = await registerUser(registerSchema.parse(valid));
    expect(user.email).toBe("gralha@exemplo.com");
    expect(user.slug).toBe("gralha-azul");
    expect(user.state).toBe("PR");
    expect(user.lat).toBeCloseTo(-25.43, 1);
    expect(user.passwordHash).not.toContain("pinhao");
    expect(user.passwordHash.startsWith("$argon2id$")).toBe(true);
  });

  it("never exposes the e-mail or password hash in the public profile", async () => {
    const user = await authenticate("gralha@exemplo.com", "pinhao no inverno");
    const pub = toPublicUser(user!) as unknown as Record<string, unknown>;
    expect(pub.email).toBeUndefined();
    expect(pub.passwordHash).toBeUndefined();
  });

  it("rejects duplicate e-mails and trail names", async () => {
    await expect(registerUser(registerSchema.parse(valid))).rejects.toMatchObject({
      status: 409,
      fields: { email: expect.any(String) },
    });
    await expect(
      registerUser(
        registerSchema.parse({ ...valid, email: "outra@exemplo.com", trailName: "gralha azul" }),
      ),
    ).rejects.toMatchObject({ status: 409, fields: { trailName: expect.any(String) } });
  });

  it("requires 15 characters without composition rules, and the terms", () => {
    expect(registerSchema.safeParse({ ...valid, password: "curta1" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, password: "quatorze chars" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, password: "frase sem numero" }).success).toBe(true);
    expect(registerSchema.safeParse({ ...valid, acceptTerms: false }).success).toBe(false);
  });

  it("turns two simultaneous sign-ups with the same e-mail into a conflict", async () => {
    const input = registerSchema.parse({
      ...valid,
      email: "dupla@exemplo.com",
      trailName: "Dupla Simultanea",
    });
    const results = await Promise.allSettled([registerUser(input), registerUser(input)]);
    const rejected = results.filter((r) => r.status === "rejected");
    expect(rejected).toHaveLength(1);
    expect((rejected[0] as PromiseRejectedResult).reason).toMatchObject({ status: 409 });
  });

  it("starts every logbook private and refuses an empty profile update", async () => {
    const user = (await authenticate("gralha@exemplo.com", "pinhao no inverno"))!;
    expect(user.logbookPublic).toBe(false);
    await expect(updateProfile(user.id, {})).rejects.toMatchObject({ status: 422 });
    expect((await updateProfile(user.id, { logbookPublic: true })).logbookPublic).toBe(true);
  });
});

describe("login and session", () => {
  it("accepts the right password and rejects a wrong one", async () => {
    expect(await authenticate(DEMO_EMAIL, DEMO_PASSWORD)).not.toBeNull();
    expect(await authenticate(DEMO_EMAIL, "errada123")).toBeNull();
    expect(await authenticate("ninguem@sinete.dev", DEMO_PASSWORD)).toBeNull();
  });

  it("validates the session token and invalidates it on logout", async () => {
    const user = (await authenticate(DEMO_EMAIL, DEMO_PASSWORD))!;
    const { token } = await createSession(user.id);
    expect((await validateSessionToken(token))?.id).toBe(user.id);
    expect(await validateSessionToken(token + "x")).toBeNull();
    await invalidateSessionToken(token);
    expect(await validateSessionToken(token)).toBeNull();
  });

  it("AppError carries the HTTP status for the API", () => {
    expect(new AppError(418, "x", "y").status).toBe(418);
  });

  it("recognizes unique violations, also when wrapped", () => {
    expect(isUniqueViolation({ code: "23505" })).toBe(true);
    expect(isUniqueViolation(new Error("query failed", { cause: { code: "23505" } }))).toBe(true);
    expect(isUniqueViolation(new Error("other"))).toBe(false);
  });
});
