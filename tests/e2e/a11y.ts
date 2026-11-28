import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/** Falha com violações sérias ou críticas de WCAG 2.1 AA, listando regra e alvo. */
export async function expectNoA11yViolations(page: Page): Promise<void> {
  // depois de um redirect, o texto da página nova pode aparecer antes de o Next trocar o <title>
  await expect(page).toHaveTitle(/\S/);
  // o axe mede a cor final: espera as animações e transições em curso acabarem
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.playState === "running")
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  const bad = violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  expect(bad, bad.join("\n")).toEqual([]);
}
