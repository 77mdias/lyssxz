import type { Metadata } from "next";
import Link from "next/link";

// Telas de conta não são para busca: quem chega vem da entrada ou de um e-mail.
export const metadata: Metadata = { robots: { index: false } };

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[1440px] flex-col px-gutter py-row">
      <header>
        <Link href="/" className="font-mono text-label uppercase text-text-fine hover:text-text">
          lyssxz
        </Link>
      </header>
      <main id="conteudo" className="flex flex-1 flex-col justify-center py-group">
        <div className="flex w-full max-w-[440px] flex-col gap-row">{children}</div>
      </main>
    </div>
  );
}
