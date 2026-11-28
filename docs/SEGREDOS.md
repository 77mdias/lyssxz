# Segredos (CriptEnv) e ambiente de desenvolvimento

Nenhum `.env` com valores no disco. Os segredos ficam cifrados no [CriptEnv](https://criptenv.77mdevseven.tech) e só existem em texto claro na memória do processo do app, dentro do container. O padrão é o mesmo do `~/projects/ateliesys`.

## O que existe

- **Projeto CriptEnv:** `lyssxz`, ID `ab941cc3-6387-41ef-9552-05e677673348` (não é segredo). Ambiente `development` (os demais nascem quando houver staging e produção).
- **Ambiente `development`** (só os nomes; os valores ficam no cofre):
  - `APP_URL`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`.
  - `DATABASE_URL` (role `app_user`), `DATABASE_URL_SYSTEM` (role `app_system`) e `DATABASE_URL_OWNER` (dono do banco, só para as migrations). As URLs apontam para a rede do compose (`postgres`).
  - `EMAIL_FROM`, `SMTP_URL` (Mailpit, na rede do compose).
  - Opcionais: `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` (login com GitHub), `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (Turnstile) e `ADMIN_USER_IDS`.
- **Formato dos valores em desenvolvimento.** Dentro da rede do compose o host é `postgres:5432` (não `localhost:5434`, que é a porta publicada no host) e o Mailpit é `mailpit:1025`. As senhas de desenvolvimento são iguais ao nome da role (`docker/postgres/init/01-roles.sql`), então estes formatos não são segredos:

  | Variável | Formato em desenvolvimento |
  |---|---|
  | `DATABASE_URL` | `postgres://app_user:app_user@postgres:5432/lyssxz` |
  | `DATABASE_URL_SYSTEM` | `postgres://app_system:app_system@postgres:5432/lyssxz` |
  | `DATABASE_URL_OWNER` | `postgres://postgres:postgres@postgres:5432/lyssxz?sslmode=disable` |
  | `SMTP_URL` | `smtp://mailpit:1025` |
  | `APP_URL`, `BETTER_AUTH_URL` | `http://localhost:3002` |
  | `EMAIL_FROM` | `Lyssxz <nao-responda@lyssxz.local>` |
  | `BETTER_AUTH_SECRET` | valor aleatório longo (`openssl rand -base64 32`); nunca reutilize o de outro ambiente |

  O `?sslmode=disable` é obrigatório em `DATABASE_URL_OWNER`: o dbmate (migrations) tenta SSL por padrão e o Postgres do compose não o oferece. Os pools do app (`pg`, em `DATABASE_URL` e `DATABASE_URL_SYSTEM`) não precisam dele: sem `sslmode` o `pg` conecta sem SSL (é assim que os testes rodam). Se um Postgres de produção exigir SSL, aí sim use `?sslmode=require` nas três URLs.
- **Credenciais da máquina, no chaveiro do sistema** (GNOME Keyring, via `secret-tool`), nunca em arquivo:
  - `service criptenv project lyssxz item vault-password`: senha do cofre do projeto. **Guarde também no seu gerenciador de senhas**: sem ela ninguém lê os segredos, nem o CriptEnv.
  - `service criptenv project lyssxz item api-key`: API key `docker-dev`, só leitura (`read:secrets`), presa ao ambiente `development`.

Para guardar (o `secret-tool` pede o valor sem mostrar):

```bash
criptenv api-keys create -p lyssxz -n docker-dev -s read:secrets --env development
secret-tool store --label='CriptEnv lyssxz api-key' service criptenv project lyssxz item api-key
secret-tool store --label='CriptEnv lyssxz vault-password' service criptenv project lyssxz item vault-password
```

Enquanto as credenciais não estiverem no chaveiro, `sh docker/compose.sh ...` para com a mensagem "Credenciais do CriptEnv não estão no chaveiro" e código 1.

## Como o container recebe os segredos

```
chaveiro ─► docker/compose.sh ─► Docker secrets (/run/secrets) ─► docker/entrypoint.sh
                                                     criptenv run -e development -p <ID> -- <comando>
```

`criptenv run` busca e decifra o ambiente, tira as credenciais do ambiente do app e faz `exec` do comando. O `docker inspect` só mostra `CRIPTENV_PROJECT` e `CRIPTENV_ENV`. Ao subir, o container aplica as migrations pendentes (`pnpm db:migrate`) e inicia o `next dev`.

## Comandos

| Para | Comando |
|---|---|
| Subir só Postgres e Mailpit (sem segredo; é o que os testes usam) | `docker compose up -d postgres mailpit` |
| Subir tudo (Postgres, Mailpit e app com hot reload) | `pnpm docker:up` (foreground, Compose Watch) |
| Subir em segundo plano (sem sincronizar edições) | `pnpm docker:dev` |
| Parar | `pnpm docker:down` |
| Rodar um comando com os segredos | `pnpm docker:exec pnpm db:migrate` |
| Mudar um valor | `criptenv set 'NOME=valor' -e development -p <ID>` e depois reiniciar o app |
| Conferir os nomes | `criptenv list -e development -p <ID>` |

Endereços locais: app em `http://localhost:3002`, Mailpit (e-mails) em `http://localhost:8027`, Postgres em `localhost:5434`. As portas são deslocadas para conviver com outros projetos locais, e todas ficam presas em `127.0.0.1`.

## Roles do Postgres

`docker/postgres/init/01-roles.sql` cria, no primeiro start do volume, `app_user` e `app_worker` (sem `bypassrls`) e `app_system` (com `bypassrls`), com senhas de desenvolvimento iguais ao nome. Em produção, o operador cria as roles com senhas fortes. Para refazer o init em desenvolvimento: `docker compose down -v` (apaga o volume).

## Testes

Os testes rodam no host e não precisam do CriptEnv: usam os valores fixos de desenvolvimento de `tests/test-env.ts`, contra o Postgres e o Mailpit do compose (`docker compose up -d postgres mailpit`).
