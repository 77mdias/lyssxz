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
  use: { baseURL, locale: "pt-BR", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: external
    ? undefined
    : {
        // o banco é recriado antes do build e do servidor (reset-db.ts)
        command: `node tests/e2e/reset-db.ts && pnpm build && pnpm exec next start -p ${E2E_PORT}`,
        url: `${baseURL}/termos`,
        env: e2eEnv,
        reuseExistingServer: false,
        timeout: 600_000,
        stdout: "ignore",
        stderr: "pipe",
      },
});
