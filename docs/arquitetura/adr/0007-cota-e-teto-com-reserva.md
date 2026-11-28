# ADR 0007: cota e teto de gasto com reserva no banco e livro-razão que só cresce

Status: **proposto** (as regras de cota e teto são da spec §7 e §8 e do modelo de ameaças E2, E3, E7; o mecanismo é desta ADR). Data: 2026-11-28.

## Contexto

Regras que o mecanismo precisa cumprir ao mesmo tempo: falha não desconta cota (spec §6.1); custo de falha conta no teto global (spec §8) e no teto diário da conta (E2); o teto global nunca é furado (visão §6); dois pedidos ao mesmo tempo não usam a mesma última unidade (E7, EX-09); pacote que vence primeiro é usado primeiro (PL-04); reembolso retira o saldo não usado (E6). Cota e custo são difíceis de consertar depois: dinheiro errado não se desfaz com deploy.

## Decisão

1. **Livro-razão que só cresce** (`usage_ledger` e as tabelas de reserva e saldo que o documento de dados definir): cada crédito (plano do período, pacote, boas-vindas), reserva, consumo, devolução e retirada é uma linha. **Saldo é soma**, nunca um contador atualizado.
2. **Reserva de cota na criação do pedido**, numa função do banco com trava (`FOR UPDATE` na linha de saldo da conta, molde das RPCs do AtelieSys): escolhe a fonte (plano, depois pacote que vence primeiro, depois boas-vindas) e grava a reserva. `pronto` consome; `falhou` e `bloqueado` devolvem. Transição única: `reserved → consumed` ou `reserved → released`.
3. **Reserva de custo por pedido, quando ele sai da fila** (conciliado pelo Atlas com `dados-lyssxz.md` §8.2 em 2026-11-28; a versão anterior reservava antes de cada chamada), com trava na linha do dia (`SELECT … FOR UPDATE`): custo máximo do pedido = soma, nas chamadas da sequência fixa, de tokens de entrada estimados × preço de entrada + `max_tokens` × preço de saída. Se `gasto + reservado + custo máximo > teto do dia` (ou o da conta), o pedido não começa (pagante fica adiado). Depois de cada chamada, acerta pelo `usage` real; ao fim, libera o que sobrou da reserva. Chamada sem resposta conhecida (queda) fica com o custo máximo dela, marcada `unsettled`. Motivo da troca: reservando por chamada, um pedido podia pagar a primeira chamada e ser barrado na segunda, perdendo o que já gastou; por pedido, o que começa termina.
4. **Dia em Brasília** para o teto global e a virada dos adiados **(PM: fuso)**; mês do calendário para o grátis; período da Stripe para o pagante.
5. **Centavos de dólar** no custo (como a API cobra); reais só para comparar com o plano, pelo câmbio da configuração (spec §8).

## Alternativas

| | Complexidade | Custo | Risco | Reversibilidade |
|---|---|---|---|---|
| **Reserva + livro-razão no Postgres** (escolhida) | média | zero | função do banco a testar com corrida | média (dados históricos ficam) |
| Contador por conta (`remaining -= 1`) | baixa | zero | sem histórico para auditar; reembolso e expiração de pacote viram contas à mão | baixa |
| Descontar só no fim, sem reserva | baixa | zero | dois pedidos passam com uma unidade; o teto global estoura durante as chamadas em voo | — |
| Limite só no Console da Anthropic | nenhuma | zero | barreira mensal e global, não por dia nem por conta | — (fica como última trava, não como regra) |

## Consequências

Boas: toda unidade e todo centavo têm origem; o teto é respeitado mesmo com o pior caso de cada chamada; os testes de corrida ficam no banco (`pnpm test:db`), onde mora a trava.

Ruins: reservar o custo máximo deixa o teto "ocupado" por mais do que será gasto durante a chamada (com um job por vez, irrelevante); a soma do livro-razão precisa de índice e, um dia, de um saldo materializado.

## O que me faria mudar de ideia

Mais de uma chamada ao modelo em paralelo com tetos apertados: aí a reserva pelo custo máximo passa a recusar pedidos que caberiam, e vale reservar pelo custo médio com uma margem.
