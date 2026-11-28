// Lê os e-mails que chegaram ao Mailpit do compose (API em MAILPIT_API).
const api = () => process.env.MAILPIT_API ?? "http://localhost:8027";

const search = async (query: string, limit = 1) =>
  (await (await fetch(`${api()}/api/v1/search?query=${encodeURIComponent(query)}&limit=${limit}`)).json()) as {
    messages: { ID: string }[];
    messages_count: number;
  };

/** Espera até 10 s pelo e-mail mais recente para `addr` (com `subject` no assunto, se dado) e devolve assunto, texto e links. */
export async function latestEmailTo(addr: string, subject?: string): Promise<{ subject: string; text: string; links: string[] }> {
  for (let i = 0; i < 50; i++) {
    const list = await search(`to:"${addr}"${subject ? ` subject:"${subject}"` : ""}`);
    if (list.messages?.length) {
      const m = (await (await fetch(`${api()}/api/v1/message/${list.messages[0].ID}`)).json()) as { Subject: string; Text: string };
      return { subject: m.Subject, text: m.Text, links: [...m.Text.matchAll(/https?:\/\/\S+/g)].map((x) => x[0]) };
    }
    await new Promise((res) => setTimeout(res, 200));
  }
  throw new Error(`nenhum e-mail para ${addr}`);
}

/** Quantos e-mails chegaram para `addr`. */
export async function countEmailsTo(addr: string): Promise<number> {
  return (await search(`to:"${addr}"`)).messages_count;
}
