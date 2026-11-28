# ADR 0006: VPS separada da do AtelieSys

Status: **proposto, suposição a confirmar com o Jean** (spec §13.1, PRD P1, modelo de ameaças pergunta 1). Data: 2026-11-28.

## Contexto

O Lyssxz roda Chromium aberto a sites hostis, com WebGL por software (SwiftShader), até 3 GB de memória e 2 CPUs por job. O AtelieSys, na VPS que já existe, tem clientes pagantes, dados de clientes, Stripe Connect e o n8n. O modelo de ameaças classifica a convivência como o pior vizinho possível (A6, A7, A9).

## Decisão

O Lyssxz ganha **uma VPS só dele**, com o mesmo molde de operação do AtelieSys (Ubuntu LTS, Docker Compose, Caddy, backup cifrado no R2, Healthchecks, UptimeRobot, deploy pelo GitHub Actions com volta automática). O runner próprio do GitHub Actions continua na máquina de desenvolvimento do Jean, como hoje, e atende o repositório privado do Lyssxz.

## Alternativas

| | Complexidade | Custo | Risco | Reversibilidade |
|---|---|---|---|---|
| **VPS separada** (escolhida) | baixa (mesmo molde) | um fixo mensal a mais (valor com o Jean, PRD P10) | operar duas máquinas | alta: mover containers |
| Mesma VPS, com limites de CPU e memória somados abaixo da folga medida e regra `DOCKER-USER` | média | zero a mais | exploração do Chromium ou pico de memória atinge o AtelieSys; tráfego da caixa pode voltar às rotas internas dele (A9) | alta |

## Consequências

Boas: falha ou exploração no Lyssxz não alcança os dados nem a disponibilidade do AtelieSys; dimensionar a máquina pela caixa fica simples.

Ruins: custo fixo maior antes de ter receita; dois backups, dois conjuntos de alertas.

## O que me faria mudar de ideia

O Jean decidir pela mesma VPS por custo: então os limites de memória e CPU da caixa, a prioridade baixa (`cpu_shares`), o bloqueio dos IPs da própria VPS no Smokescreen e a regra `DOCKER-USER` passam a ser inegociáveis, e as rotas internas do AtelieSys precisam aceitar só token, nunca IP de origem.
