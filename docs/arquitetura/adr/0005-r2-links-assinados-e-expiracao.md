# ADR 0005: arquivos no R2 com links assinados e expiração do ZIP em 7 dias

Status: **proposto** (R2 e link assinado de vida curta vêm da spec §6; 7 dias é proposta da spec; o resto é desta ADR). Data: 2026-11-28.

## Contexto

Capturas (ZIP de até 300 MB), medições, arquivos dos design systems e imagens são conteúdo de terceiros, privados do dono. A captura nunca pode ter link público e precisa expirar (anti-objetivo da spec §3; ameaças C4, C5). O AtelieSys já usa R2 com a API S3 (`aws4fetch`) e o emulador `adobe/s3mock` em dev.

## Decisão

1. **Bucket privado** dos arquivos, sem `r2.dev` nem domínio público; **bucket separado para backup** do banco, com token próprio só na imagem `ops` **(proposta da arquitetura)**.
2. **Chaves sem significado** e por prefixo de ciclo de vida **(proposta da arquitetura)**:
   - `captures/<uuid>.zip` e `captures/<uuid>/design/...`: vencem em 7 dias;
   - `staging/<job_id>/...`: saídas do modelo para retomada, ciclo de vida de 2 dias;
   - `items/<item_uuid>/...` e `items/<item_uuid>/bundle.zip`: enquanto o item existir.
3. **O banco guarda só a chave**, o papel do arquivo, o `Content-Type` fixado pelo orquestrador e `expires_at`.
4. **Link assinado de 5 min**, gerado a cada clique, depois de conferir o dono numa transação com RLS; `response-content-disposition=attachment` para tudo que não é imagem; nunca vive além de `expires_at`.
5. **Expiração em três camadas**: a rota recusa (410) depois de `expires_at`; a rotina diária apaga no R2 e marca a linha; regra de ciclo de vida do R2 em 8 dias no prefixo `captures/` como rede de segurança.
6. **Dois tokens de API do R2**: um do app (envio manual, cópia do catálogo, exclusão, assinatura de links) e um do orquestrador (artefatos dos jobs). Assinar link é conta local, não chama a rede.
7. **Gravação**: objeto primeiro, linha depois; se a linha falhar, apaga o objeto (molde do `addPhoto` do AtelieSys); exclusão: linha primeiro, objeto depois, com o que falhar registrado para a rotina diária.

## Alternativas

| | Complexidade | Custo | Risco | Reversibilidade |
|---|---|---|---|---|
| **R2 privado + link assinado** (escolhida) | baixa | sem taxa de saída no R2 | link vazado vale 5 min | alta (API S3) |
| Arquivos no disco da VPS servidos pelo app | baixa | disco da VPS | disco enche com ZIPs de 300 MB; backup pesado; o app serve arquivo grande | média |
| App faz streaming de tudo a partir do R2 | média | banda da VPS | 300 MB passando pelo Next; prende conexão | alta |
| Bucket público com nomes impossíveis de adivinhar | baixa | igual | link permanente; viola "nunca link público" | — |

## Consequências

Boas: nada de terceiros fica no disco da VPS além do job corrente; a expiração não depende de uma rotina só; a API S3 deixa trocar de provedor depois.

Ruins: imagens do item aparecem por link assinado, então a CSP do app precisa listar o host do R2 em `img-src`; link de 5 min obriga a tela a pedir link novo a cada clique (é a intenção).

## O que me faria mudar de ideia

Prazo do ZIP: se o Jean preferir outro, é configuração (`validade_zip`), sem mudar o desenho. Provedor: só se o R2 mudar de preço ou de API.
