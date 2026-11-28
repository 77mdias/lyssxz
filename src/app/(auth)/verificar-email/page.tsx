import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/modules/auth/session";
import { ResendLink } from "./resend-link";

export const metadata: Metadata = { title: "Verificar e-mail · Lyssxz" };
export const dynamic = "force-dynamic"; // lê a sessão

/**
 * Destino do link de confirmação. O Better Auth confirma, abre a sessão e volta para cá: sem `?error=` e com sessão,
 * deu certo. Link vencido (`?error=`) ou já usado (volta sem erro e sem sessão) cai no mesmo estado: "Este link venceu".
 */
export default async function Page({ searchParams }: PageProps<"/verificar-email">) {
  const { error } = await searchParams;
  if (!error && (await getSession())) redirect("/biblioteca?verificado=1");
  return (
    <>
      <h1 className="text-feature">Este link venceu.</h1>
      <p className="text-text-muted">Peça um novo e use em até 1 hora.</p>
      <ResendLink />
    </>
  );
}
