import "server-only";
import { createHash } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { rateLimit } from "@/db/schema";
import { systemDb } from "@/db/system";
import { normalizeEmail } from "./signup-gate";

// RF-04: 5 senhas erradas em 15 min para o mesmo e-mail bloqueiam a entrada por 15 min, de qualquer IP.
// Fica na tabela "rateLimit" do Better Auth com chave própria; o e-mail entra só como hash.
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;

const keyOf = (email: string) => `signin:${createHash("sha256").update(normalizeEmail(email)).digest("hex")}`;

/**
 * Reserva uma tentativa antes de conferir a senha, num só comando (pedidos em paralelo não furam o limite).
 * Depois de 15 min sem erros a contagem recomeça. Devolve false (e solta a reserva) quando passa de 5;
 * a tentativa recusada não estende o bloqueio.
 */
export async function reserveAttempt(email: string): Promise<boolean> {
  const now = Date.now();
  const expired = sql`${rateLimit.lastRequest} <= ${now - WINDOW_MS}::bigint`;
  const [row] = await systemDb
    .insert(rateLimit)
    .values({ key: keyOf(email), count: 1, lastRequest: now })
    .onConflictDoUpdate({
      target: rateLimit.key,
      set: {
        count: sql`case when ${expired} then 1 else ${rateLimit.count} + 1 end`,
        lastRequest: sql`case when ${expired} or ${rateLimit.count} < ${MAX_FAILURES} then ${now}::bigint else ${rateLimit.lastRequest} end`,
      },
    })
    .returning({ count: rateLimit.count });
  if (row.count <= MAX_FAILURES) return true;
  await releaseAttempt(email);
  return false;
}

/** Devolve a reserva de uma tentativa que não foi senha errada. */
export async function releaseAttempt(email: string): Promise<void> {
  await systemDb
    .update(rateLimit)
    .set({ count: sql`greatest(${rateLimit.count} - 1, 0)` })
    .where(eq(rateLimit.key, keyOf(email)));
}

/** Entrada certa: zera a contagem. */
export async function clearFailures(email: string): Promise<void> {
  await systemDb.delete(rateLimit).where(eq(rateLimit.key, keyOf(email)));
}
