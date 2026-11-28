import Link from "next/link";
import { isSignupOpen } from "@/modules/auth/signup-gate";

const FILES = ["DESIGN.md", "tokens.json", "tokens.css", "tema Tailwind", "motion.ts", "preview.html", "prompt de partida"];

// T01 (ux-lyssxz.md): a frase do produto, a regra "estude, não copie" e o caminho para a lista de espera.
// O botão aponta para /cadastro quando o cadastro está aberto (isSignupOpen) e para a lista de espera enquanto não.
export const dynamic = "force-dynamic"; // lê app_setting: não pode ser fixada no build

export default async function Home() {
  const open = await isSignupOpen();
  return (
    <main id="conteudo" className="mx-auto flex min-h-dvh max-w-[1440px] flex-col gap-section px-gutter py-s96">
      <header className="flex flex-col gap-row">
        <p className="font-mono text-label uppercase text-text-fine">lyssxz</p>
        <h1 className="text-display">Todo site vira medida.</h1>
        <p className="max-w-[34em] text-lede text-text-muted">
          Cole o link de um site. A Lyssxz captura, mede e escreve o design system para você estudar e construir o seu.
        </p>
        <Link href={open ? "/cadastro" : "/lista-de-espera"} className="btn-cut self-start max-sm:w-full">
          {open ? "Criar conta" : "Entrar na lista"}
        </Link>
      </header>

      <section aria-labelledby="regra" className="flex max-w-[34em] flex-col gap-pair border-t border-line-2 pt-row">
        <h2 id="regra" className="font-mono text-label uppercase text-text-muted">
          Estude, não copie
        </h2>
        <p>A captura é só sua, nunca tem link público e some em 7 dias.</p>
        <p>Páginas de login, banco e pagamento não são capturadas.</p>
      </section>

      <section aria-labelledby="arquivos" className="flex flex-col gap-pair">
        <h2 id="arquivos" className="text-small text-text-muted">
          O que vem num design system
        </h2>
        <ul className="flex flex-wrap gap-tie">
          {FILES.map((f) => (
            <li key={f} className="rounded-pill border border-line px-3 py-1 font-mono text-dim">
              {f}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
