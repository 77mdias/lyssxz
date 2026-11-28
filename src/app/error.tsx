"use client";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main id="conteudo" className="mx-auto flex min-h-dvh max-w-[1440px] flex-col items-start justify-center gap-row px-gutter">
      <h1 className="text-statement">Algo falhou do nosso lado.</h1>
      <p className="text-lede text-text-muted">Tente de novo. Se continuar, volte em alguns minutos.</p>
      <button type="button" onClick={() => retry()} className="btn-cut">
        Tentar de novo
      </button>
    </main>
  );
}
