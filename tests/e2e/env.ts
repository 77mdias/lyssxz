import { testEnv } from "../test-env.ts";

// Valores fixos e não secretos do servidor de e2e: nada vem de arquivo .env nem do CriptEnv.
export const E2E_PORT = 3102;
export const E2E_DB = "lyssxz_e2e";
export const MAILPIT_API = testEnv.MAILPIT_API;

const host = process.env.TEST_DB_HOST ?? "localhost:5434";
export const e2eOwnerUrl = `postgres://postgres:postgres@${host}/${E2E_DB}`;

export const e2eEnv: Record<string, string> = {
  DATABASE_URL: `postgres://app_user:app_user@${host}/${E2E_DB}`,
  DATABASE_URL_SYSTEM: `postgres://app_system:app_system@${host}/${E2E_DB}`,
  APP_URL: `http://localhost:${E2E_PORT}`,
  BETTER_AUTH_URL: `http://localhost:${E2E_PORT}`,
  BETTER_AUTH_SECRET: testEnv.BETTER_AUTH_SECRET,
  EMAIL_FROM: testEnv.EMAIL_FROM,
  SMTP_URL: testEnv.SMTP_URL,
  // Chaves de teste publicadas pela Cloudflare: o desafio sempre passa. Em produção o app exige o captcha.
  TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
};
