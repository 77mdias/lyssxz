import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/app/globals.css', 'utf8');

/** Lê as variáveis `--x: valor;` do primeiro bloco com este seletor. */
function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`bloco ${selector} não encontrado`);
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

const root = block(':root');

/** Resolve `var(--x)` (um nível de alias por vez) até chegar no hex. */
function hex(name: string): string {
  let v = root[name];
  for (let i = 0; i < 5 && v?.startsWith('var('); i++) v = root[v.slice(6, -1)];
  if (!/^#[0-9a-f]{6}$/i.test(v ?? '')) throw new Error(`--${name} não resolve para hex: ${v}`);
  return v;
}

function luminance(color: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(hex(a)), luminance(hex(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('tokens do DESIGN.md', () => {
  it('define cor, medida e movimento com os nomes da spec (§2, §4, §8.2)', () => {
    const names = ['bg', 'surface-1', 'surface-2', 'surface-3', 'text', 'text-muted', 'text-fine', 'line', 'line-2',
      'cut', 'cut-hover', 'measure', 'paper', 'paper-muted', 'ink', 'ink-2', 'magenta', 'cyan', 'u', 'tie', 'pair', 'gs',
      'row', 'group', 'section', 's96', 's128', 'gutter', 'side', 'tick', 'dur-fast', 'dur-base', 'dur-panel',
      'dur-modal', 'ease-snap', 'ease-inout', 'ease-cut'];
    for (const n of names) expect(root[n], `--${n}`).toBeDefined();
    expect(root.tick).toBe('420ms');
  });

  it.each([
    ['ink', 'paper', 7], ['ink-2', 'paper', 4.5], // texto sobre o papel vegetal
    ['cut-ink', 'magenta', 4.5], // texto do botão de corte
    ['text', 'bg', 7], ['text-muted', 'bg', 4.5], ['text-fine', 'bg', 4.5], ['measure', 'bg', 4.5],
  ] as const)('--%s sobre --%s >= %s:1', (fg, bg, min) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(min);
  });

  it('no papel, magenta e ciano nunca são cor de texto (§2)', () => {
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => /paper/.test(m[1]) && !/:root/.test(m[1]));
    expect(rules.length).toBeGreaterThan(0);
    for (const [, selector, body] of rules) {
      const colors = [...body.matchAll(/(?:^|[;\s])color:\s*([^;]+)/g)].map((m) => m[1]);
      for (const c of colors) expect(c, selector.trim()).not.toMatch(/--(cut|magenta|measure|cyan)\b/);
    }
  });
});
