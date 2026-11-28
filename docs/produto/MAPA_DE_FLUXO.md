# Lyssxz v1: mapa de fluxo

Data: 2026-11-28. Autor: Orion (produto). Estado: **rascunho para aprovação do Jean**.
Complementa `docs/produto/PRD.md`: os IDs entre colchetes (`[EX-04]`) apontam para as histórias de lá. Mesma legenda do PRD: **(Atlas)** suposição a confirmar, **(proposta do PM)** acréscimo meu.

Convenções dos diagramas: retângulo é tela ou ação; losango é decisão; retângulo arredondado é resultado que importa para a métrica norte; "DS" é design system.

---

## 1. Ativação: do visitante ao primeiro design system aproveitado

A ativação só conta quando o dev baixa arquivos ou copia o prompt de partida em até 7 dias (PRD §9.1). O caminho mais curto depende da opção de boas-vindas que o Jean escolher (PRD §4.3, pergunta P2).

```mermaid
flowchart TD
    A["Visitante abre o Lyssxz"] --> B{"Cadastro aberto?"}
    B -- "não, antes do lançamento" --> W["Lista de espera com 3 exemplos [WL-01]"]
    W --> W2["Pré-paga um pacote, opcional [WL-02]"]
    B -- "sim" --> C["Cadastro: e-mail e senha ou GitHub, aceite dos termos [CT-01, CT-03]"]
    C --> D{"Método"}
    D -- "e-mail" --> E["E-mail de verificação [CT-02]"]
    E --> F{"Link válido?"}
    F -- "venceu ou já usado" --> E2["Pede link novo"]
    E2 --> E
    F -- "sim" --> G["Biblioteca vazia na voz da Lyssxz [BI-01]"]
    D -- "GitHub" --> G
    G --> H{"Boas-vindas"}
    H -- "opção B" --> I["Escolhe item do catálogo [PL-02b]"]
    I --> J["Item de DS na biblioteca com prompt de partida [PP-01]"]
    H -- "opção A ou já usadas" --> K["Cola uma URL [EX-01]"]
    K --> L["Captura pronta, ver diagrama 2"]
    L --> M{"Tem boas-vindas A, cota do plano ou pacote?"}
    M -- "sim" --> N["Escrever o design system [EX-07]"]
    N --> J
    M -- "não" --> P["Comprar pacote ou ver planos, diagrama 6"]
    P --> N
    G --> Q["Envia arquivos da skill, diagrama 3"]
    Q --> J
    J --> R{"Baixou arquivos ou copiou o prompt em até 7 dias?"}
    R -- "sim" --> S(["DS aproveitado: conta na métrica norte e na ativação"])
    R -- "não" --> T["Não conta"]
```

## 2. Extração: estados do pedido

São dois pedidos encadeados (spec §6.1): **captura** (sem IA, conta na cota de captura) e **escrita** (com IA, conta na cota de DS). Os dois usam os mesmos nomes de estado; aqui aparecem separados por sufixo para o diagrama ficar legível. Toda saída para `falhou` ou `bloqueado` não desconta cota; o custo de IA já gasto conta no teto global [EX-08].

```mermaid
stateDiagram-v2
    state "Validação da URL, sem criar pedido" as v_url
    state "Recusada, nenhum pedido criado" as recusada
    state "na_fila (captura)" as c_fila
    state "capturando" as capturando
    state "medindo" as medindo
    state "pronto (captura)" as c_pronto
    state "Captura vencida" as vencida
    state "Validação de cota e teto, sem criar pedido" as v_cota
    state "na_fila (escrita)" as e_fila
    state "na_fila, adiado para amanhã" as adiado
    state "escrevendo" as escrevendo
    state "gerando" as gerando
    state "guardando" as guardando
    state "pronto (DS na biblioteca)" as e_pronto
    state "falhou" as falhou
    state "bloqueado" as bloqueado

    [*] --> v_url: dev cola URL e clica Extrair
    v_url --> recusada: esquema não http ou https [EX-01]
    v_url --> recusada: host resolve para endereço interno [EX-02]
    v_url --> recusada: domínio bloqueado [EX-03]
    v_url --> recusada: domínio ou caminho de login, banco ou pagamento [EX-04]
    v_url --> recusada: cota de captura esgotada [EX-09]
    v_url --> c_fila: URL aceita

    c_fila --> bloqueado: domínio bloqueado enquanto esperava [EX-03]
    c_fila --> capturando: trabalhador pega o pedido
    capturando --> bloqueado: redirecionamento para endereço interno [EX-02]
    capturando --> bloqueado: página com campo de senha ou de cartão [EX-04]
    capturando --> falhou: site recusou, tempo ou tamanho máximo
    capturando --> medindo: ZIP montado
    medindo --> falhou: erro ou tempo máximo
    medindo --> c_pronto: ZIP e medição guardados no R2
    c_pronto --> vencida: 7 dias, ZIP e medição apagados [EX-06]
    vencida --> [*]

    c_pronto --> v_cota: dev clica Escrever o design system
    v_cota --> recusada: cota de DS e pacote esgotados [EX-09]
    v_cota --> recusada: teto do dia atingido e conta grátis [EX-10]
    v_cota --> e_fila: cota reservada

    e_fila --> adiado: teto do dia atingido, pagante [EX-10]
    adiado --> e_fila: virada do dia, na ordem de chegada
    e_fila --> falhou: teto do dia atingido, conta grátis
    e_fila --> escrevendo: trabalhador pega o pedido
    escrevendo --> falhou: erro do modelo depois das tentativas
    escrevendo --> gerando: tokens.json e DESIGN.md escritos
    gerando --> falhou: ds_build.py não gerou os arquivos
    gerando --> guardando: tokens.css, tema, motion.ts e preview prontos
    guardando --> falhou: erro ao salvar
    guardando --> e_pronto: item e prompt de partida criados, custo gravado, cota descontada
    e_pronto --> [*]

    falhou --> [*]: dev pode Tentar de novo, que cria pedido novo
    bloqueado --> [*]
    recusada --> [*]

    note right of falhou
        Não desconta cota.
        Custo de IA já gasto entra no teto global.
        Tempo parado acima de T_max_captura também cai aqui.
    end note
    note right of bloqueado
        Arquivos baixados são descartados.
        Aparece na administração com o motivo [AD-02].
    end note
```

A tela do pedido mostra as cinco etapas juntas, `capturar · medir · escrever · gerar · guardar` (design §7), com posição na fila enquanto está em `na_fila` [EX-05]. O teto global não afeta pedidos de captura, porque eles não gastam IA [EX-10].

## 3. Envio manual do que a skill gerou

Para quem já roda a `flowlyssxz` na própria máquina: o resultado vai para a biblioteca sem passar pelo motor e sem contar cota [EM-01].

```mermaid
flowchart TD
    A["Dev roda a skill na máquina: design-systems/marca-design-system/"] --> B["No app: Enviar arquivos"]
    B --> C["Escolhe arquivos soltos ou o ZIP da pasta, e a URL de origem opcional"]
    C --> D{"Tem DESIGN.md e tokens.json?"}
    D -- "não" --> E["Erro: diz qual arquivo falta"]
    E --> C
    D -- "sim" --> F{"tokens.json é JSON válido?"}
    F -- "não" --> G["Erro com a linha do problema"]
    G --> C
    F -- "sim" --> H{"Tamanho e tipos dentro do limite?"}
    H -- "não" --> I["Erro com o limite"]
    I --> C
    H -- "sim" --> J{"Domínio de origem bloqueado? [EM-02]"}
    J -- "sim" --> K["Guarda sem a pasta de imagens, com aviso"]
    J -- "não" --> L["Guarda todos os arquivos"]
    K --> M["Item de DS criado + prompt de partida montado sem IA [PP-01]"]
    L --> M
    M --> N["Abre o item: DESIGN.md sanitizado, preview isolado [EX-11]"]
```

## 4. Biblioteca: organizar, buscar, baixar, apagar

Tudo aqui é privado do dono; item de outra conta responde 404 (PRD §5, regras gerais).

```mermaid
flowchart TD
    A["Biblioteca [BI-01]"] --> B{"Tem itens?"}
    B -- "não" --> C["Estado vazio: campo de URL e atalho para envio"]
    B -- "sim" --> D["Cartões do mais recente para o mais antigo"]
    D --> E["Buscar por título, etiqueta, categoria, domínio [BI-03]"]
    D --> F["Filtrar por tipo, categoria, etiqueta"]
    E --> G{"Achou?"}
    F --> G
    G -- "não" --> H["Nada com o termo, limpar busca"]
    G -- "sim" --> I["Abre o item [BI-07]"]
    D --> I
    D --> NP["Novo prompt escrito ou colado [BI-08]"]
    I --> J["Organizar: categoria, etiquetas, renomear [BI-02, BI-04]"]
    I --> K["Baixar tudo ou um arquivo, link assinado [BI-05]"]
    K --> K2(["Conta como aproveitamento"])
    I --> L["Copiar prompt de partida [PP-01]"]
    L --> K2
    I --> P["Abrir preview isolado [EX-11]"]
    I --> Q["Apagar [BI-06]"]
    Q --> R{"Confirma? Não pode ser desfeito"}
    R -- "não" --> I
    R -- "sim" --> S["Item, prompt ligado e arquivos apagados do armazenamento"]
    I --> T{"Captura de origem ainda válida?"}
    T -- "sim" --> U["Baixar ZIP da captura [EX-06]"]
    T -- "não" --> V["Captura venceu em DD/MM, DS e imagens continuam"]
```

## 5. Catálogo: ver, copiar, item pago sem plano

O catálogo vende técnica, não marca (visão §10). A cópia é um retrato: mudanças posteriores no catálogo não alteram a biblioteca **(proposta do PM)** [CA-02].

```mermaid
flowchart TD
    A["Catálogo [CA-01]"] --> B["Abre um item: DESIGN.md sem imagens, preview"]
    B --> C["Copiar para a minha biblioteca"]
    C --> D{"Tem conta?"}
    D -- "não, visitante" --> E["Cadastro, diagrama 1"]
    D -- "sim" --> F{"E-mail verificado?"}
    F -- "não" --> G["Confirme seu e-mail"]
    F -- "sim" --> H{"Já copiou este item?"}
    H -- "sim" --> I["Já está na sua biblioteca, link para a cópia"]
    H -- "não" --> J{"Nível do item"}
    J -- "grátis" --> K["Cópia criada + prompt de partida, sem cota"]
    J -- "pago" --> L{"Plano pago ativo?"}
    L -- "sim" --> K
    L -- "não" --> M["Este item é do plano pago [CA-03]"]
    M --> N["Ver planos, diagrama 6"]
    K --> O["Item na biblioteca, diagrama 4"]
```

Se o portão decidir lançar sem assinatura, o ramo "pago" não existe: todos os itens publicados são grátis **(proposta do PM, pergunta P5)**.

## 6. Compra: plano e pacote avulso pela Stripe

O webhook da Stripe é a única fonte da verdade: a página de retorno do checkout nunca ativa plano nem credita pacote [PL-03, PL-04].

```mermaid
flowchart TD
    A["Planos [PL-01]"] --> B{"Produto"}
    B -- "plano pago" --> C{"Já assina?"}
    C -- "sim" --> D["Gerenciar assinatura no portal da Stripe [PL-06]"]
    C -- "não" --> E["Checkout da Stripe, reais, cartão"]
    B -- "pacote avulso" --> E
    E --> F{"Pagou?"}
    F -- "desistiu" --> G["Volta sem mudança na conta"]
    F -- "sim" --> H["Página de retorno: Confirmando seu pagamento"]
    H --> I{"Webhook chegou?"}
    I -- "ainda não" --> H
    I -- "sim" --> J{"Evento já processado?"}
    J -- "sim" --> K["Ignora, efeito uma vez só"]
    J -- "não" --> L{"Tipo"}
    L -- "assinatura" --> M["Plano ativo, cota do período cheia [PL-07]"]
    L -- "pacote" --> N["Saldo + N_pacote, vence em 12 meses [PL-04]"]
    M --> O["Conta mostra uso e saldo [PL-05]"]
    N --> O
    D --> P["Webhook de cancelamento ou falha de cobrança"]
    P --> Q["Ativo até o fim do período, depois volta ao grátis sem perder itens"]
```

Estados da assinatura, todos mudados só pelo webhook:

```mermaid
stateDiagram-v2
    state "sem_plano (grátis)" as sem_plano
    state "ativa" as ativa
    state "cancelada, ativa até o fim do período" as cancelando
    state "cobrança falhou, Stripe tentando" as inadimplente

    [*] --> sem_plano
    sem_plano --> ativa: webhook confirma pagamento
    ativa --> ativa: webhook de renovação, cota volta ao cheio
    ativa --> cancelando: dev cancela no portal
    cancelando --> ativa: dev reativa antes do fim
    cancelando --> sem_plano: fim do período pago
    ativa --> inadimplente: renovação recusada
    inadimplente --> ativa: nova tentativa paga
    inadimplente --> sem_plano: Stripe encerra as tentativas, e-mail ao dev
```

## 7. Pedido de remoção do dono de um site

O dono não precisa de conta. A decisão é do Jean; a execução é automática e de uma vez (spec §6.2) [RM-01, RM-02].

```mermaid
flowchart TD
    A["Página pública Pedido de remoção"] --> B["Domínio, e-mail, relação com o site, descrição"]
    B --> C{"Campos válidos e dentro do limite por IP?"}
    C -- "não" --> D["Erro no campo ou limite atingido"]
    C -- "sim" --> E["Pedido registrado, e-mail com número ao solicitante"]
    E --> F["Aparece na administração do Jean"]
    F --> G{"Passou de prazo_remoção?"}
    G -- "sim" --> G2["Destacado na lista"]
    G -- "não" --> H{"Jean decide"}
    G2 --> H
    H -- "recusa" --> I["Registra motivo, e-mail ao solicitante"]
    H -- "aprova" --> J["Sai do catálogo todo item daquele domínio"]
    J --> K["Domínio entra na lista de bloqueados: novas capturas recusadas"]
    K --> L["ZIPs e pastas de imagens daquele domínio apagados de todas as contas"]
    L --> M["DESIGN.md e tokens nas bibliotecas privadas ficam, item avisa imagens removidas"]
    M --> N["E-mail ao solicitante com o que foi feito e quantos arquivos"]
```

## 8. Administração do Jean

Só o papel de administrador, vindo do banco, abre estas telas; para qualquer outra conta elas respondem 404 (PRD §5.9).

```mermaid
flowchart TD
    A["Administração"] --> B{"Papel de administrador?"}
    B -- "não" --> X["404"]
    B -- "sim" --> C["Painel do dia"]
    C --> D["Fila: conta, URL, tipo, estado, etapa, tempo [AD-01]"]
    C --> E["Falhas e bloqueios: etapa, motivo, custo, tentativas [AD-02]"]
    E --> E2["Calibra listas de domínios e caminhos sensíveis [AD-06]"]
    C --> F["Gasto do dia: total, teto, adiados, custo médio por modelo [AD-03]"]
    F --> F2{"Teto atingido?"}
    F2 -- "sim" --> F3["E-mail ao Jean, pagantes adiados, grátis recusados [EX-10]"]
    F --> F4["Margem do mês: custo de IA dividido pela receita, alerta acima de 30%"]
    C --> G["Catálogo"]
    G --> G1["Escolhe item da própria biblioteca e o nível [CA-04]"]
    G1 --> G2["Prévia sem imagens, fontes e logo, lista de citações a revisar, alerta de marca no título"]
    G2 --> G3{"Confirma?"}
    G3 -- "sim" --> G4["Publicado"]
    G3 -- "não" --> G1
    G --> G5["Remove item publicado, cópias ficam [CA-05]"]
    C --> H["Pedidos de remoção, diagrama 7 [AD-05]"]
    C --> I["Domínios bloqueados e sensíveis: incluir e retirar sem deploy [AD-06]"]
```

## 9. Telas

Rotas são sugestões para a Lyra e a Titan; nenhuma depende do nome do domínio **(Jean)**. "Visitante" é quem não entrou; "usuário" é qualquer conta verificada; "admin" é só o Jean.

| Tela | Rota sugerida | Quem acessa | Fase |
|---|---|---|---|
| Entrada mínima | `/` | Visitante | F0 |
| Landing completa | `/` | Visitante | L |
| Lista de espera com exemplos e pré-venda | `/lista-de-espera` | Visitante | Portão |
| Cadastro | `/cadastro` | Visitante | F0 |
| Entrar | `/entrar` | Visitante | F0 |
| Verificar e-mail | `/verificar-email` | Visitante com link | F0 |
| Recuperar senha | `/recuperar-senha` | Visitante | F0 |
| Termos de uso | `/termos` | Todos | F0 |
| Política de privacidade | `/privacidade` | Todos | F0 |
| Biblioteca | `/biblioteca` | Usuário | F1 |
| Item da biblioteca | `/biblioteca/[id]` | Dono | F1 |
| Preview isolado | outra origem ou `iframe` com `sandbox`, definido pela Titan | Dono | F1 |
| Enviar arquivos da skill | `/biblioteca/enviar` | Usuário | F1 |
| Novo prompt | `/biblioteca/novo-prompt` | Usuário | F1 |
| Extrair (campo de URL) | na biblioteca e em `/extrair` | Usuário | F2 |
| Capturas (lista de pedidos) | `/capturas` | Usuário | F2 |
| Pedido de captura e escrita | `/capturas/[id]` | Dono | F2 |
| Boas-vindas (escolha do catálogo, se opção B) | `/boas-vindas` | Usuário novo | F4 |
| Planos | `/planos` | Todos | F3 |
| Retorno do checkout | `/planos/confirmando` | Usuário | F3 |
| Conta: dados, plano, uso e saldo | `/conta` | Usuário | F0 (dados), F3 (plano e uso) |
| Apagar conta | `/conta/apagar` | Usuário | L |
| Catálogo | `/catalogo` | Usuário; visitante só vê **(proposta do PM)** | F4 |
| Item do catálogo | `/catalogo/[id]` | Usuário; visitante só vê | F4 |
| Pedido de remoção | `/remocao` | Todos, sem conta | F4 |
| Admin: painel do dia | `/admin` | Admin | F2 (mínimo), F4 |
| Admin: fila | `/admin/fila` | Admin | F2 |
| Admin: falhas e bloqueios | `/admin/falhas` | Admin | F2 |
| Admin: gasto e margem | `/admin/gasto` | Admin | F2 (registro), F3 (teto e margem) |
| Admin: catálogo e publicação | `/admin/catalogo` | Admin | F4 |
| Admin: pedidos de remoção | `/admin/remocoes` | Admin | F4 |
| Admin: domínios bloqueados e sensíveis | `/admin/dominios` | Admin | F4 (tela; a lista existe desde a F2) |
