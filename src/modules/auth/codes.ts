// Códigos de erro nossos que o servidor devolve em `code` e as telas de conta tratam.
export const SIGNUP_CLOSED = "SIGNUP_CLOSED";
export const TERMS_REQUIRED = "TERMS_REQUIRED";
export const TOO_MANY_ATTEMPTS = "TOO_MANY_ATTEMPTS";
export const GITHUB_EMAIL_NOT_VERIFIED = "GITHUB_EMAIL_NOT_VERIFIED";

/** Tamanho mínimo da senha: a regra do servidor (auth.ts) e o texto das telas leem daqui. */
export const MIN_PASSWORD_LENGTH = 10;
