# Lyssxz: desenho do produto e da arquitetura

Data: 2026-11-23. Estado: rascunho para aprovação do Jean. Depois de aprovado, vira a base do `PRD.md`, do `SRS.md` e do `MAPA_DE_FLUXO.md`.

Legenda: **(Jean)** é decisão dele, dita na conversa. **(proposta)** é escolha do Claude que ele ainda não confirmou.

## 1. O que é e por quê

Lyssxz é um app web para desenvolvedores que fazem web design com IA. O dev cola a URL de um site de referência e recebe o site capturado (ZIP que roda offline) e o design system dele escrito: `DESIGN.md` de 14 seções, `tokens.json`, `tokens.css`, tema Tailwind, `motion.ts` e `preview.html`. Tudo fica guardado e organizado numa biblioteca privada, junto com prompts prontos para colar no Claude Code ou no Cursor.

O porquê **(Jean)**: ele já faz isso na própria máquina com a skill `flowlyssxz` e quer um lugar próprio para a IA dele (Lyssxz, que nasceu como a Flora do portfólio 77code), para uso dele e para divulgar à comunidade. A skill é aberta; o app é o que organiza, guarda e, no plano pago, faz o trabalho pesado no servidor.

## 2. Para quem

- O Jean, no dia a dia dos projetos dele.
- Devs da comunidade que constroem sites com IA e querem sair do "cara de template": estudam uma referência, levam as técnicas e montam algo próprio.

## 3. Objetivos, não objetivos e anti-objetivos

Objetivos da primeira versão:

1. O dev cola uma URL e, em minutos, tem o ZIP da captura para baixar.
2. Com um clique a mais, tem o design system escrito e guardado na biblioteca dele.
3. A biblioteca é privada, com categorias, etiquetas e busca, e guarda design systems e prompts.
4. O dev que usa a skill na própria máquina consegue enviar o resultado para a biblioteca.
5. Existe um catálogo do Lyssxz com design systems prontos (sem capturas de tela) e prompts, parte grátis e parte paga.
6. O gasto com IA de cada conta tem teto, e o gasto total do serviço também.

Não objetivos da primeira versão:

- Adaptação com IA (mesclar design systems e gerar um próprio). É a segunda versão.
- Conversa livre com a Lyssxz. Na primeira versão ela é a voz dos textos do app, não um chat.
- Design system a partir de vídeo. Só URL.
- Times, pastas compartilhadas e página pública de perfil.
- App de celular.

Anti-objetivos (se acontecer, o produto falhou mesmo funcionando):

- Virar hospedagem pública de cópia de site de terceiros. Captura é privada do dono, expira e nunca tem link público.
- Ajudar a publicar o desenho de outro site com os dados trocados. O texto do app e os prompts empurram para "estude e faça o seu" (regra do Jean: referência é para estudar, não para copiar).
- Uma conta ou um ataque gastar dinheiro de IA sem limite.

## 4. Restrições

- **(Jean)** Tudo em desenvolvimento roda em Docker; segredos no CriptEnv, sem `.env` no disco; fases com spec, plano e revisão; um PR por mudança; textos, docs e commits em português do Brasil.
- **(Jean)** Sem domínio próprio por enquanto (decide perto da virada do mês). Nada no app pode depender do nome do domínio fora de configuração.
- **(Jean)** A extração no servidor existe e é limitada por plano com base no custo; mais limite se compra à parte.
- A skill `flowlyssxz` (repo `77mdias/flowlyssxz`) é a fonte dos scripts de captura e medição. O app não reimplementa a medição.
- O motor precisa de Chromium, Python 3 e ffmpeg, e uma captura com WebGL leva minutos. Isso não cabe em função serverless curta.

## 5. Abordagens consideradas

| | Como seria | Troca |
|---|---|---|
| **A. Next.js + trabalhador na VPS** | App Next.js, Postgres, fila no Postgres, um container que roda os scripts da skill e chama a API do Claude | Usa o que o Jean já opera (molde do AtelieSys). Limite: capacidade da VPS, capturas em fila |
| B. Tudo na Cloudflare | Workers, D1, R2, Queues | O capturador não roda em Worker; exigiria Containers ou reescrever os scripts |
| C. Managed Agents da Anthropic | Cada extração é uma sessão hospedada com a skill dentro | Menos código, mas custo por extração imprevisível e dependência de beta |

**(Jean)** Escolhida a A, em 2026-11-23.

## 6. Arquitetura

```
navegador ──► Caddy ──► app (Next.js) ──► Postgres
                           │                 ▲
                           │ cria job        │ pega job (SKIP LOCKED), grava etapas e custo
                           ▼                 │
                          R2 ◄──── trabalhador (container: Node + Chromium + Python + ffmpeg)
                                             │
                                             └──► API do Claude (workspace próprio, com teto)
```

- **App**: Next.js 16, React 19, TypeScript, Tailwind v4, shadcn/ui, Drizzle, Better Auth, Stripe. Padrão do "Setup padrão de projeto" do vault.
- **Banco**: Postgres em container, em dev e em produção, com backup diário cifrado no R2 **(proposta, como no AtelieSys)**.
- **Fila**: uma tabela de jobs no próprio Postgres. Sem Redis.
- **Trabalhador**: processo separado do app, na mesma rede interna, sem porta publicada. Um job por vez no começo. São dois containers **(proposta)**: o **orquestrador** tem as credenciais (banco, R2, chave do Claude) e nunca abre site; a **caixa do navegador** roda os scripts da skill (Chromium, Python, ffmpeg) sem credencial nenhuma, troca arquivos com o orquestrador por um volume e só sai para a internet por um proxy que recusa endereços internos.
- **Scripts da skill**: fixados numa versão. A skill é do Jean e pode ser alterada para o servidor: o capturador ganha opção de proxy e tetos de tempo total e de tamanho.
- **Arquivos**: R2. O banco guarda só as chaves. Download por link assinado de vida curta.
- **IA**: API do Claude, chamada só pelo trabalhador. Workspace próprio na Anthropic com teto de gasto, como a Flora.

### 6.1 Extração: sequência fixa, não agente livre

1. `capturar`: `capture_site.mjs` na URL (uma página, desktop e mobile). Sai o ZIP.
2. `medir`: `site_design.mjs` na captura. Sai `design/` (medição e recortes).
3. `escrever`: chamadas ao modelo com a medição e os recortes de tela como entrada e saída estruturada: primeiro `tokens.json`, depois o `DESIGN.md`. O modelo não recebe ferramentas. Começa com duas ou três chamadas; se a qualidade não passar no teste da seção 8, o plano B é escrever o `DESIGN.md` por grupos de seções (mais chamadas, ainda sem ferramentas), não voltar ao agente livre.
4. `gerar`: `ds_build.py` produz `tokens.css`, tema Tailwind, `motion.ts` e `preview.html`.
5. `guardar`: arquivos no R2, item na biblioteca, custo real gravado. Junto vai um **prompt de partida** montado por modelo fixo de texto a partir dos tokens (sem custo de IA), para colar no Claude Code ou no Cursor.

As etapas 1 e 2 formam o pedido "capturar" (sem IA, barato). As etapas 3 a 5 formam o pedido "escrever o design system" (a unidade que conta na cota). O dev vê o andamento por etapa. Falha em qualquer etapa não desconta cota.

Por que sequência fixa: custo previsível por extração e nenhuma ferramenta nas mãos de um modelo que está lendo conteúdo de um site desconhecido.

### 6.2 Segurança que entra no desenho

- **URL do usuário aberta pelo servidor**: só `http` e `https`; bloquear endereços privados, de loopback e de metadados depois de resolver o DNS, inclusive em redirecionamentos e sub-recursos; tempo e tamanho máximos por captura. O trabalhador não alcança o banco por rede além do necessário e não tem os segredos do app (Stripe, auth).
- **Texto do site dentro do modelo**: é dado, não instrução. Sem ferramentas na etapa 3, o pior caso é texto ruim no `DESIGN.md`. O markdown é exibido sanitizado; o `preview.html` abre isolado (outra origem ou `iframe` com `sandbox`).
- **Isolamento entre contas**: todo dado carrega o dono, que vem só da sessão; RLS no Postgres.
- **Conteúdo de terceiros na biblioteca privada**: o item guarda o design system inteiro, inclusive a pasta de imagens que o `DESIGN.md` cita (telas e recortes de componentes), privado do dono enquanto o item existir. **(Jean)**: a biblioteca do dev é responsabilidade dele. Só o ZIP da captura completa expira, em 7 dias **(proposta)**.
- **Conteúdo de terceiros no catálogo**: **(Jean)** sem capturas de tela. Ao publicar, o item sai sem imagens, sem arquivos de fonte e sem logo, e o `DESIGN.md` precisa ler bem sem elas.
- **Pedido de remoção** do dono de um site **(proposta)**: tira o item do catálogo, bloqueia o domínio para novas capturas no servidor e apaga ZIPs e imagens guardados daquele domínio. Os textos (`DESIGN.md`, tokens) nas bibliotecas privadas ficam.

## 7. Primeira versão

| Área | O que entra |
|---|---|
| Conta | E-mail e senha com verificação, e GitHub **(proposta: público dev)** |
| Biblioteca privada | Itens de dois tipos (design system e prompt), categoria, etiquetas, busca, renomear, apagar, baixar tudo. Prompt nasce de três jeitos: o de partida que vem com cada extração, escrito ou colado pelo dev, ou copiado do catálogo |
| Extração no servidor | Colar URL → ZIP → "escrever o design system" → item na biblioteca. Fila com posição e andamento por etapa |
| Envio manual | Enviar `DESIGN.md` e `tokens.json` gerados pela skill local. Não conta na cota |
| Catálogo Lyssxz | Design systems prontos (sem telas, sem arquivos de fonte, sem logo) e prompts; itens grátis e itens do plano pago; "copiar para a minha biblioteca". O Jean publica a partir da própria biblioteca, pela administração, escolhendo o nível |
| Planos e cotas | Um plano grátis, um plano pago e pacote avulso de extrações que vale 12 meses **(proposta para o formato; os números saem do teste da seção 8)**. O que o grátis pode fazer no servidor está em aberto (seção 13). Captura sem IA também tem limite por plano, porque ocupa a fila. Stripe na conta que o Jean já usa, preços em reais, cartão no começo **(proposta)** |
| Limites de gasto | Cota mensal por conta, teto diário global com trava, registro de custo por job. Quando o teto global trava **(proposta)**: pedido de pagante fica na fila e roda no dia seguinte, com aviso na tela; pedido de conta grátis é recusado; o Jean recebe e-mail |
| Operação | Página de administração só do Jean: fila, falhas, gasto do dia, remover item do catálogo |

Idioma da interface: português do Brasil **(proposta)**. A Lyssxz aparece como a voz dos textos e dos estados vazios.

Fica para depois, nesta ordem **(proposta)**: adaptação com IA (mesclar e gerar design system próprio); conversa com a Lyssxz; compartilhar item por link; times; vídeo como entrada; comando da skill que envia direto para a biblioteca.

## 8. Custo e limites

Medido em 2026-11-23 nas capturas existentes: a medição de um site tem de 180 a 330 KB (cerca de 150 mil tokens de entrada com telas e instruções); `DESIGN.md` mais `tokens.json` somam cerca de 70 KB (cerca de 35 mil tokens de saída com raciocínio).

Estimativa por design system, a preço de tabela, ainda sem rodar um teste pago: Haiku 5.5 ~US$ 0,25; Sonnet 5.5 ~US$ 0,90; Opus 5.5 ~US$ 1,75. Com a Batch API, metade, se o dev aceitar esperar.

Regras:

- Modelo e nível de esforço são configuração, não código. O padrão sai de um teste na fase do motor: as mesmas três capturas, em Opus 5.5 esforço médio, Opus 5.5 esforço baixo e Sonnet 5.5 esforço alto, comparadas com o design system de referência `eight-shot`, feito pela skill com agente. **(Jean)** pediu para comparar Opus e Sonnet pelo custo real, não pelo preço por token.
- Quem aprova o teste **(proposta)**: o Jean, lendo as saídas lado a lado sem saber qual modelo escreveu cada uma, mais uma lista objetiva: as 14 seções presentes, `ds_build.py` sem avisos, e dez valores sorteados (cores, tamanhos, tempos de animação) conferidos contra a medição. Passa a configuração mais barata que ele aceitar.
- Custo de job que falhou conta no teto global (o dinheiro foi gasto), mas não na cota da conta.
- O registro de custo fica em centavos de dólar, que é como a API cobra; os limites dos planos em reais usam uma taxa de câmbio de configuração.
- Batch API fica fora da primeira versão **(proposta)**; entra depois como "fila econômica".
- Limite do plano = (preço do plano × fatia aceita para IA) ÷ custo medido por extração. A fatia fica em 30% **(proposta)**.
- O custo real de cada job (tokens de entrada, de cache e de saída) é gravado em centavos e é o que desconta do teto global.

## 9. Dados, em alto nível

`user`, `subscription` (plano, período, estado vindo do webhook da Stripe), `library_item` (dono, tipo, título, categoria, etiquetas, URL de origem), `item_file` (chave no R2, papel do arquivo, expira em), `extraction_job` (dono, URL, etapa, estado, tentativas, custo, erro), `usage_ledger` (dono, job, centavos, tokens), `catalog_item` (título, nível grátis ou pago, arquivos), `takedown_request`. Dinheiro em centavos, datas em `timestamptz`.

## 10. Hospedagem

- VPS própria com Docker Compose e Caddy, como no AtelieSys. **Em aberto: mesma VPS do AtelieSys ou uma separada** (ver seção 13).
- Endereço provisório: um subdomínio de um domínio que o Jean já tem na Cloudflare (por exemplo `lyssxz.77code.com.br`) **(proposta)**. Os endereços públicos da Cloudflare (`workers.dev`, `pages.dev`) servem Workers e Pages, não uma VPS.
- Deploy pelo GitHub Actions no runner próprio.

## 11. Ordem de construção

Cada fase ganha spec e plano próprios antes de ser construída.

1. **F0 Fundação**: repo, Docker, CriptEnv, auth, CI, página de entrada mínima.
2. **F1 Biblioteca**: itens, categorias, etiquetas, busca, envio manual, R2.
3. **F2 Motor**: trabalhador, fila, captura, medição, escrita, teste de modelos, proteção contra URL interna.
4. **F3 Cotas e pagamento**: registro de custo, tetos, Stripe, plano pago e pacote avulso.
5. **F4 Catálogo e administração**.
6. **Lançamento** para a comunidade.
7. **F5 Adaptação com IA**.

## 12. Riscos

- **Marca e conteúdo de terceiros no catálogo pago**: vender "o design system da marca X" usa o nome de terceiros com fim comercial. Mitigação: sem telas, fontes ou logos; apresentar como estudo de técnica; canal de remoção. Não é parecer jurídico.
- **Custo**: estimado, não medido. O teste da F2 pode mudar os limites dos planos.
- **Capacidade**: Chromium com WebGL usa muita memória; na mesma máquina de um produto com clientes pagantes, pode derrubar o vizinho.
- **Sites que bloqueiam captura** ou que proíbem nos termos: a captura falha ou o dono reclama. O app respeita `robots.txt`? Fica como decisão da F2.
- **Um modelo só**: se o preço ou o modelo mudar, a configuração troca sem deploy de código.

## 13. Em aberto para o Jean

1. VPS: a do AtelieSys ou uma separada?
2. O plano grátis faz extração no servidor (cota pequena) ou só captura e biblioteca?
3. Aprovar o corte da primeira versão (seção 7), em especial a adaptação com IA ficar para a F5.

## 14. Deixado para quem constrói

Nomes de tabelas e colunas, formato exato da fila, layout das telas, estrutura de pastas, como os scripts da skill entram na imagem do trabalhador (submódulo ou cópia fixada), textos da interface, política de novas tentativas dentro dos limites acima.
