# syntax=docker/dockerfile:1
# Build sem nenhum segredo nem variável: o app lê tudo em execução, até a chave pública do Turnstile (o servidor
# a repassa por prop, nada de NEXT_PUBLIC_* embutido no bundle). As variáveis chegam do CriptEnv no start
# (docker/entrypoint.sh). Veja docs/SEGREDOS.md.
# Alvo `dev`: next dev com hot reload (compose.app.yaml, Compose Watch).

# CLI do CriptEnv e o entrypoint que injeta os segredos
FROM node:24-bookworm-slim AS criptenv
ARG CRIPTENV_VERSION=0.2.5
ENV NEXT_TELEMETRY_DISABLED=1 PATH=/opt/criptenv/bin:$PATH
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 python3-venv ca-certificates \
 && python3 -m venv /opt/criptenv \
 && /opt/criptenv/bin/pip install --no-cache-dir "criptenv==${CRIPTENV_VERSION}" \
 && apt-get purge -y python3-venv && apt-get autoremove -y && rm -rf /var/lib/apt/lists/*
COPY --chmod=755 docker/entrypoint.sh /usr/local/bin/entrypoint.sh
ENTRYPOINT ["entrypoint.sh"]

# Dev: o Compose Watch copia o código editado no host para cá e o next dev recarrega.
# O container não monta a pasta do projeto: não consegue escrever nos arquivos do host.
FROM criptenv AS dev
ENV NODE_ENV=development PORT=3000 COREPACK_HOME=/home/node/.cache/node/corepack
RUN corepack enable && mkdir -p /app/.next && chown -R node:node /app
WORKDIR /app
USER node
COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm-lyssxz,target=/home/node/.local/share/pnpm/store,uid=1000,gid=1000 \
    pnpm install --frozen-lockfile
COPY --chown=node:node . .
EXPOSE 3000
# Aplica as migrations pendentes (idempotente) e sobe o next dev.
CMD ["sh", "-c", "pnpm db:migrate && exec node_modules/.bin/next dev -H 0.0.0.0 -p 3000"]

# Build de produção, sem segredo e sem variável: nada de NEXT_PUBLIC_* é embutido no bundle (veja turnstileSiteKey).
FROM node:24-bookworm-slim AS build
ENV NEXT_TELEMETRY_DISABLED=1 COREPACK_HOME=/root/.cache/corepack
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm-lyssxz-build,target=/root/.local/share/pnpm/store pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

# App em produção: o server.js do standalone, sem node_modules de desenvolvimento.
FROM criptenv AS prod
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
# O dono do banco (migrations) fica em outro ambiente do cofre. Por garantia, se aparecer no ambiente do app,
# sai antes do server.js.
CMD ["env", "-u", "DATABASE_URL_OWNER", "node", "server.js"]
