import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FormAlert } from "@/components/auth/field";
import { githubEnabled, turnstileSiteKey } from "@/modules/auth/auth";
import { githubReturnNotice } from "@/modules/auth/messages";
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

  const returned = githubReturnNotice(first(q.error));
  return (
    <>
      <h1 className="text-feature">Entre na sua conta.</h1>
      {first(q.aviso) === "senha-trocada" && (
        <p role="status" className="text-small text-text-muted">
          Senha trocada. Entre com a nova senha.
        </p>
      )}
      {returned && (
        <FormAlert>
          {returned.text}
          {returned.link && (
            <>
              {" "}
              <Link href={returned.link.href} className="underline">
                {returned.link.label}
              </Link>
            </>
          )}
        </FormAlert>
      )}
      <SignInForm next={next} github={githubEnabled} captchaSiteKey={turnstileSiteKey()} />
    </>
  );
}
