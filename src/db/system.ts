import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * Conexão como app_system (BYPASSRLS). Só para código de servidor que não tem usuário logado
 * (Better Auth, convites, jobs, e-mails). Não aplica RLS: toda consulta filtra no código.
 */
export const systemPool = new Pool({ connectionString: process.env.DATABASE_URL_SYSTEM });
systemPool.on("error", (e) => console.error("pg pool:", e.message));
export const systemDb = drizzle(systemPool, { schema });
