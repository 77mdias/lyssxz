# ADR 0001: app e trabalhador na VPS própria (abordagem A)

Status: **proposto** (a escolha da abordagem A é do Jean, 2026-11-23; este ADR registra o desenho que sai dela). Data: 2026-11-28.

## Contexto

O motor (skill `flowlyssxz`) precisa de Chromium, Node e Python, e uma captura com WebGL leva minutos (spec §4). Isso não cabe em função serverless curta. O Jean já opera um produto com Next.js, Postgres em container, Docker Compose, Caddy e deploy pelo GitHub Actions numa VPS (AtelieSys). O custo de IA precisa ser previsível (spec §8).

## Decisão

Um **monólito modular com dois processos**, no mesmo repositório e com os mesmos módulos de domínio:

- **app** Next.js 16 (interface, Server Actions, rotas HTTP, webhooks);
- **orquestrador** Node (pega jobs, fala com as caixas do navegador, chama a Anthropic, grava no R2 e no banco), outro alvo do mesmo `Dockerfile` **(proposta da arquitetura)**.

Os scripts da skill rodam em containers à parte, sem credenciais (ADR 0003). Tudo na VPS própria com Docker Compose e Caddy, no molde do AtelieSys.

## Alternativas

| | Complexidade | Custo | Risco | Reversibilidade |
|---|---|---|---|---|
| **A. Next.js + trabalhador na VPS** (escolhida) | baixa: o Jean já opera esse molde | fixo da VPS + IA medida | capacidade de uma máquina; fila longa | alta: containers portáteis |
| B. Tudo na Cloudflare (Workers, D1, R2, Queues) | alta: o capturador não roda em Worker; exigiria Containers ou reescrever scripts | variável | reescrita do motor | baixa |
| C. Managed Agents da Anthropic | baixa em código | por sessão, imprevisível | dependência de beta; custo por extração sem teto natural | média |
| D. App e orquestrador como serviços separados (repositórios ou imagens distintas) | média | igual a A | contratos duplicados (tipos, esquema) | alta |

D foi descartada por não haver motivo concreto (escala, time ou falha independentes): o isolamento que importa é o das caixas, não o do orquestrador.

## Consequências

Boas: reaproveita tudo do AtelieSys (CriptEnv, compose, Caddy, backup, deploy com volta automática, runner); um esquema Drizzle e um conjunto de tipos; custo fixo conhecido.

Ruins: um job por vez limita a vazão (fila com posição visível); a máquina é ponto único de falha (99% ao mês, SRS RNF-D01); escalar exige segunda caixa ou segunda VPS.

## O que me faria mudar de ideia

Fila com espera média acima de 30 min por semanas seguidas, ou memória da caixa derrubando o app: primeiro uma segunda caixa de captura na mesma máquina; depois uma VPS só para as caixas e o orquestrador (o contrato da fila no Postgres não muda).
