"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FieldProps = { label: string; id: string; error?: string; hint?: string } & Omit<React.ComponentProps<"input">, "id">;

/** Rótulo visível acima do campo; erro e dica ligados por aria-describedby; o erro é anunciado (ux §4.3). */
export function Field({ label, id, error, hint, ...props }: FieldProps) {
  const describedBy = [hint && `${id}-hint`, `${id}-error`].filter(Boolean).join(" ");
  return (
    <div className="flex flex-col gap-tie">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...props} />
      {hint && (
        <p id={`${id}-hint`} className="text-dim text-text-fine">
          {hint}
        </p>
      )}
      <p id={`${id}-error`} aria-live="polite" className="text-small text-text empty:hidden">
        {error && <span aria-hidden>✕ </span>}
        {error}
      </p>
    </div>
  );
}

/** Campo de senha com "Mostrar" (botão alcançável por teclado, com nome acessível completo). */
export function PasswordField({ label, id, error, hint, ...props }: Omit<FieldProps, "type">) {
  const [shown, setShown] = useState(false);
  const describedBy = [hint && `${id}-hint`, `${id}-error`].filter(Boolean).join(" ");
  return (
    <div className="flex flex-col gap-tie">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          name={id}
          type={shown ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="pr-24"
          {...props}
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-pressed={shown}
          className="absolute inset-y-0 right-0 rounded-pill px-4 text-small text-text-muted hover:text-text"
        >
          {shown ? "Esconder" : "Mostrar"}
          <span className="sr-only"> a senha</span>
        </button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-dim text-text-fine">
          {hint}
        </p>
      )}
      <p id={`${id}-error`} aria-live="polite" className="text-small text-text empty:hidden">
        {error && <span aria-hidden>✕ </span>}
        {error}
      </p>
    </div>
  );
}

/** Aviso do formulário inteiro (credencial errada, bloqueio, falha): `role="alert"` anuncia quando aparece. */
export function FormAlert({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-card bg-surface-1 px-4 py-3 text-small text-text shadow-[inset_0_0_0_1px_var(--cut)]">
      {children}
    </p>
  );
}
