"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Captcha, captchaHeaders, resetCaptcha } from "@/components/auth/captcha";
import { Field, FormAlert, PasswordField } from "@/components/auth/field";
import { GithubButton } from "@/components/auth/github-button";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { PENDING_EMAIL_KEY } from "@/modules/auth/pending-email";
import { authClient } from "@/modules/auth/client";
import { MIN_PASSWORD_LENGTH } from "@/modules/auth/codes";
import { authMessage, isSignupClosed, MSG } from "@/modules/auth/messages";

type Errors = Partial<Record<"email" | "password" | "terms" | "form", string>>;

export function SignUpForm({ github, captchaSiteKey }: { github: boolean; captchaSiteKey?: string }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [closed, setClosed] = useState(false);
  const [pending, setPending] = useState(false);
  const [terms, setTerms] = useState(false);
  const [token, setToken] = useState("");

  // O aceite vale para o GitHub também: sem ele o botão não sai da tela.
  function requireTerms(): boolean {
    if (terms) return true;
    setErrors({ terms: MSG.terms });
    document.getElementById("terms")?.focus();
    return false;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim();
    const password = String(f.get("password"));
    if (!email.includes("@")) {
      setErrors({ email: "Informe um e-mail válido." });
      document.getElementById("email")?.focus();
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setErrors({ password: MSG.weakPassword });
      document.getElementById("password")?.focus();
      return;
    }
    if (!requireTerms()) return;
    if (captchaSiteKey && !token) {
      setErrors({ form: MSG.captcha });
      return;
    }
    setPending(true);
    setErrors({});
    setClosed(false);
    // O servidor confere `termsAccepted` (assertCanCreate); o tipo do cliente não o conhece.
    const body = { name: "", email, password, termsAccepted: true, callbackURL: "/verificar-email" };
    const r = await authClient.signUp.email(body, { headers: captchaHeaders(token) });
    if (r.error) {
      setPending(false);
      resetCaptcha();
      setToken("");
      if (isSignupClosed(r.error)) return setClosed(true);
      const text = authMessage(r.error) ?? MSG.generic;
      const field = r.error.code === "PASSWORD_TOO_SHORT" || r.error.code === "PASSWORD_COMPROMISED" ? "password" : "form";
      setErrors({ [field]: text });
      if (field === "password") document.getElementById("password")?.focus();
      return;
    }
    // O e-mail fica só no navegador (sessionStorage), nunca na URL.
    try {
      sessionStorage.setItem(PENDING_EMAIL_KEY, email);
    } catch {}
    router.push("/confira-seu-email");
  }

  return (
    <>
      <h1 className="text-feature">Crie sua conta.</h1>
      {github && (
        <>
          <GithubButton beforeStart={requireTerms} />
          <p className="flex items-center gap-pair text-small text-text-fine before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
            ou
          </p>
        </>
      )}
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-pair">
        <FormAlert>{errors.form}</FormAlert>
        {closed && (
          <FormAlert>
            O Lyssxz ainda não abriu.{" "}
            <Link href="/lista-de-espera" className="underline">
              Entre na lista de espera.
            </Link>
          </FormAlert>
        )}
        <Field label="E-mail" id="email" type="email" autoComplete="email" required error={errors.email} />
        <PasswordField
          label="Senha"
          id="password"
          autoComplete="new-password"
          required
          hint={`Mínimo de ${MIN_PASSWORD_LENGTH} caracteres.`}
          error={errors.password}
        />
        <div className="flex flex-col gap-tie">
          <div className="flex items-start gap-pair">
            <Checkbox
              id="terms"
              name="terms"
              checked={terms}
              onChange={(e) => {
                setTerms(e.target.checked);
                if (e.target.checked) setErrors((p) => ({ ...p, terms: undefined }));
              }}
              aria-invalid={errors.terms ? true : undefined}
              aria-describedby="terms-error"
            />
            <label htmlFor="terms" className="text-small">
              Aceito os{" "}
              <Link href="/termos" target="_blank" rel="noopener" className="underline">
                Termos
              </Link>{" "}
              e a{" "}
              <Link href="/privacidade" target="_blank" rel="noopener" className="underline">
                Política de privacidade
              </Link>
              .
            </label>
          </div>
          <p id="terms-error" aria-live="polite" className="text-small empty:hidden">
            {errors.terms && <span aria-hidden>✕ </span>}
            {errors.terms}
          </p>
        </div>
        <Captcha siteKey={captchaSiteKey} onToken={setToken} />
        <Button type="submit" pending={pending} className="w-full">
          {pending ? "Criando…" : "Criar conta"}
        </Button>
      </form>
      <p className="text-small text-text-muted">
        Já tem conta?{" "}
        <Link href="/entrar" className="text-text underline">
          Entrar
        </Link>
      </p>
    </>
  );
}
