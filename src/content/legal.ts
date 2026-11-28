/** Versão dos termos aceitos no cadastro (gravada em user_profile.terms_version). */
export const TERMS_VERSION = "2026-12-01";

const TBD = "[a definir pelo Jean]";

/** Quem opera a Lyssxz, para os Termos e a Política de Privacidade. Os dados do operador moram só aqui. */
export const LEGAL = {
  operator: TBD,
  document: TBD,
  email: TBD,
  city: TBD,
  /** Foro dos Termos. */
  forum: TBD,
  /** Prazo para atender um pedido de apagar a conta, enquanto a tela de exclusão (CT-05) não existe. */
  deletionDeadline: TBD,
  /** Provedor e país onde o servidor da Lyssxz roda. */
  hosting: TBD,
  /** Dias até o ZIP da captura expirar (`validade_zip`; visão §8). */
  zipValidityDays: 7,
} as const;

const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

/** "2026-12-01" vira "1 de dezembro de 2026". */
export function formatVersion(version: string) {
  const [y, m, d] = version.split("-").map(Number);
  return `${d} de ${MONTHS[m - 1]} de ${y}`;
}

/**
 * Chaves de `LEGAL` que ainda trazem o marcador. O plano de deploy de produção bloqueia a publicação
 * enquanto esta lista não estiver vazia (não lança no build: o CI roda `next build` com NODE_ENV=production).
 */
export function legalPlaceholders(legal: Record<string, string | number> = LEGAL): string[] {
  return Object.entries(legal)
    .filter(([, v]) => typeof v === "string" && v.includes(TBD))
    .map(([k]) => k);
}

/** Parágrafo (string) ou lista (array de strings). `/remocao`, `/termos` e `/privacidade` viram links na página. */
export type Block = string | string[];
export type Section = { id: string; title: string; body: Block[] };

const DAYS = LEGAL.zipValidityDays;

/** As promessas de LP-03: valem para a captura desde já, mesmo antes de ela existir (F2). */
const CAPTURE_RULES = {
  private: "A captura é privada: só a conta que a pediu a vê. Ela nunca tem link público.",
  expires: `A captura expira em ${DAYS} dias e depois é apagada.`,
  sensitive: "Páginas de login, banco e pagamento não são capturadas.",
  // Tirar o "Até essa página abrir..." quando a F4 entregar /remocao (RM-01); hoje a rota ainda dá 404.
  removal: `Dono de site que quer a remoção pede em /remocao. Até essa página abrir, escreva para ${LEGAL.email}.`,
};

const CONTACT = `Contato: ${LEGAL.email}.`;

export const TERMS_SUMMARY: string[] = [
  CAPTURE_RULES.private,
  CAPTURE_RULES.expires,
  CAPTURE_RULES.sensitive,
  `A biblioteca é sua, e o uso do que está nela é de sua responsabilidade. ${CAPTURE_RULES.removal}`,
  "Para apagar a conta, peça pelo contato desta página, do e-mail da conta.",
];

export const TERMS: Section[] = [
  {
    id: "quem-opera",
    title: "Quem opera",
    body: [`A Lyssxz é operada por ${LEGAL.operator}, ${LEGAL.document}, de ${LEGAL.city}. ${CONTACT}`],
  },
  {
    id: "o-que-faz",
    title: "O que a Lyssxz faz",
    body: [
      "A Lyssxz guarda uma biblioteca de design systems para você estudar e usar nos seus projetos. Você cria uma conta, envia arquivos ou pede a captura de um site, e a Lyssxz mede e escreve o design system a partir dela.",
      "As funções chegam por etapas. As regras desta página valem desde já para todas elas.",
    ],
  },
  {
    id: "conta",
    title: "Sua conta",
    body: [
      [
        "Para usar a biblioteca, o e-mail da conta precisa estar verificado.",
        "A senha é sua. Você responde pelo que é feito na conta.",
        "Se achar que alguém entrou na sua conta, avise pelo contato desta página.",
      ],
    ],
  },
  {
    id: "captura",
    title: "A captura de um site",
    body: [
      [CAPTURE_RULES.private, CAPTURE_RULES.expires, CAPTURE_RULES.sensitive],
      "A Lyssxz mantém uma lista de domínios bloqueados e pode recusar um endereço.",
      "O design system escrito a partir da captura fica na sua biblioteca. O ZIP da captura, não.",
    ],
  },
  {
    id: "biblioteca",
    title: "A biblioteca é sua",
    body: [
      "Os itens da sua biblioteca são seus, para estudar e para construir o seu projeto.",
      "Uma captura mostra conteúdo e marca de terceiros. O nome de uma marca aparece só como origem do estudo, e o uso que você faz do material é de sua responsabilidade.",
    ],
  },
  {
    id: "uso-proibido",
    title: "O que não pode",
    body: [
      [
        "usar uma captura para montar página falsa, como um site de login ou de banco imitado;",
        "publicar, hospedar ou distribuir a cópia de um site de terceiros, ou o desenho dele com os dados trocados;",
        "tentar capturar páginas de login, banco ou pagamento, ou contornar o bloqueio;",
        "apontar a captura para endereços internos, atacar o serviço ou tentar ver dados de outra conta;",
        "criar contas para driblar limites.",
      ],
      "Nesses casos, a Lyssxz pode recusar pedidos, bloquear a conta e apagar os itens dela.",
    ],
  },
  {
    id: "remocao",
    title: "Remoção a pedido do dono do site",
    body: [
      `Se você é dono ou responsável por um site e quer que algo seja removido, peça em /remocao. Até essa página abrir, escreva para ${LEGAL.email}. A captura nunca é pública, e o pedido vale também para o que já foi escrito a partir dela.`,
    ],
  },
  {
    id: "apagar-conta",
    title: "Apagar a conta",
    body: [
      `Você pode pedir a qualquer momento. Até a tela de exclusão chegar, peça pelo contato desta página, usando o e-mail da conta. O prazo para atender é ${LEGAL.deletionDeadline}.`,
      "Apagar a conta remove a conta e o que está ligado a ela. Sessões vencidas de contas ativas e contadores de segurança sem ligação direta com a conta (IP, ou e-mail em hash) ficam guardados até uma rotina de limpeza que ainda não existe. Quando ela entrar, o prazo aparece aqui, numa nova versão. O que o serviço de e-mail guarda segue a política dele. Se algo precisar ser guardado por obrigação legal, dizemos o quê.",
    ],
  },
  {
    id: "mudancas",
    title: "Mudanças e lei aplicável",
    body: [
      "A versão e a data ficam no topo desta página. Mudanças ganham uma nova versão.",
      `Valem as leis do Brasil. Foro: ${LEGAL.forum}. A Política de privacidade (/privacidade) explica o que fazemos com os seus dados.`,
    ],
  },
];

export const PRIVACY_SUMMARY: string[] = [
  "Guardamos o mínimo para a conta funcionar: e-mail, nome se houver, senha em hash e as sessões abertas.",
  CAPTURE_RULES.private,
  `${CAPTURE_RULES.expires} ${CAPTURE_RULES.sensitive}`,
  `Alguns fornecedores recebem dados hoje, e listamos todos. ${CAPTURE_RULES.removal}`,
  "Você pode pedir para apagar a conta e os dados, pelo contato desta página.",
];

export const PRIVACY: Section[] = [
  {
    id: "controlador",
    title: "Quem cuida dos seus dados",
    body: [
      `O controlador dos dados é ${LEGAL.operator}, ${LEGAL.document}, de ${LEGAL.city}, que opera a Lyssxz. ${CONTACT} O servidor roda em: ${LEGAL.hosting}.`,
    ],
  },
  {
    id: "dados",
    title: "Dados que guardamos",
    body: [
      [
        "e-mail e nome, se você informar ou se vier do GitHub;",
        "senha, guardada só como hash, nunca em texto;",
        "cada sessão aberta, com o IP e o user agent (navegador e sistema) de quem entrou;",
        "a versão dos termos que você aceitou e a hora do aceite;",
        "eventos de produto gravados no servidor, hoje account_created e email_verified, com a hora e a conta;",
        "contadores de segurança para limitar tentativas e bloquear abuso: IP e rota, ou o e-mail em hash;",
        "se o seu e-mail está na lista de espera ou de convites, guardado antes de existir uma conta;",
        "se você entra com o GitHub: a foto do perfil e os tokens de acesso que o GitHub fornece.",
      ],
      `Quando a captura e a biblioteca de design systems existirem, também guardamos o endereço que você pediu, os itens que você criar ou enviar e o ZIP da captura, que expira em ${DAYS} dias.`,
      "Não usamos ferramenta de análise de terceiros nem cookie de publicidade.",
    ],
  },
  {
    id: "base-legal",
    title: "Para que usamos e qual a base legal",
    body: [
      [
        "criar a conta, entrar e recuperar a senha: execução de contrato (LGPD, art. 7º, V);",
        "IP e user agent das sessões: segurança da conta e prevenção a fraude, por legítimo interesse (art. 7º, IX);",
        "versão e hora do aceite: provar que você aceitou os termos, por exercício regular de direitos (art. 7º, VI);",
        "eventos de produto: saber se o cadastro e a verificação funcionam, por legítimo interesse (art. 7º, IX).",
      ],
      "Não vendemos seus dados.",
    ],
  },
  {
    id: "captura",
    title: "A captura e a sua biblioteca",
    body: [[CAPTURE_RULES.private, CAPTURE_RULES.expires, CAPTURE_RULES.sensitive, CAPTURE_RULES.removal]],
  },
  {
    id: "fornecedores",
    title: "Quem recebe os dados",
    body: [
      [
        "serviço de envio de e-mail: recebe o seu e-mail e o texto da mensagem, para entregar o e-mail de verificação e o de recuperação de senha;",
        "Cloudflare: entrega o site (DNS e proxy) e roda o Turnstile, que separa pessoas de robôs nas telas de conta, e por isso vê o IP e dados do navegador;",
        `hospedagem (${LEGAL.hosting}): o servidor onde a Lyssxz roda e onde os dados ficam guardados;`,
        "GitHub, só se você escolher entrar com ele: recebemos dele o seu e-mail verificado, o nome, a foto do perfil e os tokens de acesso, e ele sabe que você entrou na Lyssxz;",
        "Have I Been Pwned: ao criar ou trocar a senha, recebe só os 5 primeiros caracteres do SHA-1 da senha, para conferir se ela já vazou. Nunca recebe a senha inteira, o seu e-mail nem o seu IP.",
      ],
      "Esses fornecedores podem tratar dados fora do Brasil.",
      "Esta lista cobre o que existe hoje. Fornecedor novo que receba dados entra aqui, numa nova versão, antes de começar a receber.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies",
    body: [
      "Só os necessários: o da sessão e, no cadastro com GitHub, um de 5 minutos que guarda o seu aceite dos termos.",
    ],
  },
  {
    id: "guarda",
    title: "Quanto tempo guardamos",
    body: [
      `Os dados da conta ficam enquanto a conta existir. O ZIP da captura dura ${DAYS} dias. Ao apagar a conta, removemos a conta e o que está ligado a ela, e os eventos de produto ficam sem dono: perdem a ligação com você. Sessões vencidas de contas ativas e contadores de segurança sem ligação direta com a conta (IP, ou e-mail em hash) ficam guardados até uma rotina de limpeza que ainda não existe. Quando ela entrar, o prazo aparece aqui, numa nova versão. O que o serviço de e-mail guarda segue a política dele.`,
    ],
  },
  {
    id: "direitos",
    title: "Seus direitos e como apagar a conta",
    body: [
      "Pela LGPD (art. 18), você pode confirmar que tratamos seus dados, acessá-los, corrigi-los, pedir que sejam apagados, pedir portabilidade, saber com quem os compartilhamos e retirar o consentimento quando ele for a base.",
      `Até a tela de exclusão chegar, peça pelo contato desta página, usando o e-mail da conta. O prazo para atender é ${LEGAL.deletionDeadline}. ${CONTACT}`,
      "Se não ficar satisfeito, você pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).",
    ],
  },
  {
    id: "mudancas",
    title: "Mudanças",
    body: ["A versão e a data ficam no topo desta página. Mudanças ganham uma nova versão. Os Termos de uso estão em /termos."],
  },
];
