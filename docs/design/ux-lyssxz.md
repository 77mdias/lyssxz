# Lyssxz v1: experiência e telas

Data: 2026-11-28. Autora: Lyra (design). Estado: **rascunho para aprovação do Jean**.

Base, nesta ordem: `docs/produto/PRD.md` (histórias entre colchetes, `[EX-05]`), `docs/produto/MAPA_DE_FLUXO.md` (tabela de telas, §9), `docs/design/DESIGN.md` (tokens e componentes, citado como **design §N**), `docs/seguranca/ameacas-lyssxz.md` (citado como **ameaças Xn**), spec de 2026-11-23 e visão.

Legenda:
- **(proposta de design)**: não está nos documentos de base. Pode ser trocado sem quebrar o resto.
- `{variável}`: número que vem da configuração (PRD §4.3). Nenhum número de plano é inventado aqui.
- Tokens entre crases (`surface-1`, `measure`, `--tick`) são os do design §2 a §8. Nada de valor solto: quando um valor novo é necessário, ele vai para a seção 15 como proposta de token.

Nota sobre o exemplo de saída: a pasta `~/projects/flowlyssxz/design-systems/clips-design-system/` citada no briefing **não existe** na máquina. Desenhei a tela do item a partir de `eight-shot-design-system/`, que tem o mesmo formato de saída (`DESIGN.md` de 14 seções, `tokens.json`, `tokens.css`, `tailwind-theme.css`, `motion.ts`, `preview.html`, `assets/`). Nenhum texto, imagem ou marca de site de terceiros entra neste documento.

---

## 1. Princípios de experiência (proposta de design)

1. **A tarefa mais frequente é "colar e esperar".** O campo de URL está a um clique de qualquer tela do app, e a espera mostra dado real (etapa, posição, tempo decorrido), nunca barra fingida [EX-05].
2. **A tarefa mais valiosa é "levar para o projeto".** Copiar o prompt de partida e baixar arquivos são as duas ações da métrica norte (PRD §9.1). No item, elas ficam no topo e o botão de corte (magenta) é o "Copiar prompt de partida".
3. **Um magenta por tela.** Segue design §2: o botão de corte marca a ação principal daquela tela. Na barra lateral não existe botão magenta.
4. **Magenta é o que você faz; ciano é o que a Lyssxz encontrou.** No app: ciano marca a etapa atual da fila, valores medidos, foco. Magenta marca a ação principal e, com ícone e texto sempre, erro e falha.
5. **Recusa explica e oferece saída.** Toda mensagem de erro diz o que houve e o que fazer, sem culpar o dev (PRD §5, regras gerais).
6. **Nada revela o que não é seu.** Recurso de outra conta é sempre "não achei nada neste endereço" (404), mesma tela de endereço errado.

---

## 2. Arquitetura de informação

### 2.1 Objetos e relações

```mermaid
flowchart LR
    P["Pedido de captura<br/>capturar · medir"] -->|"pronto, até 7 dias"| Z["ZIP da captura<br/>expira"]
    P -->|"Escrever o design system"| E["Pedido de escrita<br/>escrever · gerar · guardar"]
    E --> I["Item: design system"]
    U["Envio de arquivos"] --> I
    C["Item do catálogo"] -->|"copiar"| I
    I --- PP["Item: prompt de partida<br/>(ligado, apaga junto)"]
    N["Novo prompt"] --> PR["Item: prompt"]
```

- **Biblioteca** guarda dois tipos de item: design system e prompt [BI-01].
- **Capturas** guarda os pedidos (captura e escrita) com estado. O pedido não é item; ele gera um item.
- Um design system pode ter ou não uma **captura de origem** (só quando veio da extração no servidor).

### 2.2 Mapa de navegação do app logado

```text
lyssxz
├── Biblioteca            /biblioteca                 (inicial depois de entrar)
│   ├── Item              /biblioteca/[id]
│   │   └── Preview       /biblioteca/[id]/preview    (moldura do app; conteúdo em outra origem)
│   ├── Enviar arquivos   /biblioteca/enviar
│   └── Novo prompt       /biblioteca/novo-prompt
├── Extrair               /extrair                    (o campo também vive no topo da biblioteca)
├── Capturas              /capturas
│   └── Pedido            /capturas/[id]
├── Catálogo              /catalogo                   (F4)
│   └── Item do catálogo  /catalogo/[id]
├── Planos                /planos                     (F3)
│   └── Confirmando       /planos/confirmando
├── Conta                 /conta
│   └── Apagar conta      /conta/apagar
├── Boas-vindas           /boas-vindas                (só conta nova, opção B, F4)
└── Administração         /admin/*                    (só admin; para os outros, 404)
```

### 2.3 Barra lateral (app, ≥ 1100 px) (proposta de design)

Largura 248 px (`calc(var(--u) * 15.5)` arredondado no build), fundo `bg`, divisória `line-2` à direita. Ordem por frequência de uso:

```text
┌──────────────────────────┐
│ lyssxz ⊕                 │  marca (link para /biblioteca)
│                          │
│ [ + Extrair um site    ] │  botão escuro (surface-2), não magenta
│                          │
│ ▣ Biblioteca             │
│ ◷ Capturas          2 ●  │  contador de pedidos em andamento, em `measure`
│ ▤ Catálogo               │  (F4)
│ ─── linha de cota ────── │
│ ↑ Enviar arquivos        │
│ ✎ Novo prompt            │
│                          │
│ ... espaço ...           │
│                          │
│ USO DESTE MÊS            │  label mono 12px (F3)
│ DS      3 de 10  ▕███░░▏ │  mono, barra fina scaleX
│ CAPT.  12 de 30  ▕████░▏ │
│ Planos · Conta · Sair    │
│ ─── ADMINISTRAÇÃO ────── │  só para admin
│ Painel · Fila · Falhas   │
│ Gasto · Catálogo         │
│ Remoções · Domínios      │
└──────────────────────────┘
```

- Item ativo: texto `text`, traço vertical de 2 px em `measure` à esquerda; inativo: `text-muted`. Alvo ≥ 44 px de altura.
- Aviso de cota acima de 80% [PL-05]: a linha de uso troca para "Restam 2 de 10" em `text` com ícone de aviso; esgotado: "0 de 10. Renova em 01/12" (microcopy M-Q1).
- Entre 600 e 1100 px: trilho de 72 px só com ícones, cada um com `aria-label` e dica no hover e no foco.
- ≤ 600 px: ver seção 13.

### 2.4 Páginas públicas

Barra da landing (design §7, três pílulas ligadas por linhas de cota): **marca** · **links** (Como funciona, Catálogo, Planos, Perguntas) · **ação** (Entrar · Começar grátis em `cut`). Antes do lançamento, a ação vira "Entrar na lista" [CT-06].

Rodapé público, em todas: Termos · Privacidade · Pedido de remoção · Skill `flowlyssxz` (link para o repositório) · "Pausar demonstrações" (só na landing).

### 2.5 Hierarquia de títulos

Uma `h1` por tela (o nome da tela ou do item). Seções da tela em `h2`. Na leitura do `DESIGN.md`, o título do documento vira `h2` e as seções descem um nível (`##` → `h3`) para não haver duas `h1` (proposta de design).

---

## 3. Fluxo principal: colar → captura → escrever

```mermaid
flowchart TD
    A["Cola o link no campo"] --> B{"Formato ok?<br/>no navegador, imediato"}
    B -- "não http/https" --> B1["Erro no campo: M-R1"]
    B -- "sem esquema" --> B2["Completa https:// e mostra a URL final"]
    B -- "sim" --> C
    B2 --> C["Extrair"]
    C --> D{"Servidor confere<br/>alvo < 1 s"}
    D -- "recusa" --> D1["Erro no campo: interno, bloqueado, sensível, cota<br/>M-R2 a M-R5, M-Q2"]
    D -- "já tem captura pronta" --> D2["Abrir a existente ou capturar de novo"]
    D -- "aceita" --> E["Tela do pedido em ≤ 1 s<br/>2º na fila"]
    E --> F["capturar · minutos, teto 10 min"]
    F --> G["medir"]
    G --> H(["Captura pronta<br/>Baixar captura · Escrever o design system"])
    H --> I["Confirmação de cota na própria tela<br/>Usa 1 dos seus N"]
    I --> J["escrever · gerar · guardar"]
    J --> K(["Design system na biblioteca<br/>Copiar prompt de partida · Abrir o item"])
    F -.-> X["bloqueado ou falhou<br/>não desconta"]
    G -.-> X
    J -.-> X
```

Detalhe de cada passo, tempos e o que aparece na espera: seção 5.

---

## 4. Padrões que valem para todas as telas

### 4.1 Estados comuns

| Estado | O que aparece | Microcopy |
|---|---|---|
| Carregando (primeira carga) | Esqueleto com as formas reais da tela (cartões, linhas), `surface-1` parado, **sem brilho animado** (design §8.5: sem loop decorativo). Aparece só depois de 300 ms, para não piscar | — |
| Carregando (ação) | O botão mantém a largura, troca o rótulo e fica `aria-disabled`; nada de spinner sozinho | "Conferindo…", "Salvando…", "Preparando o ZIP…" |
| Erro de servidor | Bloco no lugar do conteúdo, com código de referência em mono | M-G1 |
| Sem conexão | Faixa no topo do conteúdo; a tela do pedido pausa a atualização | M-G2 |
| 404 / item de outra conta | Mesma tela para os dois casos [BI-01] | M-G3 |
| Sem permissão de admin | É o mesmo 404 (PRD §5.9) | M-G3 |
| Sessão terminou | Vai para `/entrar` com a volta guardada e aviso | M-G4 |
| E-mail não verificado | Faixa fixa no topo do app; ações que exigem verificação mostram o aviso no lugar | M-A1 |
| Sucesso de ação curta | Aviso flutuante (toast) no canto inferior esquerdo, 4 s, `role="status"`; não rouba foco | "Copiado", "Salvo" |

### 4.2 Diálogo de confirmação (proposta de componente)

Painel `surface-1`, raio 20 px, máx. 480 px, fundo da página escurecido a 60% de `bg`. Título `title`, texto `body`, botões à direita: secundário (escuro) "Cancelar" e principal. Abre em `--dur-modal` com `--ease-snap` a partir de `translateY(8px)` e opacidade 0; com movimento reduzido, só opacidade. Foco vai para o botão **Cancelar** (ação destrutiva nunca recebe o foco inicial), Esc fecha, foco volta para quem abriu. `role="alertdialog"` quando destrutivo.

### 4.3 Formulários

- Rótulo visível acima do campo (`small`, `text-muted`); nada de placeholder como rótulo.
- Erro: contorno `inset 0 0 0 1px var(--cut)`, ícone ✕ e texto abaixo em `text` (design §7), ligado por `aria-describedby`, `aria-invalid="true"`.
- Ao enviar com erro: foco no primeiro campo inválido; com mais de um erro, um resumo no topo do formulário com links para cada campo.
- Altura de campo 48 px no app (o campo de URL tem 64 px).

---

## 5. Campo de URL e fluxo de extração em detalhe

### 5.1 O componente

Base: design §7 "Campo de URL". Variações (proposta de design):

```text
 repouso      ( https:// |                                   [ Extrair ] )
 digitando    ( https:// atelier-norte.exemplo/sobre         [ Extrair ] )
              Vamos capturar: https://atelier-norte.exemplo/sobre      ← mono, text-fine
 conferindo   ( https:// atelier-norte.exemplo/sobre         [Conferindo…] )
 erro         ( https:// 10.0.0.2/painel                     [ Extrair ] )   contorno cut
              ✕ Esse endereço não é público. Cole o link de um site aberto na internet.
 bloqueado    ( campo e botão com aria-disabled )
              Confirme seu e-mail para continuar.  [Reenviar o link]
```

Regras:
- O prefixo **é** o esquema final: começa em `https://`; se o dev colar `http://…`, o prefixo vira `http://`; se colar `https://…`, o prefixo absorve o esquema e não duplica. Assim a URL final está sempre visível antes de criar o pedido [EX-01].
- A linha "Vamos capturar: …" aparece quando o texto colado foi normalizado (esquema completado, espaços tirados) (proposta de design).
- Rótulo acessível: `<label>` visualmente oculto "Link do site para capturar"; o prefixo é `aria-hidden` e a URL final é anunciada pela linha de normalização (`aria-live="polite"`).
- `inputmode="url"`, `autocomplete="off"`, `spellcheck="false"`, Enter envia.
- O botão "Extrair" é o botão de corte encaixado (design §7). No celular vira um botão de altura cheia abaixo do campo (seção 13).

### 5.2 Onde ele aparece

- Topo da **Biblioteca** (F2 em diante), acima dos cartões.
- Página **Extrair** (`/extrair`), sozinho e centralizado na área de conteúdo, com a explicação curta do que vai acontecer.
- **Landing** (hero e fim): para visitante, o clique em Extrair leva ao cadastro guardando o link em `sessionStorage` (nunca na URL); depois da verificação, `/extrair` abre com o link preenchido (proposta de design, pergunta J2).

### 5.3 Linha do tempo esperada e o que o dev vê

| Momento | Tempo | O que aparece | Fonte do número |
|---|---|---|---|
| Colar | imediato | Normalização e checagem de formato no navegador | — |
| Extrair → servidor confere (DNS, listas, cota) | alvo < 1 s; rótulo "Conferindo…" só depois de 300 ms | Botão em carregamento | PRD §7 |
| Pedido criado | ≤ 1 s | Navega para `/capturas/[id]` com foco no título | [EX-01] |
| Na fila | variável | "2º na fila" e, se a configuração tiver mediana medida, "costuma começar em cerca de N min" | posição real; mediana medida na F2 (proposta de design: não exibir estimativa até existir medição) |
| Capturar | minutos, teto `{T_max_captura}` (proposta 10 min) | Etapa em `measure`, tempo decorrido em mono "há 2 min 10 s", texto do que está acontecendo | [EX-05], spec §3 |
| Medir | dentro do mesmo teto | Idem | — |
| Captura pronta | — | Painel de conclusão com duas ações e validade "Pronta até 05/12" | [EX-06] |
| Confirmar escrita | imediato | Linha de confirmação de cota na própria tela | [EX-07] |
| Escrever, gerar, guardar | minutos; base medida na F2 | Mesmo padrão de etapa e tempo decorrido | PRD §9.2 |
| Pronto | — | Painel de conclusão com "Copiar prompt de partida" (magenta) e "Abrir o design system" | [PP-01] |

Atualização: o estado é lido do servidor no máximo a cada 5 s [EX-05] (polling ou stream, decisão da Titan). A barra nunca avança sem mudança de estado real (design §8.5).

Texto de espera, sempre visível durante fila e etapas: **"Pode fechar esta aba. O pedido continua e fica em Capturas."** Com EX-12 ligado: "… Aviso por e-mail quando terminar."

### 5.4 Linha de etapas (componente "Linha de fila", design §7, detalhado)

```text
 ✓ capturar   ✓ medir   ● escrever   ○ gerar   ○ guardar
 ▕██████████████████████▍░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░▏
                         ↑ segmento atual com traço de 1 tick (caret)
 Escrevendo o DESIGN.md · há 3 min 40 s
```

- Barra com **5 segmentos iguais**; cheio = etapa concluída (`text`), atual = segmento com hachura parada em `measure` e um traço de 2 px que pisca em `steps(1)` a cada `--tick` (sinal de vida, não de progresso); vazio = `line-2`. Movimento reduzido: sem piscar, a hachura fica.
- Conclusão de etapa: ✓ entra em 1 `--tick` com `--ease-cut` (design §8.5); o segmento enche por `scaleX` em `--dur-panel` `--ease-snap`.
- Etapa com falha: ✕ em `cut` + nome da etapa + motivo em texto.
- Para pedido só de captura, `escrever · gerar · guardar` aparecem em `text-fine` com a legenda "depois da captura".
- Cada etapa é um item de lista (`<ol>`) com texto oculto "concluída", "em andamento", "pendente", "falhou".

---

## 6. Telas públicas

### T01 Entrada mínima · `/` · Visitante · F0 · [LP-01, CT-06]

**Objetivo.** Dizer o que é em uma frase, mostrar a regra "estude, não copie" e levar para a lista de espera (antes do lançamento) ou cadastro (depois).

**Conteúdo, em ordem.** 1. `h1` + lede. 2. CTA. 3. Regra ética em três linhas. 4. O que vem num design system (lista de arquivos, estática). 5. Rodapé.

```text
┌─────────────────────────────────────────────────────────────────────┐
│ (lyssxz)──24px──(Planos · Entrar)──24px──(Entrar na lista)          │
│                                                                     │
│ Todo site vira medida.                                    display   │
│ Cole o link de um site. A Lyssxz captura, mede e escreve            │
│ o design system para você estudar e construir o seu.       lede     │
│                                                                     │
│ ( seu@email.com                         [ Entrar na lista ] )       │
│ ☐ Li e aceito a Política de privacidade                             │
│                                                                     │
│ ─┤ ESTUDE, NÃO COPIE ├──────────────────────────────────────────    │
│ A captura é só sua, nunca tem link público e some em 7 dias.        │
│ Páginas de login, banco e pagamento não são capturadas.             │
│                                                                     │
│ DESIGN.md · tokens.json · tokens.css · tema Tailwind ·              │
│ motion.ts · preview.html · prompt de partida           mono, chips  │
└─────────────────────────────────────────────────────────────────────┘
```

**Estados.** Envio: "Entrando…". Sucesso: o formulário vira "Pronto. Enviamos a confirmação para seu@email.com." E-mail repetido: mesma mensagem [WL-01]. E-mail inválido: "Esse e-mail não parece completo. Confira o @ e o domínio." Sem aceite: "Marque o aceite para entrar na lista." Depois do lançamento: o formulário vira o botão de corte "Começar grátis" → `/cadastro`.

**Acessibilidade.** Skip link; `h1` único; caixa de aceite com rótulo clicável; mensagem de sucesso em `role="status"` e foco movido para ela.

**≤ 600 px.** Barra só marca e ação; campo e botão empilhados (botão 52 px de altura cheia).

### T02 Landing completa · `/` · Visitante · L · [LP-02]

Detalhada na **seção 11**.

### T03 Lista de espera com exemplos e pré-venda · `/lista-de-espera` · Visitante · Portão · [WL-01, WL-02]

**Objetivo.** Provar o valor com três design systems de exemplo e captar e-mail e pré-pagamento.

**Conteúdo, em ordem.** 1. Título e promessa. 2. Três exemplos, cada um com: título pela técnica de motion, preview clicável, trecho do catálogo de animações do nosso `DESIGN.md` ao lado do que "um extrator comum" gera do mesmo site. 3. Preço proposto (papel vegetal). 4. Formulário da lista. 5. Pré-venda com a promessa de reembolso. 6. Perguntas curtas.

```text
┌─────────────────────────────────────────────────────────────────────┐
│ Três sites. Medidos até o movimento.                     statement  │
│ Compare o que a Lyssxz escreve com o que um extrator comum gera.    │
│                                                                     │
│ [1] Cartões que saem do aparelho ao rolar        ← título técnico   │
│ ┌ preview (iframe isolado) ─────────────┐ ┌ lado a lado ──────────┐ │
│ │                                       │ │ LYSSXZ      │ COMUM   │ │
│ │                                       │ │ 12 animações│ 0       │ │
│ │                                       │ │ dur 0.62s   │ —       │ │
│ │                    [Abrir o preview]  │ │ ease expo   │ —       │ │
│ └───────────────────────────────────────┘ └───────────────────────┘ │
│ [2] ... [3] ...                                                     │
│                                                                     │
│ ░░░░░░░░░░░░░░░░ papel vegetal ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│ Preço proposto      R$ {P_plano} /mês      poster                   │
│ Pacote avulso       {N_pacote} design systems por R$ {P_pacote}     │
│ ( seu@email.com  [Entrar na lista] )   [Garantir meu pacote]        │
│ Se não lançarmos até {data}, devolvemos tudo.                       │
└─────────────────────────────────────────────────────────────────────┘
```

**Estados.** Lista: igual T01. "Garantir meu pacote" abre o link de pagamento da Stripe (fora do app [WL-02]); a volta mostra "Pagamento recebido pela Stripe. Seu pacote entra na conta com o mesmo e-mail no lançamento." Preview não carregou: "O exemplo não abriu agora. Tente recarregar." Exemplos seguem regra do catálogo: sem telas, fontes e logo [WL-01].

**Acessibilidade.** Cada comparação é uma tabela de verdade (`<table>` com `<th scope>`), não imagem. Preview com as mesmas regras de T12.

**≤ 600 px.** Exemplo em uma coluna: título, tabela comparativa, preview depois (altura 340 px).

### T04 Cadastro · `/cadastro` · Visitante · F0 · [CT-01, CT-03, CT-06]

**Conteúdo, em ordem.** "Continuar com GitHub" (botão escuro, só texto, sem logo de terceiro (proposta de design)) · divisória "ou" · e-mail · senha (com "Mostrar") e a política de senha visível abaixo · aceite dos termos e da privacidade (links abrem em nova aba) · "Criar conta" (corte) · "Já tem conta? Entrar".

```text
┌───────────────────────────┬─────────────────────────────────────────┐
│ Crie sua conta.           │  (painel de demonstração parado:        │
│                           │   cota medindo um botão,                │
│ [ Continuar com GitHub ]  │   measure-lines no quadro final)        │
│ ────────── ou ──────────  │                                         │
│ E-mail  [              ]  │                                         │
│ Senha   [              ]👁 │                                         │
│ Mínimo de {n} caracteres. │                                         │
│ ☐ Aceito os Termos e a    │                                         │
│   Política de privacidade │                                         │
│ [ Criar conta ]           │                                         │
└───────────────────────────┴─────────────────────────────────────────┘
```

**Estados.**
| Estado | Texto |
|---|---|
| Enviando | "Criando…" |
| Sucesso (novo ou e-mail já cadastrado, mesma resposta) | Tela "Enviamos um link para o seu e-mail." + e-mail em mono + "Reenviar" (habilita depois de 60 s, contador visível) + "Usei o e-mail errado" |
| Sem aceite | "Marque o aceite para criar a conta." |
| Senha fraca | "A senha precisa de {regra}." |
| Cadastro fechado [CT-06] | "O Lyssxz ainda não abriu. Entre na lista de espera." + link |
| GitHub cancelado [CT-03] | Volta para `/entrar` com "Entrada pelo GitHub cancelada. Nenhuma conta foi criada." |
| GitHub sem aceite ainda | Tela curta "Falta um passo" com o aceite e "Continuar" |

**≤ 600 px.** Painel de demonstração some; formulário em coluna única.

### T05 Entrar · `/entrar` · Visitante · F0 · [CT-03, CT-04]

Mesma composição do cadastro: GitHub · e-mail · senha · "Esqueci a senha" · "Entrar" (corte) · "Criar conta".

**Estados.** Errado: "E-mail ou senha não conferem." (não diz qual). Bloqueio por tentativas: "Muitas tentativas. Tente de novo às 14h32." (hora de Brasília, em mono). Sessão terminou: faixa M-G4. Volta de link de verificação já usado: "Seu e-mail já está confirmado. Entre para continuar." Sucesso: biblioteca (ou a rota guardada).

### T06 Verificar e-mail · `/verificar-email` · Visitante com link · F0 · [CT-02]

| Estado | O que aparece |
|---|---|
| Conferindo | "Conferindo o link…" (esqueleto de uma linha) |
| Válido | Redireciona à biblioteca com toast "E-mail confirmado." (ou `/boas-vindas` se opção B, ou `/extrair` se houver link guardado da landing) |
| Vencido ou usado | `h1` "Este link venceu." + "Peça um novo e use em até {validade}." + campo de e-mail + "Enviar link novo" |
| Reenviado | "Enviamos outro link. Ele vale até {hora}." |

### T07 Recuperar senha · `/recuperar-senha` · Visitante · F0 · [CT-04]

Dois passos na mesma rota: (a) pedir: campo de e-mail + "Enviar link"; resposta sempre "Se existir uma conta com esse e-mail, o link chega em instantes. Ele vale {validade} e serve uma vez." (b) com token: "Nova senha" + confirmar + "Salvar senha" → entra e vai à biblioteca com toast "Senha trocada." Token vencido: igual T06 "Este link venceu."

### T08 Termos de uso · `/termos` e T09 Política de privacidade · `/privacidade` · Todos · F0 · [LP-03]

**Composição.** Tela de leitura em papel vegetal (mesmo leitor do `DESIGN.md`, seção 8.3): índice à esquerda (≥ 1100 px), texto até 68 caracteres por linha, data da versão em mono no topo.

**Conteúdo obrigatório no topo, como resumo "Em cinco linhas"** (proposta de design): a captura é privada, expira em `{validade_zip}` dias, nunca tem link público; login, banco e pagamento não são capturados; como pedir remoção (link para T25); a biblioteca é sua e de sua responsabilidade; como apagar a conta.

**Acessibilidade.** Índice é `<nav aria-label="Seções">`; âncoras com foco visível; `h2` por seção.

---

## 7. Telas do app

### T10 Biblioteca · `/biblioteca` · Usuário · F1 · [BI-01, BI-02, BI-03, EX-01, EM-01, BI-08, PL-05]

**Objetivo.** Achar e abrir o que já estudou; começar uma extração nova.

**Conteúdo, em ordem.** 1. `h1` "Biblioteca" + contagem em mono. 2. Campo de URL (F2+). 3. Busca + filtros. 4. Grade de cartões, do mais recente ao mais antigo. 5. Ações secundárias: Enviar arquivos, Novo prompt.

```text
┌─barra─┬─────────────────────────────────────────────────────────────────┐
│       │ Biblioteca  23 itens                    [↑ Enviar] [✎ Prompt]   │
│       │ ( https:// |                                     [ Extrair ] )  │
│       │                                                                 │
│       │ ( ⌕ Buscar por título, etiqueta, categoria ou domínio        )  │
│       │ Tipo: [Todos ▾]  Categoria: [Todas ▾]  Etiqueta: [Todas ▾]      │
│       │                                                                 │
│       │ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐     │
│       │ │ miniatura  │ │ miniatura  │ │ ▓▓▓▓▓ cores│ │ PROMPT     │     │
│       │ │   16:10    │ │   16:10    │ │  sem imagem│ │ "Crie uma  │     │
│       │ ├────────────┤ ├────────────┤ ├────────────┤ │ landing…"  │     │
│       │ │ Rolagem em │ │ Cursor que │ │ Atelier N. │ ├────────────┤     │
│       │ │ camadas    │ │ puxa texto │ │            │ │ Prompt de  │     │
│       │ │ exemplo.com│ │ outro.dev  │ │ envio      │ │ partida    │     │
│       │ │ [3D][scrol]│ │ [cursor]   │ │ ⚠ avisos   │ │ ↳ Rolagem… │     │
│       │ └────────────┘ └────────────┘ └────────────┘ └────────────┘     │
└───────┴─────────────────────────────────────────────────────────────────┘
```

**Cartão de item** (design §7) com regras de conteúdo (proposta de design):
- Miniatura do design system: a primeira imagem citada no `DESIGN.md`, se houver; senão, ou se as imagens foram removidas, uma faixa com as 5 primeiras cores de `tokens.json` (`color.*`) e o nome da fonte em mono. Nunca carrega a fonte do site estudado.
- Miniatura do prompt: as 4 primeiras linhas do texto em mono `text-muted` sobre `surface-2`; o prompt de partida mostra "↳ nome do design system ligado".
- Linha de origem em mono `text-fine`: domínio, ou "envio", ou "catálogo".
- Selos (chips `label` mono): "gerado com avisos", "imagens removidas", "do catálogo".
- O cartão inteiro é um link (`<a>` com o título como nome acessível); etiquetas dentro dele não são interativas.
- Grade: `repeat(auto-fill, minmax(260px, 1fr))` com gap `gs`, sem `max-width` (design §4, "App logado": sem contêiner estreito).

**Estados.**
| Estado | O que aparece |
|---|---|
| Carregando | 8 cartões-esqueleto |
| Vazio, F1 | Ver M-V1: texto da Lyssxz + "Enviar arquivos da skill" (corte) + "Escrever um prompt" |
| Vazio, F2+ | M-V1b: campo de URL em destaque (o Extrair é o corte), atalho para envio abaixo |
| Vazio + boas-vindas pendente (opção B) | Cartão fantasma tracejado "Você tem um design system de boas-vindas. Escolher agora" |
| Busca sem resultado | M-V2: "Nada com 'scroll 3d'." + "Limpar busca" (foco vai para ele) |
| Filtros sem resultado | "Nenhum item com estes filtros." + "Limpar filtros" |
| Pedido em andamento | Faixa fina acima da grade: "1 captura em andamento: exemplo.com · medindo" com link para o pedido (atualiza no ritmo do pedido) |
| Erro ao carregar | M-G1 no lugar da grade; busca continua visível |
| Não verificado | Faixa M-A1; campo de URL e Enviar ficam visíveis, com o aviso ao usar |
| Busca digitando | Resultados atualizam após 250 ms parado; a contagem "4 de 23" é anunciada em `aria-live="polite"` |

**Organizar a partir do cartão** (proposta de design): menu "⋯" no canto do cartão (botão próprio, fora do link) com Renomear, Categoria, Etiquetas, Apagar. Renomear e categoria abrem o mesmo diálogo do item.

**Motion.** Troca de lista ao filtrar com View Transitions em `--dur-base` (design §8.5); hover do cartão: contorno 30% e miniatura sobe 2 px em `--dur-fast`. Movimento reduzido: troca sem transição.

**Acessibilidade.** Busca com `role="search"` e rótulo; filtros são `<select>` nativos ou listbox com teclado; ordem de leitura: título → campo de URL → busca → filtros → grade. Grade como `<ul>` de cartões.

**≤ 600 px.** Uma coluna de cartões (miniatura à esquerda 96 px, texto à direita); filtros num botão "Filtros (2)" que abre folha inferior.

### T11 Item da biblioteca · `/biblioteca/[id]` · Dono · F1 · [BI-07, BI-02, BI-04, BI-05, BI-06, PP-01, EX-06, EX-07, EX-11, RM-02, EM-02]

Detalhada na **seção 8**.

### T12 Preview isolado · `/biblioteca/[id]/preview` (moldura) + origem própria (conteúdo) · Dono · F1 · [EX-11, EM-01]

Detalhado na **seção 8.5**.

### T13 Enviar arquivos da skill · `/biblioteca/enviar` · Usuário · F1 · [EM-01, EM-02, PP-01]

**Objetivo.** Levar para a biblioteca o que a skill gerou na máquina, sem cota.

**Conteúdo, em ordem.** 1. `h1` e a frase "Não conta na cota." 2. Área de envio. 3. Checklist dos arquivos reconhecidos. 4. Título (sugerido), URL de origem (opcional), categoria e etiquetas (opcionais). 5. "Criar item" (corte).

```text
┌───────────────────────────────────────────────────────────────────────┐
│ Enviar arquivos da skill                                              │
│ Mande a pasta design-systems/<marca>-design-system/ em ZIP ou os      │
│ arquivos soltos. Não conta na cota.                                   │
│                                                                       │
│ ┌ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┐       │
│ ┆  Solte os arquivos aqui ou  [ Escolher arquivos ]           ┆       │
│ ┆  Até {50} MB por item. .md .json .css .ts .html imagens .zip┆       │
│ └ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┄ ┘       │
│                                                                       │
│ OBRIGATÓRIOS            OPCIONAIS                                     │
│ ✓ DESIGN.md    34 KB    ✓ tokens.css         ✓ preview.html           │
│ ✓ tokens.json  36 KB    ✓ tailwind-theme.css ✓ assets/ (19 imagens)   │
│                         ✓ motion.ts                                   │
│                                                                       │
│ Título          [ Eight Shot                      ]  ← de meta.name   │
│ Site de origem  ( https:// |                       )  opcional        │
│ Categoria [ Sem categoria ▾ ]   Etiquetas [ + ]                       │
│                                                                       │
│ [ Criar item ]                                                        │
└───────────────────────────────────────────────────────────────────────┘
```

- Marcas de corte nos cantos da área de envio (design §5). Ao arrastar sobre ela: contorno `measure` e texto "Solte para enviar".
- Checagem no navegador antes de enviar (presença, JSON válido com linha, tamanho, tipo); o servidor confere tudo de novo.
- Título sugerido de `tokens.json` → `meta.name` (proposta de design).

**Estados.**
| Estado | Texto |
|---|---|
| Falta obrigatório | "Falta o tokens.json. Ele fica na mesma pasta do DESIGN.md." (botão Criar fica desabilitado com o motivo ao lado) |
| JSON inválido | "O tokens.json não abriu: erro na linha 42." + trecho da linha em mono |
| Acima do limite | "Este envio tem 74 MB. O limite é {50} MB por item. Tire vídeos ou imagens grandes de assets/." |
| Tipo fora da lista | "O arquivo intro.mp4 não é aceito. Aceitamos .md, .json, .css, .ts, .html, imagens e .zip." |
| Enviando | Barra de progresso real por bytes ("12 de 31 MB") com `role="progressbar"` e `aria-valuenow`; "Cancelar envio" |
| Domínio de origem bloqueado | Aviso antes de criar: "Imagens deste domínio não são guardadas a pedido do dono do site." Cria sem `assets/` [EM-02] |
| Sucesso | Vai ao item novo com toast "Item criado. O prompt de partida já está nele." |
| Falha de rede no envio | "O envio parou. Nada foi criado. Tente de novo." + "Tentar de novo" (mantém os arquivos escolhidos) |
| Não verificado | M-A1 no lugar da área de envio |

**Acessibilidade.** A área de soltar não é o único caminho: "Escolher arquivos" é um `<input type="file" multiple>` com rótulo. A checklist é uma lista com estado em texto ("encontrado", "falta"). Erros com `aria-live="assertive"` só quando o envio é bloqueado.

**≤ 600 px.** Área de soltar vira só o botão "Escolher arquivos"; checklist em uma coluna.

### T14 Novo prompt · `/biblioteca/novo-prompt` · Usuário · F1 · [BI-08]

**Conteúdo.** Título (obrigatório) · Texto (área grande em mono, `body` em JetBrains Mono, altura mínima 16 linhas, cresce com o texto) · Categoria · Etiquetas · "Salvar prompt" (corte) · "Cancelar".

**Estados.** Título vazio: "Dê um título ao prompt." Texto vazio: "Escreva ou cole o texto do prompt." Salvando. Sucesso: abre o item do prompt com toast "Salvo." Sair com alterações: diálogo "Sair sem salvar? O texto que você escreveu se perde." (Continuar editando / Sair). Edição de prompt existente: mesma tela dentro do item (T11 variante prompt), "Salvar" substitui a versão anterior [BI-08].

**≤ 600 px.** Campos em coluna; barra de ações fixa no rodapé da tela com "Salvar".

### T15 Extrair · `/extrair` · Usuário · F2 · [EX-01 a EX-04, EX-09, CT-01]

**Objetivo.** Começar uma captura sem distração.

```text
┌─barra─┬─────────────────────────────────────────────────────────────────┐
│       │                                                                 │
│       │ Cole um link. Receba o sistema.                       display   │
│       │                                                                 │
│       │ ( https:// |                                     [ Extrair ] )  │
│       │                                                                 │
│       │ 1 capturar  →  2 medir  →  3 escrever (você decide)    mono     │
│       │ Uma página, desktop e celular. A captura fica pronta em         │
│       │ minutos e vale 7 dias. Restam 18 de 30 capturas deste mês.      │
│       │                                                                 │
│       │ RECENTES                                                        │
│       │ exemplo.com/sobre      pronta até 05/12        [Abrir]          │
│       │ outro.dev              medindo · há 2 min      [Abrir]          │
└───────┴─────────────────────────────────────────────────────────────────┘
```

**Estados do campo e da tela.**
| Estado | O que aparece | Microcopy |
|---|---|---|
| Esquema inválido | Erro no campo, nada criado | M-R1 |
| Endereço interno | Erro no campo | M-R2 |
| Domínio bloqueado | Erro no campo | M-R3 |
| Login, banco, pagamento | Erro no campo | M-R4 |
| URL que não abre (domínio que não resolve) (proposta de design) | Erro no campo | M-R5 |
| Cota de captura esgotada | Bloco no lugar da explicação, com "Ver planos" | M-Q2 |
| Captura repetida pronta | Painel inline abaixo do campo: "Você já tem esta captura, pronta até 05/12." [Abrir a captura] (escuro) [Capturar de novo] (corte, com "usa 1 captura" ao lado) | [EX-01] |
| Não verificado | Campo em `aria-disabled` | M-A1 |
| Sucesso | Navega para T17 | — |

**Acessibilidade.** Erros do campo em `aria-live="assertive"` (o dev precisa saber que nada foi criado); foco permanece no campo com o texto mantido e selecionável.

**≤ 600 px.** Título em `feature`; botão Extrair abaixo do campo, largura cheia.

### T16 Capturas · `/capturas` · Usuário · F2 · [EX-05, EX-06]

**Objetivo.** Ver todos os pedidos e o estado de cada um.

**Conteúdo.** Abas (filtros): Em andamento · Prontas · Com falha · Vencidas · Todas. Lista com divisórias (design §4: app em lista).

```text
┌─barra─┬─────────────────────────────────────────────────────────────────┐
│       │ Capturas                                                        │
│       │ [Em andamento 2] [Prontas 5] [Com falha 1] [Vencidas 9] [Todas] │
│       │ ─────────────────────────────────────────────────────────────── │
│       │ exemplo.com/sobre                                   há 4 min    │
│       │ https://exemplo.com/sobre        ✓ ✓ ● ○ ○  escrevendo          │
│       │ ─────────────────────────────────────────────────────────────── │
│       │ outro.dev                                           há 9 min    │
│       │ https://outro.dev                3º na fila                     │
│       │ ─────────────────────────────────────────────────────────────── │
│       │ loja.exemplo                                        ontem       │
│       │ https://loja.exemplo/inicio      ✕ capturar · site recusou      │
│       │ ─────────────────────────────────────────────────────────────── │
│       │ atelier-norte.exemplo                               26/11       │
│       │ https://atelier-norte.exemplo    captura pronta até 03/12       │
└───────┴─────────────────────────────────────────────────────────────────┘
```

- Cada linha é um link para o pedido. Etapas em miniatura: 5 marcas (✓ ● ○ ✕) com texto da etapa ao lado (nunca só o símbolo).
- Ordem: em andamento primeiro, depois por data.

**Estados.** Vazio: M-V3 + campo de URL. Carregando: 5 linhas-esqueleto. Aba vazia: "Nenhuma captura com falha. Bom sinal." (proposta de design) / "Nada em andamento agora." Atualização: as linhas em andamento atualizam a cada ≤ 5 s; **só** mudanças para pronto, falhou ou bloqueado são anunciadas, numa região `aria-live="polite"` única: "exemplo.com: design system pronto." Sem conexão: M-G2.

**≤ 600 px.** Linha em duas linhas (domínio + estado), URL completa some (fica no pedido).

### T17 Pedido de captura e escrita · `/capturas/[id]` · Dono · F2 · [EX-01 a EX-10, EX-12, PL-02a]

**Objetivo.** Acompanhar a captura e a escrita, e agir no fim.

**Conteúdo, em ordem.** 1. `h1` = domínio; URL completa em mono abaixo; "Pedido de 28/11, 14h05". 2. Linha de etapas (seção 5.4). 3. Painel de estado (muda com o estado). 4. Relatório da captura (recursos recusados, tamanho). 5. Ações secundárias.

```text
┌─barra─┬─────────────────────────────────────────────────────────────────┐
│       │ exemplo.com                                                     │
│       │ https://exemplo.com/sobre · pedido de 28/11, 14h05        mono  │
│       │                                                                 │
│       │ ✓ capturar   ✓ medir   ● escrever   ○ gerar   ○ guardar         │
│       │ ▕█████████████████████▍░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░▏        │
│       │                                                                 │
│       │ ┌ painel de estado (surface-1, marcas de corte) ──────────────┐ │
│       │ │ Escrevendo o DESIGN.md · há 3 min 40 s                       │ │
│       │ │ Lendo a medição: 14 seções, catálogo de animações,          │ │
│       │ │ como reconstruir e como adaptar.                             │ │
│       │ │ Pode fechar esta aba. O pedido continua e fica em Capturas. │ │
│       │ └─────────────────────────────────────────────────────────────┘ │
│       │                                                                 │
│       │ CAPTURA  31 MB · 412 arquivos · pronta até 05/12  [Baixar]      │
│       │ 3 recursos recusados pelo proxy  [ver]                          │
└───────┴─────────────────────────────────────────────────────────────────┘
```

**Painel de estado, por estado** (os textos de recusa e falha estão na seção 10):

| Estado | Linha de etapas | Painel | Ações |
|---|---|---|---|
| `na_fila` (captura) | tudo ○ | "2º na fila." + "Pode fechar esta aba…" (+ estimativa se houver mediana) | "Cancelar pedido" (proposta de design, pergunta J7) |
| `capturando` | ● capturar | "Abrindo a página no desktop e no celular · há 1 min 12 s. Teto de {10} min." | — |
| `medindo` | ✓ ● | "Medindo cores, tipos, espaços e animações · há 40 s." | — |
| `pronto` (captura) | ✓ ✓ ○ ○ ○ | `title` "Captura pronta." + "Pronta até 05/12. Baixe para estudar offline ou peça o design system escrito." | **Escrever o design system** (corte) · Baixar captura (escuro) |
| Confirmação de cota (proposta de design: na própria tela, não diálogo) | igual | "Usa 1 dos seus 10 design systems deste mês." ou "Usa 1 do seu pacote (vence em 12/03/2027)." ou "É o seu design system de boas-vindas. Não desconta nada." | Confirmar (corte) · Agora não |
| Cota de DS esgotada | igual | M-Q3 | Comprar pacote (corte) · Ver planos (escuro, só sem assinatura) |
| Teto do dia, conta grátis | igual | M-T2 | — |
| `na_fila` (escrita) | ✓ ✓ ○ ○ ○ | "1º na fila para escrever." | — |
| Adiado para amanhã | ✓ ✓ ○ ○ ○ + selo "adiado" | M-T1 | — |
| `escrevendo` | ✓ ✓ ● | "Escrevendo o tokens.json e o DESIGN.md · há 3 min 40 s." | — |
| `gerando` | ✓ ✓ ✓ ● | "Gerando tokens.css, tema Tailwind, motion.ts e preview.html." | — |
| `guardando` | ✓ ✓ ✓ ✓ ● | "Guardando na sua biblioteca." | — |
| `pronto` (DS) | ✓ ✓ ✓ ✓ ✓ | `title` "Design system pronto." + "14 seções no DESIGN.md. Usou 1 dos seus 10." | **Copiar prompt de partida** (corte) · Abrir o design system (escuro) |
| Pronto com avisos | idem + selo | "Pronto, com 2 avisos do gerador. Eles estão listados no item." | idem |
| `falhou` | ✕ na etapa | Motivo M-F1 a M-F6 + "Nada foi descontado da sua cota." | Tentar de novo (corte) |
| `bloqueado` | ✕ na etapa | Motivo M-B1 a M-B3 + "Nada foi descontado. O que foi baixado foi descartado." | Voltar para Capturas |
| Captura vencida | ✓ ✓ e selo "vencida" | "Esta captura venceu em 05/12. Capture de novo para escrever o design system." (se já virou DS: "… O design system e as imagens continuam na sua biblioteca.") | Capturar de novo (corte) · Abrir o design system (se existir) |
| Sem conexão | congelada | M-G2 | — |

Regras:
- "Tentar de novo" cria pedido novo e navega para ele [EX-08]; o pedido que falhou continua no histórico.
- Copiar o prompt aqui é o mesmo evento de PP-01 (conta na métrica norte).
- O relatório "recursos recusados" abre uma lista em mono (URL e motivo "endereço interno") [EX-02]. Texto: "A página pediu 3 recursos de endereços internos. Eles foram recusados e a captura seguiu sem eles."

**Motion.** Painel troca de conteúdo com opacidade em `--dur-base`; sem deslocamento. Conclusão (pronto): o painel ganha as marcas de corte em `measure` por 1 `--tick` e volta a `line` (proposta de design: o único "momento" do app). Movimento reduzido: nada além da troca.

**Acessibilidade.**
- Região `aria-live="polite"` dedicada, fora do painel visual, que anuncia: mudança de etapa ("Medindo."), mudança de posição só quando ela muda e no máximo a cada 15 s ("2º na fila."), pronto ("Captura pronta. Botão Escrever o design system disponível."), falha e bloqueio ("Falhou na etapa capturar: o site recusou a captura."). O tempo decorrido **não** é anunciado (`aria-hidden` no contador; há texto estático "em andamento").
- O foco não é movido em mudanças automáticas. Quando o dev clica em "Confirmar", o foco vai para o título do painel.
- Linha de etapas como `<ol>` com estado em texto.

**≤ 600 px.** Etapas em lista vertical (uma por linha, com ✓ e texto) no lugar da barra; ações empilhadas, a de corte primeiro.

### T18 Boas-vindas · `/boas-vindas` · Usuário novo · F4 · [PL-02b]

**Objetivo.** Primeiro valor sem custo de IA: escolher um design system do catálogo.

```text
┌───────────────────────────────────────────────────────────────────────┐
│ Escolha seu primeiro design system.                         statement │
│ É por nossa conta. Ele vai para a sua biblioteca com o prompt pronto. │
│                                                                       │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐                    │
│ │ ▓▓▓▓ cores   │ │ ▓▓▓▓ cores   │ │ ▓▓▓▓ cores   │                    │
│ │ Rolagem em   │ │ Texto que    │ │ Cursor com   │                    │
│ │ camadas      │ │ se monta     │ │ ímã          │                    │
│ │ 12 animações │ │ 8 animações  │ │ 5 animações  │                    │
│ │ [Ver preview]│ │ [Ver preview]│ │ [Ver preview]│                    │
│ │ ( ) Este     │ │ ( ) Este     │ │ ( ) Este     │                    │
│ └──────────────┘ └──────────────┘ └──────────────┘                    │
│                                                                       │
│ [ Levar para a biblioteca ]            Escolher depois                │
└───────────────────────────────────────────────────────────────────────┘
```

- Escolha por grupo de rádio (um item só); "Levar para a biblioteca" (corte) habilita depois da escolha.
- "Escolher depois" (proposta de design, pergunta J6) vai à biblioteca e deixa o cartão fantasma de T10.
- Sucesso: abre o item copiado com toast "Está na sua biblioteca."

**Estados.** Carregando: 3 cartões-esqueleto. Sem itens de boas-vindas publicados (falha de configuração): pula a tela e vai à biblioteca. Já escolheu: a rota redireciona à biblioteca [PL-02b]. Erro ao copiar: "Não deu para copiar agora. Tente de novo."

### T19 Planos · `/planos` · Todos · F3 · [PL-01, PL-03, PL-04]

**Composição.** Página inteira em **papel vegetal** (design §2 e §7 "Plano"). Três planos lado a lado: Grátis · Pago · Pacote avulso. Abaixo, a tabela "O que cada um inclui" e as regras de cota em linguagem simples.

```text
░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ papel vegetal ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
  Pague pelo que mede.                                         statement
  ┌ Grátis ─────────┐ ┌ Pago ────────────────┐ ┌ Pacote avulso ────────┐
  │ R$ 0            │ │ R$ {P_plano}   poster│ │ R$ {P_pacote}         │
  │ {C_grátis} capt.│ │ /mês                 │ │ {N_pacote} design     │
  │ 1 DS de boas-   │ │ {L_plano} DS por mês │ │ systems, valem 12     │
  │ vindas          │ │ {C_plano} capturas   │ │ meses                 │
  │ Biblioteca e    │ │ Catálogo completo    │ │ Funciona com qualquer │
  │ envio da skill  │ │                      │ │ plano                 │
  │ [Plano atual]   │ │ [ Assinar ] (corte)  │ │ [Comprar pacote]      │
  └─────────────────┘ └──────────────────────┘ └───────────────────────┘
  Falhou? Não desconta. · Cota do plano antes do pacote. · Sobra não acumula.
```

- Um só botão de corte: "Assinar" para quem não assina; para assinante, o corte passa a "Comprar pacote" e o plano pago mostra "Seu plano · Gerenciar assinatura" (escuro).
- Visitante: botões levam ao cadastro com a escolha guardada.
- Sem assinatura (portão H1 falhou): só Grátis e Pacote [PL-01].

**Estados.** Indo ao checkout: botão "Abrindo a Stripe…". Não verificado: M-A1. Assinatura cancelando: "Ativo até 12/12. Depois volta ao grátis, sem perder itens." Cobrança falhou: faixa "A Stripe não conseguiu cobrar a renovação. Atualize o cartão em Gerenciar assinatura."

**Acessibilidade.** Foco em tinta no papel (design §10). Preço lido como texto inteiro ("49 reais por mês"), com `aria-label` no grupo. Planos são `<section>` com `h2`.

**≤ 600 px.** Planos empilhados na ordem Pago, Pacote, Grátis (o que se vende primeiro) (proposta de design); poster em `display`.

### T20 Retorno do checkout · `/planos/confirmando` · Usuário · F3 · [PL-03, PL-04]

| Estado | O que aparece |
|---|---|
| Aguardando webhook | `h1` "Confirmando seu pagamento." + "A Stripe avisa em alguns segundos. Não precisa recarregar." + linha de cota animada (measure-lines em 2 ticks, repetida). Lê o estado a cada 3 s (proposta de design) |
| Confirmado: plano | "Plano ativo. Você tem {L_plano} design systems e {C_plano} capturas até 28/12." + "Ir para a biblioteca" (corte) |
| Confirmado: pacote | "Pacote creditado: +{N_pacote}. Vale até 28/11/2027." |
| Passou de 60 s | "A Stripe ainda não confirmou. Isso pode levar alguns minutos. Seu plano aparece em Conta assim que ela avisar." + "Ir para Conta" |
| Desistiu no checkout | "Nada mudou na sua conta." + "Voltar aos planos" |

Acessibilidade: o estado é anunciado em `aria-live="polite"`; a animação para com movimento reduzido.

### T21 Conta · `/conta` · Usuário · F0 (dados), F3 (plano e uso) · [PL-05, PL-06, EX-12, CT-04, CT-05]

**Conteúdo, em ordem.** 1. Uso e saldo (F3), o que o dev mais consulta. 2. Plano. 3. Dados (e-mail, nome opcional, entrada por GitHub ligada ou não, trocar senha). 4. Avisos por e-mail (EX-12). 5. Sair. 6. Zona de perigo: Apagar conta.

```text
  Conta
  USO DESTE MÊS                              renova em 01/12
  Design systems   3 de 10   ▕███░░░░░░░▏
  Capturas        12 de 30   ▕████░░░░░░▏
  Pacotes          2 restantes · vencem em 12/03/2027
                   5 restantes · vencem em 20/09/2027
  PLANO            Pago · R$ {P_plano}/mês · ativo até 28/12
                   [ Gerenciar assinatura ]   ← portal da Stripe
  DADOS            jean@exemplo.com · GitHub ligado
                   [ Trocar senha ]
  AVISOS           ☑ E-mail quando um pedido terminar
  ─────────────────────────────────────────────
  Apagar conta     Apaga a biblioteca, os pedidos e os arquivos.  [Apagar conta]
```

- Barras de uso: `scaleX` ligado ao valor real; acima de 80% o texto vira "Restam 2" com ícone; nunca só a cor.
- "Apagar conta" é link-botão escuro que leva a T22, não abre diálogo aqui.

**Estados.** Carregando, erro, salvando preferência (toast "Salvo."), portal da Stripe abrindo ("Abrindo a Stripe…").

### T22 Apagar conta · `/conta/apagar` · Usuário · L · [CT-05]

```text
  Apagar a sua conta
  Isto apaga para sempre:
  · 23 itens da biblioteca e 41 arquivos
  · 6 pedidos e as capturas guardadas
  · seus dados de acesso
  Sua assinatura é cancelada agora, sem reembolso do período em curso.
  Ficam só os registros de pagamento que a lei obriga a guardar.

  Para confirmar, digite seu e-mail:  [                         ]
  [ Apagar minha conta ]  (corte, habilita quando o e-mail confere)   Cancelar
```

**Estados.** E-mail diferente: botão desabilitado com "O e-mail não confere." Apagando: "Apagando…" (sem cancelar a partir daqui). Sucesso: sai da sessão e mostra página pública "Sua conta foi apagada. Mandamos a confirmação para jean@exemplo.com." Erro: M-G1 e nada é apagado.

**Acessibilidade.** Lista de consequências antes do campo, lida em ordem; o botão diz o que faz ("Apagar minha conta"), não "Confirmar".

### T23 Catálogo · `/catalogo` · Usuário; visitante só vê · F4 · [CA-01, CA-03]

```text
┌─barra─┬─────────────────────────────────────────────────────────────────┐
│       │ Catálogo                                                        │
│       │ Design systems e prompts prontos, explicados pela técnica.      │
│       │ Nível: [Todos][Grátis][Plano pago]   Tipo: [Todos][DS][Prompt]  │
│       │ ┌────────────┐ ┌────────────┐ ┌────────────┐                    │
│       │ │ ▓▓▓▓ cores │ │ ▓▓▓▓ cores │ │ PROMPT     │                    │
│       │ │ MOTION     │ │ MOTION     │ │            │                    │
│       │ │ Rolagem em │ │ Texto que  │ │ Landing de │                    │
│       │ │ camadas    │ │ se monta   │ │ produto    │                    │
│       │ │ GRÁTIS     │ │ PLANO PAGO │ │ GRÁTIS     │                    │
│       │ └────────────┘ └────────────┘ └────────────┘                    │
└───────┴─────────────────────────────────────────────────────────────────┘
```

- Cartão do catálogo nunca tem imagem (regra do Jean): miniatura é a faixa de cores de `tokens.json` + a técnica de motion em `label` mono.
- Visitante: mesma tela dentro do layout público (barra da landing), sem barra lateral.

**Estados.** Vazio (antes da F4 ter itens): "O catálogo abre em breve." Filtro vazio: "Nenhum item neste filtro." Carregando, erro.

### T24 Item do catálogo · `/catalogo/[id]` · Usuário; visitante só vê · F4 · [CA-01 a CA-03, CT-01]

Mesmo leitor do item (seção 8) sem imagens, com aside reduzido: técnica, nível, etiquetas, tokens principais e a ação **Copiar para a minha biblioteca** (corte). Sem downloads aqui (proposta de design: o download vem depois da cópia, que é o que dá o prompt de partida).

| Estado | Ação / texto |
|---|---|
| Grátis, verificado | "Copiar para a minha biblioteca" → toast "Está na sua biblioteca." + link "Abrir a cópia" |
| Já copiado | Botão vira "Já está na sua biblioteca · Abrir" (escuro) [CA-02] |
| Pago sem plano | "Este item é do plano pago." + "Ver planos" (corte) [CA-03] |
| Visitante | "Crie uma conta para copiar." → cadastro com a volta guardada |
| Não verificado | M-A1 |
| Copiando | "Copiando…" |

### T25 Pedido de remoção · `/remocao` · Todos, sem conta · F4 · [RM-01]

**Composição.** Página de leitura em tinta, com formulário curto. Tom sério e sem atrito.

```text
  Pedido de remoção
  Seu site foi capturado aqui e você quer que ele saia? Conte qual é.
  Quando aprovamos: o site sai do catálogo, novas capturas dele são
  recusadas e as capturas e imagens guardadas são apagadas de todas
  as contas.

  Domínio            ( https:// |                        )
  Seu e-mail         [                                    ]
  Relação com o site ( ) Sou o dono  ( ) Trabalho para o dono
                     ( ) Represento o dono legalmente  ( ) Outra
  O que aconteceu    [                                    ]
  ☐ Li a Política de privacidade
  [ Enviar pedido ]
```

**Estados.** Campo faltando: aponta o campo [RM-01]. Domínio inválido: "Escreva só o domínio, como exemplo.com.br." Limite por IP: "Recebemos muitos pedidos deste endereço. Tente de novo em uma hora." Sucesso: "Pedido nº 0042 registrado. Mandamos a confirmação para seu@email.com. Respondemos em até {prazo_remoção} dias." (número em mono).

---

## 8. Item da biblioteca em detalhe (T11 e T12)

### 8.1 Composição (≥ 1100 px)

Layout assimétrico: leitura larga à esquerda sangrando até a borda direita da área de conteúdo, aside fixo de 360 px à direita (proposta de design, alinhada ao "grid com tensão" do design §4).

```text
┌─barra─┬──────────────────────────────────────────────┬──────────────────────┐
│       │ ← Biblioteca                                 │                      │
│       │ Rolagem em camadas                  [✎][⋯]   │ [Copiar prompt de    │
│       │ exemplo.com · design system · 28/11   mono   │  partida ] (corte)   │
│       │ [3D] [scroll] [+ etiqueta]   Categoria: Hero │ [Baixar tudo] [▶ Pre-│
│       │ ⚠ Gerado com 2 avisos [ver]                  │  view]   (escuros)   │
│       │──────────────────────────────────────────────│──────────────────────│
│       │░░░░░░░░░░░░░░ papel vegetal ░░░░░░░░░░░░░░░░░│ PROMPT DE PARTIDA    │
│       │░ ÍNDICE      │ Rolagem em camadas — design   │ Estude o design      │
│       │░ 0 Ficha     │ system                        │ system em ./design-  │
│       │░ 1 Marca     │                               │ system e monte uma…  │
│       │░ 2 Cor  ←    │ 2. Cor                        │ [Abrir o prompt]     │
│       │░ 3 Tipogr.   │ | token | valor | papel |     │──────────────────────│
│       │░ 4 Layout    │ | bg    |#0B0B0D| fundo |     │ TOKENS               │
│       │░ …           │                               │ ● bg      #0B0B0D  ⧉ │
│       │░ 8 Motion    │ ```css                        │ ● accent  #E8503A  ⧉ │
│       │░ …           │ --dur: 0.62s;      [Copiar]   │ ◜ radius  20px     ⧉ │
│       │░ 13 Medido × │ ```                           │ ∿ ease    expo.out ⧉ │
│       │░   interpr.  │                               │ [Ver todos os 86]    │
│       │░             │                               │──────────────────────│
│       │░             │                               │ ARQUIVOS             │
│       │░             │                               │ DESIGN.md   34 KB  ↓ │
│       │░             │                               │ tokens.json 36 KB  ↓ │
│       │░             │                               │ tokens.css  14 KB  ↓ │
│       │░             │                               │ tailwind…    3 KB  ↓ │
│       │░             │                               │ motion.ts    1 KB  ↓ │
│       │░             │                               │ preview.html 60 KB ↓ │
│       │░             │                               │ assets/ 19 imagens ↓ │
│       │░             │                               │──────────────────────│
│       │░             │                               │ CAPTURA DE ORIGEM    │
│       │░             │                               │ Pronta até 05/12     │
│       │░             │                               │ faltam 7 dias        │
│       │░             │                               │ [Baixar captura]     │
│       │░             │                               │ O ZIP é apagado em   │
│       │░             │                               │ 7 dias. O design     │
│       │░             │                               │ system fica.         │
└───────┴──────────────────────────────────────────────┴──────────────────────┘
```

Ordem de leitura (DOM): título e metadados → ações (Copiar prompt, Baixar tudo, Preview) → aside (prompt, tokens, arquivos, captura) → leitor. Visualmente o aside fica à direita, mas no DOM ele vem antes do leitor para que teclado e leitor de tela cheguem às ações da métrica norte primeiro (proposta de design). O aside rola junto da página (sem `position: sticky` no aside inteiro; só o bloco de ações fica `sticky` no topo do aside).

### 8.2 Cabeçalho do item

- `h1` título; botão "Renomear" (lápis, `aria-label="Renomear"`) troca o título por campo inline com "Salvar" e "Cancelar"; vazio não salva: "O título não pode ficar vazio." [BI-04]
- Metadados em mono `text-fine`: origem (domínio com link externo `rel="noopener noreferrer"`, ou "envio", ou "catálogo"), tipo, data.
- Categoria: combobox com "Criar categoria 'X'" no fim da lista [BI-02]. Etiquetas: campo de chips com sugestões das que o dev já usa, sem diferenciar maiúsculas; Enter ou vírgula cria; Backspace no vazio remove a última (com anúncio "etiqueta 3d removida").
- Selos: "Gerado com avisos" abre a lista de avisos do `ds_build.py` em mono [EX-07]; "Imagens removidas a pedido do dono do site" [RM-02]; "Imagens deste domínio não são guardadas a pedido do dono do site" [EM-02]; "Copiado do catálogo".
- Menu ⋯: Baixar um arquivo, Apagar.

### 8.3 Leitor do DESIGN.md (papel vegetal)

- Fundo `paper`, texto `bg` (16,6:1), apoio `paper-muted`. Largura do texto: até 72 caracteres (`max-width: 72ch`) para prosa; **tabelas e blocos de código podem sangrar** até a borda direita do papel com rolagem horizontal própria (`overflow-x: auto`, foco por teclado com `tabindex="0"` e rótulo "Tabela: …").
- Tipografia: títulos em Schibsted (escala `title`/`feature`), corpo `body`, código e valores em JetBrains Mono `measure`. **Ciano nunca no papel** (1,44:1): valores medidos ficam em tinta, sobre um fundo de código `paper-2` (proposta de token, seção 15).
- Blocos de código com botão "Copiar" (escuro do papel: `rgba(11,11,13,.08)`), toast "Copiado".
- Índice das 14 seções à esquerda (≥ 1100 px), gerado dos `##` do documento; marca a seção visível por IntersectionObserver (sem rolagem suave forçada; o salto de âncora respeita `scroll-behavior: auto` com movimento reduzido). Abaixo de 1100 px vira um seletor "Ir para a seção" no topo do papel.
- A seção 13 "Medido × lido × interpretado" ganha um realce: no índice, um rótulo "o que é medição e o que é leitura" (proposta de design, princípio 2 do produto).
- Imagens: só as do próprio item, por link assinado; carregam com `loading="lazy"` e `alt` do markdown (se vazio, `alt=""` e legenda abaixo com o nome do arquivo). Imagem removida: quadro com marcas de corte e o texto "Imagem removida a pedido do dono do site."
- Sanitização (EX-11, ameaças B4): sem HTML cru, links externos com ícone ↗ e `rel="noopener noreferrer nofollow ugc"`, imagens remotas viram texto do link.
- Estados: carregando (esqueleto de parágrafos no papel), erro ("O DESIGN.md não abriu. Baixe o arquivo e leia no editor." + Baixar), documento sem as 14 seções (envio manual): mostra o que existe, sem erro.

### 8.4 Tokens copiáveis

- Lista no aside com os **principais** (proposta de design): cores (`color.*`, até 6), raio (`radius.*`, até 2), curvas (`motion.ease.*`, até 2), duração principal. Componente Token do design §7: amostra de 12 px + nome + valor em mono.
- Cada token é um `<button>` com `aria-label="Copiar bg, #0B0B0D"`. Clique copia **o valor**; toast "Copiado: #0B0B0D". (Proposta de design: copiar token não conta como aproveitamento; pergunta J3.)
- "Ver todos os 86" abre um painel lateral (`--dur-panel`, `--ease-snap`, a partir de `translateX(16px)`) com os grupos de `tokens.json` (cor, tipo, espaço, raio, sombra, motion, breakpoint), cada grupo com "Copiar como CSS" (copia o trecho correspondente de `tokens.css`).
- Grupo ausente no `tokens.json`: o grupo não aparece (sem rótulo vazio), igual à regra do prompt [PP-01].
- Amostra de cor sempre com o valor em texto ao lado (informação nunca só por cor). Amostra de curva: um traço SVG estático da curva; de raio: canto desenhado.

### 8.5 Preview isolado (T12)

Moldura do app em `/biblioteca/[id]/preview`; o conteúdo vem de uma **origem própria de preview** (ameaças B5), carregado num `iframe`:

```html
<iframe src="https://<origem-de-preview>/p/<token-assinado>"
        sandbox="allow-scripts"
        referrerpolicy="no-referrer"
        loading="lazy"
        title="Preview do design system Rolagem em camadas"></iframe>
```

- **Sem** `allow-same-origin`, `allow-top-navigation`, `allow-forms`, `allow-popups` (EX-11, ameaças B5). A rota de preview responde com o cabeçalho `Content-Security-Policy: sandbox allow-scripts; …` definido pela Sentinel, então abrir o endereço direto também não dá acesso ao app.

```text
┌─barra─┬─────────────────────────────────────────────────────────────────┐
│       │ ← Rolagem em camadas · Preview                                  │
│       │ [Desktop 1440] [Celular 390]   [↻ Recarregar]  [Tela cheia]     │
│       │ O preview roda isolado da sua conta.              text-fine     │
│       │ ┌ marcas de corte ─────────────────────────────────────────────┐│
│       │ │                                                              ││
│       │ │                    iframe (largura escolhida,                ││
│       │ │                    centralizado, escala para caber)          ││
│       │ │                                                              ││
│       │ └──────────────────────────────────────────────────────────────┘│
│       │ [Pular o preview]   ↓ Baixar preview.html                        │
└───────┴─────────────────────────────────────────────────────────────────┘
```

- Larguras: Desktop renderiza o iframe em 1440 px e escala com `transform: scale()` para caber; Celular renderiza em 390 px sem escala. Cota em `measure` acima do quadro mostra a largura real ("1440px · 62%"), usando o componente Cota (proposta de design).
- "Tela cheia": Fullscreen API no quadro; Esc sai.
- Estados: carregando (quadro `surface-2` com "Abrindo o preview…"; o iframe dispara `load`), demorou mais de 10 s ("O preview está demorando. Recarregue ou baixe o arquivo."), erro ou item sem `preview.html` (a ação "Preview" não aparece no item; rota direta mostra "Este item não tem preview.html.").
- Acessibilidade: link "Pular o preview" antes e depois do iframe (o conteúdo de dentro pode prender o Tab); `title` descritivo; o preview herda `prefers-reduced-motion` do sistema; aviso "O preview pode ter animações em loop. Use Esc ou Pular o preview para sair."
- ≤ 600 px: só a largura Celular; quadro em largura cheia, altura 70vh.

### 8.6 Downloads

- "Baixar tudo" (escuro, no topo): "Preparando o ZIP…" enquanto o servidor monta, depois o download começa por link assinado de `{validade_link}`. Não inclui o ZIP da captura [BI-05].
- Linha de arquivo: nome em mono, tamanho, botão ↓ com `aria-label="Baixar tokens.css, 14 KB"`. `assets/` baixa como ZIP da pasta.
- Link assinado vencido (alguém abriu depois): página "Este link de download venceu. Volte ao item e baixe de novo." [EX-06].
- Erro: toast persistente (não some sozinho) "O download não começou. Tente de novo." com "Tentar de novo".

### 8.7 Prompt de partida no item

- Bloco no aside com as 3 primeiras linhas em mono e "Abrir o prompt". O botão de corte do topo ("Copiar prompt de partida") copia o texto inteiro; o rótulo vira "Copiado" com ✓ por 2 s (o botão mantém a largura) e o toast confirma [PP-01].
- Se a área de transferência falhar (permissão do navegador): abre o prompt com o texto selecionado e a dica "Use Ctrl+C para copiar."

### 8.8 Captura de origem e o aviso dos 7 dias

| Situação | Bloco "Captura de origem" |
|---|---|
| Válida, ≥ 3 dias | "Pronta até 05/12 · faltam 7 dias" + "Baixar captura" + nota "O ZIP é apagado em 7 dias. O design system fica." |
| Válida, < 3 dias (proposta de design) | Mesma, com "faltam 2 dias" em `text` e ícone de aviso |
| Vencida | "Esta captura venceu em 05/12. O design system e as imagens continuam na sua biblioteca." [EX-06] |
| Item de envio ou catálogo | Bloco não aparece |
| Imagens removidas por remoção | "A captura e as imagens deste site foram removidas a pedido do dono." |

### 8.9 Apagar o item

Menu ⋯ → Apagar → diálogo destrutivo (4.2):

> **Apagar "Rolagem em camadas"?**
> Isso não pode ser desfeito. Os 7 arquivos saem do armazenamento e o prompt de partida ligado é apagado junto.
> [Cancelar] [Apagar]

Para item do catálogo: acrescenta "O item continua no catálogo." [BI-06]. Sucesso: volta à biblioteca com toast "Apagado." Erro: M-G1, nada apagado.

### 8.10 Variante: item do tipo prompt

`h1` título · texto em mono no papel vegetal · **Copiar** (corte) · Editar (escuro) · categoria e etiquetas · se for prompt de partida: "Ligado a: Rolagem em camadas" com link, e o aviso de que apagar o design system apaga este prompt [BI-07, BI-08].

### 8.11 Item ≤ 600 px

Ordem vertical: título e metadados → botão de corte largura cheia → linha com Baixar tudo e Preview → acordeões fechados "Prompt de partida", "Tokens (86)", "Arquivos (7)", "Captura de origem" (aberto se vencer em < 3 dias) → seletor "Ir para a seção" → leitor no papel com margem de 16 px.

---

## 9. Administração (T26 a T32) · Admin · para os outros, 404

Mesma moldura do app; seção "Administração" na barra lateral. Densidade alta, tabelas com divisórias `line-2`, números em mono. Sem botão de corte nas listas; o corte aparece só na ação de decisão de cada tela de detalhe. Desktop é o foco; ≤ 600 px é só leitura, com linhas empilhadas (proposta de design, pergunta J10).

### T26 Painel do dia · `/admin` · F2 (mínimo), F4

```text
  Hoje, 28/11                                          atualizado há 4 s
  FILA AGORA     FALHAS HOJE     GASTO DE IA           REMOÇÕES
  3 pedidos      2 falhas        US$ 4,12 de 20,00     1 aberta
  1 rodando      1 bloqueio      ▕████░░░░░░▏ 21%      0 atrasadas
  [Ver fila]     [Ver falhas]    [Ver gasto]           [Ver remoções]
  ─── MARGEM DO MÊS ──────────────────────────────────────────────
  Custo de IA ÷ receita   18%   (alerta acima de 30%)
```

Estados: teto atingido (faixa no topo: "Teto do dia atingido às 16h20. 4 pedidos adiados, 1 grátis recusado."); margem acima de 30% (número com ícone de aviso e texto "acima do limite"); sem dados de receita ainda (F2): bloco "Margem aparece na F3".

### T27 Fila · `/admin/fila` · F2 · [AD-01]

Tabela: conta (e-mail parcial `je***@exemplo.com`, proposta de design para não expor e-mail na tela inteira) · URL (mono, cortada com reticências e completa no `title`) · tipo · estado · etapa · tempo na etapa · posição. Atualiza ≤ 5 s; linha que muda pisca o fundo em `rgba(79,216,230,.08)` por 1 `--tick` (sem isso com movimento reduzido). Vazio: "Fila vazia."

### T28 Falhas e bloqueios · `/admin/falhas` · F2 · [AD-02, EX-04]

Filtros: motivo, dia, tipo (falhou / bloqueado). Linha: data, conta, URL, etapa, motivo, custo gasto (centavos de dólar em mono), tentativas; abre detalhe com a mensagem técnica em bloco mono e o atalho "Adicionar domínio às listas" (leva a T32 preenchido). Vazio: "Nenhuma falha neste filtro."

### T29 Gasto e margem · `/admin/gasto` · F2 (registro), F3 · [AD-03]

Blocos: gasto de hoje vs teto (barra) · pedidos adiados · custo médio por design system (7 e 30 dias) por modelo e esforço (tabela) · margem do mês por plano e total (tabela, alerta > 30%). Valores em US$ e R$ (câmbio da configuração mostrado ao lado, em mono). Gráficos: só barras simples horizontais; tabela sempre presente como alternativa acessível.

### T30 Catálogo e publicação · `/admin/catalogo` · F4 · [CA-04, CA-05]

Lista de publicados (título, nível, cópias, data, "Remover"). "Publicar item" → passo 1: escolher item da própria biblioteca (busca) → passo 2: nível (Grátis / Plano pago) e marcar "de boas-vindas" → passo 3: prévia:

```text
  Prévia de publicação: Rolagem em camadas
  SAI DO ITEM   19 imagens · 2 fontes · 1 logo
  ⚠ Título com nome de marca: "exemplo"            [Editar título]
  CITAÇÕES A REVISAR (4)
  · §1 Marca: "![Hero](assets/hero.jpg)"            [Ver no texto]
  · §7 Componentes: "veja o botão em assets/…"      [Ver no texto]
  [ Publicar ] (corte)   Voltar
```

Remover: diálogo "Tirar 'X' do catálogo? As 14 cópias nas bibliotecas continuam." Estados: publicando, publicado (toast), erro.

### T31 Pedidos de remoção · `/admin/remocoes` · F4 · [RM-02, AD-05]

Lista: nº, domínio, data, relação, estado (aberto / aprovado / recusado), atrasado (selo, passou de `{prazo_remoção}`). Detalhe: dados do pedido, o que existe daquele domínio ("3 itens no catálogo · 12 ZIPs · 9 pastas de imagens em 7 contas"), ações **Aprovar** (corte) e Recusar (escuro, pede motivo). Aprovar abre diálogo destrutivo listando as consequências com os números e "Isso não pode ser desfeito." Depois: "Feito. 3 itens tirados do catálogo, 12 ZIPs e 9 pastas apagados. E-mail enviado ao solicitante."

### T32 Domínios bloqueados e sensíveis · `/admin/dominios` · F4 · [AD-06]

Duas abas: **Bloqueados** (domínio, motivo, origem: remoção nº ou manual, data) e **Sensíveis** (domínios de banco, login e pagamento; padrões de caminho como `/login`, `/checkout`). Campo de adicionar com validação ("Escreva só o domínio, sem https://."), remover com diálogo simples. Nota fixa: "Vale para o próximo pedido, sem deploy."

---

## 10. Microcopy

### 10.1 Regras de voz (design §1, detalhadas)

- Frases curtas. Número com unidade, em mono quando é medida (`14 seções`, `há 3 min 40 s`, `05/12`).
- Sem exclamação, sem "ops", sem "revolucione", sem emoji.
- Erro = o que houve + o que fazer. Nunca culpa o dev.
- **(proposta de design, pergunta J1)** A Lyssxz fala em primeira pessoa só quando está trabalhando ou recebendo o dev (estados vazios, espera, pronto). Regras, recusas e erros ficam impessoais, para a recusa não soar pessoal.
- Datas em `DD/MM` (com ano só quando não é o ano corrente), horas em `14h05`, fuso de Brasília.
- Verbos nos botões, com o objeto quando cabe: "Copiar prompt de partida", "Baixar captura", nunca "OK" ou "Confirmar" sozinhos em ação destrutiva.

### 10.2 Glossário (proposta de design)

| Use | Não use |
|---|---|
| captura | clone, cópia do site, scraping |
| design system | DS (na interface) |
| escrever o design system | gerar com IA, processar |
| pedido | job, tarefa |
| biblioteca | coleção, workspace |
| prompt de partida | prompt inicial, template |
| cota | créditos, tokens |

### 10.3 Títulos e botões principais

| Lugar | Título | Botão de corte | Outros |
|---|---|---|---|
| Biblioteca | Biblioteca | Extrair | Enviar arquivos · Novo prompt |
| Extrair | Cole um link. Receba o sistema. | Extrair | — |
| Pedido pronto (captura) | Captura pronta. | Escrever o design system | Baixar captura |
| Pedido pronto (DS) | Design system pronto. | Copiar prompt de partida | Abrir o design system |
| Item DS | {título} | Copiar prompt de partida | Baixar tudo · Preview |
| Enviar | Enviar arquivos da skill | Criar item | Escolher arquivos |
| Catálogo item | {título} | Copiar para a minha biblioteca | — |
| Planos | Pague pelo que mede. | Assinar | Comprar pacote |

### 10.4 Estados vazios

| ID | Onde | Texto |
|---|---|---|
| M-V1 | Biblioteca vazia, F1 | **Nada medido ainda.** Mande o que a skill gerou na sua máquina ou escreva um prompt. Eu organizo tudo aqui. [Enviar arquivos da skill] [Escrever um prompt] |
| M-V1b | Biblioteca vazia, F2+ | **Nada medido ainda.** Cole o link de um site que você admira. Eu capturo, meço e escrevo o design system para você estudar. (campo de URL) · Já usa a skill? [Enviar arquivos] |
| M-V2 | Busca sem resultado | Nada com "{termo}". [Limpar busca] |
| M-V3 | Capturas vazia | **Nenhuma captura ainda.** Cada link que você colar aparece aqui, com a etapa em que está. (campo de URL) |
| M-V4 | Catálogo sem itens | O catálogo abre em breve. |

### 10.5 Recusas da URL (nenhum pedido criado, nada desconta)

| ID | Motivo | Texto |
|---|---|---|
| M-R1 | Esquema | Só endereços http e https. Cole o link como aparece no navegador. |
| M-R2 | Endereço interno [EX-02] | Esse endereço não é público. Cole o link de um site aberto na internet. |
| M-R3 | Domínio bloqueado [EX-03] | O dono deste site pediu para ele não ser capturado aqui. |
| M-R4 | Login, banco, pagamento [EX-04] | Páginas de banco, login e pagamento não são capturadas. Cole a página inicial ou outra página aberta do site. |
| M-R5 | Domínio não resolve (proposta de design) | Não achei esse site. Confira se o endereço está certo. |

### 10.6 Bloqueios no meio do pedido (nada desconta, arquivos descartados)

| ID | Motivo | Texto |
|---|---|---|
| M-B1 | Redirecionamento para endereço interno | Bloqueado: a página redirecionou para um endereço interno. O que foi baixado foi descartado. |
| M-B2 | Página sensível (senha ou cartão) | Bloqueado: a página tem campo de senha ou de cartão. Páginas assim não são capturadas. Tente outra página do site. |
| M-B3 | Domínio bloqueado enquanto esperava | Bloqueado: o dono deste site pediu para ele não ser capturado enquanto o pedido esperava. |

### 10.7 Falhas (nada desconta; "Tentar de novo" cria pedido novo)

| ID | Motivo [EX-08] | Texto |
|---|---|---|
| M-F1 | Site recusou | Falhou em capturar: o site recusou a captura. Alguns sites bloqueiam navegadores automáticos. |
| M-F2 | Tempo esgotado | Falhou em {etapa}: passou de {10} min. Sites muito pesados às vezes não cabem. |
| M-F3 | Tamanho máximo | Falhou em capturar: a página passou de {300} MB. |
| M-F4 | Erro na escrita | Falhou em escrever: o modelo não terminou o DESIGN.md depois de {n} tentativas. |
| M-F5 | Erro ao gerar | Falhou em gerar: os arquivos de tokens não saíram. |
| M-F6 | Erro ao salvar | Falhou em guardar: não deu para salvar na biblioteca. |
| M-F7 | Limite do dia, conta grátis | Falhou: a Lyssxz atingiu o limite de hoje. Tente amanhã. |

Todas seguidas de: **"Nada foi descontado da sua cota."**

### 10.8 Cota e teto

| ID | Situação | Texto |
|---|---|---|
| M-Q1 | Cota > 80% (barra lateral) | Restam 2 de 10 design systems deste mês. |
| M-Q2 | Capturas esgotadas [EX-09] | Suas 30 capturas deste mês acabaram. Renova em 01/12. [Ver planos] |
| M-Q3 | Design systems esgotados [EX-09] | Seus 10 design systems deste mês acabaram. Renova em 01/12. [Comprar pacote] [Ver planos] |
| M-Q4 | Confirmação (plano) [EX-07] | Usa 1 dos seus 10 design systems deste mês. |
| M-Q5 | Confirmação (pacote) [EX-09] | Usa 1 do seu pacote (vence em 12/03/2027). |
| M-Q6 | Confirmação (boas-vindas A) | É o seu design system de boas-vindas. Não desconta nada. |
| M-T1 | Teto, pagante [EX-10] | A Lyssxz atingiu o limite de hoje. Seu pedido roda amanhã a partir de 00h (horário de Brasília). Ele já está na fila. |
| M-T2 | Teto, grátis [EX-10] | Hoje não dá. Tente amanhã. |
| M-W1 | Boas-vindas já usadas no aparelho [PL-02a] | As boas-vindas já foram usadas neste aparelho. |

### 10.9 Conta e genéricos

| ID | Texto |
|---|---|
| M-A1 | Confirme seu e-mail para continuar. Mandamos o link para {e-mail}. [Reenviar o link] |
| M-G1 | Algo falhou do nosso lado. Tente de novo em instantes. Código: `a1f3c9` |
| M-G2 | Sem conexão. A tela volta a atualizar quando a internet voltar. |
| M-G3 | **Não achei nada neste endereço.** O link pode estar errado. [Ir para a biblioteca] |
| M-G4 | Sua sessão terminou. Entre de novo para continuar de onde parou. |

### 10.10 Confirmações destrutivas

| Ação | Título | Texto | Botão |
|---|---|---|---|
| Apagar item | Apagar "{título}"? | Isso não pode ser desfeito. Os {n} arquivos saem do armazenamento e o prompt de partida ligado é apagado junto. | Apagar |
| Apagar prompt de partida | Apagar este prompt? | O design system continua. Para ter outro prompt de partida, envie ou extraia de novo. | Apagar |
| Apagar categoria | Apagar a categoria "{nome}"? | Os {n} itens ficam sem categoria. Nada é apagado. | Apagar categoria |
| Apagar conta | (T22) | — | Apagar minha conta |
| Sair sem salvar | Sair sem salvar? | O texto que você escreveu se perde. | Sair |

---

## 11. Landing completa (T02)

Segue o mapa do design §4 e a direção de motion do design §8. Composição assimétrica de tela cheia, sem `max-width` no contêiner, títulos à esquerda e demonstrações sangrando à direita (design §4), com **entrada e saída na rolagem** nas demonstrações (preferência do Jean; proposta de ajuste 15.6). Todo texto abaixo é proposta. As demonstrações usam o site fictício **Atelier Norte** (design §6). Cada demonstração tem `aria-hidden="true"`, um texto real ao lado dizendo o que mostra e um botão "Pausar" no rodapé (design §10).

### S1 Hero · demonstração **hero-explode** (#1) + **url-type** (#3) + hero-safety (#2)

- `h1` (display): **Todo site vira medida.**
- Lede: Cole o link de um site. A Lyssxz captura a página, mede cada cor, tipo, espaço e animação e escreve o design system para você estudar e construir o seu.
- Campo de URL funcional (seção 5.2) + linha: "Grátis para começar. A captura é só sua e some em 7 dias."
- Secundário: "Ver um design system de exemplo" (link para o catálogo ou um exemplo da lista de espera).
- Cena: a página do Atelier Norte, inteira, se desmonta ao rolar 0 → 90vh em 4 camadas (fundo · tipografia · componentes · cotas) e assenta na janela da Lyssxz com o `DESIGN.md` aberto. Texto real ao lado: "Na animação, a página do Atelier Norte se separa em fundo, tipos, componentes e medidas."
- Celular: 2 camadas; movimento reduzido: janela montada.

### S2 Problema · demonstração **painéis de inspeção + contador** (catálogo #4 adaptado, `steps(1)`)

- `h2`: **Copiar na mão leva a noite inteira.**
- Texto: Abrir o DevTools, anotar a cor, errar o tamanho, voltar. A fonte você acha. A curva da animação, não. E é o movimento que faz um site parecer caro.
- Três linhas densas (preferência por landing explicativa):
  - "O inspetor mostra o estilo de um elemento por vez."
  - "A duração e a curva de uma animação somem quando ela termina."
  - "Pedir 'faça como o site X' a um chat de IA: ele não abriu o site, então inventa."
- Demonstração: painéis de inspeção se empilhando, contador mono "0 de 940 estilos anotados" que anda devagar e trava em "37 de 940" (o número 940 é da página fictícia, não é estatística).

### S3 Como funciona · quatro demonstrações, uma por passo

| Passo | Título (`feature`) | Texto | Demonstração |
|---|---|---|---|
| 1 | Capturar | Cole o link. Em minutos a página chega num ZIP que roda offline, com animações e WebGL, no desktop e no celular. | **capture-files** (#4): HTML, CSS, fontes e vídeo chegando, um por tick |
| 2 | Medir | Cada valor sai do navegador com a unidade do autor: `clamp(48px, 7.5vw, 108px)`, não "título grande". Durações, atrasos e curvas de cada animação. | **measure-lines** (#5): cotas crescendo sobre um botão e um título do Atelier Norte |
| 3 | Escrever | O DESIGN.md de 14 seções, com catálogo de animações e código, como reconstruir e como adaptar. Cada valor diz se foi medido, lido do código ou interpretado. | **design-md-ticks** (#7) + **token-pop** (#6) |
| 4 | Organizar | Tudo numa biblioteca privada, com categorias, etiquetas e busca. E um prompt de partida para colar no Claude Code ou no Cursor. | **library-tags** (#9) |

Abaixo dos passos, bloco denso "O que vem em cada design system" (lista em mono com uma linha de explicação por arquivo): `DESIGN.md` · `tokens.json` · `tokens.css` · tema Tailwind · `motion.ts` · `preview.html` · `assets/` · prompt de partida.

### S4 Estude, não copie · demonstração **adapt-table** (#8)

- `h2`: **Estude a técnica. Faça o seu.**
- Texto: A Lyssxz entrega como foi feito, não o site pronto. O prompt de partida pede ao seu agente para estudar e montar uma identidade sua.
- Tabela "manter × trocar" se preenchendo (uma vez só): manter o ritmo de 420 ms, a escala de tipo, a curva de entrada · trocar cores, textos, fotos, logo.
- Lista de regras (texto real, não demonstração): "A captura é privada e nunca tem link público." · "O ZIP some em 7 dias." · "Páginas de login, banco e pagamento não são capturadas." · "Dono de site pode pedir remoção." (link).

### S5 Biblioteca e catálogo · demonstração **library-tags** (#9, variante com reordenação)

- `h2`: **Tudo que você estudou, num lugar só.**
- Três colunas de texto assimétricas: **Biblioteca** ("Design systems e prompts, com categorias, etiquetas e busca por domínio.") · **Catálogo** ("Design systems prontos, explicados pela técnica de motion, não pela marca.") · **Já usa a skill?** ("A `flowlyssxz` continua aberta e grátis. Envie o que ela gerou na sua máquina. Não conta na cota.")
- Demonstração: grade de cartões com etiquetas acendendo e itens se reorganizando por categoria (FLIP com View Transitions).

### S6 Comparação · demonstração: **coluna destacada** (sem loop; contorno em `measure` na coluna da Lyssxz)

- `h2`: **Quatro jeitos de estudar um site.**
- Tabela (sem números de concorrente):

| | Lyssxz | Na mão (DevTools) | Chat de IA | Template pronto |
|---|---|---|---|---|
| Abre o site de verdade | ✓ | ✓ | não | não se aplica |
| Mede o movimento (duração, curva, gatilho) | ✓ | aos pedaços | inventa | não |
| Captura para estudar offline | ✓, por 7 dias | não | não | não |
| Diz o que foi medido e o que foi interpretado | ✓ | você anota | não | não |
| Guarda e organiza | ✓ | numa nota sua | no histórico | não |
| Resultado é seu | você constrói | você constrói | depende | é de todo mundo |

- Proposta de design: uma quinta coluna "Extrator de DESIGN.md" (genérica, sem marca), porque é a alternativa que o público mais compara (visão §4). Pergunta J5.

### S7 Preço (papel vegetal) · demonstração: **número-poster** (estático; a virada clara do papel é a transição)

- `h2`: **Pague pelo que mede.**
- Mesmo conteúdo de T19, com o poster `R$ {P_plano}`. Linha de rodapé: "Falhou? Não desconta. A cota do plano é usada antes do pacote."

### S8 Perguntas · sem demonstração

Acordeões nativos (`<details>`), um aberto por vez não é obrigatório:
1. **A captura fica pública?** Não. Ela é só sua, nunca tem link público e o ZIP é apagado em 7 dias.
2. **Isso é copiar o site dos outros?** Não deve ser. A Lyssxz mede para você aprender a técnica. O prompt de partida pede uma identidade sua, e a captura não serve para publicar.
3. **Preciso pagar para usar?** Não. A skill `flowlyssxz` é aberta e grátis, e o plano grátis tem biblioteca, envio da skill e {C_grátis} capturas por mês.
4. **Funciona com o Claude Code e o Cursor?** Sim. Cada design system vem com um prompt de partida para colar no seu agente.
5. **Quanto tempo leva?** A captura, minutos. O design system escrito, mais alguns minutos. Se houver fila, você vê sua posição.
6. **E se der errado?** Pedido que falha não desconta nada da sua cota.
7. **Que sites não são capturados?** Endereços internos, páginas de login, banco e pagamento, e sites cujo dono pediu remoção.
8. **Sou dono de um site e quero tirá-lo daqui.** Peça pela página de remoção. Não precisa de conta.

### S9 Fim · demonstração **measure-lines** (#5) sobre o próprio campo de URL

- `h2` (display): **Meça primeiro. Depois construa.**
- Campo de URL + "Começar grátis".
- Rodapé público (2.4), com "Pausar demonstrações" global.

### Assinatura: a régua no hover (design §8.3)

Liga só com ponteiro fino (`@media (hover: hover) and (pointer: fine)`) e sem movimento reduzido. Proposta de design: um interruptor "Régua" na barra, ligado por padrão, para quem achar que atrapalha a leitura.

---

## 12. Acessibilidade

### 12.1 Global (todas as telas)

- WCAG 2.1 AA mínimo. Foco `outline 2px var(--measure)` com offset 3px; no papel, em tinta (design §10). Alvos ≥ 44 × 44 px, inclusive chips de etiqueta removíveis e botões de token.
- Skip link "Pular para o conteúdo" como primeiro foco. Landmarks: `header`, `nav` (barra lateral, `aria-label="Principal"`), `main`, `aside` (item), `footer`.
- Troca de rota no app: foco vai para o `h1` da nova tela (`tabindex="-1"`) e o título do documento muda ("Rolagem em camadas · Biblioteca · Lyssxz").
- Toasts: região única `role="status"`; erros que bloqueiam usam `role="alert"`.
- Nenhuma informação só por cor: estado de etapa, nível do catálogo, cota e erro sempre com texto ou ícone com texto.
- Contrastes conferidos (cálculo WCAG): `cut` sobre `surface-1` 5,25:1 e sobre `surface-2` 4,76:1; `text-fine` sobre `surface-2` 4,53:1 (no limite: não usar abaixo de 14 px nessa superfície); `measure` sobre `paper` **1,44:1** (proibido); tinta sobre `cut-hover` 7,3:1.
- Animações do app: todas listadas na seção 14 têm alternativa com `prefers-reduced-motion`.

### 12.2 Anúncios de estado da fila (`aria-live`)

| Onde | Região | Anuncia | Não anuncia |
|---|---|---|---|
| T17 Pedido | `polite`, dedicada | troca de etapa; posição (só quando muda, no máximo a cada 15 s); pronto; falhou; bloqueado; adiado | tempo decorrido; atualizações sem mudança |
| T16 Capturas | `polite`, única | só pronto, falhou, bloqueado, com o domínio | troca de etapa intermediária |
| T10 Biblioteca (faixa de pedido) | nenhuma | — | tudo (evita anúncio duplicado; o dev ouve no pedido) |
| T20 Confirmando | `polite` | confirmado, demorou | — |
| T13 Envio | `polite` no progresso a cada 25%; `assertive` no bloqueio | — | cada byte |

### 12.3 Pausa das demonstrações (landing e telas de entrada)

- Cada demonstração tem botão "Pausar" (`aria-pressed`) no rodapé do painel; o botão global no rodapé da página pausa todas e guarda a escolha em `localStorage` (em `try/catch`; sem armazenamento, começa rodando).
- Com `prefers-reduced-motion: reduce`, as demonstrações começam paradas num quadro que explica (design §8.6) e o botão vira "Rodar".
- Demonstrações fora da tela pausam (design §8.3 #12), sem relação com a escolha do usuário.

### 12.4 Por tela (o que é específico)

| Tela | Critério específico |
|---|---|
| T01, T03 | Comparações em `<table>` com cabeçalhos; preview com "Pular o preview" |
| T04–T07 | Senha com "Mostrar" (`aria-pressed`); política de senha ligada ao campo por `aria-describedby`; contador de reenvio anunciado só ao habilitar |
| T08, T09 | Índice como `nav`; resumo "Em cinco linhas" é o primeiro conteúdo |
| T10 | Busca `role="search"`; contagem de resultado em `polite`; cartão é um link só, menu ⋯ fora do link |
| T11 | Ordem DOM: ações antes do leitor; tabelas roláveis focáveis com rótulo; botões de token com nome e valor; acordeões com `aria-expanded` |
| T12 | `title` no iframe; "Pular o preview" antes e depois; Esc sai da tela cheia |
| T13 | Input de arquivo nativo além da área de soltar; progresso `role="progressbar"` |
| T14 | Área de texto com rótulo; aviso de saída sem salvar em `alertdialog` |
| T15 | Erro do campo `assertive`; texto mantido no campo |
| T16 | Abas como `role="tablist"` com setas; linha com estado em texto |
| T17 | Etapas `<ol>`; região `polite` dedicada; foco não se move sozinho |
| T18 | Escolha por `radiogroup` |
| T19, S7 | Foco em tinta no papel; preço lido por extenso |
| T22 | Consequências antes do campo; botão com verbo e objeto |
| T23, T24 | Nível em texto ("Grátis", "Plano pago"), não só em cor |
| T25 | Erros por campo; resumo no topo ao enviar |
| T26–T32 | Tabelas com `<caption>` e `scope`; gráficos acompanhados de tabela; atualização da fila sem anúncio (admin lê a tabela) |

---

## 13. Responsivo: o que muda em ≤ 600 px

| Elemento | Muda para |
|---|---|
| Barra lateral do app | Barra no topo de 56 px: marca · botão "Extrair" (ícone + texto, escuro) · "Menu" que abre folha de tela cheia com a navegação e o uso da cota. Foco preso na folha, Esc fecha |
| Barra da landing | Só marca e ação (design §8.6), menu em folha |
| Campo de URL | Campo de 56 px em largura cheia; "Extrair" abaixo, 52 px, largura cheia |
| Biblioteca | Uma coluna, cartão horizontal (miniatura 96 px à esquerda); filtros em folha inferior |
| Item | Ordem da seção 8.11; leitor com 16 px de margem; tabelas e código com rolagem horizontal |
| Preview | Só largura Celular, 70vh |
| Pedido | Etapas em lista vertical; ações empilhadas, corte primeiro |
| Capturas | Linha em dois níveis, sem URL completa |
| Planos | Empilhados: Pago, Pacote, Grátis |
| Diálogos | Folha inferior de largura cheia, botões empilhados, principal embaixo (alcance do polegar) |
| Toasts | Largura cheia, acima da barra inferior do navegador |
| Landing | hero-explode com 2 camadas; painéis de 340 px; seções em coluna única, demonstração depois do texto; a régua no hover desligada (toque) |
| Admin | Só leitura: tabelas viram listas de linhas empilhadas; ações de decisão (aprovar remoção, publicar) pedem tela ≥ 900 px com o aviso "Abra no computador para decidir." (proposta de design, pergunta J10) |
| Mínimo | Tudo funciona a partir de 360 px (PRD §7) |

---

## 14. Motion do app (design §8.5, detalhado)

| Interação | Gatilho | Duração | Curva | Propriedades | Movimento reduzido |
|---|---|---|---|---|---|
| Botão (press) | `:active` | `--dur-fast` | `--ease-snap` | `scale(.98)` | sem escala |
| Hover de cartão | hover | `--dur-fast` | `--ease-snap` | contorno, `translateY(-2px)` da miniatura | só contorno |
| Troca de lista (filtro, busca) | mudança de dados | `--dur-base` | `--ease-snap` | View Transitions (opacidade + posição) | troca seca |
| Painel lateral (tokens) | clique | `--dur-panel` | `--ease-snap` | `translateX(16px)` → 0, opacidade | só opacidade |
| Diálogo | abrir | `--dur-modal` | `--ease-snap` | `translateY(8px)` → 0, opacidade | só opacidade |
| Menu (⋯, folha) | clique | 160 ms opacidade + `--dur-panel` transform | `--ease-snap` | `translateY(-6px) scale(.98)` → 0 (design #11) | só opacidade |
| ✓ de etapa | estado real | 1 `--tick` | `--ease-cut` | opacidade | igual (é corte seco) |
| Segmento da barra | estado real | `--dur-panel` | `--ease-snap` | `scaleX` | sem transição |
| Sinal de vida da etapa | etapa em andamento | ciclo de 2 `--tick` | `--ease-cut` | opacidade do traço | desligado |
| Conclusão do pedido | pronto | 1 `--tick` | `--ease-cut` | cor das marcas de corte | desligado |
| Toast | aparecer/sumir | `--dur-base` | `--ease-snap` | `translateY(8px)`, opacidade | só opacidade |
| Linha que mudou (admin) | estado real | 1 `--tick` | `--ease-cut` | fundo | desligado |
| "Copiado" no botão | clique | troca de rótulo, 2 s | — | texto | igual |

Sem rolagem suave forçada, sem rolagem presa, sem loop decorativo no app. Nada anima `width`, `height`, `top` ou `left`.

---

## 15. Propostas de ajuste ao DESIGN.md

Não editei o `DESIGN.md`. Proponho:

1. **Biblioteca em cartões, resto em lista.** O design §4 diz "conteúdo em lista com divisórias" para o app, e o §7 e o BI-01 falam de cartões com miniatura. Proposta: Biblioteca, Catálogo e Boas-vindas em grade de cartões; Capturas, Conta e Administração em lista com divisórias.
2. **Magenta também marca erro, com regra escrita.** O design §7 já usa `cut` no erro do campo e na falha da fila, mas o §2 diz que magenta é "o que você faz". Proposta de regra: "`cut` em contorno ou ícone marca erro e falha, sempre com ícone e texto; como fundo, só no botão principal." Isso evita um token de erro novo.
3. **Ciano proibido no papel.** `measure` sobre `paper` dá 1,44:1. Acrescentar ao §2: "No papel, medidas e código ficam em tinta." E um token novo **`paper-2`** para fundo de código no papel, um tom abaixo de `paper` (valor a fechar no build, contraste de tinta ≥ 7:1).
4. **Variantes compactas para o app.** O botão de corte de 52 px com texto de 22,5 px é escala de landing. Proposta: variante `sm` de 44 px com texto `body` para o app; campo de texto de 48 px; o campo de URL continua 64 px (56 px no celular).
5. **Breakpoints do app.** Acrescentar: ≥ 1100 px barra lateral de 248 px; 600–1100 px trilho de 72 px; ≤ 600 px barra no topo.
6. **Saída na rolagem nas demonstrações da landing.** O Jean pediu entrada **e saída** na rolagem (vault, 2026-11-22). O §8.4 diz que as demonstrações "já estão rodando quando entram". Proposta: painel de demonstração entra e sai com `animation-timeline: view()` (opacidade .4 → 1 → .4 e `translateY(24px)` → 0 → `-24px`), sem prender a rolagem; desligado com movimento reduzido.
7. **Densidade da landing.** O Jean reprovou excesso de branco (vault, 2026-11-17). Proposta: `section` (4u) entre seções de conteúdo denso (S2, S3, S5, S6, S8) e `s96` só em volta do hero, do preço e do fim; S3 ganha o bloco "O que vem em cada design system".
8. **Componentes novos para o app** entrarem no §7: Diálogo de confirmação (4.2), Toast, Faixa de aviso, Esqueleto (sem brilho), Barra lateral, Leitor em papel vegetal (8.3), Moldura de preview (8.5), Área de envio (T13), Linha de etapas com 5 segmentos e sinal de vida (5.4), Barra de uso da cota.
9. **Voz em primeira pessoa** (10.1): acrescentar a regra ao §1 "Voz" se o Jean aprovar.
10. **`text-fine` sobre `surface-2`**: 4,53:1, no limite. Anotar no §2 "não usar abaixo de 14 px sobre `surface-2`".

---

## 16. Perguntas para o Jean

| # | Pergunta | Afeta | Minha recomendação |
|---|---|---|---|
| J1 | A Lyssxz fala em primeira pessoa nos estados vazios e de espera ("Eu meço para você")? | Toda a microcopy | Sim, só nesses estados |
| J2 | O campo de URL da landing funciona para visitante (leva ao cadastro guardando o link)? | Ativação, LP-02 | Sim: é o caminho mais curto até o primeiro valor |
| J3 | Copiar um token conta como aproveitamento? | Métrica norte (PRD §9.1) | Não; só download e prompt, como no PRD |
| J4 | Página com campo de senha: bloqueia o pedido inteiro (PRD EX-04) ou só o ZIP, deixando escrever o design system (ameaças H1)? E caminho `/login`: recusa direta (PRD) ou pede confirmação (ameaças H1)? | T15, T17, M-R4, M-B2 | Seguir o PRD (recusa e bloqueio) na v1; desenhei assim |
| J5 | Na comparação da lista de espera e da landing, nomeamos o extrator grátis ou falamos "um extrator comum"? Entra uma coluna "Extrator de DESIGN.md" na landing? | T03, S6 | Genérico, sem marca; com a quinta coluna |
| J6 | Boas-vindas (opção B) com "Escolher depois"? | T18, T10 | Sim, com o cartão fantasma na biblioteca |
| J7 | O dev pode cancelar um pedido que está na fila? | T17 | Sim, só em `na_fila` (não é história do PRD hoje) |
| J8 | Mostrar estimativa de tempo ("costuma levar N min") só depois de existir a mediana medida na F2? | T15, T17 | Sim; antes disso, só posição e tempo decorrido |
| J9 | A miniatura do cartão na biblioteca privada pode ser a primeira imagem do `DESIGN.md` (uma tela do site estudado)? | T10 | Sim na biblioteca privada (é do dev); nunca no catálogo |
| J10 | A administração no celular é só leitura? | T26–T32 | Sim |

---

## 17. Handoff

- **Para `nova-frontend`:** seções 4, 5, 7, 8, 13 e 14; componentes novos da 15.8 entram no design system depois do seu aceite. Toda cor e duração por token; os valores novos (`paper-2`, variante `sm`) esperam o Jean.
- **Para `argus-qualidade`:** tabelas de estado de T10, T13, T15, T17, T19, T20, T22, T24 viram casos E2E; a 12.2 é o contrato de anúncios para teste de leitor de tela; a 13 dá as larguras de teste (360, 390, 600, 900, 1100, 1440).
- **Para `titan-arquitetura` e `sentinel-seguranca`:** ver riscos no relatório de handoff (preview e CSP, atualização da fila, montagem do "Baixar tudo").
- **Para `echo-growth`:** seção 11 é o rascunho de texto da landing.
