import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FormAlert } from "@/components/auth/field";
import { githubEnabled } from "@/modules/auth/auth";
import { SIGNUP_CLOSED } from "@/modules/auth/codes";
import { githubReturnMessage } from "@/modules/auth/messages";
import { safeNext } from "@/modules/auth/redirect";
import { getSession } from "@/modules/auth/session";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Entrar · Lyssxz" };
export const dynamic = "force-dynamic"; // lê a sessão

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function Page({ searchParams }: PageProps<"/entrar">) {
  const q = await searchParams;
  const next = safeNext(first(q.next));
  if (await getSession()) redirect(next);

  const error = first(q.error);
  const returned = githubReturnMessage(error);
  return (
    <>
      <h1 className="text-feature">Entre na sua conta.</h1>
      {first(q.aviso) === "senha-trocada" && (
        <p role="status" className="text-small text-text-muted">
          Senha trocada. Entre com a nova senha.
        </p>
      )}
      {returned && <FormAlert>{returned}</FormAlert>}
      {error === SIGNUP_CLOSED && (
        <FormAlert>
          O Lyssxz ainda não abriu.{" "}
          <Link href="/lista-de-espera" className="underline">
            Entre na lista de espera.
          </Link>
        </FormAlert>
      )}
      <SignInForm next={next} github={githubEnabled} />
    </>
  );
}
