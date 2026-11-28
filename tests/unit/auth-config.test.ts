import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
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
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "1x00000000000000000000AA");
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

describe("par de chaves do Turnstile", () => {
  it("recusa subir só com a chave secreta", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "1x0000000000000000000000000000000AA");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    await expect(import("@/modules/auth/auth")).rejects.toThrow(/precisam vir juntas/);
  });

  it("recusa subir só com a chave do site", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "1x00000000000000000000AA");
    await expect(import("@/modules/auth/auth")).rejects.toThrow(/precisam vir juntas/);
  });

  it("sobe sem nenhuma das duas fora de produção", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    await expect(import("@/modules/auth/auth")).resolves.toHaveProperty("auth");
  });

  it("lê a chave do site em execução, não do bundle", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "1x0000000000000000000000000000000AA");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "1x00000000000000000000AA");
    const { turnstileSiteKey } = await import("@/modules/auth/auth");
    expect(turnstileSiteKey()).toBe("1x00000000000000000000AA");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    expect(turnstileSiteKey()).toBeUndefined();
  });

  it("nenhum arquivo de src usa process.env.NEXT_PUBLIC_* estático (o Next o embute no build)", () => {
    const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f));
    const offenders = files.filter((f) => /process\.env\.NEXT_PUBLIC_/.test(readFileSync(join("src", f), "utf8")));
    expect(offenders).toEqual([]);
  });
});

describe("variáveis obrigatórias", () => {
  const REQUIRED = ["APP_URL", "BETTER_AUTH_URL", "EMAIL_FROM", "SMTP_URL", "DATABASE_URL", "DATABASE_URL_SYSTEM"];

  it.each(REQUIRED)("recusa subir sem %s, citando só o nome", async (name) => {
    vi.stubEnv(name, "");
    const err = await import("@/modules/auth/auth").then(
      () => undefined,
      (e: Error) => e,
    );
    expect(err?.message).toContain(name);
    // nenhum valor das outras variáveis vai para a mensagem
    for (const other of REQUIRED.filter((k) => k !== name))
      expect(err?.message).not.toContain(process.env[other] ?? "\0");
  });

  it("lista todas as que faltam de uma vez", async () => {
    vi.stubEnv("SMTP_URL", "");
    vi.stubEnv("EMAIL_FROM", "");
    await expect(import("@/modules/auth/auth")).rejects.toThrow(/EMAIL_FROM, SMTP_URL/);
  });

  it("o next build carrega o módulo sem elas", async () => {
    vi.stubEnv("NEXT_PHASE", "phase-production-build");
    for (const k of REQUIRED) vi.stubEnv(k, "");
    await expect(import("@/modules/auth/auth")).resolves.toHaveProperty("auth");
  });
});
