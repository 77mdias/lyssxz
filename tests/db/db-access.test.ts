import { execFileSync } from "node:child_process";
import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { testEnv } from "../test-env";

const A = "00000000-0000-4000-8000-00000000000a";
const B = "00000000-0000-4000-8000-00000000000b";

function connect(url: string) {
  const c = new Client({ connectionString: url });
  return c.connect().then(() => c);
}
function asRole(role: string) {
  const u = new URL(testEnv.DATABASE_URL);
  u.username = role;
  u.password = role;
  return u.toString();
}
const dbmate = (url: string, ...args: string[]) =>
  execFileSync(
    "pnpm",
    ["exec", "dbmate", "--url", `${url}?sslmode=disable`, "--migrations-dir", "db/migrations", "--no-dump-schema", ...args],
    { stdio: "pipe" },
  );

let owner: Client;
let appUser: Client;
let appWorker: Client;
let appSystem: Client;

beforeAll(async () => {
  owner = await connect(testEnv.DATABASE_URL_OWNER);
  appUser = await connect(testEnv.DATABASE_URL);
  appWorker = await connect(asRole("app_worker"));
  appSystem = await connect(testEnv.DATABASE_URL_SYSTEM);
  for (const [id, email] of [[A, "a@example.com"], [B, "b@example.com"]]) {
    await owner.query(
      `insert into "user" (id, name, email, "emailVerified") values ($1, 'Teste', $2, true)`,
      [id, email],
    );
    await owner.query(
      `insert into user_profile (user_id, terms_version, terms_accepted_at) values ($1, '2026-12', now())`,
      [id],
    );
  }
  await owner.query(`insert into signup_invite (email) values ('convidado@example.com')`);
});

afterAll(async () => {
  await owner.query(`delete from "user" where id in ($1, $2)`, [A, B]); // cascata leva o perfil
  await owner.query(`delete from signup_invite`);
  await Promise.all([owner, appUser, appWorker, appSystem].map((c) => c.end()));
});

describe("acesso por role", () => {
  for (const [role, client] of [["app_user", () => appUser], ["app_worker", () => appWorker]] as const) {
    for (const table of ['"user"', "app_setting", "signup_invite"]) {
      it(`${role} não lê ${table}`, async () => {
        await expect(client().query(`select 1 from ${table}`)).rejects.toThrow(/permission denied/);
      });
    }
  }

  it("app_worker não lê user_profile", async () => {
    await expect(appWorker.query("select 1 from user_profile")).rejects.toThrow(/permission denied/);
  });

  it("app_system lê as tabelas fechadas", async () => {
    const r = await appSystem.query(`select count(*)::int as n from "user"`);
    expect(r.rows[0].n).toBeGreaterThanOrEqual(2);
  });
});

describe("user_profile com RLS", () => {
  it("app_user vê só o perfil de quem está logado", async () => {
    await appUser.query("begin");
    await appUser.query("select set_config('app.user_id', $1, true)", [A]);
    const r = await appUser.query("select user_id from user_profile");
    await appUser.query("commit");
    expect(r.rows.map((x) => x.user_id)).toEqual([A]);
  });

  it("app_user sem sessão não vê perfil nenhum", async () => {
    const r = await appUser.query("select user_id from user_profile");
    expect(r.rowCount).toBe(0);
  });

  it("app_user atualiza notify_job_done do próprio perfil", async () => {
    await appUser.query("begin");
    await appUser.query("select set_config('app.user_id', $1, true)", [A]);
    const r = await appUser.query("update user_profile set notify_job_done = false where user_id = $1", [A]);
    const other = await appUser.query("update user_profile set notify_job_done = false where user_id = $1", [B]);
    await appUser.query("commit");
    expect(r.rowCount).toBe(1);
    expect(other.rowCount).toBe(0);
  });

  it("app_user não atualiza is_admin", async () => {
    await appUser.query("begin");
    await appUser.query("select set_config('app.user_id', $1, true)", [A]);
    await expect(appUser.query("update user_profile set is_admin = true where user_id = $1", [A])).rejects.toThrow(
      /permission denied/,
    );
    await appUser.query("rollback");
  });
});

describe("funções", () => {
  it("setting_bool sem linha lança configuração ausente", async () => {
    await expect(appSystem.query("select setting_bool('signup_open')")).rejects.toThrow(
      "configuração ausente: signup_open",
    );
  });

  it("setting_bool lê o valor gravado", async () => {
    await appSystem.query(`insert into app_setting (key, value) values ('signup_open', 'true'::jsonb)`);
    const r = await appSystem.query("select setting_bool('signup_open') as v");
    await appSystem.query(`delete from app_setting where key = 'signup_open'`);
    expect(r.rows[0].v).toBe(true);
  });

  it("app_system grava evento por log_event (o Better Auth chama assim)", async () => {
    await appSystem.query("select log_event('account_created', $1, '{}')", [A]);
    // só o evento deste teste: os testes de auth também gravam account_created no mesmo banco
    const r = await owner.query("select user_id, props from analytics_event where name = 'account_created' and user_id = $1", [A]);
    await owner.query("delete from analytics_event where name = 'account_created' and user_id = $1", [A]);
    expect(r.rows).toEqual([{ user_id: A, props: {} }]);
  });

  it("app_user e app_worker não executam log_event", async () => {
    for (const c of [appUser, appWorker]) {
      await expect(c.query("select log_event('x_evento', null)")).rejects.toThrow(
        /permission denied for function log_event/,
      );
    }
  });
});

describe("migrations", () => {
  it("dbmate up → down → up roda sem erro", async () => {
    const url = testEnv.DATABASE_URL_OWNER.replace(/\/[^/]+$/, "/lyssxz_cycle_test");
    await owner.query("drop database if exists lyssxz_cycle_test with (force)");
    await owner.query("create database lyssxz_cycle_test");
    try {
      dbmate(url, "up");
      for (let i = 0; i < 3; i++) dbmate(url, "rollback");
      dbmate(url, "up");
    } finally {
      await owner.query("drop database if exists lyssxz_cycle_test with (force)");
    }
  }, 60_000);
});
