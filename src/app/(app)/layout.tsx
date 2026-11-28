import Link from "next/link";
import { requireSession } from "@/modules/auth/session";
import { AppNav } from "./app-nav";

// Tudo do app logado passa por aqui: sem sessão, /entrar. Cada página que usa o dono do recurso
// pede a sessão de novo (o layout não revalida a cada navegação).
export default async function AppLayout({ children }: LayoutProps<"/">) {
  await requireSession();
  return (
    <div className="mx-auto min-h-dvh max-w-[1440px] px-gutter">
      <header className="flex items-center justify-between gap-row border-b border-line-2 py-pair">
        <Link href="/biblioteca" className="font-mono text-label uppercase text-text-fine hover:text-text">
          lyssxz
        </Link>
        <AppNav />
      </header>
      <main id="conteudo" className="flex flex-col gap-row py-group">
        {children}
      </main>
    </div>
  );
}
