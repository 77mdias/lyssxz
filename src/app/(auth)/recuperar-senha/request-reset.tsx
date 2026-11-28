"use client";

import Link from "next/link";
import { useState } from "react";
import { Captcha, captchaHeaders, resetCaptcha } from "@/components/auth/captcha";
import { Field, FormAlert } from "@/components/auth/field";
import { Button } from "@/components/ui/button";
import { authClient } from "@/modules/auth/client";
import { authMessage, MSG } from "@/modules/auth/messages";

export function RequestReset({ captchaSiteKey }: { captchaSiteKey?: string }) {
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [token, setToken] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const email = String(new FormData(e.currentTarget).get("email")).trim();
    if (!email.includes("@")) {
      setFieldError("Informe um e-mail válido.");
      document.getElementById("email")?.focus();
      return;
    }
    if (captchaSiteKey && !token) return setError(MSG.captcha);
    setPending(true);
    setError("");
    setFieldError("");
    const r = await authClient.requestPasswordReset(
      { email, redirectTo: "/recuperar-senha/nova" },
      { headers: captchaHeaders(token) },
    );
    setPending(false);
    if (r.error) {
      resetCaptcha();
      setToken("");
      return setError(authMessage(r.error) ?? MSG.generic);
    }
    // Mesma resposta exista ou não a conta (CT-04).
    setDone(true);
  }

  if (done)
    return (
      <>
        <h1 className="text-feature">Enviamos um link para o seu e-mail.</h1>
        <p role="status" className="text-text-muted">
          Se existir uma conta com esse e-mail, o link chega em instantes. Ele vale 1 hora e serve uma vez.
        </p>
        <Link href="/entrar" className="text-small text-text-muted underline hover:text-text">
          Voltar para entrar
        </Link>
      </>
    );

  return (
    <>
      <h1 className="text-feature">Recupere sua senha.</h1>
      <p className="text-text-muted">Informe o e-mail da conta e mandamos um link para criar outra senha.</p>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-pair">
        {error && <FormAlert>{error}</FormAlert>}
        <Field label="E-mail" id="email" type="email" autoComplete="email" required error={fieldError} />
        <Captcha siteKey={captchaSiteKey} onToken={setToken} />
        <Button type="submit" pending={pending} className="w-full">
          {pending ? "Enviando…" : "Enviar link"}
        </Button>
      </form>
      <Link href="/entrar" className="text-small text-text-muted underline hover:text-text">
        Voltar para entrar
      </Link>
    </>
  );
}
