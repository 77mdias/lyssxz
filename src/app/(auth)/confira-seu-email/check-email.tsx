"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { FormAlert } from "@/components/auth/field";
import { Button } from "@/components/ui/button";
import { authClient } from "@/modules/auth/client";
import { authMessage } from "@/modules/auth/messages";
import { PENDING_EMAIL_KEY } from "@/modules/auth/pending-email";

const WAIT = 60;

const noop = () => () => {};
const readEmail = () => {
  try {
    return sessionStorage.getItem(PENDING_EMAIL_KEY);
  } catch {
    return null;
  }
};

export function CheckEmail() {
  const email = useSyncExternalStore(noop, readEmail, () => null);
  const [left, setLeft] = useState(WAIT);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  async function resend() {
    if (!email || pending || left > 0) return;
    setPending(true);
    setError("");
    const r = await authClient.sendVerificationEmail({ email, callbackURL: "/verificar-email" });
    setPending(false);
    if (r.error) return setError(authMessage(r.error) ?? "");
    setSent(true);
    setLeft(WAIT);
  }

  return (
    <>
      <h1 className="text-feature">Enviamos um link para o seu e-mail.</h1>
      {email && <p className="font-mono text-body break-all">{email}</p>}
      <p className="text-text-muted">Abra o e-mail e toque no link para confirmar a conta. Ele vale por 1 hora.</p>
      <FormAlert>{error}</FormAlert>
      <p role="status" className="text-small text-text-muted empty:hidden">
        {sent && "Enviamos outro link."}
      </p>
      {email && (
        <Button variant="dark" pending={pending || left > 0} onClick={resend} className="self-start max-sm:w-full">
          {left > 0 ? (
            <>
              Reenviar em <span className="ml-1 font-mono">{left} s</span>
            </>
          ) : (
            "Reenviar"
          )}
        </Button>
      )}
      <Link href="/cadastro" className="text-small text-text-muted underline hover:text-text">
        Usei o e-mail errado
      </Link>
    </>
  );
}
