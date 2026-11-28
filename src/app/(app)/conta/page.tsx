import type { Metadata } from "next";
import { headers } from "next/headers";
import { auth } from "@/modules/auth/auth";
import { requireSession } from "@/modules/auth/session";
import { SignOutButton } from "./sign-out-button";

export const metadata: Metadata = { title: "Conta · Lyssxz" };

// T21, só a parte de dados (F0). Uso, plano e avisos chegam com a F3.
export default async function Page() {
  const { email } = await requireSession();
  // `Session` não traz o nome (opcional): vem direto do Better Auth.
  const name = (await auth.api.getSession({ headers: await headers() }))?.user.name.trim();
  return (
    <>
      <h1 className="text-feature">Conta</h1>
      <section aria-labelledby="dados" className="flex flex-col gap-pair">
        <h2 id="dados" className="font-mono text-label uppercase text-text-muted">
          Dados
        </h2>
        <dl className="grid max-w-[34em] grid-cols-[auto_1fr] gap-x-row gap-y-tie">
          <dt className="text-text-muted">Nome</dt>
          <dd>{name || <span className="text-text-fine">Não informado</span>}</dd>
          <dt className="text-text-muted">E-mail</dt>
          <dd className="font-mono break-all">{email}</dd>
        </dl>
      </section>
      <SignOutButton />
    </>
  );
}
