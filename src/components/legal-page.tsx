import Link from "next/link";
import { Fragment } from "react";
import { type Block, type Section, TERMS_VERSION, formatVersion } from "@/content/legal";

// Rotas citadas nos textos viram link.
const ROUTES = /(\/remocao|\/termos|\/privacidade)/;

function Inline({ text }: { text: string }) {
  return text.split(ROUTES).map((part, i) =>
    ROUTES.test(part) ? (
      <Link key={i} href={part} className="underline">
        {part}
      </Link>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) =>
    typeof b === "string" ? (
      <p key={i}>
        <Inline text={b} />
      </p>
    ) : (
      <ul key={i} className="flex flex-col gap-tie">
        {b.map((item) => (
          <li key={item} className="ml-[1.25em] list-disc">
            <Inline text={item} />
          </li>
        ))}
      </ul>
    ),
  );
}

/** Tela de leitura em papel vegetal (T08/T09): título, versão, resumo, índice à esquerda e seções em `h2`. */
export function LegalPage({ title, summary, sections }: { title: string; summary: string[]; sections: Section[] }) {
  return (
    <div className="on-paper min-h-dvh bg-paper text-bg">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-group px-gutter py-row">
        <header>
          <Link href="/" className="font-mono text-label uppercase text-paper-muted hover:text-bg">
            lyssxz
          </Link>
        </header>
        <main id="conteudo" className="flex flex-col gap-group">
          <div className="flex flex-col gap-pair">
            <h1 className="text-feature">{title}</h1>
            <p className="font-mono text-label uppercase text-paper-muted">
              Versão {TERMS_VERSION} · {formatVersion(TERMS_VERSION)}
            </p>
          </div>
          <section aria-labelledby="resumo" className="flex max-w-[68ch] flex-col gap-pair rounded-panel p-group shadow-[var(--ring-line)]">
            <h2 id="resumo" className="font-mono text-label uppercase text-paper-muted">
              Em cinco linhas
            </h2>
            <ol className="flex flex-col gap-tie">
              {summary.map((line) => (
                <li key={line} className="ml-[1.25em] list-decimal">
                  <Inline text={line} />
                </li>
              ))}
            </ol>
          </section>
          <div className="grid gap-group lg:grid-cols-[14rem_minmax(0,1fr)]">
            <nav aria-label="Seções" className="self-start lg:sticky lg:top-row">
              <ol className="flex flex-col gap-tie text-small">
                {sections.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="text-paper-muted underline hover:text-bg">
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <article className="flex max-w-[68ch] flex-col gap-group">
              {sections.map((s) => (
                <section key={s.id} className="flex flex-col gap-pair">
                  <h2 id={s.id} className="scroll-mt-row text-title">
                    {s.title}
                  </h2>
                  <Blocks blocks={s.body} />
                </section>
              ))}
            </article>
          </div>
        </main>
      </div>
    </div>
  );
}
