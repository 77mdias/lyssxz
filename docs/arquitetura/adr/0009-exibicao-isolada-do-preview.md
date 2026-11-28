# ADR 0009: `preview.html` e arquivos do usuário exibidos sem a origem do app

Status: **proposto** (exigência da spec §6.2 e do modelo de ameaças B4 a B6, K4, K7; a forma é desta ADR). Data: 2026-11-28.

## Contexto

O `preview.html` tem HTML escrito pelo modelo que leu um site hostil e roda script por desenho (K4). Aberto na origem do app, lê a sessão e chama Server Actions (B5, Crítica). Arquivos de marca e SVG podem trazer script (K7). O Jean ainda não tem domínio próprio, então uma segunda origem (outro domínio para prévias) não existe hoje, e nada pode depender do nome do domínio.

## Decisão

1. O preview abre num `iframe sandbox="allow-scripts"` (sem `allow-same-origin`, `allow-top-navigation`, `allow-forms`, `allow-popups`), com `src` na rota `GET /preview/:itemId` do app.
2. A rota confere o dono, lê o arquivo do R2 e responde com `Content-Security-Policy: sandbox allow-scripts; default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com data:; img-src data: blob:; script-src 'unsafe-inline'; connect-src 'none'; form-action 'none'`, `X-Content-Type-Options: nosniff` e `Cache-Control: private, no-store`. Com o cabeçalho `sandbox`, o documento ganha origem opaca **mesmo aberto direto na barra de endereço**: não lê cookie, armazenamento nem a API do app.
3. Todo o resto da biblioteca sai por link assinado do R2 (outra origem), com `Content-Type` fixado pelo orquestrador e `attachment` para o que não é imagem (ADR 0005). Nada é servido em linha pela origem do app.
4. `DESIGN.md` em `react-markdown` sem `rehype-raw`, com `urlTransform` que só aceita `https:` e caminhos do próprio item.
5. **Preview autocontido** (Atlas, 2026-11-28, a partir de `docs/design/ux-lyssxz.md` §16): o `preview.html` que o `ds_build.py` gera carrega `assets/` e `assets/vendor/` por caminho relativo, que esta CSP bloqueia. O orquestrador gera a versão exibida num arquivo só: imagens do item viram `data:` (SVG passa antes pelo mesmo saneamento de K7), scripts locais entram em linha, e o que não couber num teto de tamanho (proposta: 5 MB) sai do preview com um aviso no lugar. O arquivo original continua no download.

## Alternativas

| | Complexidade | Custo | Risco | Reversibilidade |
|---|---|---|---|---|
| **Mesma origem com CSP `sandbox` e `iframe sandbox`** (escolhida) | baixa | zero | depende de dois controles do navegador funcionarem juntos (são padrão) | alta |
| Domínio separado para prévias | média | um domínio | não existe domínio ainda; mais um certificado e mais configuração | alta, quando houver domínio |
| Preview direto do link assinado do R2 | baixa | zero | sem como pôr CSP na resposta do R2; o HTML roda com origem do R2 e pode buscar o que quiser | média |
| Não mostrar o preview, só baixar | mínima | zero | perde a demonstração do motion, que é o diferencial (visão §4) | alta |

## Consequências

Boas: funciona sem domínio próprio; o teste automatizado (ler `document.cookie` do app a partir do preview e falhar) cobre o risco Crítico.

Ruins: o app passa a ler o `preview.html` do R2 e repassar (arquivo pequeno, sem impacto); a CSP do preview bloqueia fontes de outros serviços além do Google Fonts, então a prévia pode sair com a fonte substituta.

## O que me faria mudar de ideia

Quando houver domínio definitivo, mover o preview para um domínio de prévias separado é mais uma camada; vale fazer se o custo for só configuração.
