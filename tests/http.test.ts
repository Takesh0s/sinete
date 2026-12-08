import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, SESSION_COOKIE } from "@/lib/auth/session";
import { resetRateLimits } from "@/lib/rate-limit";

// Route handlers read the session through next/headers, which only exists inside a request.
const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
    delete: (name: string) => void jar.delete(name),
  }),
}));

const { PATCH: patchMe } = await import("@/app/api/v1/me/route");
const { POST: login } = await import("@/app/api/v1/auth/login/route");
const { POST: register } = await import("@/app/api/v1/auth/register/route");

const noParams = { params: Promise.resolve({}) } as { params: Promise<Record<string, never>> };

function request(
  path: string,
  method: string,
  body?: unknown,
  headers: Record<string, string> = {},
) {
  return new NextRequest(`http://localhost:3000${path}`, {
    method,
    headers: { "content-type": "application/json", ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function signIn(email: string) {
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
  const { token } = await createSession(user!.id);
  jar.set(SESSION_COOKIE, token);
}

beforeEach(() => {
  jar.clear();
  resetRateLimits();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("API authorization and request checks", () => {
  it("answers 401 to anonymous writes", async () => {
    const res = await patchMe(request("/api/v1/me", "PATCH", { logbookPublic: true }), noParams);
    expect(res.status).toBe(401);
  });

  it("answers 403 to writes coming from another site", async () => {
    await signIn("sabia@sinete.dev");
    const res = await patchMe(
      request("/api/v1/me", "PATCH", { logbookPublic: true }, { origin: "https://evil.example" }),
      noParams,
    );
    expect(res.status).toBe(403);
  });

  it("accepts writes from the site's own origin and rejects an empty update", async () => {
    vi.stubEnv("APP_URL", "http://localhost:3000");
    await signIn("sabia@sinete.dev");
    const origin = { origin: "http://localhost:3000" };
    expect(
      (await patchMe(request("/api/v1/me", "PATCH", { logbookPublic: true }, origin), noParams))
        .status,
    ).toBe(200);
    expect((await patchMe(request("/api/v1/me", "PATCH", {}, origin), noParams)).status).toBe(422);
  });

  it("locks an account after 20 failed sign-ins even when the IP changes", async () => {
    vi.stubEnv("CLIENT_IP_HEADER", "x-real-ip");
    const attempt = (i: number) =>
      login(
        request(
          "/api/v1/auth/login",
          "POST",
          { email: "coruja-andarilha@sinete.dev", password: "senha errada" },
          { "x-real-ip": `203.0.113.${i}`, "x-forwarded-for": `198.51.100.${i}` },
        ),
        noParams,
      );
    for (let i = 0; i < 20; i++) expect((await attempt(i)).status).toBe(401);
    expect((await attempt(99)).status).toBe(429);
  });

  it("keeps public sign-up closed unless SIGNUPS_OPEN is exactly true", async () => {
    const body = {
      trailName: "Quero-quero Atento",
      email: "quero-quero@exemplo.com",
      password: "campo aberto de manha",
      city: "Pelotas, RS",
      acceptTerms: true,
    };
    vi.stubEnv("SIGNUPS_OPEN", "");
    const closed = await register(request("/api/v1/auth/register", "POST", body), noParams);
    expect(closed.status).toBe(403);
    expect((await closed.json()).error.code).toBe("signups_closed");

    vi.stubEnv("SIGNUPS_OPEN", "yes");
    expect((await register(request("/api/v1/auth/register", "POST", body), noParams)).status).toBe(
      403,
    );

    vi.stubEnv("SIGNUPS_OPEN", "true");
    expect((await register(request("/api/v1/auth/register", "POST", body), noParams)).status).toBe(
      201,
    );
  });
});
