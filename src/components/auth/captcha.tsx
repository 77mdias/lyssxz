"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type Turnstile = {
  render: (el: HTMLElement, o: { sitekey: string; callback: (t: string) => void; "expired-callback": () => void }) => string;
  reset: (id?: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

/** Cabeçalho que o plugin de captcha do Better Auth lê. */
export const captchaHeaders = (token: string) => (token ? { "x-captcha-response": token } : undefined);

/**
 * Widget do Turnstile; `onToken("")` quando o token vence. Chame `window.turnstile?.reset()` depois de um envio falho.
 * A chave do site chega por prop (lida no servidor em execução); sem ela o servidor também não exige captcha.
 */
export function Captcha({ siteKey, onToken }: { siteKey?: string; onToken: (token: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(() => typeof window !== "undefined" && !!window.turnstile);

  useEffect(() => {
    if (!siteKey || !ready || !box.current || !window.turnstile) return;
    const id = window.turnstile.render(box.current, {
      sitekey: siteKey,
      callback: onToken,
      "expired-callback": () => onToken(""),
    });
    return () => window.turnstile?.remove(id);
  }, [siteKey, ready, onToken]);

  if (!siteKey) return null;
  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setReady(true)}
      />
      <div ref={box} />
    </>
  );
}

/** Zera o widget depois de um envio recusado: o token vale uma vez. */
export const resetCaptcha = () => window.turnstile?.reset();
