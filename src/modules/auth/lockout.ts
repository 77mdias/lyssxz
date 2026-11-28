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

export async function isLockedOut(email: string): Promise<boolean> {
  const [row] = await systemDb.select().from(rateLimit).where(eq(rateLimit.key, keyOf(email)));
  return !!row && row.count >= MAX_FAILURES && Date.now() - row.lastRequest < WINDOW_MS;
}

/** Conta um erro; o erro que chega depois de 15 min sem erros recomeça a contagem. Atômico (upsert). */
export async function recordFailure(email: string): Promise<void> {
  const now = Date.now();
  await systemDb
    .insert(rateLimit)
    .values({ key: keyOf(email), count: 1, lastRequest: now })
    .onConflictDoUpdate({
      target: rateLimit.key,
      set: {
        count: sql`case when ${rateLimit.lastRequest} <= ${now - WINDOW_MS} then 1 else ${rateLimit.count} + 1 end`,
        lastRequest: now,
      },
    });
}

export async function clearFailures(email: string): Promise<void> {
  await systemDb.delete(rateLimit).where(eq(rateLimit.key, keyOf(email)));
}
