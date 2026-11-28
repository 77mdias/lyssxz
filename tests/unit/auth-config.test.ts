import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("auth em produção", () => {
  it("recusa subir sem TURNSTILE_SECRET_KEY", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    await expect(import("@/modules/auth/auth")).rejects.toThrow(/TURNSTILE_SECRET_KEY/);
  });

  it("sobe com TURNSTILE_SECRET_KEY", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "1x0000000000000000000000000000000AA");
    await expect(import("@/modules/auth/auth")).resolves.toHaveProperty("auth");
  });
});

describe("segredo do Better Auth", () => {
  it("recusa subir sem BETTER_AUTH_SECRET (o cookie dos termos seria assinado com chave vazia)", async () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "");
    await expect(import("@/modules/auth/auth")).rejects.toThrow(/BETTER_AUTH_SECRET/);
  });

  it("o next build carrega o módulo sem os segredos", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PHASE", "phase-production-build");
    vi.stubEnv("BETTER_AUTH_SECRET", "");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    await expect(import("@/modules/auth/auth")).resolves.toHaveProperty("auth");
  });
});
