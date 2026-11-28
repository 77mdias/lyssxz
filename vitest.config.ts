import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { testEnv } from "./tests/test-env.ts";

const alias = {
  "@": fileURLToPath(new URL("./src", import.meta.url)),
  // o pacote server-only lança erro fora do React Server
  "server-only": fileURLToPath(new URL("./tests/unit/stub-server-only.ts", import.meta.url)),
};
// Os testes truncam e recriam tabelas: as URLs de banco vêm sempre de tests/test-env.ts (banco lyssxz_test),
// nunca do ambiente, para um DATABASE_URL_* de verdade não ser apagado por engano. O resto pode ser sobreposto.
const DB_KEYS = new Set(["DATABASE_URL_OWNER", "DATABASE_URL", "DATABASE_URL_SYSTEM"]);
const env = Object.fromEntries(
  Object.entries(testEnv).map(([k, v]) => [k, DB_KEYS.has(k) ? v : (process.env[k] ?? v)]),
);

export default defineConfig({
  resolve: { alias },
  test: {
    env,
    projects: [
      { resolve: { alias }, test: { name: "unit", include: ["tests/unit/**/*.test.ts"], environment: "node", env } },
      {
        resolve: { alias },
        test: {
          name: "db",
          include: ["tests/db/**/*.test.ts"],
          environment: "node",
          env,
          globalSetup: ["tests/db/global-setup.ts"],
          fileParallelism: false,
        },
      },
    ],
  },
});
