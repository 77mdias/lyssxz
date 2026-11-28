"use server";
import { cookies } from "next/headers";
import { TERMS_COOKIE, TERMS_COOKIE_MAX_AGE, termsCookieValue } from "./auth";

/**
 * Grava o cookie assinado com o aceite dos termos, antes de mandar a pessoa ao GitHub: sem o corpo do
 * cadastro por e-mail, é ele que o servidor confere ao criar a conta (assertCanCreate).
 * Só a tela de cadastro chama, depois de a pessoa marcar o aceite.
 */
export async function acceptTerms() {
  (await cookies()).set(TERMS_COOKIE, termsCookieValue(), {
    httpOnly: true,
    sameSite: "lax", // a volta do GitHub é uma navegação de topo: o cookie precisa ir junto
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TERMS_COOKIE_MAX_AGE,
  });
}
