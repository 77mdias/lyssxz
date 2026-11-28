import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { TERMS_VERSION } from "@/content/legal";
import { accountSetup, auth, termsCookieValue } from "@/modules/auth/auth";
import { GITHUB_EMAIL_NOT_VERIFIED, SIGNUP_CLOSED, TERMS_REQUIRED, TOO_MANY_ATTEMPTS } from "@/modules/auth/codes";
import { testEnv } from "../test-env";
import { countEmailsTo, latestEmailTo } from "./mailpit";

const APP = process.env.APP_URL!;
const PASSWORD = "Senha-forte-123";
const ip = () => `198.51.100.${Math.floor(Math.random() * 250)}`;
const call = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  auth.handler(
    new Request(`${APP}/api/auth${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: APP, "cf-connecting-ip": ip(), ...headers },
      body: JSON.stringify(body),
    }),
  );
const signUp = (email: string, extra: Record<string, unknown> = { termsAccepted: true }, headers?: Record<string, string>) =>
  call("/sign-up/email", { name: "Rafa", email, password: PASSWORD, ...extra }, headers);
const signIn = (email: string, password: string) => call("/sign-in/email", { email, password });
const newEmail = () => `rafa-${randomUUID()}@exemplo.com`;

let owner: Client;
const invite = (email: string) => owner.query("insert into signup_invite (email) values ($1)", [email]);
const usersWith = async (email: string) =>
  (await owner.query(`select id, "emailVerified" from "user" where email = $1`, [email])).rows;

beforeAll(async () => {
  owner = new Client({ connectionString: testEnv.DATABASE_URL_OWNER });
  await owner.connect();
});
beforeEach(async () => {
  await owner.query("delete from app_setting where key = 'signup_open'");
});
afterAll(() => owner.end());

describe("auth: cadastro", () => {
  test("convidado com termos: cria conta sem verificar, perfil, evento e e-mail de verificação", async () => {
    const email = newEmail();
    await invite(email);
    const r = await signUp(email);
    expect(r.status).toBe(200);

    const [u] = await usersWith(email);
    expect(u.emailVerified).toBe(false);
    const profile = await owner.query("select terms_version from user_profile where user_id = $1", [u.id]);
    expect(profile.rows[0].terms_version).toBe(TERMS_VERSION);
    const ev = await owner.query("select props from analytics_event where name = 'account_created' and user_id = $1", [u.id]);
    expect(ev.rows[0].props).toEqual({ method: "email" });

    const link = (await latestEmailTo(email, "Confirme")).links.find((l) => l.includes("/api/auth/verify-email?token="));
    expect(link).toBeDefined();
    await auth.handler(new Request(link!));
    expect((await usersWith(email))[0].emailVerified).toBe(true);
    const verified = await owner.query("select 1 from analytics_event where name = 'email_verified' and user_id = $1", [u.id]);
    expect(verified.rowCount).toBe(1);
  });

  test("e-mail repetido: mesma resposta, sem segunda conta e sem revelar", async () => {
    const email = newEmail();
    await invite(email);
    const first = await signUp(email);
    const again = await signUp(email);
    expect(again.status).toBe(first.status);
    const a = await first.json();
    const b = await again.json();
    expect(Object.keys(b).sort()).toEqual(Object.keys(a).sort());
    expect(b).not.toHaveProperty("code");
    expect(await usersWith(email)).toHaveLength(1);
  });

  test("cadastro fechado recusa e-mail fora do convite; aberto, aceita", async () => {
    const email = newEmail();
    const closed = await signUp(email);
    expect(closed.status).toBe(400);
    expect((await closed.json()).code).toBe(SIGNUP_CLOSED);
    expect(await usersWith(email)).toHaveLength(0);

    await owner.query("insert into app_setting (key, value) values ('signup_open', 'true')");
    expect((await signUp(email)).status).toBe(200);
  });

  test("criação de usuário por qualquer caminho (GitHub) passa pela mesma regra", async () => {
    const ctx = await auth.$context;
    await expect(
      ctx.internalAdapter.createUser({ email: "fora@x.com", name: "Fora", emailVerified: true }, { method: "oauth" }),
    ).rejects.toMatchObject({ body: { code: SIGNUP_CLOSED } });
    expect(await usersWith("fora@x.com")).toHaveLength(0);
  });

  test("GitHub com e-mail não verificado não cria conta (RF-03)", async () => {
    const email = newEmail();
    await invite(email);
    const ctx = await auth.$context;
    await expect(
      ctx.internalAdapter.createUser({ email, name: "Rafa", emailVerified: false }, { method: "oauth" }),
    ).rejects.toMatchObject({ body: { code: GITHUB_EMAIL_NOT_VERIFIED } });
    expect(await usersWith(email)).toHaveLength(0);
  });

  test("e-mail com maiúscula e espaço é o mesmo convidado", async () => {
    const id = randomUUID();
    await invite(`rafa-${id}@exemplo.com`);
    const r = await signUp(` Rafa-${id}@Exemplo.com `);
    expect(r.status).toBe(200);
    expect(await usersWith(`rafa-${id}@exemplo.com`)).toHaveLength(1);
  });

  test("sem aceite dos termos é recusado e não cria conta", async () => {
    const email = newEmail();
    await invite(email);
    const r = await signUp(email, {});
    expect(r.status).toBe(400);
    expect((await r.json()).code).toBe(TERMS_REQUIRED);
    const forged = await signUp(email, {}, { cookie: `lyssxz_terms=${TERMS_VERSION}.${"A".repeat(43)}=` });
    expect((await forged.json()).code).toBe(TERMS_REQUIRED);
    expect(await usersWith(email)).toHaveLength(0);
  });

  test("aceite pelo cookie assinado (antes do botão do GitHub) vale", async () => {
    const email = newEmail();
    await invite(email);
    const r = await signUp(email, {}, { cookie: `lyssxz_terms=${encodeURIComponent(termsCookieValue())}` });
    expect(r.status).toBe(200);
    expect(await usersWith(email)).toHaveLength(1);
  });

  test("depois de criar a conta, o cookie do aceite é apagado na resposta", async () => {
    const email = newEmail();
    await invite(email);
    const r = await signUp(email, {}, { cookie: `lyssxz_terms=${encodeURIComponent(termsCookieValue())}` });
    expect(r.status).toBe(200);
    const cleared = r.headers.getSetCookie().find((c) => c.startsWith("lyssxz_terms="));
    expect(cleared).toMatch(/Max-Age=0/i);
  });

  test("se gravar o perfil falhar, o usuário não fica no banco", async () => {
    const email = newEmail();
    await invite(email);
    const original = accountSetup.recordNewAccount;
    const spy = vi.spyOn(accountSetup, "recordNewAccount").mockImplementationOnce((_id, method) => original(randomUUID(), method));
    const r = await signUp(email);
    spy.mockRestore();
    expect(r.status).toBeGreaterThanOrEqual(400);
    expect(await usersWith(email)).toHaveLength(0);
  });

  test("senha com 9 caracteres é recusada", async () => {
    const email = newEmail();
    await invite(email);
    const r = await call("/sign-up/email", { name: "Rafa", email, password: "123456789", termsAccepted: true });
    expect(r.status).toBe(400);
    expect((await r.json()).code).toBe("PASSWORD_TOO_SHORT");
    expect(await usersWith(email)).toHaveLength(0);
  });
});

describe("auth: entrar", () => {
  test("5 senhas erradas bloqueiam o e-mail por 15 min, mesmo com a senha certa", async () => {
    const email = newEmail();
    await invite(email);
    await signUp(email);
    await owner.query(`update "user" set "emailVerified" = true where email = $1`, [email]);

    for (let i = 0; i < 5; i++) expect((await signIn(email, "Senha-errada-000")).status).toBe(401);
    const locked = await signIn(` ${email.toUpperCase()} `, PASSWORD);
    expect(locked.status).toBe(429);
    expect((await locked.json()).code).toBe(TOO_MANY_ATTEMPTS);

    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      vi.setSystemTime(Date.now() + 15 * 60 * 1000 + 1000);
      expect((await signIn(email, PASSWORD)).status).toBe(200);
    } finally {
      vi.useRealTimers();
    }
  });

  test("10 senhas erradas em paralelo: no máximo 5 chegam à conferência da senha", async () => {
    const email = newEmail();
    await invite(email);
    await signUp(email);
    await owner.query(`update "user" set "emailVerified" = true where email = $1`, [email]);

    const all = await Promise.all(Array.from({ length: 10 }, () => signIn(email, "Senha-errada-000")));
    const codes = await Promise.all(all.map(async (r) => (r.status === 401 ? 401 : (await r.json()).code)));
    expect(codes.filter((c) => c === 401).length).toBeLessThanOrEqual(5);
    expect(codes.filter((c) => c !== 401).every((c) => c === TOO_MANY_ATTEMPTS)).toBe(true);
    expect((await signIn(email, PASSWORD)).status).toBe(429);
  });

  test("erro que não é de senha (e-mail não confirmado) não conta para o bloqueio", async () => {
    const email = newEmail();
    await invite(email);
    await signUp(email);
    for (let i = 0; i < 6; i++) expect((await signIn(email, PASSWORD)).status).toBe(403);
    await owner.query(`update "user" set "emailVerified" = true where email = $1`, [email]);
    expect((await signIn(email, PASSWORD)).status).toBe(200);
  });
});

describe("auth: recuperar senha", () => {
  test("responde igual para e-mail inexistente e só o existente recebe e-mail", async () => {
    const email = newEmail();
    const missing = newEmail();
    await invite(email);
    await signUp(email);
    const a = await call("/request-password-reset", { email, redirectTo: `${APP}/recuperar-senha/nova` });
    const b = await call("/request-password-reset", { email: missing, redirectTo: `${APP}/recuperar-senha/nova` });
    expect(a.status).toBe(200);
    expect(b.status).toBe(a.status);
    expect(await b.json()).toEqual(await a.json());

    const reset = await latestEmailTo(email, "nova senha");
    expect(reset.links.some((l) => l.includes("/reset-password/"))).toBe(true);
    expect(await countEmailsTo(missing)).toBe(0);
  });
});
