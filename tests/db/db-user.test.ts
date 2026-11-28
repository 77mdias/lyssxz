import { sql } from "drizzle-orm";
import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { systemDb, systemPool } from "@/db/system";
import { __poolForTests, withUser } from "@/db/user";
import { userProfile } from "@/db/schema";
import { testEnv } from "../test-env";

const A = "00000000-0000-4000-8000-0000000000a1";
const B = "00000000-0000-4000-8000-0000000000b1";

let owner: Client;

beforeAll(async () => {
  owner = new Client({ connectionString: testEnv.DATABASE_URL_OWNER });
  await owner.connect();
  for (const [id, email] of [[A, "wu-a@example.com"], [B, "wu-b@example.com"]]) {
    await owner.query(`insert into "user" (id, name, email, "emailVerified") values ($1, 'Teste', $2, true)`, [id, email]);
    await owner.query(
      `insert into user_profile (user_id, terms_version, terms_accepted_at) values ($1, '2026-12', now())`,
      [id],
    );
  }
});

afterAll(async () => {
  await owner.query(`delete from "user" where id in ($1, $2)`, [A, B]);
  await owner.end();
  await Promise.all([__poolForTests.end(), systemPool.end()]);
});

describe("withUser", () => {
  it("devolve só a linha de A quando chamado com A", async () => {
    const rows = await withUser(A, (tx) => tx.select().from(userProfile));
    expect(rows.map((r) => r.userId)).toEqual([A]);
  });

  it("devolve só a linha de B quando chamado com B", async () => {
    const rows = await withUser(B, (tx) => tx.select().from(userProfile));
    expect(rows.map((r) => r.userId)).toEqual([B]);
  });

  it("depois da transação a mesma conexão não carrega mais o app.user_id", async () => {
    await withUser(A, (tx) => tx.select().from(userProfile));
    // pool com max 1 nos testes: esta consulta reutiliza a conexão da transação anterior
    const r = await __poolForTests.query("select current_app_user_id() as id");
    expect(r.rows[0].id).toBeNull();
  });

  it("propaga o erro e desfaz a transação", async () => {
    await expect(
      withUser(A, async (tx) => {
        await tx.execute(sql`update user_profile set notify_job_done = false`);
        throw new Error("falhou");
      }),
    ).rejects.toThrow("falhou");
    const [p] = await withUser(A, (tx) => tx.select().from(userProfile));
    expect(p.notifyJobDone).toBe(true);
  });
});

describe("systemDb", () => {
  it("lê as linhas de todos os usuários (BYPASSRLS)", async () => {
    const rows = await systemDb.select().from(userProfile);
    const ids = rows.map((r) => r.userId);
    expect(ids).toEqual(expect.arrayContaining([A, B]));
  });
});
