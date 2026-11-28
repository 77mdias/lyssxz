import "server-only";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

// Conexão como app_user (sob RLS). Toda consulta passa por withUser.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ...(process.env.VITEST ? { max: 1 } : {}), // nos testes, uma conexão só: prova que nada vaza entre transações
});
pool.on("error", (e) => console.error("pg pool:", e.message));
const db = drizzle(pool, { schema });

export type UserTx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Roda `fn` numa transação em que as policies enxergam `userId` (vem sempre da sessão).
 * O `set_config(..., true)` vale só para esta transação, então funciona atrás de pooler em modo transação.
 */
export function withUser<T>(userId: string, fn: (tx: UserTx) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('app.user_id', ${userId}, true)`);
    return fn(tx);
  });
}

/** Só para testes. */
export const __poolForTests = pool;
