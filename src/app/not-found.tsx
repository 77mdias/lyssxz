import Link from "next/link";

export default function NotFound() {
  return (
    <main id="conteudo" className="mx-auto flex min-h-dvh max-w-[1440px] flex-col items-start justify-center gap-row px-gutter">
      <p className="font-mono text-label uppercase text-text-fine">404</p>
      <h1 className="text-statement">Essa página não existe.</h1>
      <Link href="/" className="btn-cut">
        Voltar ao início
      </Link>
    </main>
  );
}
