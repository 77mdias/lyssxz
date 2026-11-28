import { execFileSync } from "node:child_process";
import { Client } from "pg";
import { testEnv } from "../test-env";

// Recria o banco de teste e aplica todas as migrations nele.
export default async function setup() {
  const ownerUrl = testEnv.DATABASE_URL_OWNER; // sempre o banco de teste (vitest.config.ts)
  if (!ownerUrl.endsWith("/lyssxz_test")) throw new Error("os testes de banco só rodam em lyssxz_test");
  const admin = new Client({ connectionString: ownerUrl.replace(/\/[^/]+$/, "/postgres") });
  await admin.connect();
  await admin.query("drop database if exists lyssxz_test with (force)");
  await admin.query("create database lyssxz_test");
  await admin.end();
  execFileSync(
    "pnpm",
    ["exec", "dbmate", "--url", `${ownerUrl}?sslmode=disable`, "--migrations-dir", "db/migrations", "--no-dump-schema", "up"],
    { stdio: "pipe" },
  );
}
