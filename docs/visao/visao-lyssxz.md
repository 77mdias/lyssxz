# Lyssxz: visão do produto

Data: 2026-11-28. Autora: Vega (visão e estratégia). Estado: **rascunho para aprovação do Jean**.
Base: `docs/superpowers/specs/2026-11-23-lyssxz-design.md` (vale sobre este documento), `docs/design/DESIGN.md`, README da skill `flowlyssxz`.
Legenda: **(Jean)** decisão dele · **(suposição)** do Atlas ou minha, não confirmada · **(hipótese)** precisa de teste · fatos externos têm URL.

## 1. Problema

**Quem sofre.** Dev que constrói sites com IA (Claude Code, Cursor) e sabe reconhecer um site bom, mas o que a IA entrega sai com cara de template: as mesmas três colunas de cards, gradiente roxo, animação de fade genérica.

**A dor concreta.** Para levar a técnica de uma referência para o próprio projeto, hoje o dev:
1. abre o DevTools e anota cor, fonte, tamanho e espaçamento na mão, seção por seção;
2. tenta descobrir como a animação foi feita (qual biblioteca, qual ease, em que ponto da rolagem dispara), o que quase nunca dá para ler no inspetor;
3. descreve tudo isso num prompt, e a IA inventa o que faltou.

Na voz da Lyssxz: "Copiar um site na mão leva a noite inteira. Inspecionar, anotar, errar a cor, voltar." **(hipótese: o tempo; o Jean viveu isso, falta medir com outros devs.)**

**Frequência.** A cada projeto novo de landing ou site com cara própria. Para um freelancer, algumas vezes por mês **(hipótese)**.

**Custo hoje.** Horas por referência, e o pior: o resultado fica raso, porque o movimento (o que separa um site memorável de um template) é justamente o que o dev não consegue medir.

**Como resolve hoje** (seção 4 detalha): na mão; pedindo a um chat de IA; template; captura grátis (Asimov); extratores de DESIGN.md que já existem; catálogos grátis de DESIGN.md.

## 2. Público e persona

- **Primário:** devs da comunidade brasileira que fazem sites e landings com IA, freelancers ou com produto próprio. Quem usa é quem paga (pessoa física, cartão).
- **Secundário:** pequenas agências e estúdios (o William pode vender para eles depois); designers que programam.
- **Usuário zero:** o próprio Jean, nos projetos dele. Se ele não usa toda semana, o produto está errado.

**Persona principal: Rafa, 27, dev full-stack freelancer** **(suposição, montada a partir do Jean e do público da skill)**.
Faz 2 a 4 sites por mês para pequenos negócios e um produto próprio. Usa Claude Code no terminal. Guarda referências no Awwwards e em vídeos salvos, mas não tem onde organizar o que estudou. Quer entregar algo que o cliente ache "caro", sem copiar o site de ninguém. Paga ferramenta em real, no cartão, se ela economizar uma noite por projeto.

**Mercado.** Não estimei TAM/SAM/SOM: não achei fonte confiável para o número de devs brasileiros que usam agentes de código. Validar pelo sinal direto (seção 9), não por planilha.

## 3. Proposta de valor

> Para devs que constroem sites com IA e não querem cara de template, o **Lyssxz** é uma **bancada de estudo de referências** que transforma a URL de um site numa captura offline e num design system **medido, inclusive as animações**, pronto para colar no Claude Code ou no Cursor. Diferente dos extratores de DESIGN.md, que leem cores e fontes, nós medimos o movimento e ensinamos a fazer o seu.

Frase curta da marca: "Cole um link. Receba o sistema." · Regra: "Meça primeiro. Depois construa."

## 4. Posicionamento

| Alternativa | O que entrega | Onde falha | Nosso argumento |
|---|---|---|---|
| Na mão (DevTools) | Exatidão no que se vê | Horas; animação quase impossível de ler | Minutos, com o motion medido (ScrollTriggers, timelines, ease real) |
| Pedir a um chat de IA ("faça como o site X") | Rápido | A IA não abriu o site: inventa tokens e animações | Cada valor vem da medição, com a unidade do autor |
| Template pronto | Rápido e barato | É exatamente a "cara de template" que o dev quer evitar | Você aprende a técnica e monta a sua identidade |
| Captura grátis: Asimov Site Downloader ([sd.asimov.academy](https://sd.asimov.academy)) | ZIP offline com animações, grátis | Só captura: sem medição, sem design system, sem biblioteca | Captura é o começo; o valor está na medição e no que você faz com ela |
| Extratores de DESIGN.md: Design Extractor ([design-extractor.com](https://www.design-extractor.com/)), getdesignsystem.io ([getdesignsystem.io](https://www.getdesignsystem.io/)), Dembrandt ([dembrandt.com](https://www.dembrandt.com/), CLI aberta em [github.com/dembrandt/dembrandt](https://github.com/dembrandt/dembrandt)), DesignMD ([designmd.me](https://designmd.me/), "remix com IA") | DESIGN.md e tokens a partir de URL, alguns com extensão de navegador e MCP | Nas páginas que li, o foco declarado é cor, tipografia, espaçamento, sombras e componentes; não vi menção a catálogo de animações nem captura offline **(conferir testando cada um)** | Motion medido + captura para estudar + DESIGN.md de 14 seções com "como reconstruir e adaptar" + português |
| Catálogos grátis de DESIGN.md: awesome-design-md ([github.com/voltagent/awesome-design-md](https://github.com/voltagent/awesome-design-md)) | DESIGN.md prontos de dezenas de marcas conhecidas, grátis | Estático, de marcas grandes, sem motion | Nosso catálogo não pode competir em "marca famosa"; compete em técnica de motion explicada |

**Leitura honesta:** a categoria "URL vira DESIGN.md" já está lotada e barata. O Design Extractor vende 5 extrações "pro" por US$ 5 e 30 por US$ 25, sem assinatura ([design-extractor.com/pricing](https://www.design-extractor.com/pricing)); o getdesignsystem.io diz dar 5 extrações por dia no grátis ([getdesignsystem.io](https://www.getdesignsystem.io/)). Ninguém paga o Lyssxz por "mais um DESIGN.md". Paga, se pagar, por três coisas que eles não mostram: **o movimento medido, a captura para estudar e a biblioteca que organiza o que estudou**. Toda a comunicação precisa puxar para o motion.

## 5. Princípios do produto

1. **Estudar, não copiar** **(Jean).** Nada no app ajuda a publicar o desenho de outro site com dados trocados. Captura privada, expira, sem link público. Prompts empurram para "faça o seu".
2. **Medido antes de interpretado.** Todo valor no DESIGN.md diz se foi medido, lido do código ou interpretado. Se não mediu, não afirma.
3. **Custo previsível antes de recurso novo.** Sequência fixa, teto por conta e teto global. Recurso que não cabe na conta de custo não entra.
4. **Privado por padrão.** A biblioteca é do dev e responsabilidade dele **(Jean)**.
5. **Colar um link basta.** O primeiro resultado útil sai sem configurar nada.

## 6. Modelo de negócio

**Formato** (da spec; números são hipótese até o teste pago da F2):
- **Grátis:** biblioteca, envio manual do que a skill gerou na máquina (não conta cota), catálogo grátis, capturas sem IA com cota pequena e **um design system escrito de boas-vindas** **(suposição do Atlas)**.
- **Pago (mensal):** cota de design systems escritos, mais capturas, catálogo pago.
- **Pacote avulso:** extrações extras que valem 12 meses.
- **Skill aberta e grátis** **(Jean):** quem roda na própria máquina não paga nada. Ela é o funil: o app vende conveniência (servidor, fila, biblioteca, catálogo), não exclusividade.

**A conta do limite** (proposta da spec): `limite = (preço do plano × 30%) ÷ custo por extração`.
Custos por design system escrito, a preço de tabela, ainda sem teste pago: Haiku 5.5 ~US$ 0,25 · Sonnet 5.5 ~US$ 0,90 · Opus 5.5 ~US$ 1,75. Câmbio de configuração **(suposição: R$ 5,50 por dólar, só para a conta)**.

| Preço do plano (hipótese) | Verba de IA (30%) | Haiku (R$ 1,38) | Sonnet (R$ 4,95) | Opus (R$ 9,63) |
|---|---|---|---|---|
| R$ 29/mês | R$ 8,70 | 6 | 1 a 2 | 0 a 1 |
| R$ 49/mês | R$ 14,70 | 10 | 3 | 1 a 2 |
| R$ 79/mês | R$ 23,70 | 17 | 4 a 5 | 2 a 3 |

Preço mínimo por extração no pacote avulso (custo ÷ 30%): Haiku R$ 4,58 · Sonnet R$ 16,50 · Opus R$ 32,08.
Âncora do mercado: Design Extractor cobra entre US$ 0,83 e US$ 1,00 por extração "pro" (≈ R$ 4,60 a R$ 5,50 no mesmo câmbio).

**O que isso diz:**
- Com Sonnet ou Opus e a regra dos 30%, o Lyssxz custa **3 a 6 vezes** o preço por extração da âncora. Ou o motion vale isso de forma visível, ou o custo tem que cair.
- A maior parte do custo é a entrada (~150 mil tokens, com telas). Alavancas: menos recortes de tela por chamada, cache das instruções fixas, Batch API como "fila econômica" (metade do preço, segundo a spec) e modelo mais barato se passar no teste cego.
- O design system de boas-vindas é custo de aquisição: cada conta nova custa uma extração. Com contas falsas, vira ralo (seção 8).

**Precisa ser verdade para dar lucro:**
1. Custo real por design system **≤ US$ 0,50** com qualidade aceita pelo Jean no teste cego, **ou** o público aceitar pagar perto de R$ 15 por extração por causa do motion **(hipótese mais perigosa, seção 9)**.
2. Plano pago se sustenta também em captura, biblioteca e catálogo, não só em cota de IA: o dev paga para organizar e estudar, a IA é o extra.
3. Pagantes cobrem o fixo: `pagantes necessários = custo fixo mensal (VPS, domínio, e-mail, contador) ÷ (preço líquido de taxa e imposto − custo médio de IA por pagante)`. Taxa da Stripe e imposto não foram medidos aqui; o Jean precisa trazer o fixo real.
4. O teto global nunca é furado: um dia ruim não pode custar mais que a receita do mês.

## 7. Métrica norte e métricas de apoio

**Métrica norte: design systems aproveitados por semana.** Um design system (extraído no servidor, enviado da skill ou copiado do catálogo) conta como aproveitado quando, em até 7 dias, o dono baixa os arquivos ou copia o prompt de partida. Mede valor entregue (o dev levou a medição para um projeto), não vaidade (cadastros, capturas).

Métricas de apoio:
1. **Ativação:** % de contas novas que chegam ao primeiro design system aproveitado em 48 h.
2. **Retorno:** % de quem aproveitou um design system que aproveita o segundo em 30 dias.
3. **Conversão:** % de contas grátis ativadas que viram pagantes ou compram pacote em 30 dias.
4. **Margem de IA:** custo real de IA ÷ receita, por plano e no total. Alarme acima de 30%.
5. **Saúde do motor:** % de extrações que terminam sem falha e sem aviso do `ds_build.py`.

Contra-métrica: pedidos de remoção e domínios bloqueados por mês. Se cresce, o produto está sendo usado para copiar.

## 8. Riscos e mitigação

| Risco | Por que pesa | Mitigação |
|---|---|---|
| **Marca e conteúdo de terceiros** | Vender "o design system da marca X" usa nome alheio com fim comercial; capturas têm conteúdo de terceiros | Catálogo sem telas, fontes e logo **(Jean)**; título pela técnica ("rolagem com pin e cortina", "hero WebGL"), marca só como origem do estudo; captura privada que expira; canal de remoção. Pedir parecer jurídico antes do catálogo pago (isto não é parecer) |
| **Captura vira kit de phishing** | ZIP que roda offline com o visual exato de um site é o primeiro passo de uma página falsa | Captura nunca tem link público, expira em 7 dias **(proposta)**; bloquear capturas de páginas de login, bancos e pagamento; lista de domínios bloqueados; termos de uso explícitos |
| **Custo de IA** | Estimado, não medido; a regra dos 30% deixa cota pequena | Teste pago da F2 antes de fixar preço; modelo e esforço como configuração; teto por conta e global com trava; custo real gravado por job |
| **Abuso da cota grátis** | Contas falsas atrás do design system de boas-vindas; URL interna (SSRF) | E-mail verificado ou GitHub; boas-vindas no modelo mais barato ou trocado por item do catálogo; limite por IP e dispositivo; proteção contra endereço interno já desenhada na spec |
| **Dependência de um modelo** | Preço ou qualidade do fornecedor mudam sem aviso | Sequência fixa sem ferramentas, saída estruturada: trocar modelo é configuração; guardar as três capturas do teste como bateria de regressão |
| **Categoria lotada e barata** | Extratores com MCP, extensão e grátis diário já existem; o Google Stitch abriu o formato DESIGN.md (segundo [gist de terceiros](https://gist.github.com/sing1ee/b42c7ba3f15dbc34bac9c0d2c64e759a), não verificado na fonte) | Diferencial é motion + captura + biblioteca + português. Se o teste com devs mostrar que motion não muda a decisão de pagar, o Lyssxz fica como ferramenta do Jean e vitrine, sem investir em vendas |
| **Capacidade da VPS** | Chromium com WebGL derruba o vizinho | VPS separada do AtelieSys **(suposição do Atlas)**; um job por vez; fila com posição |

## 9. As três hipóteses mais perigosas e o teste barato de cada uma

1. **Devs pagam pelo motion medido, mesmo com extratores baratos e catálogo grátis.**
   Teste: antes da F3, o Jean publica na comunidade três design systems de exemplo (motion catalogado, `preview.html` clicável) ao lado do DESIGN.md que um extrator grátis gera do mesmo site, com uma lista de espera e o preço proposto. Passa com **(hipótese de corte)** 100 inscritos e 10 que aceitam pagar adiantado um pacote avulso.
2. **A sequência fixa sem agente chega perto do `eight-shot` feito com agente.**
   Teste: o teste cego já previsto na F2 (três capturas, três configurações, lista objetiva da spec, seção 8).
3. **O custo por design system cai para perto de US$ 0,50 sem perder qualidade.**
   Teste: no mesmo teste da F2, medir tokens reais e variar o número de recortes de tela e o cache das instruções.

## 10. Anti-objetivos

- Hospedar ou publicar cópia de site de terceiros. Captura nunca tem link público.
- Ajudar a publicar o desenho de outro site com dados trocados (regra do Jean).
- Vender o nome de uma marca: o catálogo vende técnica, não "o site da empresa X".
- Uma conta ou um ataque gastar IA sem limite.
- Virar ferramenta de design genérica (editor visual, Figma): a saída é para agente de código.
- Competir por preço com extratores de DESIGN.md estático.

## 11. Horizonte

**v1 (lançamento, F0 a F4 da spec):** colar URL → ZIP → "escrever o design system" → biblioteca privada com categorias, etiquetas e busca; envio manual da skill; prompt de partida; catálogo com nível grátis e pago; planos, pacote avulso, tetos; administração do Jean. Interface em português, a Lyssxz como voz dos textos.

**v2 (até ~6 meses depois do lançamento):** adaptação com IA (mesclar design systems e gerar um próprio para a aplicação final) **(Jean: depois do lançamento)**; fila econômica com Batch API; comando da skill que envia direto para a biblioteca.

**Depois (2 a 3 anos):** a Lyssxz como parceira de conversa ("como faço esse efeito no meu projeto?"); vídeo como entrada; times e pastas compartilhadas para agências; compartilhar item por link. A visão: o lugar onde o dev brasileiro estuda o ofício dos melhores sites e sai com um sistema próprio.

## 12. Veredito: vale construir?

**Sim, com a ambição certa.**
- **Como ferramenta do Jean e vitrine na comunidade, sim sem dúvida.** O motor já existe e funciona, o Jean usa toda semana, o custo marginal de pôr um app em volta é baixo, e a skill aberta mais o app dão autoridade e audiência.
- **Como negócio, é uma aposta condicional.** A categoria está cheia e barata, e o custo estimado com Sonnet ou Opus fica acima da âncora de mercado. Dá lucro só se o motion medido for um diferencial que o dev vê e paga, ou se o custo cair perto de US$ 0,50.
- **Recomendação:** construir F0 a F2 como planejado (servem ao Jean de qualquer jeito), rodar as hipóteses 1 e 3 **antes** de investir pesado na F3 (pagamento) e na F4 (catálogo pago). Se a hipótese 1 falhar, lançar só com grátis e pacote avulso, sem assinatura.

## 13. Suposições e perguntas para o Jean

Suposições usadas aqui (confirmar ou corrigir):
1. VPS separada da do AtelieSys.
2. Plano grátis faz capturas sem IA com cota pequena e ganha um design system escrito de boas-vindas.
3. Câmbio de R$ 5,50 por dólar só para a conta da seção 6.
4. Persona "Rafa" (freelancer brasileiro com Claude Code) representa o público.
5. Lançamento só em português e para a comunidade brasileira.

Perguntas:
1. Qual faixa de preço você tem em mente para o plano pago? A conta da seção 6 mostra que R$ 29 com Sonnet dá menos de 2 design systems por mês.
2. Topa testar a hipótese 1 (lista de espera com exemplos e pré-venda) antes de construir a F3?
3. O design system de boas-vindas pode ser um item do catálogo em vez de uma extração ao vivo, para cortar o custo de conta falsa?
4. Catálogo pago com nome de marca no título ou só pela técnica? Recomendo pela técnica.
5. Bloquear captura de páginas de login, banco e pagamento no servidor (risco de phishing)?
6. Respeitar `robots.txt` na captura do servidor? (decisão marcada para a F2)
7. Qual o custo fixo mensal real (VPS, e-mail, contador) e como vai emitir nota (MEI, empresa)? Sem isso não sai o ponto de equilíbrio.
8. Lançar só em português ou também em inglês? Os concorrentes são globais e em inglês; português é foco, não limite.
9. O William vende para agências desde a v1 ou só depois dos times?
10. Licença da skill: alguma restrição a uso comercial por terceiros (alguém montar um Lyssxz concorrente em cima dela)?
