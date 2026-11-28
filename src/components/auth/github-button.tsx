"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { acceptTerms } from "@/modules/auth/actions";
import { authClient } from "@/modules/auth/client";

/**
 * "Continuar com GitHub". No cadastro (`beforeStart`), confere o aceite e grava o cookie dos termos antes de sair;
 * quem falha em `beforeStart` fica na tela. Qualquer erro de volta chega em /entrar?error=.
 */
export function GithubButton({ beforeStart }: { beforeStart?: () => Promise<boolean> | boolean }) {
  const [pending, setPending] = useState(false);
  return (
    <Button
      type="button"
      variant="dark"
      pending={pending}
      className="w-full"
      onClick={async () => {
        setPending(true);
        if (beforeStart) {
          if (!(await beforeStart())) return setPending(false);
          await acceptTerms();
        }
        const r = await authClient.signIn.social({
          provider: "github",
          callbackURL: "/biblioteca",
          errorCallbackURL: "/entrar",
        });
        if (r.error) setPending(false);
      }}
    >
      Continuar com GitHub
    </Button>
  );
}
