// Textos dos e-mails de conta. Os links valem 1 hora (padrão do Better Auth 1.7).
type Content = { subject: string; text: string; html: string };

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const firstName = (name: string) => name.trim().split(/\s+/)[0] || "Oi";

function mail(subject: string, intro: string, button: string, url: string, outro: string): Content {
  return {
    subject,
    text: `${intro}\n\n${button}: ${url}\n\n${outro}\n`,
    html: `<p>${esc(intro)}</p><p><a href="${esc(url)}">${esc(button)}</a></p><p>${esc(outro)}</p>`,
  };
}

export const verificationEmail = (url: string, name: string) =>
  mail(
    "Confirme seu e-mail no Lyssxz",
    `${firstName(name)}, falta confirmar seu e-mail para começar a usar o Lyssxz.`,
    "Confirmar e-mail",
    url,
    "O link vale por 1 hora. Se você não criou uma conta no Lyssxz, ignore este e-mail.",
  );

export const resetPasswordEmail = (url: string, name: string) =>
  mail(
    "Crie uma nova senha no Lyssxz",
    `${firstName(name)}, recebemos um pedido para criar uma nova senha da sua conta.`,
    "Criar nova senha",
    url,
    "O link vale por 1 hora. Se não foi você, ignore este e-mail: sua senha continua a mesma.",
  );
