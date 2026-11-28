# Lyssxz — design system e direção de motion

> Proposta de 28/11/2026, adaptada da engenharia reversa do Clips (plastic.audio/clips, manual em `~/projects/flowlyssxz/design-systems/clips-design-system/DESIGN.md`).
> Da referência levamos o **ofício** (unidade única, uma fonte num peso, demonstrar o produto com interface em CSS, um relógio para todas as animações, revelação do app pela rolagem, virada clara no preço). **Conceito, cores, fontes, textos, cena do hero e assinatura da barra são nossos.**
> Tudo aqui é **proposta para o Jean aprovar**, salvo o que vem do desenho do produto (`docs/superpowers/specs/2026-11-23-lyssxz-design.md`).

## 0. Ficha

| item | valor |
|---|---|
| Produto | Lyssxz: cola a URL de um site, recebe a captura e o design system escrito, organiza tudo numa biblioteca |
| Conceito | **"Todo site vira medida."** A Lyssxz passa a régua num site e ele se desmonta em camadas e tokens |
| Fonte | Schibsted Grotesk 400 (interface inteira) + JetBrains Mono 400 (medidas e tokens) · ambas OFL |
| Paleta-chave | `#0B0B0D` tinta · `#ECEBE7` texto · `#A3A19C` apoio · `#FF3D7F` **corte** (ação) · `#4FD8E6` **cota** (medida) · `#EDECE6` papel vegetal |
| Raio | 999px nos botões · 20px nos painéis · 12px nos cartões de item |
| Relógio | `--tick: 420ms`, um passo de leitura da régua; demonstrações em múltiplos dele |
| Superfícies | landing (intensidade alta) · app logado (funcional, 150–250ms) |
| Breakpoints | 600px (salto principal) · 900px · 1100px, herdados do estudo |

## 1. Marca

**Essência.** Lyssxz é a parceira que estuda um site com você: mede, explica e organiza, para você construir o seu. Nunca entrega o site dos outros pronto para publicar. O visual é de bancada técnica à noite: fundo escuro, régua, marcas de corte de gráfica e números exatos.

**Personalidade**
- **Exata** ← todo número aparece com a unidade do autor em mono: `clamp(48px, 7.5vw, 108px)`, não "título grande".
- **Didática** ← cada demonstração mostra o porquê: a medida aparece junto da coisa medida.
- **Ética** ← "estude, não copie" é regra de produto e aparece na página.
- **Não é:** hacker de terminal verde, IA de gradiente roxo, template de SaaS com três cards.

**Logo (proposta).** A palavra **lyssxz** em Schibsted Grotesk 400, caixa baixa, tracking -0.02em, com o **x** cortado por uma marca de registro (círculo com cruz, 1px, em `#FF3D7F`). Ícone do app: a marca de registro sozinha sobre tinta, raio 22%. Área de respiro: a altura do x em volta. Nunca com sombra, brilho ou gradiente.

**Voz**
- Duas frases curtas: "Cole um link. Receba o sistema." · "Meça primeiro. Depois construa."
- O problema como cena real: "Copiar um site na mão leva a noite inteira. Inspecionar, anotar, errar a cor, voltar."
- Números, nunca adjetivos: "14 seções no DESIGN.md." · "103 animações catalogadas."
- A objeção respondida antes: "O site capturado fica público? Não. A captura é só sua e some em 7 dias."
- Português direto, sem "revolucione", sem "potencialize", sem exclamação.

**O que não fazer:** usar logo, texto, foto ou vídeo do site estudado em qualquer peça da Lyssxz; usar as duas cores de sinal juntas no mesmo elemento; negrito na grotesca.

## 2. Cor

| token | valor | papel | contraste |
|---|---|---|---|
| `bg` | `#0B0B0D` | tinta: página, texto do botão de corte | — |
| `surface-1` | `#18181B` | painéis de demonstração, cartões da biblioteca | — |
| `surface-2` | `#212125` | miniaturas, campos | — |
| `surface-3` | `#121214` | janela do app no hero | — |
| `text` | `#ECEBE7` | títulos e texto principal (neutro levemente quente) | 16,5:1 |
| `text-muted` | `#A3A19C` | apoio, legendas | 7,6:1 (6,9:1 sobre `surface-1`) |
| `text-fine` | `#8A8883` | notas finas, rodapé | 5,6:1 |
| `line` | `rgba(236,235,231,.18)` | contornos | — |
| `line-2` | `rgba(236,235,231,.09)` | divisórias | — |
| `cut` | `#FF3D7F` | **corte** (magenta de registro): ações do usuário (extrair, comprar, salvar) e a marca de registro | 5,8:1 sobre tinta; tinta sobre ele 5,8:1 |
| `cut-hover` | `#FF6A9C` | hover do botão de corte | — |
| `measure` | `#4FD8E6` | **cota** (ciano de medida): linhas de cota, medidas encontradas, foco | 11,5:1 |
| `paper` | `#EDECE6` | papel vegetal: seção de preço e telas de leitura do DESIGN.md | tinta sobre ele 16,6:1 |
| `paper-muted` | `#5A5853` | apoio no papel | 6,0:1 |

**Regras.** O magenta é o que **você** faz; o ciano é o que **a Lyssxz encontrou**. Os dois nunca dividem o mesmo elemento. O magenta ocupa no máximo um botão por tela. No papel, o magenta só aparece como fundo de botão (como texto ele fica em 4,2:1 e falha o AA) e o ciano não aparece (1,4:1); cotas e foco no papel são em tinta. Cores do site estudado aparecem só dentro das demonstrações, como dado, nunca na interface.

**Por que não a paleta do Clips:** verde-volt e lavanda são a assinatura deles. E por que não o vermelho sobre nanquim do 77code: a Lyssxz nasceu lá, mas é produto próprio e não pode ser confundida com o portfólio.

## 3. Tipografia

| papel | tamanho | entrelinha | tracking | fonte |
|---|---|---|---|---|
| poster (preço, número-herói) | `clamp(56px, 10vw, 144px)` | 1.02 | -0.025em | Schibsted 400 |
| display (h1) | `clamp(44px, 1.7rem + 4.2vw, 88px)` | 1.02 | -0.02em | Schibsted 400 |
| statement (h2) | `clamp(34px, 1.2rem + 3.6vw, 72px)` | 1.02 | -0.02em | Schibsted 400 |
| feature | `clamp(28px, 3.125vw, 45px)` | 0.98 | -0.015em | Schibsted 400 |
| lede | `calc(var(--u) * 1.25)` | 1.25 | 0 | Schibsted 400 |
| title | `clamp(20px, 1.8vw, 26px)` | 1.15 | 0 | Schibsted 400 |
| body | `var(--u)` | 1.4 | 0 | Schibsted 400 |
| small | `calc(var(--u) * .875)` | 1.3 | 0.01em | Schibsted 400 |
| **measure** | `calc(var(--u) * .8125)` | 1.3 | 0 | **JetBrains Mono 400** |
| label | `12px` | 1 | 0.06em, caixa alta | JetBrains Mono 400 |

Do Clips mantemos a regra: **um peso só** na grotesca; hierarquia por tamanho, cor e tracking. A mudança é a mono: é a voz da medida (tokens, px, `clamp()`, nomes de classe). Mono nunca aparece em título.

`text-wrap: balance` nos títulos, `pretty` nos parágrafos, `max-width: 11em` no statement.

## 4. Layout

- **Unidade:** `--u: clamp(15px, 1.25vw, 18px)` (16px no mobile). Escala de espaço: `tie` .5u · `pair` 1u · `gs` 1.5u · `row` 2u · `group` 3u · `section` 4u · `s96` 6u · `s128` 8u · `gutter` 2u.
- **Margem:** `--side: max(var(--gutter), calc((100% - 1440px) / 2 + var(--gutter)))`.
- **Grid com tensão (diferente do Clips):** títulos de seção alinhados à esquerda, mas as demonstrações sangram para a direita até a borda da tela (`margin-right: calc(var(--side) * -1)`), como uma folha saindo da régua. Uma seção por página quebra o grid de propósito (a "exploded view", seção 3).
- **Ritmo:** seções com `s96` em cima e embaixo, separadas por uma **linha de cota** (1px `line-2` com dois traços verticais de 6px nas pontas), não uma régua lisa.

**Mapa da landing**

| seção | objetivo | momento-herói (um só) |
|---|---|---|
| 1. Hero | dizer o que é e mostrar o app | a captura de um site se desmonta em camadas ao rolar (hero-explode) |
| 2. Problema | "Copiar na mão leva a noite inteira." | painéis de inspeção se empilhando, contador "0 de 940 estilos anotados" |
| 3. Como funciona | os 4 passos: capturar, medir, escrever, organizar | cada passo com uma demonstração em CSS (seção 8) |
| 4. Estude, não copie | a regra ética e o modo adaptar | tabela "manter × trocar" se preenchendo |
| 5. Biblioteca e catálogo | onde tudo fica | grade de itens com etiquetas acendendo |
| 6. Comparação | Lyssxz × inspecionar na mão × pedir a um chat de IA × baixar template | coluna da Lyssxz destacada (sem números de concorrente inventados) |
| 7. Preço (papel vegetal) | planos | o número-poster |
| 8. Perguntas | objeções | — |
| 9. Fim | "Meça primeiro. Depois construa." | CTA |

**App logado** (biblioteca, fila, item): barra lateral, conteúdo em lista com divisórias, sem `max-width` estreito; intensidade de motion baixa (seção 8.5).

## 5. Forma e profundidade

- **Raios:** 999px (botão, chip) · 20px (painel) · 12px (cartão de item, janela) · 8px (miniatura) · 2px (marcas).
- **Contorno por `inset`**, como no Clips: `inset 0 0 0 1px var(--line)`. Sombra projetada só na janela do app do hero: `0 40px 100px rgba(0,0,0,.55), 0 0 0 1px rgba(236,235,231,.12)`.
- **Marcas de corte:** cantos de painel e de imagem de demonstração com 4 marcas de 10px em `line` (a grafia de gráfica que dá nome ao conceito). Desenhadas com `background` em gradiente linear, sem imagem.
- **Vidro:** só na barra fixa (`rgba(24,24,27,.72)` + `blur(20px) saturate(1.4)`).
- **Textura:** grão de 3% de opacidade sobre a tinta (SVG `feTurbulence` em data URI), só na landing.

## 6. Imagem e ícones

- **Sem foto de banco e sem print de site de terceiros na landing.** As demonstrações usam um **site fictício nosso** ("Atelier Norte", desenhado para isso), com cores e textos próprios.
- **Interface desenhada em CSS**, como o Clips: barras de captura, linhas de cota, seções do DESIGN.md marcando ✓, etiquetas da biblioteca.
- **Ícones de traço** de 1,5px, 16–20px, cantos retos (a marca de registro é o único ícone com círculo).
- **A Lyssxz não tem rosto nem avatar** na primeira versão: ela aparece como voz nos textos e como a marca de registro.

## 7. Componentes

**Barra (assinatura própria).** Três pílulas (marca, links, ação) ligadas por **linhas de cota**: entre uma pílula e outra, uma linha de 1px com traços verticais de 6px nas pontas e a distância real entre elas em mono 10px (`24px`) acima da linha. No Clips as pílulas se ligam como gotas; aqui elas se ligam como desenho técnico. Pílulas com 44px de altura, raio 22px, contorno `inset 0 0 0 1px var(--line)`; hover fundo `rgba(236,235,231,.07)`. Ação em `cut`.

**Botão de corte.** 52px, padding 0 22px, raio 999px, fundo `#FF3D7F`, texto `#0B0B0D`, 22,5px. Hover `#FF6A9C` em 200ms, `:active` `scale(.98)` em 150ms, foco `outline 2px var(--measure)` com offset 3px.

**Botão escuro.** Igual, com `surface-2` e texto `text`; hover `#2A2A2F`. No papel: `rgba(11,11,13,.08)` com texto tinta.

**Campo de URL (o componente mais importante).** 64px de altura, raio 999px, fundo `surface-1`, prefixo `https://` em mono `text-fine`, cursor de texto piscando no estado vazio, botão de corte encaixado à direita ("Extrair"). Erro: contorno `inset 0 0 0 1px` em `cut` e mensagem abaixo em `text`.

**Painel de demonstração.** `surface-1`, raio 20px, padding `row`, marcas de corte nos cantos, altura 400px (340px na variante pequena).

**Cota.** Linha de 1px em `measure` com traços nas pontas e o valor em mono no meio, sobre um fundo `bg` de 4px de folga. É o componente que aparece em todas as demonstrações.

**Token.** Chip mono: amostra de 12px (cor, raio ou curva) + nome + valor (`cut #FF3D7F`). Raio 999px, borda `line`.

**Cartão de item (biblioteca).** Raio 12px, `surface-1`, miniatura 16:10 no topo, título em `title`, origem em mono `text-fine`, etiquetas em chips. Hover: contorno a 30% e miniatura sobe 2px.

**Linha de fila (app).** Etapas `capturar · medir · escrever · gerar · guardar` em mono, a atual em `measure` com barra de progresso fina embaixo, as feitas com ✓, a com falha em `cut`.

**Plano (papel vegetal).** Transparente sobre `paper`, contorno `inset` a 14%, raio 20px, padding `group`.

## 8. Motion

### 8.1 Direção

**Conceito:** a medição é o relógio. Toda animação de demonstração anda no passo da régua: `--tick: 420ms`.
**Personalidade:** exata, calma, didática. Não é: festiva, elástica, "mágica".
**Referência-mãe:** Clips (ritmo único, demonstrações em loop, revelação pela rolagem). **Referências de detalhe:** nenhuma nesta versão.

| do Clips levamos | trocamos por |
|---|---|
| Um relógio para todas as demonstrações (batida de 484ms) | O passo da régua (420ms): a página "mede" no mesmo compasso |
| `steps(1)` para cortes secos (troca de palavra) | `steps(1)` para valores medidos que aparecem um a um |
| Interface do produto em CSS, em loop | Interface da Lyssxz (captura, cotas, DESIGN.md, biblioteca) |
| Hero preso à rolagem com `animation-timeline` | A captura se desmonta em camadas (exploded view), não sai de uma paisagem |
| Pílulas ligadas na barra | Ligadas por linhas de cota com a distância escrita |
| Interface do site quase parada (150–280ms) | Igual |

### 8.2 Tokens

```css
:root {
  --tick: 420ms;                                      /* um passo da régua */
  --dur-fast: 150ms; --dur-base: 200ms; --dur-panel: 260ms; --dur-modal: 300ms;
  --ease-snap: cubic-bezier(0.2, 0.8, 0.2, 1);        /* entradas e painéis (mesma família do Clips) */
  --ease-inout: cubic-bezier(0.65, 0, 0.35, 1);       /* cursor e coreografias de demonstração */
  --ease-cut: steps(1);                               /* valores que aparecem um a um */
}
```

```ts
// motion.ts
export const tick = 0.42
export const dur = { fast: 0.15, base: 0.2, panel: 0.26, modal: 0.3, bar: tick * 4, phrase: tick * 16 }
export const ease = { snap: 'power3.out', inOut: 'power2.inOut', cut: 'steps(1)' }
```

No máximo três curvas no projeto inteiro: `snap`, `inout`, `cut` (`linear` só para rolagem).

### 8.3 Catálogo da landing

| # | animação | o que comunica | gatilho | parâmetros | técnica (origem) |
|---|---|---|---|---|---|
| 1 | **hero-explode** | o site vira camadas: fundo, tipografia, componentes e cotas se separam, depois assentam na janela da Lyssxz com o DESIGN.md | rolagem, `animation-range 0 → 90vh` | `linear`; 4 camadas com `translateY` e `scale` próprios calculados pela tela | `animation-timeline: scroll(root block)` + keyframes escritos em JS (do Clips) |
| 2 | hero-safety | a cena aparece mesmo sem JS | carga | `visibility` em 3s | CSS (do Clips) |
| 3 | url-type | o link sendo colado | sempre | caret de 1s `steps(1)`; URL aparece em 1 tick | CSS |
| 4 | capture-files | arquivos chegando (HTML, CSS, fontes, vídeo) | sempre | uma linha por tick, ✓ salta .4 → 1.15 → 1 em 1 tick | CSS, um `@keyframes` por linha gerado |
| 5 | **measure-lines** | a medida encontrada aparece junto da coisa medida | sempre | linha de cota cresce `scaleX 0 → 1` em 2 ticks `snap`; valor em mono entra com `steps(1)` | CSS |
| 6 | token-pop | cada token extraído vira um chip | sempre | chips entram um por tick, `translateY(6px) → 0` + opacidade, `snap` | CSS |
| 7 | design-md-ticks | as 14 seções do DESIGN.md marcando ✓ | sempre | 16 ticks por ciclo (6,72s) | CSS |
| 8 | adapt-table | "manter × trocar" se preenchendo | ao entrar na tela | linhas com 1 tick de atraso, uma vez só | CSS + IntersectionObserver |
| 9 | library-tags | etiquetas acendendo e itens se reorganizando por categoria | sempre | 8s, reordenação com FLIP | View Transitions (`view-transition-name` por cartão) |
| 10 | press | resposta ao clique | `:active` | `scale(.98)` 150ms | CSS (do Clips) |
| 11 | menu-open | menu da barra | clique | opacidade 160ms + transform 260ms `snap` a partir de `translateY(-6px) scale(.98)` | CSS (do Clips) |
| 12 | video/loop-on-screen | economia | rolagem | demonstrações pausam fora da tela (`animation-play-state` por IntersectionObserver, `rootMargin 200px`) | JS |

**Assinatura (uma só): a régua.** Na landing, passar o mouse sobre qualquer bloco mostra as cotas reais dele (largura, padding, gap) em `measure`, como o próprio produto faria. Desligada no toque e com movimento reduzido.

### 8.4 Coreografia

Carga: nada entra animado além do caret no campo de URL. Rolagem: 0 → 90vh é a única cena presa (hero-explode); daí em diante as demonstrações já estão rodando quando entram na tela. Cada seção tem no máximo um momento-herói (tabela da seção 4).

### 8.5 App logado

Sem rolagem presa, sem scroll suave, sem loop decorativo. Só: feedback de botão (150ms), painéis e menus (260ms `snap`), troca de lista com View Transitions (200ms), barra de progresso da fila por `transform: scaleX` ligada ao estado real (nunca fingida), ✓ de etapa concluída em 1 tick.

### 8.6 Movimento reduzido e celular

- `prefers-reduced-motion`: hero-explode não liga (a janela aparece montada), demonstrações param num quadro que ainda explica (cotas visíveis, ✓ marcados), a régua no hover fica desligada.
- Celular (≤ 600px): hero-explode com 2 camadas em vez de 4; demonstrações em altura de 340px; a barra mostra só marca e ação.

### 8.7 Orçamento

Nenhuma biblioteca de animação na landing (CSS e um JS próprio pequeno, como o Clips: alvo ≤ 12 KB de JS de motion). Só `transform`, `opacity` e `clip-path` nas animações em loop (o Clips anima `left` e `width` em alguns loops; aqui não). 60 fps num notebook médio. Demonstrações fora da tela pausadas.

## 9. Stack

| camada | escolha | por quê |
|---|---|---|
| App | Next.js 16 + Tailwind v4, tokens em variáveis CSS | padrão do Jean (desenho do produto, seção 6) |
| Motion | CSS (`@keyframes`, transições, `animation-timeline`), View Transitions; sem GSAP | o estudo do Clips mostra que dá para fazer tudo isso sem biblioteca |
| Fontes | Schibsted Grotesk e JetBrains Mono, auto-hospedadas | OFL, sem dependência do Google em produção |

## 10. Acessibilidade

- Foco em `outline 2px var(--measure)` com offset 3px em tudo; no papel, `outline` em tinta.
- Contrastes da seção 2 (todos ≥ 4,5:1 no uso previsto).
- Skip link e hierarquia h1 → h2 → h3 (o Clips não tem nenhum dos dois).
- Demonstrações em loop com `aria-hidden="true"` e um texto real ao lado dizendo o que mostram.
- Botão para pausar todas as demonstrações no rodapé de cada uma (critério 2.2.2 do WCAG para conteúdo que se mexe por mais de 5 s).

## 11. Ordem de construção

1. Tokens (`--u`, escala, cores, fontes, `--tick`) e a página **parada** bonita.
2. Barra com as linhas de cota e o campo de URL.
3. Uma demonstração (measure-lines), validada antes de fazer as outras.
4. As demais demonstrações a partir do `--tick`.
5. hero-explode por último, com plano B.
6. App logado com a intensidade da seção 8.5.

## 12. Checklist anti-"cara de IA"

- [x] Conceito em uma frase: "Todo site vira medida."
- [x] Sem o logo, dá para saber o que é: régua, cotas e tokens em mono só fazem sentido para este produto.
- [x] Decisão tipográfica ousada: títulos de 72–144px num peso só + mono como segunda voz.
- [x] Grid com quebra: demonstrações sangrando à direita e a exploded view.
- [x] Um momento-herói por seção (seção 4).
- [x] Tipos de entrada diferentes por papel: corte seco para valores, crescimento para cotas, assentamento para chips.
- [x] Três curvas, todas em tokens.
- [ ] Página bonita sem animação: conferir no build com movimento reduzido.
- [x] Nada da lista proibida: sem gradiente roxo, sem 3 cards com ícone, sem "revolucione".

## 13. Em aberto para o Jean

1. **Cores:** magenta de corte `#FF3D7F` + ciano de cota `#4FD8E6`. Alternativa mais sóbria: só o magenta, e as cotas em `text`.
2. **Fontes:** Schibsted Grotesk + JetBrains Mono. Alternativa: a Familjen Grotesk do 77code, para aproximar a família 77 (custo: a Lyssxz fica menos distinta do portfólio).
3. **Logo:** palavra em caixa baixa com o x cortado pela marca de registro. Precisa de um esboço antes de fechar.
4. **Site fictício das demonstrações** ("Atelier Norte"): criar com identidade própria ou usar um design system do próprio catálogo da Lyssxz.

## Por trás do código

- O que tornou o Clips forte não foi o verde nem a fonte: foi **um relógio único** e **demonstrar o produto com a própria interface**. É isso que levamos.
- **`--tick` como fonte da verdade**: escreva toda duração como `calc(var(--tick) * n)`. Mudou o ritmo? Muda uma variável.
- **Exploded view com `animation-timeline`**: cada camada recebe o próprio `@keyframes` (escrito por JS depois de medir a tela) e todas leem a mesma timeline de rolagem. Estude `animation-range` e `scroll()`.
- **Linhas de cota em CSS**: `::before` e `::after` com `border-left` fazem os traços das pontas; `transform: scaleX()` com `transform-origin: left` faz a linha crescer sem custo de layout.
- **View Transitions** para a biblioteca: reordenar cartões com `view-transition-name` dá o efeito FLIP sem biblioteca.
