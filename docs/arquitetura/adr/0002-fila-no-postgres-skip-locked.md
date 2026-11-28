# ADR 0002: fila numa tabela do Postgres com `SKIP LOCKED`

Status: **proposto** (fila no Postgres é decisão do Jean; o formato é desta ADR). Data: 2026-11-28.

## Contexto

Volume baixo (um job por vez, dezenas a poucas centenas por dia), jobs de minutos, necessidade de posição na fila, prioridade do pagante, adiamento para o dia seguinte quando o teto global trava, e recuperação depois de queda sem perder nada. A spec §6 diz: sem Redis.

## Decisão

A tabela `extraction_job` **é** a fila (contrato na SRS §5.2):

- o app cria a linha em `na_fila`, na mesma transação da reserva de cota;
- o orquestrador pega com `SELECT ... WHERE state = 'na_fila' AND run_after <= now() ORDER BY priority DESC, created_at FOR UPDATE SKIP LOCKED LIMIT 1` e marca concessão (`lease_owner`, `lease_until` renovado a cada 15 s por mais 60 s) **(proposta da arquitetura nos números)**;
- consulta a cada 2 s quando ocioso **(proposta da arquitetura)**, sem `LISTEN/NOTIFY`;
- adiamento é `run_after` no futuro; prioridade é um inteiro;
- concessão vencida é recuperada pela tabela da SRS §6.3 (retoma só etapas determinísticas; nunca repete chamada ao modelo).

## Alternativas

| | Complexidade | Custo | Risco | Reversibilidade |
|---|---|---|---|---|
| **Tabela + `SKIP LOCKED`** (escolhida) | baixa | zero | consulta a cada 2 s (irrelevante nesse volume) | alta |
| pg-boss ou graphile-worker | média (dependência, esquema próprio) | zero | outra peça para entender e atualizar | média |
| Redis + BullMQ | média | um container a mais | dois lugares com estado; perder Redis perde a fila sem backup | média |
| `LISTEN/NOTIFY` além da consulta | baixa | zero | conexões presas; ganho de 2 s que ninguém percebe | alta |

## Consequências

Boas: a fila está no backup diário; a posição é um `count` no mesmo banco; estado do job, cota e custo mudam na mesma transação; nenhum serviço novo.

Ruins: o laço de consulta e a recuperação de concessão são código nosso (pouco, mas precisa de teste de queda em cada etapa); a 2 s de intervalo, até 2 s de atraso para começar.

## O que me faria mudar de ideia

Mais de um orquestrador com jobs curtos e muitos por segundo: aí `LISTEN/NOTIFY` ou uma biblioteca de fila passam a valer. Nada disso está na v1.
