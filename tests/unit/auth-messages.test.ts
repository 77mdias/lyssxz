import { describe, expect, test } from "vitest";
import { authMessage, githubReturnNotice, isSignupClosed, MSG } from "@/modules/auth/messages";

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

describe("githubReturnNotice", () => {
  test("cancelado", () =>
    expect(githubReturnNotice("access_denied")).toEqual({ text: "Entrada pelo GitHub cancelada. Nenhuma conta foi criada." }));
  test("sem aceite aponta para o cadastro", () =>
    expect(githubReturnNotice("TERMS_REQUIRED")?.link).toEqual({ href: "/cadastro", label: "Criar conta." }));
  test("cadastro fechado aponta para a lista de espera", () =>
    expect(githubReturnNotice("SIGNUP_CLOSED")?.link?.href).toBe("/lista-de-espera"));
  test("sem erro, nulo", () => expect(githubReturnNotice(undefined)).toBeNull());
});
