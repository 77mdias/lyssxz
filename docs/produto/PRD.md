# Lyssxz v1: documento de requisitos do produto (PRD)

Data: 2026-11-28. Autor: Orion (produto). Estado: **rascunho para aprovação do Jean**.

Base, nesta ordem de precedência (o primeiro vale sobre os outros):
1. `docs/superpowers/specs/2026-11-23-lyssxz-design.md` (citada como **spec §N**)
2. `docs/visao/visao-lyssxz.md` (citada como **visão §N**)
3. `docs/design/DESIGN.md` (citado como **design §N**)
4. README e exemplo de saída da skill `flowlyssxz` (`~/projects/flowlyssxz/README.md`, `design-systems/clips-design-system/`)

Mapa de fluxo e telas: `docs/produto/MAPA_DE_FLUXO.md`.

Legenda:
- **(Jean)**: decisão dele. Não se reabre aqui.
- **(spec)**: proposta da spec que o Jean ainda não confirmou.
- **(Atlas)**: suposição do Atlas para este PRD, a confirmar.
- **(proposta do PM)**: requisito que não está nos documentos de base e que eu acrescentei. Pode ser cortado sem quebrar o resto.
- **(hipótese)**: precisa de teste.

---

## 1. Contexto e objetivo

**Problema** (visão §1). O dev que constrói sites com IA reconhece um site bom, mas o que a IA entrega sai com cara de template. Para levar a técnica de uma referência para o próprio projeto, hoje ele anota cor, fonte e espaçamento no DevTools, tenta adivinhar como a animação foi feita e descreve tudo num prompt, e a IA inventa o que faltou. O movimento, que é o que separa um site memorável de um template, é justamente o que ele não consegue medir.

**O que o Lyssxz faz** (spec §1). O dev cola a URL de um site de referência e recebe:
- a **captura**: ZIP que roda o site offline, com animações e WebGL, para estudar;
- o **design system escrito**: `DESIGN.md` de 14 seções (marca, cor, tipografia, layout, forma, imagem, componentes, motion com catálogo e código, stack, acessibilidade, como reconstruir, como adaptar, medido × lido × interpretado), `tokens.json`, `tokens.css`, tema Tailwind, `motion.ts` e `preview.html`;
- um **prompt de partida** para colar no Claude Code ou no Cursor.

Tudo fica numa **biblioteca privada** com categorias, etiquetas e busca. Há um **catálogo** do Lyssxz com design systems prontos e prompts. A skill `flowlyssxz` continua aberta e grátis **(Jean)**; o app vende conveniência (servidor, fila, biblioteca, catálogo), não exclusividade (visão §6).

**Por que agora** (spec §1). O Jean já faz isso na máquina dele com a skill e quer um lugar próprio para a Lyssxz, para uso dele e para divulgar à comunidade.

**Resultado de negócio esperado** (visão §12). Duas ambições, em ordem:
1. **Ferramenta do Jean e vitrine na comunidade**: o Jean usa toda semana; a comunidade conhece a Lyssxz.
2. **Negócio condicional**: só se o portão de validação (seção 10) mostrar que devs pagam pelo motion medido e que o custo por design system cabe no preço.

**Métrica norte** (visão §7): **design systems aproveitados por semana** (definição exata na seção 9).

## 2. Público, persona e jobs

**Público** (visão §2):
- Primário: devs da comunidade brasileira que fazem sites e landings com IA, freelancers ou com produto próprio. Quem usa paga, pessoa física, cartão.
- Usuário zero: o Jean. Se ele não usa toda semana, o produto está errado.
- Secundário (fora da v1): agências pequenas, designers que programam.

**Persona principal: Rafa, 27, dev full-stack freelancer** (visão §2, suposição da Vega). Faz 2 a 4 sites por mês, usa Claude Code no terminal, guarda referências no Awwwards e em vídeos salvos sem ter onde organizar o que estudou. Quer entregar algo que o cliente ache "caro" sem copiar ninguém. Paga em real, no cartão, se a ferramenta economizar uma noite por projeto.

**Persona de operação: Jean (administrador).** Publica no catálogo, acompanha fila, falhas e gasto, atende pedidos de remoção.

**Persona externa: dono de um site capturado.** Não tem conta; quer o site dele fora do Lyssxz.

**Jobs-to-be-done:**
- **J1.** Quando acho um site com um movimento que eu não sei fazer, quero ver como ele foi feito com os valores reais, para levar a técnica para o meu projeto sem passar a noite no DevTools.
- **J2.** Quando começo um projeto novo, quero entregar ao meu agente de código um design system medido e um prompt pronto, para ele não inventar tokens e animações.
- **J3.** Quando estudei várias referências, quero tudo organizado num lugar só e fácil de achar, para reaproveitar no próximo projeto.
- **J4.** Quando já rodo a skill na minha máquina, quero mandar o resultado para a biblioteca, para não perder o que estudei.
- **J5 (Jean).** Quando o serviço está aberto à comunidade, quero ver fila, falhas e gasto num lugar só, para nenhum dia ruim custar mais que a receita do mês.
- **J6 (dono do site).** Quando descubro que meu site foi capturado, quero pedir a remoção, para meu conteúdo não circular.

## 3. Princípios do produto

Da visão §5, valem como critério de desempate em qualquer decisão de escopo:
1. **Estudar, não copiar (Jean).** Nada ajuda a publicar o desenho de outro site com dados trocados. Captura privada, expira, nunca tem link público. Textos e prompts empurram para "estude e faça o seu".
2. **Medido antes de interpretado.** Todo valor no `DESIGN.md` diz se foi medido, lido do código ou interpretado.
3. **Custo previsível antes de recurso novo.** Sequência fixa, teto por conta e teto global. Recurso que não cabe na conta de custo não entra.
4. **Privado por padrão (Jean).** A biblioteca é do dev e responsabilidade dele.
5. **Colar um link basta.** O primeiro resultado útil sai sem configurar nada.

Anti-objetivos (spec §3, visão §10): virar hospedagem pública de cópia de site; ajudar a publicar o desenho de outro site; vender o nome de uma marca; uma conta ou um ataque gastar IA sem limite; virar editor visual genérico; competir por preço com extratores de `DESIGN.md` estático.

## 4. Escopo

### 4.1 Dentro da v1 (F0 a F4 e lançamento)

| Área | O que entra | Fonte |
|---|---|---|
| Conta | E-mail e senha com verificação; GitHub **(spec)**; recuperar senha; aceitar termos; apagar conta **(proposta do PM)** | spec §7 |
| Extração no servidor | Colar URL → captura (ZIP) → "escrever o design system" → item na biblioteca. Fila com posição e andamento por etapa. URL interna, domínio bloqueado e página de login, banco ou pagamento recusados **(Atlas)** | spec §6.1, §6.2, §7; visão §8 |
| Envio manual | Enviar o que a skill gerou na máquina (`DESIGN.md` e `tokens.json`; demais arquivos opcionais). Não conta na cota | spec §7 |
| Biblioteca privada | Itens design system e prompt; categoria, etiquetas, busca; renomear, apagar, baixar tudo; ver `DESIGN.md` e `preview.html` | spec §7 |
| Prompt de partida | Montado por modelo fixo de texto a partir dos tokens, sem custo de IA, a cada design system | spec §6.1 |
| Catálogo | Design systems prontos (sem telas, fontes e logo) e prompts; nível grátis e pago; "copiar para a minha biblioteca"; o Jean publica pela administração | spec §7 |
| Planos e cotas | Grátis, pago mensal, pacote avulso de 12 meses **(spec)**; Stripe, reais, cartão **(spec)**; cota mensal por conta; teto diário global com trava | spec §7, §8 |
| Remoção | Pedido do dono de um site: tira do catálogo, bloqueia o domínio, apaga ZIPs e imagens daquele domínio **(spec)** | spec §6.2 |
| Administração | Só o Jean: fila, falhas, gasto do dia, publicar e remover do catálogo, pedidos de remoção, domínios bloqueados | spec §7 |
| Portão de validação | Lista de espera com três design systems de exemplo e pré-venda; custo medido no teste da F2 **(Atlas)** | visão §9, §12 |
| Interface | Só em português do Brasil **(Atlas)**. A Lyssxz é a voz dos textos e dos estados vazios, sem rosto nem chat | spec §7; design §6 |
| Hospedagem | VPS separada da do AtelieSys **(Atlas)**; nada depende do nome do domínio fora de configuração **(Jean)** | spec §4, §10 |

### 4.2 Fora da v1

| Item | Quando | Fonte |
|---|---|---|
| Adaptação com IA (mesclar design systems, gerar um próprio) | v2 (F5) **(Jean)** | spec §3, §11 |
| Fila econômica com Batch API | v2 | spec §8; visão §11 |
| Comando da skill que envia direto para a biblioteca | v2 | spec §7; visão §11 |
| Conversa livre com a Lyssxz | Depois | spec §3 |
| Compartilhar item por link | Depois | spec §7 |
| Times, pastas compartilhadas, venda para agências | Depois | spec §3; visão §11 |
| Vídeo como entrada | Depois | spec §3 |
| Página pública de perfil | Depois | spec §3 |
| App de celular | Fora | spec §3 |
| Interface em inglês | Pergunta aberta (P8) | visão §13 |
| Captura de várias páginas de um mesmo site | Fora: a v1 captura uma página, desktop e mobile | spec §6.1 |

### 4.3 Planos e números (variáveis, sem valores inventados)

Os números dos planos saem do teste pago da F2 e do portão. Este PRD usa variáveis; quem constrói as trata como **configuração**, nunca como constante no código (spec §8).

| Variável | Significado | Como se define |
|---|---|---|
| `P_plano` | Preço mensal do plano pago, em reais | Jean, depois do portão |
| `custo_extração` | Custo real médio de um design system escrito, em reais | Teste pago da F2 × `câmbio` |
| `fatia_IA` | Fatia do preço aceita para IA | 30% **(spec)** |
| `L_plano` | Design systems escritos por mês no plano pago | `L_plano = (P_plano × fatia_IA) ÷ custo_extração`, arredondado para baixo |
| `P_pacote`, `N_pacote` | Preço e quantidade de extrações do pacote avulso | `P_pacote ≥ N_pacote × custo_extração ÷ fatia_IA` (visão §6) |
| `validade_pacote` | Validade do pacote | 12 meses **(spec)** |
| `C_grátis`, `C_plano` | Capturas sem IA por mês, grátis e pago | Capacidade medida do trabalhador na F2 **(proposta do PM)** |
| `teto_diário_global` | Gasto máximo de IA do serviço por dia | Jean; regra: um dia ruim não passa da receita do mês (visão §6) |
| `câmbio` | Reais por dólar para converter custo em limite | Configuração (spec §8) |
| `validade_zip` | Vida do ZIP da captura | 7 dias **(spec)** |
| `T_max_captura`, `S_max_captura` | Tempo e tamanho máximos por captura | Configuração; proposta inicial 10 min e 300 MB **(proposta do PM)**, ajustar na F2 |
| `validade_link` | Vida do link assinado de download | Proposta: 5 min **(proposta do PM)** |

**Plano grátis (Atlas):** biblioteca, envio manual, catálogo grátis, `C_grátis` capturas sem IA por mês e um **design system de boas-vindas**. O grátis não pede "escrever o design system" além das boas-vindas, mas pode comprar pacote avulso.

**Design system de boas-vindas: duas opções para o Jean decidir (pergunta P2):**

| | Opção A: extração ao vivo | Opção B: item do catálogo |
|---|---|---|
| Como funciona | A primeira extração da conta é por conta da casa, numa URL que o dev escolhe | Na primeira entrada, o dev escolhe um item pago do catálogo (ou recebe um fixo) que vai para a biblioteca dele |
| Ativação | Mais forte: o dev vê o motor no site que ele quer estudar | Mais fraca: vê o resultado, mas não do site dele |
| Custo | Uma `custo_extração` por conta nova; conta falsa vira ralo (visão §8) | Zero de IA |
| Depende de | Fila, teto global, verificação de e-mail, limite por IP | Catálogo pronto: só funciona depois da F4 |
| Risco | Abuso da cota grátis | Catálogo fraco derruba a ativação |

**Recomendação do PM:** B no lançamento, por cortar o ralo e não depender da hipótese 3; A vira configuração ligável se o custo medido no portão ficar perto de US$ 0,50. As histórias PL-02a e PL-02b cobrem as duas; só uma é construída.

## 5. Histórias de usuário

Formato: **ID · título · prioridade (MoSCoW) · fase · fonte**. Fases: F0 fundação, F1 biblioteca, F2 motor, Portão, F3 cotas e pagamento, F4 catálogo e administração, L lançamento.

Regras que valem para todas as histórias:
- Toda tela tem os estados **carregando, vazio, erro, sucesso e sem permissão** desenhados (Lyra detalha). Texto de erro diz o que aconteceu e o que fazer, na voz da Lyssxz, sem exclamação (design §1).
- Todo recurso de um usuário acessado por outro usuário responde como **inexistente** (404), nunca 403, para não revelar que existe (spec §6.2, RLS).
- O dono de qualquer dado vem só da sessão, nunca de um campo enviado pelo navegador (spec §6.2).

### 5.1 Conta (CT)

**CT-01 · Cadastrar com e-mail e senha · Must · F0 · spec §7**
Como Rafa, quero criar conta com e-mail e senha, para guardar o que estudo.
- Dado um e-mail novo e uma senha que cumpre a política, quando envio o cadastro, então a conta é criada como **não verificada** e recebo um e-mail com link de verificação.
- Dado uma conta não verificada, quando tento capturar, enviar arquivo ou copiar do catálogo, então vejo "Confirme seu e-mail para continuar" com botão para reenviar o link.
- Dado um e-mail já cadastrado, quando tento cadastrar de novo, então a resposta é a mesma de um cadastro novo ("Enviamos um link para o seu e-mail"), sem revelar que a conta existe.
- Dado que não marquei o aceite dos termos de uso e da política de privacidade, quando envio o cadastro, então ele não é enviado e o campo de aceite mostra o erro.

**CT-02 · Verificar e-mail · Must · F0 · spec §7; visão §8**
- Dado um link de verificação válido, quando abro, então a conta passa a verificada e caio na biblioteca.
- Dado um link vencido ou já usado, quando abro, então vejo "Este link venceu" com botão para pedir outro.

**CT-03 · Entrar com GitHub · Should · F0 · spec §7 (spec: público dev)**
- Dado que não tenho conta, quando entro com GitHub e autorizo, então a conta é criada já verificada com o e-mail principal verificado do GitHub, depois do aceite dos termos.
- Dado que já tenho conta por e-mail com o mesmo e-mail verificado do GitHub, quando entro com GitHub, então entro na mesma conta (sem duplicar).
- Dado que cancelo a autorização no GitHub, quando volto ao Lyssxz, então vejo a tela de entrar com "Entrada pelo GitHub cancelada", sem conta criada.

**CT-04 · Entrar, sair e recuperar senha · Must · F0 · spec §7**
- Dado e-mail e senha corretos, quando entro, então caio na biblioteca.
- Dado e-mail ou senha errados, quando entro, então vejo "E-mail ou senha não conferem", sem dizer qual dos dois.
- Dado 5 tentativas erradas seguidas para o mesmo e-mail em 15 min **(proposta do PM)**, quando tento a sexta, então a entrada fica bloqueada por 15 min com aviso.
- Dado que peço recuperação de senha, quando informo um e-mail, cadastrado ou não, então vejo a mesma mensagem e, se a conta existe, recebo um link de uso único.
- Dado que estou dentro, quando clico em sair, então a sessão termina e páginas do app redirecionam para entrar.

**CT-05 · Apagar a minha conta · Must · L · (proposta do PM: direito de eliminação da LGPD)**
Como Rafa, quero apagar minha conta e tudo o que guardei, para exercer meu direito sobre meus dados.
- Dado que estou em Conta, quando peço para apagar e digito meu e-mail para confirmar, então a conta, a biblioteca, os pedidos e todos os arquivos guardados são apagados de forma permanente, e recebo e-mail de confirmação.
- Dado que tenho assinatura ativa, quando apago a conta, então a assinatura é cancelada na Stripe no mesmo ato, sem reembolso automático do período em curso (texto deixa isso claro antes da confirmação).
- Dado que a conta foi apagada, quando alguém consulta os registros, então ficam só o que a lei obriga a guardar (registros de pagamento) e o registro de custo sem dado pessoal.

**CT-06 · Cadastro fechado até o lançamento · Must · F0 · (proposta do PM)**
- Dado que o lançamento não aconteceu, quando um e-mail fora da lista de convidados tenta cadastrar, então vê "O Lyssxz ainda não abriu. Entre na lista de espera" com link para a lista (WL-01).
- Dado que o Jean liga a abertura por configuração, quando qualquer e-mail cadastra, então o cadastro segue CT-01.

### 5.2 Extração no servidor (EX)

Sequência fixa (spec §6.1): pedido **capturar** = etapas `capturando` e `medindo` (sem IA); pedido **escrever o design system** = `escrevendo`, `gerando` e `guardando` (é a unidade que conta na cota). Estados e transições: `MAPA_DE_FLUXO.md`, diagrama 2.

**EX-01 · Colar URL e pedir captura · Must · F2 · spec §6.1, §7**
Como Rafa, quero colar a URL de um site, para receber a captura e a medição dele.
- Dado que estou verificado e tenho captura disponível na cota, quando colo uma URL `http` ou `https` válida e clico em "Extrair", então um pedido é criado no estado `na_fila` e vou para a tela do pedido em até 1 s.
- Dado que colo uma URL sem esquema (`exemplo.com/pagina`), quando envio, então o app completa com `https://` e mostra a URL final antes de criar o pedido.
- Dado um esquema que não é `http` nem `https` (`file:`, `ftp:`, `javascript:`, `data:`), quando envio, então nenhum pedido é criado e o campo mostra "Só endereços http e https".
- Dado que já tenho uma captura `pronto` e não vencida da mesma URL, quando peço de novo, então o app oferece abrir a existente ou capturar outra vez (a nova conta na cota) **(proposta do PM)**.

**EX-02 · Recusar endereço interno · Must · F2 · spec §6.2**
- Dado uma URL cujo host resolve para endereço privado, de loopback, link-local ou de metadados de nuvem (IPv4 ou IPv6), quando envio, então nenhum pedido é criado, nada conta na cota e vejo "Esse endereço não é público".
- Dado uma URL pública que redireciona, em qualquer salto, para endereço interno, quando a captura segue o redirecionamento, então o pedido vai para `bloqueado` com motivo "endereço interno", o que já foi baixado é descartado e nada conta na cota.
- Dado uma página pública que pede um sub-recurso de endereço interno, quando a captura roda, então aquele sub-recurso é recusado pelo proxy, a captura continua e o relatório do pedido lista o recurso como "recusado".
- Dado um host que muda de IP entre a checagem e a conexão (troca de DNS), quando a captura conecta, então a checagem vale para o IP efetivamente conectado (o teste automatizado cobre esse caso).

**EX-03 · Recusar domínio bloqueado · Must · F2 · spec §6.2; visão §8**
- Dado um domínio (ou subdomínio dele) na lista de bloqueados, quando envio a URL, então nenhum pedido é criado e vejo "O dono deste site pediu para ele não ser capturado aqui".
- Dado um pedido `na_fila` cujo domínio é bloqueado antes de começar, quando o trabalhador o pega, então o pedido vai para `bloqueado` sem abrir o site e nada conta na cota.

**EX-04 · Recusar página de login, banco ou pagamento · Must · F2 · visão §8 (Atlas)**
Como Jean, quero que o servidor não capture páginas de login, banco e pagamento, para o Lyssxz não virar kit de phishing.
- Dado um domínio na lista configurável de bancos, carteiras e meios de pagamento **(proposta do PM)**, quando envio a URL, então nenhum pedido é criado e vejo "Páginas de banco, login e pagamento não são capturadas".
- Dado uma URL cujo caminho bate com a lista configurável de padrões sensíveis (por exemplo `/login`, `/entrar`, `/signin`, `/checkout`, `/pagamento`) **(proposta do PM)**, quando envio, então nenhum pedido é criado, com a mesma mensagem.
- Dado que a página carregada tem, visível na primeira tela ou no documento, campo de senha (`input[type=password]`) ou campo de cartão (`autocomplete` `cc-number` ou `cc-csc`) **(proposta do PM)**, quando a etapa `capturando` detecta, então o pedido vai para `bloqueado` com motivo "página sensível", o ZIP é descartado e nada conta na cota.
- Dado um bloqueio por página sensível, quando o Jean abre a administração, então o pedido aparece com URL, conta e motivo, para ele calibrar a regra.

**EX-05 · Ver a fila com posição e etapas · Must · F2 · spec §7; design §7, §8.5**
- Dado um pedido `na_fila`, quando abro a tela do pedido, então vejo a posição na fila ("2º na fila") e ela se atualiza sozinha em até 5 s depois de mudar.
- Dado um pedido em andamento, quando ele troca de etapa, então a linha de etapas `capturar · medir · escrever · gerar · guardar` marca a feita com ✓ e destaca a atual em até 5 s, e a barra de progresso reflete o estado real, nunca um tempo fingido.
- Dado que fecho a aba e volto depois, quando abro "Capturas", então vejo cada pedido com o estado atual.
- Dado um pedido parado na mesma etapa além de `T_max_captura`, quando o tempo estoura, então o pedido vai para `falhou` com motivo "tempo esgotado" e nada conta na cota.

**EX-06 · Baixar o ZIP da captura · Must · F2 · spec §6.2, §7**
- Dado um pedido `pronto`, quando clico em "Baixar captura", então recebo o ZIP por link assinado que vale `validade_link` e só funciona para mim.
- Dado um link assinado copiado e aberto por outra pessoa depois de `validade_link`, quando ela abre, então o download é recusado.
- Dado o ZIP baixado, quando sigo as instruções do ZIP (`abrir.sh` ou `abrir.bat`), então o site roda offline (garantia do capturador da skill, conferida na F2 com as três capturas de teste).
- Dado que a captura tem mais de `validade_zip` dias, quando abro o pedido, então o botão de baixar some e vejo "Esta captura venceu em DD/MM. O design system e as imagens continuam na sua biblioteca".
- Dado que o ZIP venceu, quando o sistema faz a limpeza, então o arquivo é apagado do armazenamento, não só escondido.

**EX-07 · Escrever o design system · Must · F2 · spec §6.1, §7**
Como Rafa, quero pedir o design system escrito com um clique a partir da captura, para ter o sistema medido sem escrever nada.
- Dado uma captura `pronto` e não vencida e cota de design system disponível, quando clico em "Escrever o design system", então um pedido de escrita entra em `na_fila` e vejo quanto da cota ele vai usar ("Usa 1 dos seus N design systems deste mês") antes de confirmar.
- Dado que o pedido de escrita passa por `escrevendo`, `gerando` e `guardando`, quando chega a `pronto`, então existe na biblioteca um item do tipo design system com `DESIGN.md`, `tokens.json`, `tokens.css`, tema Tailwind, `motion.ts`, `preview.html` e a pasta de imagens citada no `DESIGN.md`, com título sugerido, URL de origem e um prompt de partida ligado (PP-01).
- Dado que o pedido chegou a `pronto`, quando confiro o `DESIGN.md`, então ele tem as 14 seções e o `ds_build.py` rodou sem aviso; se houver aviso, o item é criado com selo "gerado com avisos" e os avisos listados no item.
- Dado que o pedido terminou em `pronto`, quando confiro meu uso, então exatamente uma unidade foi descontada da cota (primeiro do plano, depois do pacote, seção 5.7).
- Dado que a captura venceu, quando abro o pedido, então o botão "Escrever o design system" não aparece e vejo "Capture de novo para escrever o design system".

**EX-08 · Falha não desconta cota · Must · F2 · spec §6.1, §8**
- Dado um pedido que termina em `falhou` em qualquer etapa, quando confiro meu uso, então nada foi descontado da minha cota, de captura ou de design system.
- Dado um pedido de escrita que falhou depois de chamar o modelo, quando o Jean confere o gasto do dia, então o custo real dessa chamada está somado no teto global.
- Dado um pedido `falhou`, quando abro, então vejo a etapa onde falhou, um motivo em linguagem simples (site recusou a captura, tempo esgotado, tamanho máximo, erro na escrita, erro ao gerar) e o botão "Tentar de novo", que cria um pedido novo.
- Dado uma falha transitória, quando ela acontece, então o sistema tenta de novo sozinho até o limite configurado antes de ir para `falhou` (política de tentativas: quem constrói, spec §14).

**EX-09 · Cota esgotada · Must · F3 · spec §7, §8**
- Dado que usei todas as capturas do mês, quando clico em "Extrair", então nenhum pedido é criado e vejo "Suas N capturas deste mês acabaram. Renova em DD/MM", com link para planos.
- Dado que usei toda a cota de design system do plano e não tenho saldo de pacote, quando clico em "Escrever o design system", então nenhum pedido é criado e vejo o mesmo padrão de aviso com as opções "Comprar pacote" e, se não assino, "Ver planos".
- Dado que tenho saldo de pacote, quando a cota do plano acaba, então o pedido segue usando o pacote, e a confirmação diz "Usa 1 do seu pacote (vence em DD/MM)".
- Dado dois pedidos simultâneos com uma única unidade de cota, quando ambos são enviados, então só um é aceito (teste de corrida obrigatório).

**EX-10 · Teto global travado · Must · F3 · spec §7 (spec), §8**
Como Jean, quero que o gasto de IA do serviço pare no teto do dia, para um dia ruim não custar mais que a receita do mês.
- Dado que o gasto de IA do dia atingiu `teto_diário_global`, quando um pagante (plano ativo ou saldo de pacote) pede para escrever um design system, então o pedido fica em `na_fila` marcado "adiado para amanhã" e a tela diz "A Lyssxz atingiu o limite de hoje. Seu pedido roda amanhã a partir de 00h (horário de Brasília) **(proposta do PM: fuso)**".
- Dado o teto atingido, quando uma conta grátis pede o design system de boas-vindas (opção A), então nenhum pedido é criado e vejo "Hoje não dá. Tente amanhã".
- Dado um pedido de escrita já em `na_fila` quando o teto trava, quando o trabalhador chega nele, então ele não chama o modelo: pagante fica adiado, grátis vai para `falhou` com motivo "limite do dia", sem desconto.
- Dado que o teto travou, quando isso acontece pela primeira vez no dia, então o Jean recebe um e-mail com gasto, teto e pedidos adiados.
- Dado o teto travado, quando alguém pede só captura (sem IA), então a captura segue normalmente (o teto é de gasto de IA).
- Dado a virada do dia, quando o teto zera, então os pedidos adiados rodam na ordem em que entraram.

**EX-11 · Ver o design system e o preview com segurança · Must · F2 · spec §6.2**
- Dado um item de design system, quando abro o `DESIGN.md`, então ele aparece como markdown sanitizado: sem script, sem `iframe`, sem HTML ativo, links externos com `rel="noopener noreferrer"`.
- Dado um item com `preview.html`, quando abro o preview, então ele roda isolado (outra origem ou `iframe` com `sandbox`) e não consegue ler cookies, sessão ou dados do app (teste automatizado tenta ler `document.cookie` do app e falha).

**EX-12 · Aviso quando o pedido termina · Could · L · (proposta do PM)**
- Dado que pedi uma captura ou escrita e saí da tela, quando o pedido chega a `pronto` ou `falhou`, então recebo um e-mail com o link do pedido, se não desliguei esse aviso em Conta.

### 5.3 Envio manual (EM)

**EM-01 · Enviar o que a skill gerou · Must · F1 · spec §7**
Como dev que já usa a skill, quero enviar o design system que gerei na minha máquina, para tê-lo na biblioteca sem gastar cota.
- Dado que envio um `DESIGN.md` e um `tokens.json` válidos, quando confirmo, então um item de design system é criado na biblioteca com um prompt de partida ligado (PP-01), e nada conta na cota.
- Dado que envio também os demais arquivos que a skill gera (`tokens.css`, tema Tailwind, `motion.ts`, `preview.html`, pasta `assets/`), soltos ou num ZIP da pasta `design-systems/<marca>-design-system/` **(proposta do PM)**, quando confirmo, então eles entram no mesmo item.
- Dado um envio sem `DESIGN.md` ou sem `tokens.json`, quando confirmo, então nada é criado e vejo qual arquivo falta.
- Dado um `tokens.json` que não é JSON válido, quando confirmo, então nada é criado e vejo "O tokens.json não abriu: erro na linha L".
- Dado um envio acima do limite de tamanho por item **(proposta do PM: configuração, proposta inicial 50 MB)** ou com tipo de arquivo fora da lista permitida, quando confirmo, então nada é criado e vejo o limite.
- Dado um `preview.html` enviado, quando abro, então ele segue a mesma regra de isolamento de EX-11.

**EM-02 · Origem do item enviado · Should · F1 · (proposta do PM)**
- Dado um envio, quando preencho a URL de origem (opcional), então o item mostra o domínio de origem e entra na busca por domínio.
- Dado um domínio de origem na lista de bloqueados, quando envio, então o item é criado sem a pasta de imagens e vejo "Imagens deste domínio não são guardadas a pedido do dono do site".

### 5.4 Biblioteca (BI)

**BI-01 · Ver a biblioteca · Must · F1 · spec §7; design §7**
- Dado que tenho itens, quando abro a biblioteca, então vejo cartões com miniatura (quando houver), título, tipo, origem em mono, categoria e etiquetas, do mais recente para o mais antigo.
- Dado que não tenho itens, quando abro a biblioteca, então vejo o estado vazio na voz da Lyssxz com o campo de URL (F2 em diante) e o atalho para enviar arquivos da skill.
- Dado que outro usuário tenta abrir um item meu pelo endereço, quando abre, então recebe 404.

**BI-02 · Categoria e etiquetas · Must · F1 · spec §7**
- Dado um item, quando escolho uma categoria, então o item fica em uma categoria só; posso criar uma categoria nova no mesmo campo **(proposta do PM: categorias são do usuário, uma por item)**.
- Dado um item, quando adiciono etiquetas, então ele aceita várias, sem diferença de maiúscula e minúscula, e sugere as que já uso.
- Dado que apago uma categoria em uso, quando confirmo, então os itens dela ficam "sem categoria" e nada é apagado.

**BI-03 · Buscar e filtrar · Must · F1 · spec §7**
- Dado uma biblioteca com até 500 itens, quando digito na busca, então os resultados aparecem em até 500 ms (p95, no servidor) e consideram título, etiquetas, categoria e domínio de origem.
- Dado filtros por tipo (design system ou prompt), categoria e etiqueta, quando combino filtros, então vejo só os itens que atendem a todos.
- Dado uma busca sem resultado, quando termina, então vejo "Nada com 'termo'" e a opção de limpar a busca.
- Dado que busco por um termo que só aparece no texto do `DESIGN.md`, quando a busca no conteúdo existir, então o item aparece **(Could, proposta do PM)**.

**BI-04 · Renomear · Must · F1 · spec §7**
- Dado um item, quando troco o título e confirmo, então o novo título aparece na lista e na busca; título vazio não é aceito.

**BI-05 · Baixar tudo · Must · F1 · spec §7; visão §7**
- Dado um item de design system, quando clico em "Baixar tudo", então recebo um ZIP com todos os arquivos do item (sem o ZIP da captura) por link assinado.
- Dado um item, quando baixo um arquivo só (por exemplo `tokens.css`), então recebo só ele.
- Dado qualquer um desses downloads, quando acontece, então ele conta como aproveitamento do item (seção 9).

**BI-06 · Apagar · Must · F1 · spec §7**
- Dado um item, quando peço para apagar, então vejo "Apagar 'título'? Isso não pode ser desfeito" e o item só some depois que confirmo.
- Dado que confirmei, quando o item é apagado, então seus arquivos saem do armazenamento (não só da lista) e o prompt de partida ligado é apagado junto, com aviso antes da confirmação.
- Dado um item copiado do catálogo, quando apago, então o item do catálogo não é afetado.

**BI-07 · Ver um item · Must · F1 · spec §7; design §2**
- Dado um item de design system, quando abro, então vejo o `DESIGN.md` em tela de leitura (papel vegetal), a lista de arquivos com botão de baixar, os tokens principais como chips e o botão para abrir o preview.
- Dado um item de prompt, quando abro, então vejo o texto com botão "Copiar".

**BI-08 · Criar prompt escrito ou colado · Must · F1 · spec §7**
- Dado que clico em "Novo prompt", quando preencho título e texto e salvo, então um item do tipo prompt é criado, com categoria e etiquetas como qualquer item.
- Dado um prompt meu, quando edito o texto e salvo, então a versão nova substitui a antiga.

### 5.5 Prompt de partida (PP)

**PP-01 · Receber o prompt de partida · Must · F1 (envio) e F2 (extração) · spec §6.1, §7**
Como Rafa, quero um prompt pronto a partir do design system, para colar no Claude Code ou no Cursor e começar.
- Dado que um item de design system é criado (por extração, envio ou cópia do catálogo), quando ele fica pronto, então nasce junto um item de prompt ligado a ele, montado por modelo fixo de texto a partir do `tokens.json`, sem chamada de IA e sem custo.
- Dado o prompt de partida, quando leio, então ele aponta para os arquivos do design system, pede para estudar as técnicas e montar identidade própria, e não manda reproduzir textos, marca ou layout do site de origem (anti-objetivo da spec §3).
- Dado o prompt de partida, quando clico em "Copiar", então o texto vai para a área de transferência, vejo "Copiado" e o clique conta como aproveitamento (seção 9).
- Dado um `tokens.json` sem algum grupo de token esperado, quando o prompt é montado, então o trecho daquele grupo é omitido, sem texto quebrado nem chave vazia.

### 5.6 Catálogo (CA)

**CA-01 · Ver o catálogo · Must · F4 · spec §7**
- Dado que estou dentro, quando abro o catálogo, então vejo os itens publicados com título, descrição, técnica de motion em destaque, tipo, nível (grátis ou do plano pago) e etiquetas, com filtro por nível e tipo.
- Dado um item do catálogo, quando abro, então vejo o `DESIGN.md` (sem imagens) e o preview, se houver.
- Dado que sou visitante sem conta, quando abro o catálogo, então vejo a lista e a descrição, e "Copiar para a minha biblioteca" leva ao cadastro **(Should, proposta do PM: o catálogo serve de vitrine)**.

**CA-02 · Copiar item grátis para a biblioteca · Must · F4 · spec §7**
- Dado um item grátis, quando clico em "Copiar para a minha biblioteca", então uma cópia entra na minha biblioteca com um prompt de partida ligado, e não conta na cota.
- Dado que já copiei aquele item, quando clico de novo, então vejo "Já está na sua biblioteca" com link para a cópia.
- Dado que o Jean atualiza ou remove o item do catálogo depois, quando abro minha cópia, então ela continua igual **(proposta do PM: a cópia é um retrato)**.

**CA-03 · Item pago sem plano · Must · F4 · spec §7**
- Dado um item do nível pago e uma conta sem plano ativo, quando clico em "Copiar", então nada é copiado e vejo "Este item é do plano pago" com o botão para ver planos.
- Dado um assinante, quando copia um item pago, então a cópia segue CA-02.
- Dado que a assinatura acaba, quando abro uma cópia de item pago feita durante a assinatura, então ela continua na minha biblioteca **(proposta do PM)**.
- Dado que o portão decidiu lançar sem assinatura, quando o catálogo abre, então todos os itens publicados são do nível grátis **(proposta do PM; pergunta P5)**.

**CA-04 · Jean publica no catálogo · Must · F4 · spec §6.2, §7**
Como Jean, quero publicar um item da minha biblioteca no catálogo escolhendo o nível, para alimentar o catálogo sem trabalho duplicado.
- Dado um item da biblioteca do Jean, quando ele escolhe "Publicar no catálogo" e o nível, então o item publicado sai **sem imagens, sem arquivos de fonte e sem logo**, e a publicação só fica visível depois que ele confirma na prévia.
- Dado a prévia de publicação, quando o `DESIGN.md` cita imagem que foi retirada, então a prévia lista cada citação para o Jean revisar o texto antes de publicar (o texto precisa ler bem sem elas, spec §6.2).
- Dado a prévia, quando o título contém um nome de domínio ou de marca, então a prévia mostra o alerta "Título com nome de marca" **(proposta do PM; pergunta P6)**.
- Dado um usuário que não é administrador, quando tenta publicar ou acessar a rota de publicação, então recebe 404.

**CA-05 · Remover item do catálogo · Must · F4 · spec §7**
- Dado um item publicado, quando o Jean remove, então ele some do catálogo imediatamente e as cópias nas bibliotecas continuam (spec §6.2).

### 5.7 Planos, pacote avulso e cotas (PL)

**PL-01 · Ver planos · Must · F3 · spec §7**
- Dado que abro Planos (com ou sem conta), quando a página carrega, então vejo grátis, pago e pacote avulso com o que cada um inclui (capturas por mês, design systems por mês ou por pacote, catálogo pago, validade do pacote) em reais, lidos da configuração.
- Dado que o portão decidiu lançar sem assinatura, quando abro Planos, então vejo só grátis e pacote avulso.

**PL-02a · Boas-vindas por extração ao vivo (opção A) · Must se A · F3 · visão §6 (Atlas)**
- Dado uma conta grátis verificada que nunca usou as boas-vindas, quando pede para escrever um design system, então o pedido segue EX-07 sem descontar nada e marca as boas-vindas como usadas.
- Dado um mesmo IP ou dispositivo que já usou as boas-vindas em outra conta nos últimos 30 dias **(proposta do PM)**, quando uma conta nova tenta, então o pedido é recusado com "As boas-vindas já foram usadas neste aparelho".

**PL-02b · Boas-vindas por item do catálogo (opção B) · Must se B · F4 · visão §13 P3 (Atlas)**
- Dado uma conta nova verificada, quando entra pela primeira vez, então vê uma escolha de itens pagos do catálogo marcados pelo Jean como "de boas-vindas" e o escolhido vai para a biblioteca como em CA-02.
- Dado que já escolhi, quando volto, então a escolha não aparece de novo.

**PL-03 · Assinar o plano pago · Must · F3 · spec §7**
- Dado uma conta verificada sem plano, quando clico em "Assinar", então vou ao checkout da Stripe com o preço em reais e cartão.
- Dado que paguei, quando volto ao Lyssxz, então vejo "Confirmando seu pagamento" até o webhook chegar, e o plano só fica ativo quando a Stripe confirma pelo webhook (nunca pela página de retorno).
- Dado que o webhook confirmou, quando abro Conta, então vejo o plano ativo, o período e a cota nova.
- Dado que desisto no checkout, quando volto, então nada muda na conta.
- Dado o mesmo evento de webhook entregue duas vezes, quando é processado, então o efeito acontece uma vez só (teste obrigatório).

**PL-04 · Comprar pacote avulso · Must · F3 · spec §7**
- Dado qualquer conta verificada, grátis ou paga, quando compro um pacote, então depois do webhook o saldo aumenta em `N_pacote` com validade de `validade_pacote` a partir da compra.
- Dado vários pacotes, quando uso, então o que vence primeiro é usado primeiro **(proposta do PM)**.
- Dado um pacote vencido, quando confiro o saldo, então as extrações restantes dele não aparecem mais.

**PL-05 · Ver uso e saldo · Must · F3 · spec §7**
- Dado que estou dentro, quando abro Conta, então vejo capturas usadas e restantes no mês, design systems usados e restantes do plano, saldo de pacote com vencimento e data da renovação.
- Dado a barra do app, quando a cota de design system passa de 80%, então aparece um aviso discreto com o restante **(Should, proposta do PM)**.

**PL-06 · Cancelar e mudar pagamento · Must · F3 · spec §7**
- Dado um assinante, quando clico em "Gerenciar assinatura", então vou ao portal da Stripe para cancelar ou trocar cartão.
- Dado que cancelei, quando o webhook chega, então o plano fica ativo até o fim do período pago e depois a conta volta ao grátis, sem perder itens da biblioteca.
- Dado que a cobrança da renovação falha, quando a Stripe encerra as tentativas e avisa pelo webhook, então a conta volta ao grátis e recebo e-mail **(proposta do PM)**.

**PL-07 · Ciclo da cota · Must · F3 · spec §8**
- Dado um assinante, quando começa um novo período da assinatura, então a cota de design systems e de capturas do plano volta ao cheio, sem acumular a sobra.
- Dado uma conta grátis, quando vira o mês do calendário, então `C_grátis` volta ao cheio **(proposta do PM: mês do calendário para o grátis)**.

### 5.8 Pedido de remoção do dono de um site (RM)

**RM-01 · Pedir remoção · Must · F4 · spec §6.2 (spec)**
Como dono de um site, quero pedir que meu site saia do Lyssxz, para meu conteúdo não circular.
- Dado a página pública "Pedido de remoção", quando informo domínio, e-mail de contato, relação com o site e descrição, e envio, então o pedido é registrado e recebo e-mail de confirmação com número do pedido.
- Dado um envio sem domínio válido ou sem e-mail, quando envio, então o formulário aponta o campo.
- Dado vários envios do mesmo IP em pouco tempo, quando passam do limite **(proposta do PM: 5 por hora)**, então os seguintes são recusados com aviso.

**RM-02 · Jean decide e o sistema executa · Must · F4 · spec §6.2 (spec)**
- Dado um pedido aberto, quando o Jean aprova, então, no mesmo ato: os itens do catálogo daquele domínio saem; o domínio entra na lista de bloqueados; os ZIPs de captura e as pastas de imagens daquele domínio são apagados de todas as contas; os textos (`DESIGN.md`, tokens) nas bibliotecas privadas ficam.
- Dado a aprovação, quando termina, então o solicitante recebe e-mail dizendo o que foi feito, e o pedido mostra quantos arquivos e itens foram afetados.
- Dado um item privado que perdeu as imagens, quando o dono abre, então vê "Imagens removidas a pedido do dono do site" **(proposta do PM)**.
- Dado que o Jean recusa um pedido, quando registra o motivo, então o solicitante recebe e-mail com o motivo.
- Dado um pedido aberto há mais de `prazo_remoção` dias **(proposta do PM: variável, Jean define)**, quando o Jean abre a administração, então o pedido aparece destacado.

### 5.9 Administração do Jean (AD)

Toda rota de administração responde 404 para quem não é administrador. O papel de administrador vem do banco, nunca de configuração no navegador.

**AD-01 · Ver a fila · Must · F2 (mínima) e F4 (completa) · spec §7**
- Dado que sou administrador, quando abro a fila, então vejo cada pedido com conta, URL, tipo (captura ou escrita), estado, etapa, tempo na etapa e posição.
- Dado um pedido em andamento, quando ele muda de estado, então a fila mostra em até 5 s.

**AD-02 · Ver falhas e bloqueios · Must · F2 · spec §7**
- Dado pedidos em `falhou` ou `bloqueado`, quando abro falhas, então vejo etapa, motivo, mensagem técnica, custo gasto e tentativas, com filtro por motivo e por dia.

**AD-03 · Ver o gasto do dia · Must · F2 (registro) e F3 (teto) · spec §7, §8**
- Dado o dia corrente, quando abro gasto, então vejo o total gasto em IA (centavos de dólar e reais pelo `câmbio`), o teto, a porcentagem usada, os pedidos adiados e o custo médio por design system nos últimos 7 e 30 dias, por modelo e esforço.
- Dado um mês, quando abro gasto, então vejo custo de IA ÷ receita por plano e no total, com alerta acima de 30% (visão §7).

**AD-04 · Publicar e remover do catálogo · Must · F4** · ver CA-04 e CA-05.

**AD-05 · Atender pedidos de remoção · Must · F4** · ver RM-02.

**AD-06 · Gerenciar domínios bloqueados · Must · F2 (lista) e F4 (tela) · spec §6.2; visão §8**
- Dado a lista de domínios bloqueados e a lista de domínios e caminhos sensíveis, quando o Jean adiciona ou remove um item, então a regra vale para o próximo pedido, sem deploy.

### 5.10 Lista de espera e pré-venda do portão (WL)

**WL-01 · Entrar na lista de espera · Must · Portão · visão §9 (Atlas)**
Como visitante, quero entrar na lista de espera depois de ver os exemplos, para ser avisado no lançamento.
- Dado a página da lista de espera, quando abro, então vejo três design systems de exemplo com motion catalogado e `preview.html` clicável, cada um ao lado do `DESIGN.md` que um extrator grátis gera do mesmo site, e o preço proposto.
- Dado meu e-mail e o aceite da política de privacidade, quando envio, então entro na lista e recebo e-mail de confirmação; o mesmo e-mail não é contado duas vezes.
- Dado os exemplos, quando são publicados, então seguem as regras do catálogo: sem telas, fontes e logo, título pela técnica (CA-04).

**WL-02 · Pré-pagar um pacote · Must · Portão · visão §9 (Atlas)**
- Dado que estou na lista, quando escolho "Garantir meu pacote", então pago pela Stripe por um link de pagamento criado no painel da Stripe, sem código no app **(proposta do PM)**.
- Dado um pré-pagamento confirmado, quando o lançamento acontece, então o pacote é creditado na conta com o mesmo e-mail, com validade contando do crédito, e quem pagou recebe e-mail **(proposta do PM: crédito manual pelo Jean na F3 se o volume for pequeno)**.
- Dado que o lançamento não acontece no prazo anunciado, quando o pagante pede, então recebe o reembolso integral (texto da página promete isso antes do pagamento) **(proposta do PM)**.

### 5.11 Entrada pública (LP)

**LP-01 · Página de entrada mínima · Must · F0 · spec §11**
- Dado um visitante, quando abre o endereço do Lyssxz, então vê o que o produto faz em uma frase, a regra "estude, não copie" e o caminho para a lista de espera (antes do lançamento) ou o cadastro (depois).

**LP-02 · Landing completa · Should · L · design §4**
- Dado o lançamento, quando um visitante abre a landing, então ela segue o mapa da design §4, com a página legível e completa com movimento reduzido, botão para pausar as demonstrações e sem número de concorrente inventado.

**LP-03 · Termos de uso e política de privacidade · Must · F0 · visão §8**
- Dado as páginas de termos e privacidade, quando um visitante lê, então elas dizem que a captura é privada, expira em `validade_zip` dias, nunca tem link público, que páginas de login, banco e pagamento não são capturadas e como pedir remoção.

## 6. Fluxos principais e de exceção

Os diagramas ficam em `MAPA_DE_FLUXO.md`. Resumo do que cada fluxo precisa cobrir:

| Fluxo | Caminho feliz | Exceções obrigatórias |
|---|---|---|
| Ativação | Cadastro → verificação → boas-vindas ou URL → captura → escrita → copiar prompt ou baixar | E-mail não verificado; cadastro fechado; cota grátis de captura esgotada |
| Extração | `na_fila` → `capturando` → `medindo` → `pronto` → `na_fila` → `escrevendo` → `gerando` → `guardando` → `pronto` | URL recusada (esquema, interno, bloqueado, sensível); `bloqueado` no meio; `falhou` por tempo, tamanho, site, modelo, gerador; cota esgotada; teto global |
| Envio manual | Escolher arquivos → validar → item + prompt | Arquivo obrigatório faltando; JSON inválido; tamanho; tipo |
| Biblioteca | Listar → filtrar/buscar → abrir → baixar/copiar | Vazio; sem resultado; item de outro usuário (404); ZIP vencido; imagens removidas |
| Catálogo | Ver → copiar | Item pago sem plano; já copiado; visitante sem conta; não verificado |
| Compra | Planos → checkout → retorno → webhook → ativo | Desistência; webhook atrasado; webhook duplicado; cobrança falha; cancelamento |
| Remoção | Formulário → Jean aprova → execução → e-mail | Recusa; abuso do formulário; pedido parado |
| Administração | Fila, falhas, gasto, catálogo, remoções, domínios | Acesso de não administrador (404) |

**Offline:** a v1 não funciona offline (é um app de servidor). O ZIP da captura é que roda offline na máquina do dev. Sem conexão, o app mostra o erro padrão do navegador; nenhuma ação é enfileirada no navegador.

**Permissões:** dois papéis, usuário e administrador. Visitante vê landing, planos, catálogo (CA-01, Should), lista de espera, termos e pedido de remoção.

## 7. Requisitos não funcionais (nível de produto)

Números marcados **(proposta do PM)** são alvos iniciais para a Titan validar; os outros vêm dos documentos de base.

**Tempo de resposta percebido**
- Criar um pedido (captura ou escrita): resposta em até 1 s com a tela do pedido aberta **(proposta do PM)**.
- Mudança de estado do pedido visível na tela em até 5 s **(proposta do PM)**.
- Telas do app (biblioteca, item, catálogo, conta): p95 < 500 ms no servidor e LCP < 2,5 s no p75 **(proposta do PM)**.
- Captura de uma página: "em minutos" (spec §3), com teto `T_max_captura`. O tempo de fila não entra nesse número e aparece como posição.
- Landing: Core Web Vitals no verde (LCP < 2,5 s, INP < 200 ms, CLS < 0,1 no p75) e JS de motion ≤ 12 KB (design §8.7).

**Armazenamento e expiração**
- ZIP da captura e medição (`design/`) apagados do armazenamento em `validade_zip` = 7 dias **(spec)**. A escrita só pode ser pedida enquanto a captura não venceu.
- Arquivos do item de design system (incluindo imagens) ficam enquanto o item existir **(Jean)**, salvo pedido de remoção aprovado.
- Download só por link assinado de vida curta (`validade_link`), nunca link público ou permanente (spec §6.2).

**Privacidade e LGPD**
- Captura privada do dono, sem link público, sem indexação (spec §3).
- Isolamento entre contas no banco (RLS) e na aplicação (spec §6.2); teste automatizado tenta ler item de outra conta e recebe 404.
- Dados pessoais mínimos: e-mail, nome opcional, dados de pagamento ficam na Stripe (o app guarda só os identificadores).
- Exclusão de conta (CT-05) e política de privacidade publicada antes do lançamento.
- Analytics primária: eventos próprios no servidor, sem rastreador de terceiros no app logado **(proposta do PM; Lumen decide)**.
- Logs sem segredos, sem senha, sem token e sem conteúdo dos arquivos do usuário.

**Segurança no nível do produto** (detalhe com a Sentinel): URL aberta pelo servidor só `http`/`https`, endereços internos recusados depois do DNS e em redirecionamentos; o trabalhador não tem segredos do app; o modelo não recebe ferramentas; markdown sanitizado; preview isolado (spec §6.2).

**Acessibilidade**
- WCAG 2.1 AA em todas as telas: navegação por teclado, foco visível (`outline` 2px em `measure`, design §10), contraste ≥ 4,5:1, skip link, hierarquia de títulos.
- Estados da fila anunciados a leitor de tela (região `aria-live` educada) **(proposta do PM)**.
- `prefers-reduced-motion` respeitado; demonstrações em loop com botão de pausa (design §8.6, §10).

**Custo**
- Cota por conta e teto diário global com trava (spec §7). Registro do custo real de cada pedido em centavos de dólar (tokens de entrada, de cache e de saída) (spec §8).
- Margem de IA (custo ÷ receita) ≤ 30% por plano e no total; alerta acima disso (visão §7).
- Modelo, esforço, `fatia_IA`, `câmbio`, tetos e cotas são configuração, trocáveis sem deploy (spec §8).

**Disponibilidade e capacidade**
- Uma VPS separada **(Atlas)**; um pedido por vez no trabalhador no começo (spec §6). Alvo de 99% ao mês para o app **(proposta do PM)**. Se o trabalhador cai, pedidos ficam em `na_fila` e nada se perde.
- Backup diário cifrado do banco (spec §6).

**Plataformas**
- Navegadores: Chrome, Edge, Firefox e Safari nas duas últimas versões **(proposta do PM)**. Desktop é o foco; o app funciona a partir de 360 px de largura para consultar a biblioteca e copiar prompt.
- Interface só em português do Brasil **(Atlas)**. Nada depende do nome do domínio fora de configuração **(Jean)**.

## 8. Dependências

| Dependência | Para quê | Risco se faltar |
|---|---|---|
| Skill `flowlyssxz` fixada numa versão, com opção de proxy e tetos de tempo e tamanho no capturador (spec §6) | Captura, medição, `ds_build.py` | Sem F2 |
| API do Claude em workspace próprio com teto (spec §6) | Escrita | Sem escrita; o teto da Anthropic é a última trava |
| Cloudflare R2 | Arquivos | Sem biblioteca |
| Stripe (conta do Jean) | Plano, pacote, pré-venda | Sem F3 nem pré-venda |
| Envio de e-mail transacional | Verificação, recuperação, avisos, teto | Sem cadastro |
| VPS separada **(Atlas)** | Trabalhador com Chromium | Sem F2 |
| Design system de referência `eight-shot` (spec §8) | Teste cego da F2 | Sem critério de qualidade |
| Três design systems de exemplo e saída de um extrator grátis dos mesmos sites | Lista de espera do portão | Sem portão |

## 9. Métricas de sucesso e eventos

### 9.1 Métrica norte

**Design systems aproveitados por semana** (visão §7). Um item de design system, de qualquer origem (`extração`, `envio`, `catálogo`, `boas_vindas`), conta como aproveitado na semana em que acontece o **primeiro** destes eventos, se acontecer em até 7 dias da criação do item:
- `item_files_downloaded` (qualquer arquivo do item ou "baixar tudo");
- `starting_prompt_copied` (prompt de partida ligado ao item).

Cada item conta uma vez só. Downloads e cópias do próprio Jean entram em série separada (usuário zero), para não inflar a métrica da comunidade **(proposta do PM)**. Semana de segunda a domingo, horário de Brasília.

Alvo: **definido depois do portão** (pergunta P11). Até lá, a meta de produto é o Jean aproveitar pelo menos um design system por semana (visão §2: usuário zero).

### 9.2 Métricas de apoio e guardrails (visão §7)

| Métrica | Definição | Alvo inicial |
|---|---|---|
| Ativação | % de contas criadas na semana com o primeiro design system aproveitado em até 48 h | ≥ 40% **(proposta do PM, calibrar)** |
| Retorno | % de quem aproveitou um que aproveita o segundo em 30 dias | A definir após 4 semanas de dados |
| Conversão | % de contas grátis ativadas que assinam ou compram pacote em 30 dias | A definir após o portão |
| Margem de IA (guardrail) | Custo real de IA ÷ receita | ≤ 30% |
| Saúde do motor (guardrail) | % de pedidos de escrita em `pronto` sem aviso do `ds_build.py` | ≥ 90% **(proposta do PM)** |
| Tempo até o pronto | Mediana e p90 do pedido de captura e de escrita, sem a fila | Base medida na F2 |
| Contra-métrica | Pedidos de remoção e domínios bloqueados por mês; pedidos `bloqueado` por página sensível | Crescimento investigado pelo Jean |

### 9.3 Eventos necessários

Eventos gravados no servidor, com `user_id` (ou anônimo para visitante), data e hora em UTC; no navegador só o que não existe no servidor (cópia para a área de transferência), enviado por chamada própria. Lumen fecha o plano de rastreamento.

| Evento | Quando | Propriedades mínimas | Fase |
|---|---|---|---|
| `waitlist_joined` | Entrou na lista de espera | origem (utm) | Portão |
| `presale_paid` | Pré-pagamento confirmado pela Stripe | valor em centavos | Portão |
| `account_created` | Conta criada | método (`email`, `github`) | F0 |
| `email_verified` | E-mail verificado | — | F0 |
| `capture_requested` | Pedido de captura criado | domínio | F2 |
| `url_rejected` | URL recusada antes do pedido | motivo (`esquema`, `interno`, `bloqueado`, `sensivel`, `cota`) | F2 |
| `job_state_changed` | Pedido mudou de estado | `job_id`, tipo, de, para, motivo, duração na etapa | F2 |
| `ds_write_requested` | Pedido de escrita criado | fonte da cota (`plano`, `pacote`, `boas_vindas`) | F2 |
| `job_cost_recorded` | Custo real gravado | `job_id`, modelo, esforço, tokens de entrada, cache e saída, centavos | F2 |
| `item_created` | Item entrou na biblioteca | `item_id`, tipo, origem (`extração`, `envio`, `catálogo`, `boas_vindas`, `manual`) | F1 |
| `item_files_downloaded` | Download de arquivo do item | `item_id`, arquivo (`tudo`, `design_md`, `tokens`, `css`, `tailwind`, `motion`, `preview`) | F1 |
| `capture_zip_downloaded` | Download do ZIP da captura | `job_id` | F2 |
| `starting_prompt_copied` | Copiou o prompt de partida | `item_id` do design system ligado | F1 |
| `preview_opened` | Abriu o `preview.html` | `item_id` | F1 |
| `catalog_item_copied` | Copiou do catálogo | `catalog_item_id`, nível | F4 |
| `paywall_shown` | Viu bloqueio de cota, de item pago ou de teto | tipo (`cota_captura`, `cota_ds`, `item_pago`, `teto_global`) | F3 |
| `checkout_started` | Foi ao checkout | produto (`plano`, `pacote`) | F3 |
| `subscription_changed` | Webhook mudou a assinatura | estado novo | F3 |
| `pack_purchased` | Webhook confirmou pacote | `N_pacote`, valor em centavos | F3 |
| `global_cap_hit` | Teto diário atingido | gasto, teto, pedidos adiados | F3 |
| `takedown_requested` / `takedown_resolved` | Pedido de remoção aberto / decidido | domínio, decisão, arquivos afetados | F4 |
| `account_deleted` | Conta apagada | — | L |

## 10. Plano de entregas por fase, com o portão

Cada fase ganha spec e plano próprios antes de ser construída (spec §11). Cada fase entrega algo que o Jean usa de ponta a ponta.

| Fase | Entra | Valor ponta a ponta | Pronto quando |
|---|---|---|---|
| **F0 Fundação** | Repo, Docker, segredos no CriptEnv, CI, auth (CT-01 a CT-04, CT-06), termos (LP-03), página de entrada mínima (LP-01) | O Jean cria conta e entra no ambiente de produção | Cadastro, verificação e entrada funcionando em produção com e-mail real; CI verde |
| **F1 Biblioteca** | R2, BI-01 a BI-08, EM-01, EM-02, PP-01 (no envio), eventos `item_*`, `starting_prompt_copied` | O Jean envia os design systems que já tem da skill e usa a biblioteca e o prompt de partida nos projetos dele | O Jean migrou os design systems existentes e aproveitou um num projeto |
| **F2 Motor** | Trabalhador e fila, EX-01 a EX-08, EX-11, AD-01 e AD-02 mínimas, AD-03 (registro), AD-06 (lista), registro de custo por pedido **(proposta do PM: antecipado da F3 porque o portão precisa do custo medido)**, teste pago de modelos. Extração no servidor liberada só para a conta do Jean e convidados **(proposta do PM)**, com o teto da Anthropic como trava | O Jean cola uma URL e recebe captura e design system na biblioteca | Teste cego concluído (seção abaixo); as três capturas de teste viram bateria de regressão |
| **Portão** | WL-01, WL-02, publicação dos três exemplos na comunidade, leitura do custo medido | Decide o que é a F3 | Critérios abaixo, lidos pelo Jean numa data fixada antes de abrir a lista |
| **F3 Cotas e pagamento** | EX-09, EX-10, PL-01 a PL-07 (ou o corte sem assinatura), PL-02a se a opção A, AD-03 completa | Um dev paga e usa a cota | Compra e cancelamento testados em modo de teste da Stripe e uma compra real do Jean |
| **F4 Catálogo e administração** | CA-01 a CA-05, PL-02b se a opção B, RM-01, RM-02, AD completa | O dev copia do catálogo; o dono de um site pede remoção | Catálogo com itens grátis suficientes para as boas-vindas e o primeiro uso **(quantidade: pergunta P12)** |
| **Lançamento** | CT-05, LP-02, EX-12 (se couber), abertura do cadastro | A comunidade entra | Portões de qualidade do time (CLAUDE.md §4) e ensaio de reversão |

**Teste pago da F2** (spec §8): as mesmas três capturas em Opus 5.5 esforço médio, Opus 5.5 esforço baixo e Sonnet 5.5 esforço alto, comparadas ao `eight-shot`. Aprova o Jean, às cegas, mais a lista objetiva: 14 seções presentes, `ds_build.py` sem avisos, dez valores sorteados conferidos contra a medição. Passa a configuração mais barata que ele aceitar. No mesmo teste, medir tokens reais variando recortes de tela e cache das instruções (visão §9, hipótese 3). Se nenhuma configuração passar (hipótese 2), o plano B é escrever o `DESIGN.md` por grupos de seções, ainda sem ferramentas, e repetir o teste antes do portão (spec §6.1).

**Critério do portão (Atlas, a partir da visão §9):**
- **H1 (demanda):** ≥ 100 inscritos na lista de espera e ≥ 10 pré-pagamentos de pacote avulso, dentro de uma janela fixa **(proposta do PM: 30 dias desde a publicação)**. Os números são a hipótese de corte da visão; o Jean pode trocar antes de abrir a lista, nunca depois.
- **H3 (custo):** custo real médio por design system, na configuração aprovada no teste cego, ≤ US$ 0,50.

| Resultado | O que a F3 vira |
|---|---|
| H1 passa e H3 passa | F3 completa: plano pago, pacote avulso; `L_plano` pela fórmula; boas-vindas pode ser a opção A |
| H1 passa e H3 falha | F3 completa, mas `P_plano` e `P_pacote` recalculados pela fórmula com o custo medido; se o preço resultante ficar acima do aceito na pré-venda, o Jean decide entre subir preço e reduzir cota; boas-vindas obrigatoriamente opção B |
| H1 falha (qualquer H3) | **Lança só com grátis e pacote avulso, sem assinatura** (visão §12): PL-03, PL-06, PL-07 (parte do plano) e o nível pago do catálogo saem; CA-03 cai na regra "todos grátis"; o Lyssxz segue como ferramenta do Jean e vitrine |

## 11. Riscos de produto

| Risco | Efeito no produto | Mitigação neste PRD |
|---|---|---|
| Marca e conteúdo de terceiros no catálogo (spec §12; visão §8) | Reclamação ou problema jurídico | CA-04 sem telas, fontes e logo, alerta de marca no título; RM-01/02; parecer jurídico antes do catálogo pago (pergunta P7) |
| Captura como kit de phishing (visão §8) | Uso criminoso | EX-04, captura privada e com prazo (EX-06), termos (LP-03), contra-métrica |
| Falso positivo do bloqueio de página sensível | Landing legítima com login escondido é recusada | Bloqueio registrado na administração (EX-04) para calibrar; regra em configuração |
| Custo acima da âncora de mercado (visão §6) | Cota pequena demais para atrair | Portão antes da F3; boas-vindas opção B; fórmula do limite |
| Abuso da cota grátis (visão §8) | Ralo de dinheiro e de fila | Verificação de e-mail; captura sem IA no grátis; opção B; limite por IP |
| Fila longa na VPS (spec §12) | Dev desiste antes do pronto | Posição visível (EX-05), aviso por e-mail (EX-12), `C_grátis` pela capacidade medida |
| Categoria lotada (visão §8) | Ninguém paga "mais um DESIGN.md" | Comunicação e catálogo puxam para o motion; portão mede antes de investir |
| Escopo da v1 grande para uma pessoa | Lançamento atrasa | Fases com valor para o Jean em cada uma; corte sem assinatura pronto se o portão falhar |

## 12. Perguntas em aberto para o Jean

Juntei as da spec §13 e da visão §13 que mudam o produto, sem repetir as já decididas pelo Atlas como suposição (essas estão marcadas **(Atlas)** ao longo do texto e só precisam de "confirmo").

| # | Pergunta | Afeta | Precisa antes de |
|---|---|---|---|
| P1 | Confirma as suposições do Atlas: VPS separada; grátis com capturas sem IA e boas-vindas; bloqueio de login, banco e pagamento; só português; portão entre F2 e F3? | Tudo | F0 |
| P2 | Boas-vindas: opção A (extração ao vivo) ou B (item do catálogo)? Recomendo B no lançamento | PL-02, custo, ativação | F3 |
| P3 | Aprova o corte da v1 com adaptação com IA na F5? (spec §13.3) | Escopo | F0 |
| P4 | Faixa de preço do plano pago que você tem em mente (visão §13.1)? Entra como hipótese na página da lista de espera | Portão, `P_plano` | Portão |
| P5 | Se o portão falhar, o catálogo vai todo grátis ou o nível pago passa a ser liberado por quem comprou pacote? Proponho todo grátis | CA-03 | F4 |
| P6 | Catálogo com nome de marca no título ou só pela técnica? A visão recomenda pela técnica | CA-04, WL-01 | Portão |
| P7 | Quem dá o parecer jurídico sobre catálogo pago e capturas, e até quando? | F4, lançamento | F4 |
| P8 | Só português ou também inglês no lançamento? | Interface, landing | L |
| P9 | Respeitar `robots.txt` na captura do servidor? (spec §12, decisão marcada para a F2) | EX-01, EX-03 | F2 |
| P10 | Custo fixo mensal real e forma de emitir nota (MEI, empresa)? Sem isso não sai o ponto de equilíbrio | `P_plano`, preço | Portão |
| P11 | Alvo da métrica norte depois do lançamento (por exemplo, design systems aproveitados por semana em 8 semanas)? | Seção 9 | L |
| P12 | Quantos itens o catálogo precisa ter no lançamento, e quantos grátis? | F4, boas-vindas B | F4 |
| P13 | Cadastro fechado até o lançamento, com convidados (CT-06)? Quem são os convidados da F2? | F0, F2 | F0 |
| P14 | Pré-venda: reembolso integral se não lançar até a data anunciada, e qual data (WL-02)? | Portão | Portão |
| P15 | Prazo para responder a um pedido de remoção (`prazo_remoção`)? | RM-02 | F4 |
| P16 | Licença da skill: alguma restrição a uso comercial por terceiros? (visão §13.10) | Posicionamento | L |

Fora do produto, deixadas com a visão: persona Rafa, câmbio da conta, venda para agências pelo William.

## 13. Handoff

- **Lyra (design):** histórias da seção 5, fluxos do `MAPA_DE_FLUXO.md`, estados de cada tela, tabela de telas.
- **Titan (arquitetura) e Gaia (dados):** seções 4.3, 5.2, 5.7, 7 e 8; estados do pedido; regras de cota e teto; eventos da seção 9.3.
- **Sentinel (segurança):** EX-02, EX-03, EX-04, EX-11, EM-01, CA-04, RM-02, CT-05 e seção 7.
- **Argus (qualidade):** critérios de aceite da seção 5 como base do plano de testes; testes de corrida (EX-09), de webhook duplicado (PL-03), de isolamento (seção 7).
- **Lumen (analytics):** seção 9.

## 14. Histórico

| Data | Mudança | Quem |
|---|---|---|
| 2026-11-28 | Primeira versão, a partir da spec de 2026-11-23, da visão de 2026-11-28 e das decisões do Atlas | Orion |
