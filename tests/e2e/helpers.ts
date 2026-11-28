import { Client } from "pg";
import { latestEmailTo } from "../db/mailpit.ts";
import { e2eOwnerUrl, MAILPIT_API } from "./env.ts";

process.env.MAILPIT_API ??= MAILPIT_API;

/** Convida `email` para o cadastro fechado (o banco é o do e2e, recriado a cada rodada). */
export async function invite(email: string): Promise<void> {
  const db = new Client({ connectionString: e2eOwnerUrl });
  await db.connect();
  try {
    await db.query("insert into signup_invite (email) values ($1) on conflict do nothing", [email]);
  } finally {
    await db.end();
  }
}

/** Apaga do Mailpit os e-mails para `email`, para a rodada não ler um e-mail antigo. */
export async function clearEmailsTo(email: string): Promise<void> {
  const r = await fetch(`${MAILPIT_API}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`, { method: "DELETE" });
  if (!r.ok) throw new Error(`Mailpit recusou apagar os e-mails de ${email}: ${r.status}`);
}

/** Link de confirmação do e-mail de cadastro mais recente para `email`. */
export async function verificationLink(email: string): Promise<string> {
  const mail = await latestEmailTo(email, "Confirme");
  const link = mail.links.find((l) => l.includes("/api/auth/verify-email?token="));
  if (!link) throw new Error("o e-mail de confirmação veio sem o link");
  return link;
}
