import { GITHUB_EMAIL_NOT_VERIFIED, MIN_PASSWORD_LENGTH, SIGNUP_CLOSED, TERMS_REQUIRED, TOO_MANY_ATTEMPTS } from "./codes";

/** Forma do erro que o cliente do Better Auth devolve. */
export type AuthError = { status?: number; code?: string } | null | undefined;

export const MSG = {
  generic: "Algo falhou do nosso lado. Tente de novo em instantes.",
  credentials: "E-mail ou senha não conferem.",
  lockout: "Muitas tentativas. Tente de novo em 15 minutos.",
  slowDown: "Muitas tentativas. Tente de novo em instantes.",
  captcha: "Não deu para confirmar que você é uma pessoa. Tente de novo.",
  terms: "Marque o aceite para criar a conta.",
  weakPassword: `A senha precisa de pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`,
  pwned: "Essa senha apareceu em vazamentos. Escolha outra.",
  notVerified: "Confirme seu e-mail para entrar. O link foi enviado quando você criou a conta.",
  githubCancelled: "Entrada pelo GitHub cancelada. Nenhuma conta foi criada.",
  githubEmail: "O e-mail da sua conta do GitHub não está verificado. Verifique lá e tente de novo.",
  githubNeedsAccount: "Esta conta ainda não existe. Crie a conta e aceite os termos para continuar.",
} as const;

/** Cadastro aberto só para convidados: a tela troca o erro por um link para a lista de espera (CT-06). */
export const isSignupClosed = (e: AuthError) => e?.code === SIGNUP_CLOSED;

/** Texto do erro de uma chamada do Better Auth; `null` quando não há erro. */
export function authMessage(e: AuthError): string | null {
  if (!e) return null;
  switch (e.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return MSG.credentials;
    case TOO_MANY_ATTEMPTS:
      return MSG.lockout;
    case "EMAIL_NOT_VERIFIED":
      return MSG.notVerified;
    case TERMS_REQUIRED:
      return MSG.terms;
    case "PASSWORD_TOO_SHORT":
      return MSG.weakPassword;
    case "PASSWORD_COMPROMISED":
      return MSG.pwned;
    case "VERIFICATION_FAILED":
    case "MISSING_RESPONSE":
      return MSG.captcha;
  }
  return e.status === 429 ? MSG.slowDown : MSG.generic;
}

/** Aviso com, quando há, o caminho para seguir: todo erro diz o que fazer. */
export type Notice = { text: string; link?: { href: string; label: string } };

/** Aviso do `?error=` com que o Better Auth devolve quem volta do GitHub para /entrar. */
export function githubReturnNotice(error: string | undefined): Notice | null {
  if (!error) return null;
  switch (error) {
    case "access_denied":
      return { text: MSG.githubCancelled };
    case TERMS_REQUIRED:
      return { text: MSG.githubNeedsAccount, link: { href: "/cadastro", label: "Criar conta." } };
    case GITHUB_EMAIL_NOT_VERIFIED:
      return { text: MSG.githubEmail };
    case SIGNUP_CLOSED:
      return { text: "O Lyssxz ainda não abriu.", link: { href: "/lista-de-espera", label: "Entre na lista de espera." } };
    default:
      return { text: MSG.generic };
  }
}
