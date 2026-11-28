# ADR 0003: isolamento do trabalhador (orquestrador, duas caixas e Smokescreen)

Status: **proposto** (vem do modelo de ameaças, `docs/seguranca/ameacas-lyssxz.md` §3(a), §3(c), §6 e §7). Data: 2026-11-28.

## Contexto

O servidor abre URLs escolhidas por qualquer usuário. O site pode ser hostil: tentar SSRF (metadados, Postgres, o próprio app, Docker do host), DNS rebinding, redirecionamentos internos, sub-recursos internos, pedidos fora do Chromium (K5), downloads sem fim (K6), escrita fora da pasta (K1) e exploração do Chromium (A7). O princípio do modelo de ameaças: **a caixa do navegador é considerada comprometida em todo job**.

## Decisão

1. **Orquestrador** com as credenciais (banco com role `worker`, R2, Anthropic). Nunca abre site, nunca executa nem decodifica conteúdo do site além de JSON com limite. Processos filhos com `env: {}`.
2. **Caixa de captura** sem credencial nenhuma, na rede Docker `sandbox_net` com `internal: true` (sem gateway), `dns: 0.0.0.0`; a única saída é o **Smokescreen**, que resolve o DNS, recusa as faixas internas v4 e v6 da lista de A1 e os IPs públicos da VPS **depois de cada resolução**, e conecta no IP conferido. Chromium e o Node do Playwright usam o proxy; WebRTC e QUIC desligados e, de todo jeito, sem rota.
3. **Caixa de medição** com `network_mode: none`: roda `site_design.mjs` sobre a captura servida em loopback e o `ds_build.py`.
4. **Endurecimento das duas caixas**: usuário sem privilégio, sandbox do Chromium ligado, seccomp que permite o sandbox, `cap_drop: [ALL]`, `no-new-privileges`, `read_only: true`, `tmpfs` com tamanho, `mem_limit` e `memswap_limit` de 3 GB, `cpus: 2`, `pids_limit: 512`.
5. **Um job por processo**: a caixa escreve `ready` com um `boot_id` novo, faz um job, sai; o Compose religa (`restart: always`). O orquestrador só entrega o próximo job a um `boot_id` novo.
6. **Volumes separados por caixa** (`jobs_capture`, `jobs_measure`) **(proposta da arquitetura)**, só com o job corrente; o orquestrador apaga `inbox/<job>` e `outbox/<job>` antes do próximo.
7. **O orquestrador desconfia do volume**: `lstat`, só arquivo regular, sem link simbólico nem hardlink, nomes e tamanhos com teto, imagens com assinatura conferida; monta o ZIP ele mesmo com o player da cópia fixada dele.
8. **Host**: cadeia `DOCKER-USER` deixa o Smokescreen sair só por `tcp/80` e `tcp/443` e nunca para os IPs da VPS; Caddy só aceita IPs da Cloudflare.

Contrato de arquivos e códigos de saída: SRS §5.3.

## Alternativas

| | Complexidade | Custo | Risco | Reversibilidade |
|---|---|---|---|---|
| **Orquestrador + duas caixas + Smokescreen** (escolhida) | média | zero (imagens abertas) | caixa travada sem como reiniciar (abaixo) | alta |
| Um container só com credenciais e Chromium | baixa | zero | exploração do Chromium entrega chaves da Anthropic e do R2 | — (inaceitável) |
| Bloqueio de IP só no Chromium (interceptar pedidos no Playwright) | baixa | zero | não cobre o Node (K5), WebRTC, QUIC, rebinding (A2) | — (não basta, ameaças §4) |
| Orquestrador com Docker socket para criar um container por job | média | zero | Docker socket é root no host: quem tomar o orquestrador toma a VPS | baixa |
| gVisor (`runsc`) na caixa | média | zero | compatibilidade com o sandbox do Chromium e com SwiftShader a testar | alta; fica como opção depois (A7) |

## Consequências

Boas: SSRF falha fechado na rede, não depende de código nosso acertar cada caso; exploração do Chromium não encontra segredo nem estado de outro job; o pior caso de prompt e de arquivos fica nas validações do orquestrador.

Ruins: duas imagens para manter (a do Playwright reconstruída toda semana); depuração mais chata (sem rede na medição, sem shell nas caixas em produção); o orquestrador **não consegue matar** uma caixa travada viva: depende do `timeout --signal=KILL` do invólucro e, se uma caixa comprometida ignorar, de alerta ao Jean e reinício manual (risco aceito, SRS §5.3).

## O que me faria mudar de ideia

Caixa travada mais de uma vez por mês: avaliar um supervisor mínimo com socket restrito por proxy de API do Docker (só `restart` de dois containers nomeados) ou gVisor. Smokescreen sem suporte às faixas IPv6: IPv6 desligado no container da caixa.
