"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field, FormAlert, PasswordField } from "@/components/auth/field";
import { Button } from "@/components/ui/button";
import { authClient } from "@/modules/auth/client";
import { MIN_PASSWORD_LENGTH } from "@/modules/auth/codes";
import { authMessage, MSG } from "@/modules/auth/messages";

/** Mesmo estado do link de verificação vencido (T07). */
export function ExpiredReset() {
  return (
    <>
      <h1 className="text-feature">Este link venceu.</h1>
      <p className="text-text-muted">Peça um novo e use em até 1 hora.</p>
      <Link href="/recuperar-senha" className="btn-cut self-start max-sm:w-full">
        Enviar link novo
      </Link>
    </>
  );
}

export function NewPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [expired, setExpired] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<"password" | "confirm" | "form", string>>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const f = new FormData(e.currentTarget);
    const password = String(f.get("password"));
    if (password.length < MIN_PASSWORD_LENGTH) {
      setErrors({ password: MSG.weakPassword });
      document.getElementById("password")?.focus();
      return;
    }
    if (password !== String(f.get("confirm"))) {
      setErrors({ confirm: "As duas senhas precisam ser iguais." });
      document.getElementById("confirm")?.focus();
      return;
    }
    setPending(true);
    setErrors({});
    const r = await authClient.resetPassword({ newPassword: password, token });
    if (r.error) {
      setPending(false);
      if (r.error.code === "INVALID_TOKEN") return setExpired(true);
      const text = authMessage(r.error) ?? MSG.generic;
      const pwned = r.error.code === "PASSWORD_COMPROMISED" || r.error.code === "PASSWORD_TOO_SHORT";
      setErrors(pwned ? { password: text } : { form: text });
      return;
    }
    router.push("/entrar?aviso=senha-trocada");
  }

  if (expired) return <ExpiredReset />;
  return (
    <>
      <h1 className="text-feature">Crie uma nova senha.</h1>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-pair">
        {errors.form && <FormAlert>{errors.form}</FormAlert>}
        <PasswordField
          label="Nova senha"
          id="password"
          autoComplete="new-password"
          required
          hint={`Mínimo de ${MIN_PASSWORD_LENGTH} caracteres.`}
          error={errors.password}
        />
        <Field label="Repita a nova senha" id="confirm" type="password" autoComplete="new-password" required error={errors.confirm} />
        <Button type="submit" pending={pending} className="w-full">
          {pending ? "Salvando…" : "Salvar senha"}
        </Button>
      </form>
    </>
  );
}
