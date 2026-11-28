const HOME = "/biblioteca";

/**
 * Destino depois do login (`?next=`). Só aceita caminho interno: resolve contra uma origem
 * fictícia e exige a mesma origem, o que barra `//host`, `/\host`, URLs absolutas e afins.
 */
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/")) return HOME;
  const base = "http://lyssxz.invalid";
  try {
    const u = new URL(next, base);
    if (u.origin !== base || next.includes("\\") || /[\u0000-\u001f]/.test(next)) return HOME;
    const out = `${u.pathname}${u.search}${u.hash}`;
    // O parser colapsa `/.//host` e `/a/..//host` em `//host`: confere o resultado, não só a entrada.
    return out.startsWith("//") || out.startsWith("/\\") ? HOME : out;
  } catch {
    return HOME;
  }
}
