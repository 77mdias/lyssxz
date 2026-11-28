/** Código e mensagem do erro do Postgres, venha ele direto do `pg` ou embrulhado pelo Drizzle. */
export function pgError(e: unknown): { code?: string; message: string } {
  const err = e as { code?: string; message?: string; cause?: { code?: string; message?: string } };
  return { code: err.cause?.code ?? err.code, message: `${err.message ?? ""} ${err.cause?.message ?? ""}` };
}
