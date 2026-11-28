import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export type Session = { userId: string; email: string; emailVerified: boolean };

/** Quem está logado. O dono de todo recurso vem daqui, nunca do formulário (RF-00a). */
export async function getSession(): Promise<Session | null> {
  const s = await auth.api.getSession({ headers: await headers() });
  return s && { userId: s.user.id, email: s.user.email, emailVerified: s.user.emailVerified };
}

/** Sem sessão, manda para /entrar, que volta para `next` depois de entrar. */
export async function requireSession(next?: string): Promise<Session> {
  const s = await getSession();
  if (!s) redirect(next ? `/entrar?next=${encodeURIComponent(next)}` : "/entrar");
  return s;
}
