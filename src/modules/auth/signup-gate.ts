import "server-only";
import { eq } from "drizzle-orm";
import { appSetting, signupInvite } from "@/db/schema";
import { systemDb } from "@/db/system";

/** O mesmo e-mail com espaço ou maiúscula é o mesmo convidado e a mesma conta (ponto de revisão 2). */
export const normalizeEmail = (s: string) => s.trim().toLowerCase();

/** Cadastro aberto só com `signup_open = true`; configuração ausente conta como fechado. */
export async function isSignupOpen(): Promise<boolean> {
  const [row] = await systemDb.select({ value: appSetting.value }).from(appSetting).where(eq(appSetting.key, "signup_open"));
  return row?.value === true;
}

/** Pode criar conta: cadastro aberto ou e-mail na lista de convites. */
export async function canSignUp(email: string): Promise<boolean> {
  if (await isSignupOpen()) return true;
  const [invite] = await systemDb
    .select({ email: signupInvite.email })
    .from(signupInvite)
    .where(eq(signupInvite.email, normalizeEmail(email)));
  return !!invite;
}
