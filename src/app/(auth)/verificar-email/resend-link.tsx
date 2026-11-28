"use client";

import { useState } from "react";
import { Field } from "@/components/auth/field";
import { Button } from "@/components/ui/button";
import { authClient } from "@/modules/auth/client";
import { authMessage } from "@/modules/auth/messages";

const HOUR = 60 * 60 * 1000;
const validUntil = () =>
  new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(
    Date.now() + HOUR,
  );

export function ResendLink() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [until, setUntil] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const email = String(new FormData(e.currentTarget).get("email")).trim();
    if (!email.includes("@")) {
      setError("Informe um e-mail válido.");
      document.getElementById("email")?.focus();
      return;
    }
    setPending(true);
    setError("");
    const r = await authClient.sendVerificationEmail({ email, callbackURL: "/verificar-email" });
    setPending(false);
    if (r.error) return setError(authMessage(r.error) ?? "");
    setUntil(validUntil());
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-pair">
      <p role="status" className="text-small empty:hidden">
        {until && (
          <>
            Enviamos outro link. Ele vale até <span className="font-mono">{until}</span>.
          </>
        )}
      </p>
      <Field label="E-mail" id="email" type="email" autoComplete="email" required error={error} />
      <Button type="submit" pending={pending} className="w-full">
        {pending ? "Enviando…" : "Enviar link novo"}
      </Button>
    </form>
  );
}
