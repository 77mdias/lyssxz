"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/modules/auth/client";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <Button
      variant="dark"
      pending={pending}
      className="self-start"
      onClick={async () => {
        setPending(true);
        await authClient.signOut();
        router.push("/entrar");
        router.refresh();
      }}
    >
      {pending ? "Saindo…" : "Sair"}
    </Button>
  );
}
