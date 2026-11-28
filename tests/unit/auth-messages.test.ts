import { describe, expect, test } from "vitest";
import { authMessage, githubReturnMessage, isSignupClosed, MSG } from "@/modules/auth/messages";

describe("authMessage", () => {
  test("credencial errada não diz qual dos dois", () =>
    expect(authMessage({ status: 401, code: "INVALID_EMAIL_OR_PASSWORD" })).toBe("E-mail ou senha não conferem."));
  test("bloqueio fala em 15 minutos", () => expect(authMessage({ status: 429, code: "TOO_MANY_ATTEMPTS" })).toContain("15 minutos"));
  test("captcha recusado", () => expect(authMessage({ code: "VERIFICATION_FAILED" })).toBe(MSG.captcha));
  test("429 sem código conhecido pede calma", () => expect(authMessage({ status: 429 })).toBe(MSG.slowDown));
  test("erro desconhecido é o genérico", () => expect(authMessage({ status: 500 })).toBe(MSG.generic));
  test("sem erro, nulo", () => expect(authMessage(null)).toBeNull());
  test("cadastro fechado é reconhecido", () => expect(isSignupClosed({ code: "SIGNUP_CLOSED" })).toBe(true));
});

describe("githubReturnMessage", () => {
  test("cancelado", () => expect(githubReturnMessage("access_denied")).toBe("Entrada pelo GitHub cancelada. Nenhuma conta foi criada."));
  test("cadastro fechado fica com a tela (link da lista)", () => expect(githubReturnMessage("SIGNUP_CLOSED")).toBeNull());
  test("sem erro, nulo", () => expect(githubReturnMessage(undefined)).toBeNull());
});
