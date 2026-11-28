# ADR 0008: skill `flowlyssxz` copiada para o repositório e fixada por SHA

Status: **proposto** (spec §14 deixou "submódulo ou cópia fixada" para quem constrói; modelo de ameaças G1 pede fixar por SHA e revisar a atualização). Data: 2026-11-28.

## Contexto

Os scripts da skill rodam no servidor e o player dela vai dentro de cada ZIP entregue ao dev (ameaças C2). O repositório da skill é público; um commit ruim ou uma conta tomada mudaria o que roda no servidor e o que o Lyssxz distribui. Antes de fixar, K1, K2, K3 e K5 precisam estar corrigidos na skill, mais a opção de proxy e os tetos.

## Decisão

Uma **cópia** dos arquivos da skill que o servidor usa (`capture_site.mjs`, `site_design.mjs`, `site_tokens.js`, `ds_build.py`, `assets/site-player/`) fica em `vendor/flowlyssxz/` do repositório do Lyssxz, com:

- `vendor/flowlyssxz/SOURCE` com o SHA do commit de origem;
- `vendor/flowlyssxz/SHA256SUMS` conferido no `Dockerfile` da caixa e no do orquestrador (o orquestrador usa o player daqui para montar o ZIP);
- um script `scripts/vendor-skill.sh <sha>` que copia daquele commit e regenera os dois arquivos **(proposta da arquitetura)**.

Subir de versão é um PR no Lyssxz com o diff do código copiado, revisado por `sage-revisao` e `sentinel-seguranca`. Nada do caminho de vídeo entra (ameaças K11).

## Alternativas

| | Complexidade | Custo | Risco | Reversibilidade |
|---|---|---|---|---|
| **Cópia com SHA e somas** (escolhida) | baixa | zero | cópia esquecida desatualizada (é a intenção: só muda por PR) | alta |
| Submódulo apontando para o SHA | baixa | zero | o PR de atualização mostra só o SHA novo, não o código; checkout do CI precisa dos submódulos | alta |
| Instalar no build pela tag ou branch | mínima | zero | o que roda muda sem PR (G1) | — |

## Consequências

Boas: o diff do que vai rodar no servidor aparece no PR; o build falha se alguém mexer na cópia à mão; o Lyssxz não depende do GitHub da skill para construir.

Ruins: duas cópias do código (a skill e a do Lyssxz); correção feita direto na cópia do Lyssxz se perde na próxima atualização (regra: corrigir sempre na skill primeiro).

## O que me faria mudar de ideia

Se a skill virar pacote publicado com versões e assinatura, trocar a cópia pelo pacote fixado por versão e hash.
