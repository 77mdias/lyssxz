"use client";

import { useState } from "react";
import { FormAlert } from "@/components/auth/field";
import { Button } from "@/components/ui/button";
import { acceptTerms } from "@/modules/auth/actions";
import { authClient } from "@/modules/auth/client";
import { MSG } from "@/modules/auth/messages";

/**
 * "Continuar com GitHub". No cadastro (`beforeStart`), confere o aceite e grava o cookie dos termos antes de sair;
 * quem falha em `beforeStart` fica na tela. Qualquer erro de volta chega em /entrar?error=.
 * Falha ao sair (rede, servidor): o botão volta a funcionar e a tela avisa.
 */
export function GithubButton({ beforeStart }: { beforeStart?: () => Promise<boolean> | boolean }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      if (beforeStart) {
        if (!(await beforeStart())) return;
        await acceptTerms();
      }
      const r = await authClient.signIn.social({
        provider: "github",
        callbackURL: "/biblioteca",
        errorCallbackURL: "/entrar",
      });
      if (r.error) setError(MSG.generic);
    } catch {
      setError(MSG.generic);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      {error && <FormAlert>{error}</FormAlert>}
      <Button type="button" variant="dark" pending={pending} className="w-full" onClick={start}>
        Continuar com GitHub
      </Button>
    </>
  );
}
