import type { Metadata } from "next";

export const metadata: Metadata = { title: "Biblioteca · Lyssxz" };

// T10, estado vazio (M-V1). As ações de enviar arquivos e escrever prompt chegam na F1.
export default async function Page({ searchParams }: PageProps<"/biblioteca">) {
  const { verificado } = await searchParams;
  return (
    <>
      {verificado && (
        <p role="status" className="text-small text-text-muted">
          E-mail confirmado.
        </p>
      )}
      <h1 className="text-feature">Biblioteca</h1>
      <section aria-labelledby="vazio" className="flex max-w-[34em] flex-col gap-pair rounded-panel bg-surface-1 p-row">
        <h2 id="vazio" className="text-title">
          Nada medido ainda.
        </h2>
        <p className="text-text-muted">
          Mande o que a skill gerou na sua máquina ou escreva um prompt. Eu organizo tudo aqui.
        </p>
      </section>
    </>
  );
}
