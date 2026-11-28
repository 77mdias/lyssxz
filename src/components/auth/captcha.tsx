"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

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

/** Sem NEXT_PUBLIC_TURNSTILE_SITE_KEY o servidor também não exige captcha: nada é renderizado. */
export const captchaEnabled = !!SITE_KEY;

/** Cabeçalho que o plugin de captcha do Better Auth lê. */
export const captchaHeaders = (token: string) => (token ? { "x-captcha-response": token } : undefined);

/** Widget do Turnstile; `onToken("")` quando o token vence. Chame `window.turnstile?.reset()` depois de um envio falho. */
export function Captcha({ onToken }: { onToken: (token: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(() => typeof window !== "undefined" && !!window.turnstile);

  useEffect(() => {
    if (!SITE_KEY || !ready || !box.current || !window.turnstile) return;
    const id = window.turnstile.render(box.current, {
      sitekey: SITE_KEY,
      callback: onToken,
      "expired-callback": () => onToken(""),
    });
    return () => window.turnstile?.remove(id);
  }, [ready, onToken]);

  if (!SITE_KEY) return null;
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
