import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

export type Mail = { to: string; subject: string; text: string; html: string };

let transport: Transporter | undefined;

/** Único ponto de envio de e-mail: SMTP de SMTP_URL (Mailpit no local e nos testes), remetente EMAIL_FROM. */
export async function sendMail(mail: Mail): Promise<void> {
  if (!process.env.SMTP_URL) throw new Error("SMTP_URL ausente: o envio de e-mail não está configurado");
  transport ??= nodemailer.createTransport(process.env.SMTP_URL);
  await transport.sendMail({ from: process.env.EMAIL_FROM, ...mail });
}
