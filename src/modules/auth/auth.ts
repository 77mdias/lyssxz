import { createHmac } from "node:crypto";
import { betterAuth, type GenericEndpointContext } from "better-auth";
import { APIError, createAuthMiddleware, isAPIError } from "better-auth/api";
import { captcha, haveIBeenPwned, twoFactor } from "better-auth/plugins";
import { eq, sql } from "drizzle-orm";
import { TERMS_VERSION } from "@/content/legal";
import { user as userTable, userProfile } from "@/db/schema";
import { systemDb, systemPool } from "@/db/system";
import { sendMail } from "@/lib/mail";
import { GITHUB_EMAIL_NOT_VERIFIED, MIN_PASSWORD_LENGTH, SIGNUP_CLOSED, TERMS_REQUIRED, TOO_MANY_ATTEMPTS } from "./codes";
import { resetPasswordEmail, verificationEmail } from "./emails";
import { clearFailures, releaseAttempt, reserveAttempt } from "./lockout";
import { canSignUp, normalizeEmail } from "./signup-gate";

/**
 * Chave pública do site (Turnstile), lida em execução. O acesso por nome dinâmico impede o Next de embutir
 * o valor no bundle durante o build (a imagem de produção é construída sem nenhuma variável).
 */
export const turnstileSiteKey = () => process.env["NEXT_PUBLIC_TURNSTILE_SITE_KEY"] || undefined;

// O `next build` também carrega este arquivo (NODE_ENV=production), sem os segredos de execução.
const building = process.env.NEXT_PHASE === "phase-production-build";
if (!building && !process.env.BETTER_AUTH_SECRET)
  throw new Error("BETTER_AUTH_SECRET ausente: sem ele as sessões e o cookie de aceite dos termos ficariam forjáveis.");
if (!building && process.env.NODE_ENV === "production" && !process.env.TURNSTILE_SECRET_KEY)
  throw new Error("TURNSTILE_SECRET_KEY ausente: em produção o cadastro e a entrada exigem o captcha do Turnstile.");
if (!building && !!process.env.TURNSTILE_SECRET_KEY !== !!turnstileSiteKey())
  throw new Error(
    "TURNSTILE_SECRET_KEY e NEXT_PUBLIC_TURNSTILE_SITE_KEY precisam vir juntas: só uma delas está definida, " +
      "e o captcha ficaria exigido sem widget na tela (ou o widget apareceria sem o servidor conferi-lo).",
  );
const REQUIRED_ENV = ["APP_URL", "BETTER_AUTH_URL", "EMAIL_FROM", "SMTP_URL", "DATABASE_URL", "DATABASE_URL_SYSTEM"];
const missingEnv = REQUIRED_ENV.filter((k) => !process.env[k]);
if (!building && missingEnv.length)
  throw new Error(`Variáveis de ambiente ausentes: ${missingEnv.join(", ")}. Veja docs/SEGREDOS.md.`);

const appUrl = process.env.APP_URL ?? "http://localhost:3002";

/** Cookie assinado com o aceite dos termos, gravado pela tela de cadastro antes do botão do GitHub. */
export const TERMS_COOKIE = "lyssxz_terms";
/** Curto de propósito: vale só para o salto até o GitHub; o aceite de /cadastro não serve a uma entrada feita depois. */
export const TERMS_COOKIE_MAX_AGE = 5 * 60;
/** Valor do cookie, assinado como o better-call confere (`valor.HMAC-SHA256 em base64`). */
export const termsCookieValue = () =>
  `${TERMS_VERSION}.${createHmac("sha256", process.env.BETTER_AUTH_SECRET!).update(TERMS_VERSION).digest("base64")}`;

const github =
  process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
    ? {
        github: {
          clientId: process.env.GITHUB_CLIENT_ID,
          clientSecret: process.env.GITHUB_CLIENT_SECRET,
          // conta existente com e-mail não verificado não ganha sessão pelo GitHub (RF-03)
          requireEmailVerification: true,
        },
      }
    : undefined;
/** A tela só mostra o botão do GitHub quando o provedor está ligado. */
export const githubEnabled = !!github;

/**
 * Regra única de criação de conta, por e-mail ou GitHub (pontos de revisão 2 e 3).
 * 400, nunca 403: o sign-up do 1.7.16 troca um 403 do hook pela resposta genérica de sucesso.
 */
async function assertCanCreate(email: string, ctx: GenericEndpointContext | null | undefined, emailVerified = false) {
  if (!(await canSignUp(email))) throw new APIError("BAD_REQUEST", { code: SIGNUP_CLOSED, message: "Signup is closed" });
  // Fora do cadastro por e-mail (que confirma pelo link), só entra e-mail já verificado no GitHub (RF-03, CT-03).
  if (ctx?.path !== "/sign-up/email" && !emailVerified)
    throw new APIError("BAD_REQUEST", { code: GITHUB_EMAIL_NOT_VERIFIED, message: "GitHub email is not verified" });
  const accepted =
    ctx?.body?.termsAccepted === true ||
    (!!ctx && (await ctx.getSignedCookie(TERMS_COOKIE, ctx.context.secret)) === TERMS_VERSION);
  if (!accepted) throw new APIError("BAD_REQUEST", { code: TERMS_REQUIRED, message: "Terms must be accepted" });
}

async function recordNewAccount(userId: string, method: "email" | "github") {
  await systemDb.transaction(async (tx) => {
    await tx.insert(userProfile).values({ userId, termsVersion: TERMS_VERSION, termsAcceptedAt: sql`now()` });
    await tx.execute(sql`select log_event('account_created', ${userId}::uuid, ${JSON.stringify({ method })}::jsonb)`);
  });
}
/** Num objeto para o teste simular a falha ao gravar o perfil (ponto de revisão 4). */
export const accountSetup = { recordNewAccount };

const EMAIL_PATHS = new Set(["/sign-up/email", "/sign-in/email", "/request-password-reset", "/send-verification-email"]);

export const auth = betterAuth({
  appName: "Lyssxz",
  baseURL: process.env.BETTER_AUTH_URL ?? appUrl,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [appUrl],
  database: systemPool,
  advanced: {
    database: { generateId: "uuid" },
    // Atrás da Cloudflare: o IP real vem só de CF-Connecting-IP; X-Forwarded-For o cliente forja.
    ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
    // E-mails saem fora do caminho da resposta: o tempo não revela se o e-mail tem conta. O servidor é um
    // processo Node que fica de pé (VPS), então a promessa termina sozinha; o Better Auth já loga a falha.
    backgroundTasks: { handler: () => {} },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: MIN_PASSWORD_LENGTH,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: ({ user, url }) => sendMail({ to: user.email, ...resetPasswordEmail(url) }),
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: ({ user, url }) => sendMail({ to: user.email, ...verificationEmail(url) }),
    // `onEmailVerification` do plano: no better-auth 1.7.16 o gancho chama `afterEmailVerification`.
    afterEmailVerification: async (user) => {
      await systemDb.execute(sql`select log_event('email_verified', ${user.id}::uuid, '{}'::jsonb)`);
    },
  },
  ...(github && { socialProviders: github }),
  account: {
    // Só vincula o GitHub a uma conta cujo e-mail já foi confirmado aqui e lá (conferido em 1.7.16,
    // dist/oauth2/link-account.mjs): quem pré-cadastrou o e-mail de outra pessoa não ganha a conta dela.
    accountLinking: { enabled: true, requireLocalEmailVerified: true },
  },
  rateLimit: {
    storage: "database",
    customRules: {
      "/sign-up/email": { window: 3600, max: 5 },
      "/sign-in/email": { window: 60, max: 10 },
      "/request-password-reset": { window: 3600, max: 3 },
      "/send-verification-email": { window: 3600, max: 3 },
      "/two-factor/verify-totp": { window: 60, max: 5 },
      "/two-factor/verify-backup-code": { window: 60, max: 5 },
    },
  },
  plugins: [
    twoFactor({ issuer: "Lyssxz" }),
    // chama a API do Have I Been Pwned pela internet; os testes ficam sem ela
    ...(process.env.NODE_ENV === "test" ? [] : [haveIBeenPwned()]),
    ...(process.env.TURNSTILE_SECRET_KEY
      ? [captcha({ provider: "cloudflare-turnstile", secretKey: process.env.TURNSTILE_SECRET_KEY })]
      : []),
  ],
  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          await assertCanCreate(user.email, ctx, user.emailVerified);
        },
        // Roda depois do commit do usuário: se o perfil não gravar, apaga o usuário (sem conta sem aceite).
        after: async (user, ctx) => {
          try {
            await accountSetup.recordNewAccount(user.id, ctx?.path === "/sign-up/email" ? "email" : "github");
            // O aceite foi usado: sai do navegador, para não valer para outra conta.
            ctx?.setCookie(TERMS_COOKIE, "", { maxAge: 0, path: "/" });
          } catch (e) {
            await systemDb.delete(userTable).where(eq(userTable.id, user.id));
            throw e;
          }
        },
      },
    },
  },
  // O captcha roda no `onRequest` do plugin, antes destes hooks: sem captcha válido ninguém chega ao convite
  // nem ao bloqueio (conferido em 1.7.16, dist/api/index.mjs; teste em tests/db/auth-captcha.test.ts).
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (!EMAIL_PATHS.has(ctx.path) || typeof ctx.body?.email !== "string") return;
      const email = normalizeEmail(ctx.body.email);
      // Reserva a tentativa antes de conferir a senha: pedidos em paralelo não furam o limite.
      if (ctx.path === "/sign-in/email" && !(await reserveAttempt(email)))
        throw new APIError("TOO_MANY_REQUESTS", { code: TOO_MANY_ATTEMPTS, message: "Too many failed attempts" });
      // Antes da busca pelo e-mail: senão a resposta mudaria entre e-mail com conta e sem conta.
      if (ctx.path === "/sign-up/email") await assertCanCreate(email, ctx);
      return { context: { body: { ...ctx.body, email } } };
    }),
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-in/email" || typeof ctx.body?.email !== "string") return;
      const returned = ctx.context.returned;
      if (!isAPIError(returned)) await clearFailures(ctx.body.email);
      // só senha errada fica contando; outro erro (e-mail não confirmado, falha de sessão) devolve a reserva
      else if (returned.body?.code !== "INVALID_EMAIL_OR_PASSWORD") await releaseAttempt(ctx.body.email);
    }),
  },
});
