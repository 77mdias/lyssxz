"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Captcha, captchaHeaders, resetCaptcha } from "@/components/auth/captcha";
import { Field, FormAlert, PasswordField } from "@/components/auth/field";
import { GithubButton } from "@/components/auth/github-button";
import { Button } from "@/components/ui/button";
import { authClient } from "@/modules/auth/client";
import { authMessage, MSG } from "@/modules/auth/messages";

export function SignInForm({ next, github, captchaSiteKey }: { next: string; github: boolean; captchaSiteKey?: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [unverified, setUnverified] = useState(false);
  const [pending, setPending] = useState(false);
  const [token, setToken] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim();
    const password = String(f.get("password"));
    if (!email || !password) {
      setError(MSG.credentials);
      document.getElementById(email ? "password" : "email")?.focus();
      return;
    }
    if (captchaSiteKey && !token) return setError(MSG.captcha);
    setPending(true);
    setError("");
    setUnverified(false);
    const r = await authClient.signIn.email({ email, password }, { headers: captchaHeaders(token) });
    if (r.error) {
      setPending(false);
      resetCaptcha();
      setToken("");
      setUnverified(r.error.code === "EMAIL_NOT_VERIFIED");
      return setError(authMessage(r.error) ?? MSG.generic);
    }
    router.push(next);
    router.refresh();
  }

  return (
    <>
      {github && (
        <>
          <GithubButton />
          <p className="flex items-center gap-pair text-small text-text-fine before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
            ou
          </p>
        </>
      )}
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-pair">
        {error && (
          <FormAlert>
            {error}
            {unverified && (
              <>
                {" "}
                <Link href="/verificar-email" className="underline">
                  Pedir outro link.
                </Link>
              </>
            )}
          </FormAlert>
        )}
        <Field label="E-mail" id="email" type="email" autoComplete="email" required />
        <PasswordField label="Senha" id="password" autoComplete="current-password" required />
        <Link href="/recuperar-senha" className="self-start text-small text-text-muted underline hover:text-text">
          Esqueci a senha
        </Link>
        <Captcha siteKey={captchaSiteKey} onToken={setToken} />
        <Button type="submit" pending={pending} className="w-full">
          {pending ? "Entrando…" : "Entrar"}
        </Button>
      </form>
      <p className="text-small text-text-muted">
        Não tem conta?{" "}
        <Link href="/cadastro" className="text-text underline">
          Criar conta
        </Link>
      </p>
    </>
  );
}
