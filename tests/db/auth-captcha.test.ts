import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";
import type { auth as Auth } from "@/modules/auth/auth";

// Instância própria com o captcha ligado; o siteverify da Cloudflare é trocado por um que sempre recusa.
const APP = "http://localhost:3002";
let auth: typeof Auth;
let end: () => Promise<void>;
const realFetch = globalThis.fetch;

beforeAll(async () => {
  vi.stubEnv("TURNSTILE_SECRET_KEY", "test-turnstile-secret");
  vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "test-turnstile-site");
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) =>
    String(input instanceof Request ? input.url : input).startsWith("https://challenges.cloudflare.com/")
      ? Promise.resolve(Response.json({ success: false, "error-codes": ["invalid-input-response"] }))
      : realFetch(input, init),
  );
  vi.resetModules();
  auth = (await import("@/modules/auth/auth")).auth;
  const { systemPool } = await import("@/db/system");
  end = () => systemPool.end();
});
afterAll(async () => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
  await end();
});

const call = (path: string, body: unknown) =>
  auth.handler(
    new Request(`${APP}/api/auth${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: APP,
        "cf-connecting-ip": "198.51.100.7",
        "x-captcha-response": "token-recusado",
      },
      body: JSON.stringify(body),
    }),
  );

describe("auth: captcha antes das nossas regras", () => {
  test("cadastro fora do convite com captcha recusado devolve o erro do captcha, não SIGNUP_CLOSED", async () => {
    const r = await call("/sign-up/email", {
      name: "Fora",
      email: `fora-${randomUUID()}@exemplo.com`,
      password: "Senha-forte-123",
      termsAccepted: true,
    });
    expect(r.status).toBe(403);
    expect((await r.json()).code).toBe("VERIFICATION_FAILED");
  });

  test("entrar com captcha recusado não passa pelo bloqueio por e-mail", async () => {
    const r = await call("/sign-in/email", { email: `x-${randomUUID()}@exemplo.com`, password: "Senha-errada-000" });
    expect((await r.json()).code).toBe("VERIFICATION_FAILED");
  });
});
