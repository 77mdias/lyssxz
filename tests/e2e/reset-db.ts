import { execFileSync } from "node:child_process";
import { Client } from "pg";
import { E2E_DB, e2eOwnerUrl } from "./env.ts";

// Recria o banco de e2e e aplica as migrations nele, como tests/db/global-setup.ts faz com lyssxz_test.
// Roda no comando do webServer, antes do build: um globalSetup do Playwright rodaria com o servidor já no ar,
// e derrubar o banco debaixo das conexões dele trava as requisições.
if (!e2eOwnerUrl.endsWith(`/${E2E_DB}`)) throw new Error("o e2e só roda em lyssxz_e2e");
const admin = new Client({ connectionString: e2eOwnerUrl.replace(/\/[^/]+$/, "/postgres") });
await admin.connect();
await admin.query(`drop database if exists ${E2E_DB} with (force)`);
await admin.query(`create database ${E2E_DB}`);
await admin.end();
execFileSync(
  "pnpm",
  ["exec", "dbmate", "--url", `${e2eOwnerUrl}?sslmode=disable`, "--migrations-dir", "db/migrations", "--no-dump-schema", "up"],
  { stdio: "pipe" },
);
