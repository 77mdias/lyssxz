import { describe, expect, it } from "vitest";
import { resetPasswordEmail, verificationEmail } from "@/modules/auth/emails";

const URL = "https://app.example/verificar?token=abc";

describe.each([
  ["verificação", verificationEmail],
  ["recuperação de senha", resetPasswordEmail],
])("e-mail de %s", (_, build) => {
  it("tem o link e saudação neutra, sem exclamação", () => {
    const m = build(URL);
    expect(m.text).toContain(URL);
    expect(m.html).toContain(`href="${URL}"`);
    expect(m.text).toMatch(/^Olá\./);
    expect(m.text + m.html + m.subject).not.toContain("!");
  });

  it("nunca mostra o nome escolhido por quem criou a conta", () => {
    // mesmo que um chamador antigo ainda passe o nome como segundo argumento
    const m = (build as (u: string, name?: string) => ReturnType<typeof build>)(URL, "Atacante Banco Falso");
    expect(m.text + m.html + m.subject).not.toContain("Atacante");
  });
});
