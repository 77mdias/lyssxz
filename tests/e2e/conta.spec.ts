import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { expectNoA11yViolations } from "./a11y.ts";
import { clearEmailsTo, invite, verificationLink } from "./helpers.ts";

// E-mail e senha só deste teste; a senha é aleatória para nunca cair numa lista de vazamentos.
const EMAIL = "e2e@lyssxz.test";
const PASSWORD = `Senha-e2e-${randomUUID()}`;

// O Turnstile de teste resolve sozinho: o botão só envia depois que o token chega ao formulário.
async function captchaDone(page: Page) {
  await expect(page.locator('[name="cf-turnstile-response"]')).not.toHaveValue("", { timeout: 20_000 });
}

async function fillCredentials(page: Page, email: string, password: string) {
  await page.getByLabel("E-mail").fill(email);
  await page.locator("#password").fill(password);
}

test.describe("conta", () => {
  test.describe.configure({ mode: "serial" });

  test("cadastro de convidado, confirmação por link, saída e nova entrada", async ({ page, browser }) => {
    await invite(EMAIL);
    await clearEmailsTo(EMAIL);

    await page.goto("/cadastro");
    await fillCredentials(page, EMAIL, PASSWORD);
    await page.locator("#terms").check();
    await captchaDone(page);
    await page.getByRole("button", { name: "Criar conta" }).click();
    await expect(page.getByRole("heading", { name: "Enviamos um link para o seu e-mail" })).toBeVisible();

    const link = await verificationLink(EMAIL);
    await page.goto(link);
    await expect(page).toHaveURL(/\/biblioteca/);
    await expect(page.getByRole("heading", { name: "Nada medido ainda." })).toBeVisible();
    await expectNoA11yViolations(page);

    // o mesmo link não vale duas vezes (ponto de revisão 5). Aberto de outro navegador, sem sessão:
    // com a sessão do primeiro uso, /verificar-email manda direto para a biblioteca (verificar-email/page.tsx).
    const other = await browser.newContext();
    try {
      const again = await other.newPage();
      await again.goto(link);
      await expect(again.getByRole("heading", { name: "Este link venceu" })).toBeVisible();
    } finally {
      await other.close();
    }

    await page.goto("/conta");
    await page.getByRole("button", { name: "Sair" }).click();
    await expect(page).toHaveURL(/\/entrar/);

    await page.goto("/biblioteca");
    await expect(page).toHaveURL(/\/entrar/);

    await fillCredentials(page, EMAIL, PASSWORD);
    await captchaDone(page);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/biblioteca/);
    await expect(page.getByRole("heading", { name: "Nada medido ainda." })).toBeVisible();
  });

  test("senha errada mostra o erro sem revelar se o e-mail existe", async ({ page }) => {
    await page.goto("/entrar");
    await fillCredentials(page, EMAIL, "senha-que-nao-confere");
    await captchaDone(page);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByText("E-mail ou senha não conferem")).toBeVisible();
    await expect(page).toHaveURL(/\/entrar/);
  });

  test("cadastro fechado: e-mail não convidado vê que o Lyssxz ainda não abriu", async ({ page }) => {
    const email = `fora-${randomUUID()}@lyssxz.test`;
    await page.goto("/cadastro");
    await fillCredentials(page, email, `Senha-e2e-${randomUUID()}`);
    await page.locator("#terms").check();
    await captchaDone(page);
    await page.getByRole("button", { name: "Criar conta" }).click();
    await expect(page.getByText("O Lyssxz ainda não abriu")).toBeVisible();
  });
});

test.describe("acessibilidade (axe, WCAG 2.1 AA)", () => {
  for (const path of ["/", "/cadastro", "/entrar", "/termos", "/privacidade"]) {
    test(`${path} não tem violação séria ou crítica`, async ({ page }) => {
      await page.goto(path);
      await expectNoA11yViolations(page);
    });
  }
});
