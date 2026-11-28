import { defineConfig, devices } from "@playwright/test";
import { E2E_PORT, e2eEnv } from "./tests/e2e/env.ts";

// Os e2e rodam contra um build de produção (porta 3102) com banco próprio (lyssxz_e2e, recriado por reset-db.ts).
// E2E_BASE_URL aponta para outro servidor e pula o webServer.
const external = process.env.E2E_BASE_URL;
const baseURL = external ?? `http://localhost:${E2E_PORT}`;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  // o primeiro cadastro depois do start carrega a rota de auth e leva ~6s; com o padrão de 5s o teste é instável
  expect: { timeout: 15_000 },
  use: { baseURL, locale: "pt-BR", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: external
    ? undefined
    : {
        // o banco é recriado antes do build e do servidor (reset-db.ts). O build roda sem as chaves do Turnstile,
        // como o da imagem de produção: o widget só aparece se o servidor ler a chave em execução.
        command: `node tests/e2e/reset-db.ts && env -u NEXT_PUBLIC_TURNSTILE_SITE_KEY -u TURNSTILE_SECRET_KEY pnpm build && pnpm exec next start -p ${E2E_PORT}`,
        url: `${baseURL}/termos`,
        env: e2eEnv,
        reuseExistingServer: false,
        timeout: 600_000,
        stdout: "ignore",
        stderr: "pipe",
      },
});
