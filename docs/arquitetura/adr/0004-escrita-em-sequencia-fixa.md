# ADR 0004: escrita do design system em sequência fixa sem ferramentas; modelo e esforço como configuração; teste pago na F2

Status: **proposto** (sequência fixa sem ferramentas e modelo e esforço como configuração são do Jean; o desenho das chamadas é desta ADR). Data: 2026-11-28.

## Contexto

O custo por DS precisa caber no preço (visão §6: hipótese de US$ 0,50) e o modelo lê conteúdo de um site desconhecido, que pode tentar injeção de prompt (ameaças B1, B2). A skill hoje escreve o `DESIGN.md` com um agente livre (Claude Code com ferramentas), e o `eight-shot` é a referência de qualidade. A medição tem cerca de 150 mil tokens de entrada; a saída, cerca de 35 mil (spec §8).

## Decisão

1. **Sequência fixa, sem ferramentas**, duas chamadas que compartilham o mesmo prefixo (instruções fixas + dados do site com `cache_control`), para a segunda ler a entrada do cache **(proposta da arquitetura no desenho do cache)**:
   - chamada 1: `tokens.json` por saída estruturada (`output_config.format`) com o esquema estrito de B3;
   - chamada 2: `DESIGN.md` por saída estruturada com exatamente 14 seções, recebendo o `tokens.json` validado.
2. **Validação determinística** depois de cada chamada (esquema, DOMPurify, filtro do `DESIGN.md`); nunca uma chamada de conserto automática.
3. **Configuração, não código**: modelo, esforço (sempre explícito; o padrão muda entre modelos), `max_tokens` por chamada, versão do prompt e preços por milhão de tokens ficam numa tabela de configuração lida com cache de 60 s; o orquestrador grava uma cópia (`config_snapshot`) em cada job.
4. **Antes de cada chamada**: `count_tokens` com teto, disjuntor por minuto, reserva do custo máximo no teto do dia e no da conta (ADR 0007). Depois: custo real por chamada gravado com o `request-id`.
5. `stop_reason` `max_tokens` ou `refusal` leva a `falhou`, sem modelo de reserva automático na v1 **(proposta da arquitetura)**.
6. **Teste pago na F2** (spec §8): as mesmas três capturas em Opus 5.5 esforço médio, Opus 5.5 esforço baixo e Sonnet 5.5 esforço alto, comparadas ao `eight-shot` às cegas pelo Jean, mais a lista objetiva (14 seções, `ds_build.py` sem avisos, dez valores sorteados conferidos). No mesmo teste: custo real com e sem o cache do prefixo e com menos recortes de tela. Passa a configuração mais barata que o Jean aceitar.
7. **Plano B** se nenhuma passar: `DESIGN.md` por grupos de seções, mesmo prefixo, ainda sem ferramentas (spec §6.1).

## Alternativas

| | Complexidade | Custo | Risco | Reversibilidade |
|---|---|---|---|---|
| **Duas chamadas, prefixo cacheado, saída estruturada** (escolhida) | baixa | previsível; a segunda chamada paga a entrada a preço de cache | qualidade abaixo do `eight-shot` (hipótese 2) | alta |
| Uma chamada que escreve tudo | menor | menor | sem `tokens.json` validado antes do texto; saída gigante numa resposta só | alta |
| Agente livre com ferramentas (como a skill) | média | imprevisível | ferramentas na mão de um modelo lendo conteúdo hostil | — (vetado pelo Jean) |
| `DESIGN.md` em markdown livre, checando títulos depois | baixa | um pouco menor (sem escape de JSON) | 14 seções conferidas por expressão regular | alta; o teste da F2 pode escolher esta |
| Batch API | baixa | metade (spec §8) | espera de horas | fica para a v2 como "fila econômica" |

## Consequências

Boas: custo máximo de cada chamada conhecido antes de chamar; trocar de modelo é mudar uma linha de configuração; o pior caso de injeção é texto ruim, que as validações cortam.

Ruins: a qualidade depende do prompt fixo, que vira código versionado com teste; o cache só vale se as duas chamadas usarem o mesmo modelo e saírem dentro do tempo de vida do cache; mais um esquema JSON (o das 14 seções) para manter junto com a skill.

## O que me faria mudar de ideia

O teste da F2 mostrar que só o agente livre chega ao `eight-shot`: aí a decisão volta ao Jean, com o custo medido, e não muda por esta ADR.
