import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { LEGAL, TERMS_VERSION, formatVersion, legalPlaceholders } from "@/content/legal";

const text = (el: React.ReactElement) =>
  renderToStaticMarkup(el)
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&quot;/g, "'")
    .replace(/\s+/g, " ");

// As cinco afirmações de LP-03.
const PROMISES: [string, RegExp][] = [
  ["a captura é privada", /captura é privada/i],
  ["expira em 7 dias", /expira em 7 dias/i],
  ["nunca tem link público", /nunca tem link público/i],
  ["login, banco e pagamento não são capturados", /login, banco e pagamento não são capturad/i],
  ["como pedir remoção", /\/remocao/],
];

describe("legal.ts", () => {
  test("versão dos termos e validade da captura", () => {
    expect(TERMS_VERSION).toBe("2026-12-01");
    expect(LEGAL.zipValidityDays).toBe(7);
    expect(formatVersion(TERMS_VERSION)).toBe("1 de dezembro de 2026");
  });
});

describe("legalPlaceholders", () => {
  test("hoje lista os campos do operador ainda por preencher", () => {
    expect(legalPlaceholders()).toEqual(["operator", "document", "email", "city", "forum", "deletionDeadline", "hosting"]);
  });

  test("com tudo preenchido, não lista nada", () => {
    const filled = Object.fromEntries(Object.entries(LEGAL).map(([k, v]) => [k, typeof v === "string" ? "x" : v]));
    expect(legalPlaceholders(filled)).toEqual([]);
  });
});

describe.each([
  ["/termos", () => import("@/app/termos/page"), /Termos de uso/],
  ["/privacidade", () => import("@/app/privacidade/page"), /Política de privacidade/],
])("%s", (_route, load, title) => {
  test.each(PROMISES)("diz que %s", async (_name, re) => {
    const { default: Page } = await load();
    expect(text(Page())).toMatch(re);
  });

  test("a remoção tem um caminho que funciona hoje", async () => {
    const { default: Page } = await load();
    // o link vira tag, e o tira-tag do teste deixa um espaço depois de /remocao
    expect(text(Page()).replace("/remocao .", "/remocao.")).toContain(`/remocao. Até essa página abrir, escreva para ${LEGAL.email}.`);
  });

  test("abre com o resumo e mostra título, versão e data", async () => {
    const { default: Page } = await load();
    const html = renderToStaticMarkup(Page());
    expect(html.indexOf("Em cinco linhas")).toBeGreaterThan(-1);
    // o resumo vem antes do índice e do corpo
    expect(html.indexOf("Em cinco linhas")).toBeLessThan(html.indexOf('aria-label="Seções"'));
    const t = text(Page());
    expect(t).toMatch(title);
    expect(t).toContain(TERMS_VERSION);
    expect(t).toContain("1 de dezembro de 2026");
    expect(html).not.toContain("!");
  });

  test("índice em nav e um h2 com id por seção", async () => {
    const { default: Page } = await load();
    const html = renderToStaticMarkup(Page());
    const links = [...html.matchAll(/<nav [^>]*aria-label="Seções"[^>]*>[\s\S]*?<\/nav>/g)];
    expect(links).toHaveLength(1);
    const anchors = [...links[0][0].matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
    expect(anchors.length).toBeGreaterThan(3);
    for (const id of anchors) expect(html).toMatch(new RegExp(`<h2 id="${id}"`));
  });
});

describe("/privacidade", () => {
  test("lista os dados guardados, a base legal, os fornecedores e o direito de apagar", async () => {
    const { default: Page } = await import("@/app/privacidade/page");
    const t = text(Page());
    for (const re of [/senha/i, /IP/, /user agent/i, /account_created/, /email_verified/, /base legal/i, /Cloudflare/, /serviço de envio de e-mail/i, /apagar/i])
      expect(t).toMatch(re);
  });

  test("lista todos os fornecedores e os dados de segurança, convites e GitHub", async () => {
    const { default: Page } = await import("@/app/privacidade/page");
    const t = text(Page());
    for (const re of [/hospedagem/i, /GitHub/, /Have I Been Pwned/, /5 primeiros caracteres do SHA-1/, /contadores de segurança/i, /lista de espera ou de convites/i, /foto do perfil/i, /tokens de acesso/i, /alguns fornecedores/i])
      expect(t).toMatch(re);
    expect(t).not.toMatch(/dois fornecedores/i);
  });

  test("não promete prazo de limpeza nem apagar tudo", async () => {
    const { default: Page } = await import("@/app/privacidade/page");
    const t = text(Page());
    expect(t).toMatch(/ainda não existe/);
    expect(t).not.toMatch(/limpeza periódica/);
    expect(t).not.toMatch(/janela curta/);
    expect(t).toMatch(/política dele/);
    expect(t).not.toMatch(/apagamos a conta e os dados pessoais/i);
  });
});
