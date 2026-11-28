# Lyssxz v1: modelo de dados

Data: 2026-11-28. Autora: Gaia (dados). Estado: **rascunho para o Jean, a Titan e o Kepler**.

Base, nesta ordem: `docs/superpowers/specs/2026-11-23-lyssxz-design.md` (**spec §N**), `docs/produto/PRD.md` (**PRD**, IDs como `[EX-09]`), `docs/produto/MAPA_DE_FLUXO.md` (**mapa**), `docs/seguranca/ameacas-lyssxz.md` (**ameaças**, IDs como `A1`, `E2`) e o molde do AtelieSys (`ateliesys/CLAUDE.md` e `ateliesys/db/migrations/`).

Legenda: **(proposta de dados)** marca o que não vem desses documentos e é escolha minha. O resto cita a fonte. Nomes de tabela e coluna em inglês; textos em português.

Fronteira com a Titan (SRS e ADRs): a fila é a tabela `extraction_job` consumida com `SELECT … FOR UPDATE SKIP LOCKED`; o orquestrador grava etapas e custo **só por funções do banco**; a caixa do navegador não tem rota nem credencial para o Postgres.

---

## 0. Decisões que moldam o resto

| # | Decisão | Por quê | Fonte |
|---|---|---|---|
| D1 | Postgres 18 em container, migrations SQL só para frente com dbmate, Drizzle nas consultas (`db:pull` regenera o schema) | Molde do AtelieSys | ateliesys/CLAUDE.md |
| D2 | Três roles: `app_user` (sem `BYPASSRLS`, requisições com sessão), `app_system` (com `BYPASSRLS`: Better Auth, webhooks, rotinas, `/admin`, formulários públicos) e `app_worker` (sem `BYPASSRLS`, **sem grant em tabela nenhuma**, só `EXECUTE` nas funções do trabalhador) | A ameaça D2 pede que o dono venha da linha do job, nunca do volume. Com o orquestrador limitado a funções, ele não consegue gravar com outro dono nem ler a biblioteca de ninguém | ameaças D2; **(proposta de dados)** para o "só funções" |
| D3 | Toda transação de `app_user` começa com `set_config('app.user_id', <da sessão>, true)`; policies usam `owner_id = (select current_app_user_id())` | Molde do AtelieSys; o `(select …)` vira InitPlan e é avaliado uma vez por consulta | ateliesys; ameaças D1 |
| D4 | FKs compostas `(owner_id, x_id)` entre tabelas do mesmo dono | O banco recusa ligar item de uma conta a categoria, etiqueta, pedido ou pacote de outra, mesmo com bug no código | ameaças D1 |
| D5 | Operações que mexem em cota, dinheiro ou fila são funções `SECURITY DEFINER` com `search_path` fixo; as do usuário leem o dono só de `current_app_user_id()` e nunca recebem `owner_id` | Atomicidade (trava na linha do perfil) e dono que não vem da tela | spec §6.2; ameaças E7 |
| D6 | IDs `uuid`. Better Auth com `gen_random_uuid()` (como no AtelieSys); tabelas nossas com `uuidv7()` do Postgres 18 | v7 cresce em ordem e mantém os índices compactos; não é sequencial nem adivinhável. Custo: revela a hora de criação | **(proposta de dados)** |
| D7 | Dinheiro em centavos `int`/`bigint`: custo de IA em **centavos de dólar**, preços e receita em **centavos de real** | spec §8, §9 | spec |
| D8 | Custo de cada chamada arredondado **para cima** para o centavo de dólar inteiro | Uma chamada barata custa frações de centavo; arredondar para cima erra a favor do teto | **(proposta de dados)** |
| D9 | "Dia" do teto e "mês" do plano grátis no fuso `America/Sao_Paulo` | PRD EX-10 e PL-07 (proposta do PM) | PRD |
| D10 | Números de plano, tetos, modelo e prazos ficam em tabelas (`app_setting`, `product`), não em constante nem em variável de ambiente | "Configuração, trocável sem deploy", e as funções atômicas precisam ler os tetos dentro da mesma transação | spec §8; PRD §4.3; **(proposta de dados)** para o lugar |
| D11 | Valores que os documentos não definem (teto global, teto por conta, modelo, esforço, reserva por pedido) **não têm padrão**: a função falha com "configuração ausente" até o Jean gravar | Falha fechada: sem número aprovado, a IA não roda | **(proposta de dados)** |
| D12 | Cota de captura e de design system é **contada nos pedidos** (`extraction_job.quota_source/quota_state`), não numa tabela de saldo. Pacote avulso tem extrato próprio (`credit_entry`), e o saldo é a soma | Um lugar só para a verdade; o saldo do pacote nunca diverge do extrato | ameaças E7; **(proposta de dados)** para a forma |
| D13 | Cada arquivo no R2 tem uma linha em `item_file` ou `catalog_file`. Apagar a linha (direto, em cascata ou por expiração) põe a chave em `storage_deletion` por gatilho; uma rotina apaga no R2 | Apagar item, conta ou captura vencida nunca deixa objeto órfão no R2 [BI-06, EX-06, CT-05] | **(proposta de dados)** |

Mapa dos estados do pedido (mapa, diagrama 2) para o enum `job_state`:

| Mapa | `job_state` | Observação |
|---|---|---|
| `na_fila` | `queued` | |
| `na_fila, adiado para amanhã` | `queued` com `deferred_until` preenchido | não é estado próprio |
| `capturando`, `medindo` | `capturing`, `measuring` | só `kind = 'capture'` |
| `escrevendo`, `gerando`, `guardando` | `writing`, `generating`, `storing` | só `kind = 'ds_write'` |
| `pronto` | `ready` | |
| `falhou`, `bloqueado` | `failed`, `blocked` | com `reason` obrigatório |
| `Captura vencida` | `ready` com `capture_expires_at <= now()` | derivado; ZIP e medição já saíram do R2 |
| `Recusada, nenhum pedido criado` | nenhuma linha | a função devolve `outcome` |

---

## 1. Diagrama ER

```mermaid
erDiagram
    user ||--|| user_profile : "perfil"
    user ||--o{ session : ""
    user ||--o{ account : ""
    user ||--o{ category : "cria"
    user ||--o{ tag : "cria"
    user ||--o{ library_item : "possui"
    category |o--o{ library_item : "agrupa"
    library_item ||--o{ library_item_tag : ""
    tag ||--o{ library_item_tag : ""
    library_item ||--o{ item_file : "arquivos"
    library_item |o--o| library_item : "prompt de partida de"
    user ||--o{ extraction_job : "pede"
    extraction_job |o--o{ extraction_job : "escrita a partir da captura"
    extraction_job ||--o{ item_file : "ZIP e medição (7 dias)"
    extraction_job |o--o| library_item : "gera"
    extraction_job ||--o{ usage_ledger : "chamadas ao modelo"
    spend_day ||--o{ usage_ledger : "soma do dia"
    user ||--o| subscription : "assina"
    product ||--o{ subscription : ""
    product ||--o{ credit_pack : ""
    user ||--o{ credit_pack : "compra"
    credit_pack ||--o{ credit_entry : "extrato"
    extraction_job |o--o{ credit_entry : "reserva e devolução"
    catalog_item ||--o{ catalog_file : "arquivos (sem imagem)"
    catalog_item |o--o{ library_item : "cópias (retrato)"
    takedown_request |o--o{ blocked_domain : "bloqueia"
    user |o--o{ analytics_event : "eventos"
    item_file ||--o| storage_deletion : "ao apagar"
```

Tabelas soltas (sem relação de negócio): `app_setting`, `sensitive_path_pattern`, `signup_invite`, `waitlist_entry`, `webhook_event`, `revenue_entry`, `admin_action`, `account_tombstone`, `verification`, `rateLimit`.

---

## 2. DDL (Postgres 18), por migration

O nome do arquivo segue o dbmate (`AAAAMMDDHHMMSS_nome.sql`); o timestamp real sai do `pnpm db:new` na hora de criar. Cada arquivo tem `-- migrate:down` para o teste local up → down → up; em produção, como no AtelieSys, **nunca** `dbmate rollback`: correção é migration nova para frente. Abaixo só o `up`.

As roles valem para o cluster inteiro e **não** são criadas em migration (molde do AtelieSys): no local, `docker/postgres/init/01-roles.sql` cria `app_user` (`nobypassrls`), `app_system` (`bypassrls`) e `app_worker` (`nobypassrls`); em produção, o operador, com senhas fortes.

### 2.1 F0 · `20261201120000_base.sql`

```sql
-- Extensões antes do "revoke" de PUBLIC abaixo: as funções delas continuam executáveis por todos.
-- Extensão nova numa migration futura precisa de "grant execute" explícito.
create extension if not exists citext;    -- nomes de etiqueta e categoria sem diferença de maiúscula
create extension if not exists unaccent;  -- busca da biblioteca sem diferença de acento

grant usage on schema public to app_user, app_system, app_worker;

-- O Postgres dá EXECUTE a PUBLIC em toda função nova. Daqui em diante, cada role recebe a sua lista.
-- Sem "in schema": a forma com schema só soma grants e não tira o EXECUTE padrão de PUBLIC.
alter default privileges revoke execute on functions from public;

grant select, insert, update, delete on all tables in schema public to app_system;
alter default privileges in schema public grant select, insert, update, delete on tables to app_system;

create domain hostname as text
  check (length(value) <= 253 and value ~ '^[a-z0-9-]{1,63}(\.[a-z0-9-]{1,63})+$');
create domain sha256hex as text check (value ~ '^[0-9a-f]{64}$');

create function current_app_user_id() returns uuid
language sql stable set search_path = public as $$
  -- '' quando a variável já foi usada nesta conexão e a transação terminou
  select nullif(current_setting('app.user_id', true), '')::uuid;
$$;
grant execute on function current_app_user_id() to app_user, app_system;

create function app_today() returns date
language sql stable set search_path = public as $$
  select (now() at time zone 'America/Sao_Paulo')::date;
$$;

create function app_next_midnight() returns timestamptz
language sql stable set search_path = public as $$
  select (app_today() + 1)::timestamp at time zone 'America/Sao_Paulo';
$$;

-- 'a.b.exemplo.com' -> {a.b.exemplo.com, b.exemplo.com, exemplo.com, com}: casa subdomínio com o índice da PK
create function host_suffixes(p_host text) returns text[]
language sql immutable set search_path = public as $$
  select array_agg(array_to_string(s.parts[i:], '.') order by i)
  from (select string_to_array(p_host, '.') as parts) s, generate_series(1, cardinality(s.parts)) as i;
$$;

create function touch_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;

create table app_setting (
  key text primary key check (key ~ '^[a-z][a-z0-9_]{2,60}$'),
  value jsonb not null check (jsonb_typeof(value) in ('number', 'string', 'boolean')),
  updated_at timestamptz not null default now()
);
create trigger app_setting_touch before update on app_setting
  for each row execute function touch_updated_at();
alter table app_setting enable row level security;   -- sem policy: só app_system

create function setting_int(p_key text) returns bigint
language plpgsql stable set search_path = public as $$
declare v bigint;
begin
  select (value #>> '{}')::bigint into v from app_setting where key = p_key;
  if v is null then raise exception 'configuração ausente: %', p_key; end if;
  return v;
end $$;

create function setting_text(p_key text) returns text
language plpgsql stable set search_path = public as $$
declare v text;
begin
  select value #>> '{}' into v from app_setting where key = p_key;
  if v is null or v = '' then raise exception 'configuração ausente: %', p_key; end if;
  return v;
end $$;

create function setting_bool(p_key text) returns boolean
language plpgsql stable set search_path = public as $$
declare v boolean;
begin
  select (value #>> '{}')::boolean into v from app_setting where key = p_key;
  if v is null then raise exception 'configuração ausente: %', p_key; end if;
  return v;
end $$;

grant execute on function setting_int(text), setting_text(text), setting_bool(text), app_today() to app_system;
```

### 2.2 F0 · `20261201120100_better_auth.sql`

Gerado por `auth generate` do Better Auth com `generateId: uuid`, igual ao AtelieSys (`ateliesys/db/migrations/20261105120000_better_auth.sql`). Entra o que os plugins usados pedirem (o `twoFactor`, obrigatório para o admin pela ameaça D5, acrescenta a tabela `twoFactor` e a coluna `"user"."twoFactorEnabled"`).

```sql
create table "user" ("id" uuid default pg_catalog.gen_random_uuid() not null primary key, "name" text not null, "email" text not null unique, "emailVerified" boolean not null, "image" text, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz default CURRENT_TIMESTAMP not null);
create table "session" ("id" uuid default pg_catalog.gen_random_uuid() not null primary key, "expiresAt" timestamptz not null, "token" text not null unique, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz not null, "ipAddress" text, "userAgent" text, "userId" uuid not null references "user" ("id") on delete cascade);
create table "account" ("id" uuid default pg_catalog.gen_random_uuid() not null primary key, "accountId" text not null, "providerId" text not null, "userId" uuid not null references "user" ("id") on delete cascade, "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" timestamptz, "refreshTokenExpiresAt" timestamptz, "scope" text, "password" text, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz not null);
create table "verification" ("id" uuid default pg_catalog.gen_random_uuid() not null primary key, "identifier" text not null, "value" text not null, "expiresAt" timestamptz not null, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz default CURRENT_TIMESTAMP not null);
create table "rateLimit" ("id" uuid default pg_catalog.gen_random_uuid() not null primary key, "key" text not null unique, "count" integer not null, "lastRequest" bigint not null);

create index "session_userId_idx" on "session" ("userId");            -- FK e "sair de todas as sessões"
create index "account_userId_idx" on "account" ("userId");            -- FK e login por provedor
create index "verification_identifier_idx" on "verification" ("identifier");  -- consulta do link de verificação

-- RLS ligada sem policy e sem grant para app_user: só app_system (o próprio Better Auth) vê.
alter table "user" enable row level security;
alter table "session" enable row level security;
alter table "account" enable row level security;
alter table "verification" enable row level security;
alter table "rateLimit" enable row level security;
```

### 2.3 F0 · `20261201120200_profile_events.sql`

```sql
-- Dados nossos da conta. O Better Auth é dono de "user"; nada nosso entra lá.
create table user_profile (
  user_id uuid primary key references "user" (id) on delete cascade,
  terms_version text not null check (length(terms_version) between 1 and 20),       -- ameaças H4
  terms_accepted_at timestamptz not null,
  is_admin boolean not null default false,             -- PRD AD: o papel vem do banco (gravado à mão pelo operador)
  extraction_allowed boolean not null default false,   -- PRD F2: extração só para o Jean e convidados
  notify_job_done boolean not null default true,       -- PRD EX-12
  welcome_used_at timestamptz,                         -- PRD PL-02a/PL-02b
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger user_profile_touch before update on user_profile
  for each row execute function touch_updated_at();

-- Cadastro fechado até o lançamento [CT-06]
create table signup_invite (
  email citext primary key check (length(email) <= 254),
  note text check (length(note) <= 200),
  created_at timestamptz not null default now()
);

-- Eventos de produto gravados no servidor (PRD §9.3) (proposta de dados: tabela própria; Lumen decide o destino final)
create table analytics_event (
  id bigint generated always as identity primary key,   -- interno, nunca exposto
  name text not null check (name ~ '^[a-z][a-z_]{2,60}$'),
  user_id uuid references "user" (id) on delete set null, -- conta apagada: o evento fica, sem dono
  occurred_at timestamptz not null default now(),
  props jsonb not null default '{}' check (jsonb_typeof(props) = 'object' and pg_column_size(props) <= 4096)
);
-- por quê: funil e métrica norte filtram por nome e janela de tempo
create index analytics_event_name_time_idx on analytics_event (name, occurred_at);
-- por quê: apagar conta faz "set null" por user_id; sem índice, varre a tabela inteira
create index analytics_event_user_idx on analytics_event (user_id) where user_id is not null;

create function log_event(p_name text, p_user uuid, p_props jsonb default '{}')
returns void language sql set search_path = public as $$
  insert into analytics_event (name, user_id, props) values (p_name, p_user, p_props);
$$;
-- O Better Auth (app_system) grava eventos de conta por aqui; app_user e app_worker não executam.
grant execute on function log_event(text, uuid, jsonb) to app_system;

alter table user_profile enable row level security;
alter table signup_invite enable row level security;
alter table analytics_event enable row level security;

grant select on user_profile to app_user;
grant update (notify_job_done) on user_profile to app_user;   -- o resto do perfil só muda por app_system
create policy user_profile_own_select on user_profile for select to app_user
  using (user_id = (select current_app_user_id()));
create policy user_profile_own_update on user_profile for update to app_user
  using (user_id = (select current_app_user_id())) with check (user_id = (select current_app_user_id()));
```

### 2.4 F1 · `20261208120000_library.sql`

```sql
create type item_kind as enum ('design_system', 'prompt');
create type item_origin as enum ('extraction', 'upload', 'catalog', 'welcome', 'manual');   -- PRD §9.3 item_created
create type file_role as enum (
  'capture_zip', 'measurement',                                     -- do pedido de captura, expiram
  'design_md', 'tokens_json', 'tokens_css', 'tailwind_theme', 'motion_ts', 'preview_html',
  'image'                                                           -- telas e recortes citados no DESIGN.md
);

create table category (
  id uuid primary key default uuidv7(),
  owner_id uuid not null references "user" (id) on delete cascade,
  name citext not null check (length(name) between 1 and 60),
  created_at timestamptz not null default now(),
  unique (owner_id, name),      -- por quê: "uma categoria com esse nome" e sugestão em ordem alfabética [BI-02]
  unique (owner_id, id)         -- alvo das FKs compostas
);

create table tag (
  id uuid primary key default uuidv7(),
  owner_id uuid not null references "user" (id) on delete cascade,
  name citext not null check (length(name) between 1 and 40),
  created_at timestamptz not null default now(),
  unique (owner_id, name),      -- por quê: sem diferença de maiúscula [BI-02] e sugestão das que já uso
  unique (owner_id, id)
);

create table library_item (
  id uuid primary key default uuidv7(),
  owner_id uuid not null references "user" (id) on delete cascade,
  kind item_kind not null,
  origin item_origin not null,
  title text not null check (length(btrim(title)) between 1 and 200),          -- [BI-04] título vazio não
  category_id uuid,
  body text check (length(body) <= 100000),                                      -- texto do prompt
  starter_for_item_id uuid,                                                      -- prompt de partida ligado [PP-01]
  source_url text check (source_url ~ '^https?://' and length(source_url) <= 2048),
  source_host hostname,
  source_domain hostname,                                                        -- domínio registrável (calculado no app)
  build_warnings jsonb check (build_warnings is null
    or (jsonb_typeof(build_warnings) = 'array' and pg_column_size(build_warnings) <= 16384)),  -- [EX-07] "gerado com avisos"
  images_removed_at timestamptz,                                                 -- [RM-02] "Imagens removidas a pedido do dono"
  search_text text not null default '',                                          -- mantido por gatilho
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, id),
  foreign key (owner_id, category_id) references category (owner_id, id) on delete set null (category_id),  -- [BI-02] apagar categoria não apaga item
  foreign key (owner_id, starter_for_item_id) references library_item (owner_id, id) on delete cascade,    -- [BI-06] o prompt ligado vai junto
  check ((kind = 'prompt') = (body is not null)),
  check (starter_for_item_id is null or (kind = 'prompt' and starter_for_item_id <> id))
);
create trigger library_item_touch before update on library_item
  for each row execute function touch_updated_at();
-- por quê: a biblioteca abre "do mais recente para o mais antigo" e a busca filtra dentro da conta [BI-01, BI-03]
create index library_item_owner_recent_idx on library_item (owner_id, created_at desc);
-- por quê: FK composta e filtro por categoria
create index library_item_category_idx on library_item (owner_id, category_id) where category_id is not null;
-- por quê: um prompt de partida por design system, e a cascada acha o prompt sem varrer
create unique index library_item_starter_uq on library_item (starter_for_item_id) where starter_for_item_id is not null;

create table library_item_tag (
  owner_id uuid not null,
  item_id uuid not null,
  tag_id uuid not null,
  primary key (item_id, tag_id),          -- por quê: etiqueta repetida no mesmo item não entra; lista as etiquetas do item
  foreign key (owner_id, item_id) references library_item (owner_id, id) on delete cascade,
  foreign key (owner_id, tag_id) references tag (owner_id, id) on delete cascade
);
-- por quê: filtro "itens com a etiqueta X" e a cascada ao apagar a etiqueta
create index library_item_tag_tag_idx on library_item_tag (owner_id, tag_id);

create table item_file (
  id uuid primary key default uuidv7(),
  owner_id uuid not null references "user" (id) on delete cascade,
  item_id uuid,                      -- arquivo de item da biblioteca
  job_id uuid,                       -- ZIP e medição do pedido de captura (FK na F2)
  role file_role not null,
  rel_path text not null check (length(rel_path) <= 240
    and rel_path ~ '^[A-Za-z0-9._-]+(/[A-Za-z0-9._-]+)*$'
    and rel_path !~ '(^|/)\.\.?(/|$)'),                                   -- ameaças C1: nada de "..", "\", ":" ou "/" no começo
  r2_key text not null unique check (r2_key ~
    '^(captures|measurements|items|catalog)/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[a-z0-9]{1,8}$'),
                                     -- ameaças C4: chave sem significado, sem domínio nem e-mail
  content_type text not null check (content_type in ('application/zip', 'text/markdown', 'application/json',
    'text/css', 'text/plain', 'text/html', 'image/webp', 'image/png', 'image/jpeg', 'image/svg+xml')),  -- ameaças B6
  size_bytes bigint not null check (size_bytes between 1 and 314572800),   -- S_max_captura proposto: 300 MB (PRD §4.3)
  sha256 sha256hex,
  source_host hostname,              -- para a remoção a pedido apagar por domínio [RM-02]
  source_domain hostname,
  expires_at timestamptz,            -- só ZIP e medição: 7 dias (spec §6.2)
  created_at timestamptz not null default now(),
  foreign key (owner_id, item_id) references library_item (owner_id, id) on delete cascade,
  check (num_nonnulls(item_id, job_id) = 1),
  check ((role in ('capture_zip', 'measurement')) = (job_id is not null)),
  check ((role in ('capture_zip', 'measurement')) = (expires_at is not null)),
  unique (item_id, rel_path)         -- por quê: o DESIGN.md cita "assets/x.webp"; um caminho, um arquivo; também serve à FK
);
-- por quê: rotina de expiração [EX-06]; parcial porque só ZIP e medição expiram
create index item_file_expires_idx on item_file (expires_at) where expires_at is not null;
-- por quê: a captura tem exatamente um ZIP e uma medição; acha o arquivo do pedido
create unique index item_file_job_role_uq on item_file (job_id, role) where job_id is not null;

-- Chaves do R2 a apagar (D13). Preenchida por gatilho; esvaziada pela rotina do app.
create table storage_deletion (
  r2_key text primary key,
  enqueued_at timestamptz not null default now(),
  attempts smallint not null default 0,
  last_error text check (length(last_error) <= 500)
);

create function enqueue_storage_deletion() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into storage_deletion (r2_key) values (old.r2_key) on conflict do nothing;
  return old;
end $$;
-- Dispara também nas cascatas (apagar item, conta, pedido) e na expiração.
create trigger item_file_storage_gc after delete on item_file
  for each row execute function enqueue_storage_deletion();

-- Busca [BI-03]: título, domínio, categoria e etiquetas numa coluna só, sem acento e em minúsculas.
create function library_item_search_text(p_item uuid, p_title text, p_host text, p_category uuid)
returns text language sql stable security definer set search_path = public as $$
  select lower(unaccent(concat_ws(' ', p_title, p_host,
    (select c.name::text from category c where c.id = p_category),
    (select string_agg(t.name::text, ' ') from library_item_tag lt join tag t on t.id = lt.tag_id
      where lt.item_id = p_item))));
$$;

create function library_item_set_search() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.search_text := library_item_search_text(new.id, new.title, new.source_host, new.category_id);
  return new;
end $$;
create trigger library_item_search before insert or update of title, source_host, category_id on library_item
  for each row execute function library_item_set_search();

create function library_item_tag_search() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_item uuid := case tg_op when 'DELETE' then old.item_id else new.item_id end;
begin
  update library_item set search_text = library_item_search_text(id, title, source_host, category_id)
  where id = v_item;
  return null;
end $$;
create trigger library_item_tag_search after insert or delete on library_item_tag
  for each row execute function library_item_tag_search();

create function category_rename_search() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update library_item set search_text = library_item_search_text(id, title, source_host, category_id)
  where owner_id = new.owner_id and category_id = new.id;
  return null;
end $$;
create trigger category_rename_search after update of name on category
  for each row execute function category_rename_search();

-- RLS (seção 3)
alter table category enable row level security;
alter table tag enable row level security;
alter table library_item enable row level security;
alter table library_item_tag enable row level security;
alter table item_file enable row level security;
alter table storage_deletion enable row level security;   -- sem policy: só app_system

grant select, insert, delete on category, tag, library_item_tag to app_user;
grant update (name) on category to app_user;              -- etiqueta não se renomeia na v1
grant select, insert, delete on library_item to app_user;
grant update (title, category_id, body) on library_item to app_user;   -- [BI-02, BI-04, BI-08]
grant select, insert on item_file to app_user;            -- apagar arquivo só em cascata do item

create policy category_own on category for all to app_user
  using (owner_id = (select current_app_user_id())) with check (owner_id = (select current_app_user_id()));
create policy tag_own on tag for all to app_user
  using (owner_id = (select current_app_user_id())) with check (owner_id = (select current_app_user_id()));
create policy library_item_tag_own on library_item_tag for all to app_user
  using (owner_id = (select current_app_user_id())) with check (owner_id = (select current_app_user_id()));

create policy library_item_own_select on library_item for select to app_user
  using (owner_id = (select current_app_user_id()));
create policy library_item_own_delete on library_item for delete to app_user
  using (owner_id = (select current_app_user_id()));
create policy library_item_own_update on library_item for update to app_user
  using (owner_id = (select current_app_user_id())) with check (owner_id = (select current_app_user_id()));
-- O usuário só cria item por envio [EM-01] e prompt escrito [BI-08]; extração e catálogo entram por função.
create policy library_item_own_insert on library_item for insert to app_user
  with check (owner_id = (select current_app_user_id()) and origin in ('upload', 'manual'));

create policy item_file_own_select on item_file for select to app_user
  using (owner_id = (select current_app_user_id()));
-- (substituída em 20261208120100 para recusar imagem de domínio bloqueado)
create policy item_file_own_insert on item_file for insert to app_user
  with check (owner_id = (select current_app_user_id()) and job_id is null);
```

Busca: **shortcut**: sem índice de trigrama em `search_text`. Com o teto de 500 itens por conta do PRD [BI-03], o índice `(owner_id, created_at desc)` lê as linhas da conta e o filtro `like` custa menos de 5 ms. Se uma conta passar de uns 5 mil itens, criar `pg_trgm` e `gin (search_text gin_trgm_ops)` e conferir com `EXPLAIN ANALYZE`.

### 2.5 F1 · `20261208120100_blocklists.sql`

A lista de bloqueados nasce na F1 porque o envio manual já a usa [EM-02]; a tela de administração vem na F4 [AD-06].

```sql
create table blocked_domain (
  domain hostname primary key,       -- por quê da PK: a checagem casa os sufixos do host por igualdade
  reason text not null check (reason in ('takedown', 'sensitive', 'malware', 'manual')),
                                     -- takedown: [RM-02]; sensitive: banco, login, pagamento [EX-04, H1]; malware: A12
  note text check (length(note) <= 500),
  created_at timestamptz not null default now()
);

create table sensitive_path_pattern (
  pattern text primary key check (length(pattern) between 1 and 200 and ('' ~ pattern) is not null),
                                     -- o "'' ~ pattern" falha se a expressão for inválida: a lista nunca quebra o pedido
  created_at timestamptz not null default now()
);
-- Lista inicial do PRD [EX-04] (proposta do PM) e da ameaça H1; o Jean edita sem deploy [AD-06].
insert into sensitive_path_pattern (pattern) values
  ('(^|/)(login|entrar|signin|sign-in|auth|checkout|pagamento|conta)(/|$)');

-- Motivo do bloqueio do host ou de algum domínio acima dele; null se livre.
create function blocked_reason(p_host text) returns text
language sql stable security definer set search_path = public as $$
  select reason from blocked_domain
  where domain = any (host_suffixes(lower(p_host)))
  order by length(domain) desc
  limit 1;
$$;
grant execute on function blocked_reason(text) to app_user, app_system;   -- app_user: a policy abaixo chama

alter table blocked_domain enable row level security;          -- sem policy: só app_system
alter table sensitive_path_pattern enable row level security;

-- [EM-02] envio de domínio bloqueado guarda o item sem a pasta de imagens: o banco recusa a imagem.
drop policy item_file_own_insert on item_file;
create policy item_file_own_insert on item_file for insert to app_user
  with check (owner_id = (select current_app_user_id()) and job_id is null
              and (role <> 'image' or source_host is null or blocked_reason(source_host) is null));
```

### 2.6 F2 · `20261215120000_jobs.sql`

```sql
create type job_kind as enum ('capture', 'ds_write');
create type job_state as enum ('queued', 'capturing', 'measuring', 'writing', 'generating', 'storing',
                               'ready', 'failed', 'blocked');
create type quota_source as enum ('unmetered', 'plan', 'pack', 'welcome');   -- unmetered: admin e convidados da F2
create type quota_state as enum ('reserved', 'consumed', 'released');

create table extraction_job (
  id uuid primary key default uuidv7(),
  owner_id uuid not null references "user" (id) on delete cascade,
  kind job_kind not null,
  parent_job_id uuid,                                  -- escrita: a captura de origem
  url text not null check (url ~ '^https?://' and length(url) <= 2048),
  source_host hostname not null,
  source_domain hostname not null,
  state job_state not null default 'queued',
  reason text,
  error_detail text check (length(error_detail) <= 4000),   -- mensagem técnica: só admin [AD-02]
  report jsonb check (report is null or pg_column_size(report) <= 65536),   -- recursos recusados [EX-02], avisos
  priority smallint not null default 0 check (priority between 0 and 9),   -- ameaças E5: pagante primeiro
  defer_on_cap boolean not null default false,         -- pagante fica adiado; grátis falha [EX-10]
  queued_at timestamptz not null default now(),
  deferred_until timestamptz,                          -- "adiado para amanhã"
  worker_id text check (length(worker_id) <= 100),
  attempts smallint not null default 0 check (attempts between 0 and 20),
  started_at timestamptz,
  stage_started_at timestamptz,
  lease_until timestamptz,                             -- sinal de vida do trabalhador
  finished_at timestamptz,
  capture_expires_at timestamptz,
  capture_sha256 sha256hex,                            -- ameaças E2: mesma captura
  quota_source quota_source not null,
  quota_state quota_state not null default 'reserved',
  model text check (length(model) <= 80),              -- fotografado no pedido: trocar a configuração não muda a fila
  effort text check (length(effort) <= 20),
  reserved_cents int not null default 0 check (reserved_cents >= 0),   -- reserva no teto global, em centavos de dólar
  reserved_day date,
  cost_cents int not null default 0 check (cost_cents >= 0),           -- soma das chamadas (cópia de usage_ledger)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, id),
  foreign key (owner_id, parent_job_id) references extraction_job (owner_id, id) on delete set null (parent_job_id),
  constraint job_kind_state check (
    (kind = 'capture'  and state not in ('writing', 'generating', 'storing')) or
    (kind = 'ds_write' and state not in ('capturing', 'measuring'))),
  constraint job_parent check (kind = 'ds_write' or parent_job_id is null),
  constraint job_reason check (
    (state = 'blocked' and reason in ('internal_address', 'blocked_domain', 'sensitive_page')) or
    (state = 'failed'  and reason in ('site_refused', 'timeout', 'size_limit', 'measure_error', 'model_error',
                                      'build_error', 'store_error', 'daily_cap', 'capture_expired')) or
    (state not in ('failed', 'blocked') and reason is null)),
  constraint job_finished check ((state in ('ready', 'failed', 'blocked')) = (finished_at is not null)),
  constraint job_lease check ((state in ('capturing', 'measuring', 'writing', 'generating', 'storing'))
                              = (lease_until is not null)),
  constraint job_capture_expiry check (not (kind = 'capture' and state = 'ready') or capture_expires_at is not null),
  constraint job_model check (kind = 'capture' or model is not null)
);
create trigger extraction_job_touch before update on extraction_job
  for each row execute function touch_updated_at();

-- por quê: a fila. Parcial: só as linhas em espera (dezenas), já na ordem do "pegar o próximo", sem sort.
create index extraction_job_queue_idx on extraction_job (priority desc, queued_at, id) where state = 'queued';
-- por quê: a rotina que derruba pedido sem sinal de vida [EX-05] lê só os que estão rodando
create index extraction_job_running_idx on extraction_job (lease_until)
  where state in ('capturing', 'measuring', 'writing', 'generating', 'storing');
-- por quê: ameaças E5, "um job aberto por conta". Índice único: o banco recusa o segundo mesmo em corrida.
create unique index extraction_job_one_open_uq on extraction_job (owner_id)
  where state in ('queued', 'capturing', 'measuring', 'writing', 'generating', 'storing');
-- por quê: tela "Capturas" do dono e contagem da cota no período (poucos pedidos por conta por mês)
create index extraction_job_owner_recent_idx on extraction_job (owner_id, created_at desc);
-- por quê: ameaças A11, limite global de capturas por domínio por dia
create index extraction_job_domain_day_idx on extraction_job (source_domain, created_at);
-- por quê: uma escrita viva por captura (clique duplo não gasta duas vezes) e a FK da captura de origem
create unique index extraction_job_one_write_uq on extraction_job (parent_job_id)
  where parent_job_id is not null and state not in ('failed', 'blocked');
-- por quê: falhas do dia [AD-02], custo médio por modelo [AD-03] e expurgo por idade
create index extraction_job_finished_idx on extraction_job (finished_at desc) where finished_at is not null;

alter table library_item add column job_id uuid;
alter table library_item add foreign key (owner_id, job_id)
  references extraction_job (owner_id, id) on delete set null (job_id);
-- por quê: o expurgo de pedidos antigos faz "set null" aqui; sem índice, varre a biblioteca a cada pedido apagado
create index library_item_job_idx on library_item (job_id) where job_id is not null;

alter table item_file add foreign key (owner_id, job_id)
  references extraction_job (owner_id, id) on delete cascade;

-- Teto global por dia (spec §7, §8): uma linha por dia, travada nas reservas.
create table spend_day (
  day date primary key,
  reserved_cents bigint not null default 0 check (reserved_cents >= 0),
  spent_cents bigint not null default 0 check (spent_cents >= 0),
  cap_hit_at timestamptz,
  alert_sent_at timestamptz       -- e-mail ao Jean [EX-10]
);

-- Custo real de cada chamada ao modelo (spec §9 usage_ledger). Sem dado pessoal além do dono.
create table usage_ledger (
  id uuid primary key default uuidv7(),
  owner_id uuid references "user" (id) on delete set null,        -- [CT-05] o custo fica sem dono
  job_id uuid references extraction_job (id) on delete set null,
  day date not null,
  request_id text not null unique check (length(request_id) between 1 and 200),  -- id da Anthropic: gravar duas vezes não soma duas
  model text not null check (length(model) <= 80),
  effort text check (length(effort) <= 20),
  input_tokens int not null check (input_tokens >= 0),
  cache_read_tokens int not null default 0 check (cache_read_tokens >= 0),
  cache_write_tokens int not null default 0 check (cache_write_tokens >= 0),
  output_tokens int not null check (output_tokens >= 0),
  cost_cents int not null check (cost_cents >= 0),
  created_at timestamptz not null default now()
);
-- por quê: gasto do dia por modelo e margem do mês [AD-03]
create index usage_ledger_day_idx on usage_ledger (day);
-- por quê: teto diário por conta em custo, que conta as falhas (ameaças E2)
create index usage_ledger_owner_day_idx on usage_ledger (owner_id, day) where owner_id is not null;
-- por quê: FK com "set null" no expurgo de pedidos
create index usage_ledger_job_idx on usage_ledger (job_id) where job_id is not null;

-- Só o que os documentos definem; o resto o Jean grava antes do teste da F2 (D11).
insert into app_setting (key, value) values
  ('extraction_open', 'false'),                 -- PRD F2: só admin e convidados
  ('capture_ttl_days', '7'),                    -- spec §6.2
  ('stage_timeout_seconds', '600'),             -- T_max_captura, proposta do PM: 10 min
  ('domain_daily_capture_limit', '20'),         -- ameaças A11
  ('account_daily_failures_after_ai', '2'),     -- ameaças E2
  ('capture_max_attempts', '2'),                -- (proposta de dados) tentativas só antes da IA
  ('job_lease_seconds', '120');                 -- (proposta de dados) sinal de vida a cada etapa ou 60 s
-- Sem padrão (falha fechada): global_daily_cap_cents, account_daily_cap_cents, ds_write_reserve_cents, ds_model, ds_effort.

alter table extraction_job enable row level security;
alter table spend_day enable row level security;
alter table usage_ledger enable row level security;

-- O dono vê o próprio pedido, sem as colunas internas (mensagem técnica, trabalhador, modelo, custo, reserva).
-- Consequência: o Drizzle do app_user lista colunas; "select *" é recusado.
grant select (id, kind, parent_job_id, url, source_host, source_domain, state, reason, report,
              queued_at, deferred_until, started_at, stage_started_at, finished_at,
              capture_expires_at, quota_source, quota_state, created_at)
  on extraction_job to app_user;
create policy extraction_job_own_select on extraction_job for select to app_user
  using (owner_id = (select current_app_user_id()));
```

As funções da F2 (`20261215120100_job_functions.sql`) estão na seção 4.

### 2.7 Portão · `20261222120000_waitlist.sql`

```sql
create table waitlist_entry (
  id uuid primary key default uuidv7(),
  email citext not null unique check (length(email) <= 254),   -- [WL-01] o mesmo e-mail não conta duas vezes
  privacy_version text not null check (length(privacy_version) between 1 and 20),
  consent_at timestamptz not null,
  utm jsonb check (utm is null or (jsonb_typeof(utm) = 'object' and pg_column_size(utm) <= 2048)),
  confirmed_at timestamptz,
  presale_paid_at timestamptz,                                  -- [WL-02]
  presale_amount_brl_cents int check (presale_amount_brl_cents > 0),
  presale_stripe_ref text unique,                               -- cs_… ou pi_… do link de pagamento
  credited_at timestamptz,                                      -- pacote creditado no lançamento
  refunded_at timestamptz,
  created_at timestamptz not null default now()
);
alter table waitlist_entry enable row level security;   -- só app_system
```

### 2.8 F3 · `20270105120000_billing.sql`

```sql
-- Planos e pacotes como configuração (D10). O código lê daqui; o checkout usa stripe_price_id daqui.
create table product (
  code text primary key check (code ~ '^[a-z][a-z0-9_]{1,30}$'),     -- 'free' é obrigatório
  kind text not null check (kind in ('plan', 'pack')),
  name text not null check (length(name) between 1 and 60),
  price_brl_cents int not null check (price_brl_cents >= 0),
  stripe_price_id text unique check (stripe_price_id ~ '^price_[A-Za-z0-9]+$'),
  capture_quota int check (capture_quota >= 0),            -- C_grátis / C_plano
  ds_quota int check (ds_quota >= 0),                      -- L_plano (0 no grátis: só boas-vindas)
  pack_units int check (pack_units > 0),                   -- N_pacote
  pack_validity_months int check (pack_validity_months between 1 and 36),   -- validade_pacote: 12 (spec)
  active boolean not null default true,
  updated_at timestamptz not null default now(),
  check ((kind = 'plan') = (capture_quota is not null and ds_quota is not null)),
  check ((kind = 'pack') = (pack_units is not null and pack_validity_months is not null)),
  check (kind = 'pack' or code <> 'free' or price_brl_cents = 0)
);
create trigger product_touch before update on product for each row execute function touch_updated_at();

alter table user_profile add column stripe_customer_id text unique
  check (stripe_customer_id ~ '^cus_[A-Za-z0-9]+$');        -- unique: o webhook acha a conta pelo cliente

-- Uma assinatura por conta (proposta de dados). Muda só pelo webhook [PL-03, PL-06].
create table subscription (
  user_id uuid primary key references "user" (id) on delete cascade,
  stripe_subscription_id text not null unique check (stripe_subscription_id ~ '^sub_[A-Za-z0-9]+$'),
  product_code text not null references product (code),
  status text not null check (status in ('incomplete', 'incomplete_expired', 'trialing', 'active',
                                         'past_due', 'canceled', 'unpaid', 'paused')),
  cancel_at_period_end boolean not null default false,
  current_period_start timestamptz not null,
  current_period_end timestamptz not null check (current_period_end > current_period_start),
  updated_at timestamptz not null default now()
);
create trigger subscription_touch before update on subscription for each row execute function touch_updated_at();

-- Pacote avulso: o cabeçalho; o saldo é units + soma do extrato [PL-04].
create table credit_pack (
  id uuid primary key default uuidv7(),
  owner_id uuid not null references "user" (id) on delete cascade,
  product_code text not null references product (code),
  units int not null check (units > 0),
  granted_at timestamptz not null default now(),
  expires_at timestamptz not null check (expires_at > granted_at),
  source text not null check (source in ('stripe', 'presale', 'manual')),
  stripe_checkout_session_id text unique,       -- segunda trava de idempotência do crédito
  stripe_payment_intent_id text unique,         -- reembolso e contestação acham o pacote
  revoked_at timestamptz,
  unique (owner_id, id),
  check (source <> 'stripe' or stripe_checkout_session_id is not null)
);
-- por quê: "o que vence primeiro é usado primeiro" e o saldo na tela Conta [PL-04, PL-05]
create index credit_pack_owner_expiry_idx on credit_pack (owner_id, expires_at) where revoked_at is null;

create type credit_entry_kind as enum ('reserve', 'release', 'revoke');
create table credit_entry (
  id uuid primary key default uuidv7(),
  owner_id uuid not null,
  pack_id uuid not null,
  job_id uuid references extraction_job (id) on delete set null,
  kind credit_entry_kind not null,
  delta int not null,
  created_at timestamptz not null default now(),
  foreign key (owner_id, pack_id) references credit_pack (owner_id, id) on delete cascade,
  check ((kind = 'reserve' and delta = -1) or (kind = 'release' and delta = 1) or (kind = 'revoke' and delta < 0))
);
-- por quê: soma do saldo de cada pacote
create index credit_entry_pack_idx on credit_entry (pack_id);
-- por quê: uma reserva e uma devolução por pedido, nunca duas (devolver duas vezes criaria crédito)
create unique index credit_entry_job_kind_uq on credit_entry (job_id, kind) where job_id is not null;

alter table extraction_job add column pack_id uuid;
-- NO ACTION (não "set null"): pacote e pedido só somem juntos, quando a conta é apagada
alter table extraction_job add foreign key (owner_id, pack_id) references credit_pack (owner_id, id);
alter table extraction_job add constraint job_pack check ((quota_source = 'pack') = (pack_id is not null));

-- Idempotência dos webhooks (molde do AtelieSys: webhook_events (provider, event_key)).
create table webhook_event (
  provider text not null check (provider in ('stripe')),
  event_key text not null check (length(event_key) between 1 and 255),
  event_type text not null check (length(event_type) <= 100),
  user_id uuid references "user" (id) on delete set null,
  received_at timestamptz not null default now(),
  primary key (provider, event_key)           -- por quê: o mesmo evento entregue duas vezes faz efeito uma vez [PL-03]
);
create index webhook_event_received_idx on webhook_event (received_at);   -- por quê: expurgo por idade

-- Receita, para a margem de IA [AD-03] (proposta de dados). Fica sem dono quando a conta é apagada.
create table revenue_entry (
  id uuid primary key default uuidv7(),
  user_id uuid references "user" (id) on delete set null,
  product_code text not null references product (code),
  stripe_ref text not null unique,            -- in_… (fatura) ou cs_… (pacote)
  amount_brl_cents int not null check (amount_brl_cents >= 0),
  refunded_brl_cents int not null default 0 check (refunded_brl_cents between 0 and amount_brl_cents),
  paid_at timestamptz not null
);
create index revenue_entry_paid_idx on revenue_entry (paid_at);   -- por quê: receita do mês por plano

insert into app_setting (key, value) values ('welcome_mode', '"catalog"');   -- 'live' (opção A) ou 'catalog' (opção B) [PL-02]

alter table product enable row level security;
alter table subscription enable row level security;
alter table credit_pack enable row level security;
alter table credit_entry enable row level security;   -- sem policy: o saldo sai por my_usage()
alter table webhook_event enable row level security;
alter table revenue_entry enable row level security;

grant select on product, subscription, credit_pack to app_user;
create policy product_active on product for select to app_user using (active);
create policy subscription_own on subscription for select to app_user
  using (user_id = (select current_app_user_id()));
create policy credit_pack_own on credit_pack for select to app_user
  using (owner_id = (select current_app_user_id()));
```

`20270105120100_quota_functions.sql` troca `request_capture`, `request_ds_write` e `finish_job` pelas versões com cota (seção 4) e cria `effective_plan`, `next_pack`, `my_usage` e `apply_stripe_event`.

### 2.9 F4 · `20270119120000_catalog.sql`

```sql
create table catalog_item (
  id uuid primary key default uuidv7(),
  kind item_kind not null,
  tier text not null check (tier in ('free', 'paid')),
  title text not null check (length(btrim(title)) between 1 and 200),
  description text not null check (length(description) between 1 and 2000),
  motion_highlight text check (length(motion_highlight) <= 200),     -- [CA-01] técnica em destaque
  body text check (length(body) <= 100000),                           -- texto, se for prompt
  is_welcome boolean not null default false,                          -- [PL-02b]
  source_item_id uuid references library_item (id) on delete set null,   -- item da biblioteca do Jean
  source_host hostname,
  source_domain hostname,
  published_by uuid references "user" (id) on delete set null,
  published_at timestamptz not null default now(),
  unpublished_at timestamptz,                                         -- [CA-05] remover: some do catálogo, cópias ficam
  check ((kind = 'prompt') = (body is not null))
);
-- por quê: a lista do catálogo mostra só o publicado, do mais novo para o mais velho
create index catalog_item_published_idx on catalog_item (published_at desc) where unpublished_at is null;

create table catalog_file (
  id uuid primary key default uuidv7(),
  catalog_item_id uuid not null references catalog_item (id) on delete cascade,
  -- spec §6.2 e ameaças F5: sem imagens, sem fontes, sem logo. O banco recusa outro papel.
  role file_role not null check (role in ('design_md', 'tokens_json', 'tokens_css', 'tailwind_theme',
                                          'motion_ts', 'preview_html')),
  rel_path text not null check (length(rel_path) <= 240 and rel_path ~ '^[A-Za-z0-9._-]+(/[A-Za-z0-9._-]+)*$'),
  r2_key text not null unique check (r2_key ~
    '^catalog/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[a-z0-9]{1,8}$'),
  content_type text not null check (content_type in ('text/markdown', 'application/json', 'text/css',
                                                     'text/plain', 'text/html')),
  size_bytes bigint not null check (size_bytes between 1 and 10485760),
  sha256 sha256hex,
  unique (catalog_item_id, rel_path)    -- por quê: um arquivo por caminho e a FK
);
create trigger catalog_file_storage_gc after delete on catalog_file
  for each row execute function enqueue_storage_deletion();

-- [CA-02] "Já está na sua biblioteca": a cópia aponta para o original; é retrato, não referência aos arquivos.
alter table library_item add column catalog_item_id uuid references catalog_item (id) on delete set null;
create unique index library_item_catalog_copy_uq on library_item (owner_id, catalog_item_id)
  where catalog_item_id is not null;   -- por quê: uma cópia por item do catálogo por conta, inclusive em corrida

alter table catalog_item enable row level security;
alter table catalog_file enable row level security;
grant select on catalog_item, catalog_file to app_user;
create policy catalog_item_published on catalog_item for select to app_user using (unpublished_at is null);
-- ameaças D4: arquivo de item pago só com plano pago, checado no banco (veja a pergunta Q2)
create policy catalog_file_entitled on catalog_file for select to app_user using (
  exists (select 1 from catalog_item c
          where c.id = catalog_file.catalog_item_id and c.unpublished_at is null
            and (c.tier = 'free' or has_paid_plan())));
```

### 2.10 F4 · `20270119120100_takedown_admin.sql`

```sql
create table takedown_request (
  id uuid primary key default uuidv7(),
  public_code text not null unique check (public_code ~ '^[A-Z0-9]{8}$'),   -- "número do pedido" no e-mail [RM-01]
  domain hostname not null,
  contact_email citext not null check (length(contact_email) <= 254),
  relationship text not null check (length(relationship) between 1 and 200),
  description text not null check (length(description) between 1 and 4000),
  requester_ip_hash sha256hex not null,            -- HMAC do IP com chave do servidor; nunca o IP cru
  status text not null default 'open' check (status in ('open', 'approved', 'rejected')),
  decided_at timestamptz,
  decided_by uuid references "user" (id) on delete set null,
  decision_note text check (length(decision_note) <= 2000),
  catalog_items_removed int,
  files_deleted int,
  library_items_affected int,
  created_at timestamptz not null default now(),
  check ((status = 'open') = (decided_at is null))
);
-- por quê: fila de pedidos abertos e o destaque dos atrasados [RM-02]
create index takedown_request_open_idx on takedown_request (created_at) where status = 'open';
-- por quê: limite de 5 por hora por IP [RM-01]
create index takedown_request_ip_idx on takedown_request (requester_ip_hash, created_at);

alter table blocked_domain add column takedown_request_id uuid references takedown_request (id) on delete set null;

-- Trilha de auditoria do admin (ameaças D5)
create table admin_action (
  id uuid primary key default uuidv7(),
  admin_user_id uuid references "user" (id) on delete set null,
  action text not null check (action ~ '^[a-z][a-z_]{2,60}$'),
  target text check (length(target) <= 300),
  detail jsonb not null default '{}' check (jsonb_typeof(detail) = 'object' and pg_column_size(detail) <= 8192),
  created_at timestamptz not null default now()
);
create index admin_action_created_idx on admin_action (created_at desc);   -- por quê: lista do mais recente e expurgo

alter table takedown_request enable row level security;   -- só app_system
alter table admin_action enable row level security;
```

### 2.11 Lançamento · `20270126120000_account_deletion_retention.sql`

```sql
-- Contas apagadas, para reaplicar a exclusão depois de restaurar um backup (proposta de dados).
-- Guarda só o uuid, que sozinho não identifica ninguém; sai depois da janela do backup.
create table account_tombstone (
  user_id uuid primary key,
  deleted_at timestamptz not null default now()
);
alter table account_tombstone enable row level security;   -- só app_system
```

Mais as funções `delete_account` e `purge_expired` (seção 4).

---

## 3. RLS e acesso por role

Regras que valem para todas as tabelas:
- Toda tabela tem RLS ligada. Tabela sem policy para `app_user` não mostra nada a ele, mesmo com grant.
- `app_user` só existe numa transação com `app.user_id` da sessão. Item de outra conta não aparece: o app responde 404 [PRD §5].
- `app_system` tem `BYPASSRLS` e grant em tudo: Better Auth, webhooks, rotinas, `/admin` (depois de conferir `user_profile.is_admin`), formulários públicos (lista de espera, remoção). Código com `app_system` sempre passa o dono explícito, como no AtelieSys.
- `app_worker` não tem grant em tabela. Só executa as funções do trabalhador, que tiram o dono da linha do pedido (ameaças D2).
- Funções `SECURITY DEFINER` pertencem à role das migrations (dona das tabelas, que não é afetada pela RLS); não usar `FORCE ROW LEVEL SECURITY`, senão as funções param de enxergar.

| Tabela | `app_user` lê | `app_user` escreve | `app_worker` | Observação |
|---|---|---|---|---|
| `"user"`, `session`, `account`, `verification`, `rateLimit`, `twoFactor` | nada | nada | nada | só Better Auth (`app_system`) |
| `user_profile` | a própria | só `notify_job_done` | nada | `is_admin`, `extraction_allowed`, termos e Stripe só por `app_system` |
| `signup_invite`, `waitlist_entry` | nada | nada | nada | só `app_system` |
| `category`, `tag`, `library_item_tag` | as próprias | criar e apagar; renomear categoria | nada | FKs compostas impedem misturar contas |
| `library_item` | os próprios | criar (só `upload` e `manual`), renomear, mudar categoria e texto, apagar | via `complete_ds_write` | extração e catálogo entram só por função |
| `item_file` | os próprios | criar no envio manual (sem ZIP, sem imagem de domínio bloqueado) | via funções | apagar só em cascata do item |
| `storage_deletion` | nada | nada | nada | gatilho grava; rotina do app (`app_system`) esvazia |
| `blocked_domain`, `sensitive_path_pattern` | nada (só `blocked_reason()`) | nada | nada | admin edita por `app_system` [AD-06] |
| `extraction_job` | os próprios, sem colunas internas | nada (só `request_capture`, `request_ds_write`) | via funções | posição na fila só por `job_queue_position()` (ameaças D3) |
| `spend_day`, `usage_ledger`, `app_setting` | nada | nada | via funções | painel do gasto por `app_system` |
| `product` | os ativos | nada | nada | página de planos para visitante: `app_system` |
| `subscription`, `credit_pack` | os próprios | nada | nada | muda só pelo webhook |
| `credit_entry` | nada | nada | via funções | saldo por `my_usage()` |
| `webhook_event`, `revenue_entry` | nada | nada | nada | só `app_system` |
| `catalog_item` | os publicados | nada | nada | publicar e remover por `app_system` [CA-04, CA-05] |
| `catalog_file` | do grátis; do pago só com plano | nada | nada | cópia por `copy_catalog_item()` |
| `takedown_request`, `admin_action`, `account_tombstone` | nada | nada | nada | só `app_system` |
| `analytics_event` | nada | nada | via funções | o app grava por `app_system` |

Execução de funções:

| Role | Funções |
|---|---|
| `app_user` | `current_app_user_id`, `blocked_reason`, `has_paid_plan` (usadas por policy), `request_capture`, `request_ds_write`, `job_queue_position`, `my_usage`, `copy_catalog_item` |
| `app_worker` | `claim_next_job`, `job_set_stage`, `record_model_call`, `complete_capture`, `complete_ds_write`, `fail_job` |
| `app_system` | `setting_*`, `app_today`, `effective_plan`, `reap_stale_jobs`, `expire_captures`, `apply_stripe_event`, `apply_takedown`, `delete_account`, `purge_expired` |

Teste de isolamento obrigatório (ameaças D1): duas contas, A e B; para cada tabela com dono, B tenta `select`, `update` e `delete` nas linhas de A e recebe zero linhas; B tenta inserir com `owner_id` de A e é recusado; B chama cada função com o id de um objeto de A e recebe `not_found`.

---

## 4. Funções atômicas

Todas com `set search_path = public`. As que recebem pedido do usuário travam a linha de `user_profile` da conta (`for update`): dois pedidos da mesma conta ao mesmo tempo viram fila, e a contagem da cota é exata [EX-09]. As que devolvem `table (...)` usam `#variable_conflict use_column` para os nomes de saída não colidirem com colunas.

Resposta das funções do usuário: `outcome = 'ok'` ou um código que o app traduz para o texto da tela. Erro de programação (sem usuário na transação, transição inválida) é exceção.

### 4.1 Pedir captura · `request_capture` (F2; versão com cota na F3)

```sql
create function request_capture(p_url text, p_host text, p_domain text)
returns table (job_id uuid, outcome text)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare
  v_me uuid := current_app_user_id();
  v_prof user_profile;
  v_plan record;
  v_paid boolean := false;
  v_source quota_source;
  v_block text;
begin
  select * into v_prof from user_profile where user_id = v_me for update;   -- serializa a conta
  if not found then raise exception 'sem usuário na transação' using errcode = '42501'; end if;
  if lower(substring(p_url from '^https?://([^/:?#]+)')) is distinct from p_host then
    raise exception 'host não confere com a URL';
  end if;

  -- O app já recusou esquema e endereço interno depois do DNS [EX-01, EX-02]; o banco não resolve DNS.
  v_block := blocked_reason(p_host);
  outcome := case
    when not (select "emailVerified" from "user" where id = v_me) then 'email_unverified'          -- [CT-01]
    when not (v_prof.is_admin or v_prof.extraction_allowed or setting_bool('extraction_open')) then 'not_allowed'
    when v_block = 'sensitive' then 'sensitive_domain'                                              -- [EX-04]
    when v_block is not null then 'blocked_domain'                                                  -- [EX-03]
    when exists (select 1 from sensitive_path_pattern sp
                 where lower(coalesce(substring(p_url from '^https?://[^/?#]+([^?#]*)'), '')) ~ sp.pattern)
      then 'sensitive_path'                                                                          -- [EX-04]
    when exists (select 1 from extraction_job where owner_id = v_me
                 and state in ('queued', 'capturing', 'measuring', 'writing', 'generating', 'storing'))
      then 'job_open'                                                                                -- ameaças E5
    when (select count(*) from extraction_job where source_domain = p_domain
          and created_at >= app_today()::timestamp at time zone 'America/Sao_Paulo')
         >= setting_int('domain_daily_capture_limit') then 'domain_daily_limit'                      -- ameaças A11
  end;

  if outcome is null then
    if v_prof.is_admin then
      v_source := 'unmetered'; v_paid := true;
    else
      select * into v_plan from effective_plan(v_me);
      v_paid := v_plan.is_paid;
      if (select count(*) from extraction_job where owner_id = v_me and kind = 'capture'
            and quota_source = 'plan' and quota_state <> 'released' and created_at >= v_plan.period_start)
         >= v_plan.capture_quota then
        outcome := 'capture_quota_exhausted';                                                        -- [EX-09]
      else
        v_source := 'plan';
      end if;
    end if;
  end if;

  if outcome is not null then
    perform log_event('url_rejected', v_me, jsonb_build_object('reason', outcome, 'domain', p_domain));
    return next; return;
  end if;

  insert into extraction_job (owner_id, kind, url, source_host, source_domain, quota_source, priority)
  values (v_me, 'capture', p_url, p_host, p_domain, v_source, case when v_paid then 1 else 0 end)
  returning id into job_id;
  outcome := 'ok';
  perform log_event('capture_requested', v_me, jsonb_build_object('job_id', job_id, 'domain', p_domain));
  return next;
end $$;
grant execute on function request_capture(text, text, text) to app_user;
```

Na F2 o bloco da cota é só `v_source := 'unmetered'` (ainda não há `product` nem `effective_plan`); a F3 troca a função com `create or replace`.

### 4.2 Reservar cota e criar o pedido de escrita · `request_ds_write`

Regra: captura do dono, pronta e não vencida → nenhuma escrita viva da mesma captura → teto por conta em custo, contando falhas (ameaças E2) → fonte da cota na ordem **plano, pacote (o que vence primeiro), boas-vindas** [EX-07, EX-09, PL-04] → teto global: pagante entra adiado, grátis é recusado [EX-10]. Nada se desconta de verdade aqui: a cota fica `reserved` e só vira `consumed` em `pronto`.

```sql
create function request_ds_write(p_capture_job uuid)
returns table (job_id uuid, outcome text, source quota_source, pack_expires_at timestamptz, deferred boolean)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare
  v_me uuid := current_app_user_id();
  v_day date := app_today();
  v_prof user_profile;
  v_cap extraction_job;
  v_plan record;
  v_pack credit_pack;          -- campos nulos quando não há pacote
  v_paying boolean;
begin
  select * into v_prof from user_profile where user_id = v_me for update;
  if not found then raise exception 'sem usuário na transação' using errcode = '42501'; end if;
  deferred := false;

  select * into v_cap from extraction_job where id = p_capture_job and owner_id = v_me and kind = 'capture';
  if not found then outcome := 'not_found'; return next; return; end if;
  if v_cap.state <> 'ready' or v_cap.capture_expires_at <= now() then
    outcome := 'capture_unavailable'; return next; return;                       -- [EX-07] captura vencida
  end if;
  if exists (select 1 from extraction_job where parent_job_id = v_cap.id and state not in ('failed', 'blocked')) then
    outcome := 'already_requested'; return next; return;
  end if;
  if exists (select 1 from extraction_job where owner_id = v_me
             and state in ('queued', 'capturing', 'measuring', 'writing', 'generating', 'storing')) then
    outcome := 'job_open'; return next; return;
  end if;

  -- Teto diário por conta em custo, contando falhas (ameaças E2)
  if coalesce((select sum(cost_cents) from usage_ledger where owner_id = v_me and day = v_day), 0)
       + setting_int('ds_write_reserve_cents') > setting_int('account_daily_cap_cents')
     or (select count(*) from extraction_job where owner_id = v_me and kind = 'ds_write' and state = 'failed'
           and cost_cents > 0 and finished_at >= v_day::timestamp at time zone 'America/Sao_Paulo')
        >= setting_int('account_daily_failures_after_ai') then
    outcome := 'account_daily_cap'; return next; return;
  end if;

  -- Fonte da cota
  if v_prof.is_admin then
    source := 'unmetered'; v_paying := true;
  else
    select * into v_plan from effective_plan(v_me);
    if (select count(*) from extraction_job where owner_id = v_me and kind = 'ds_write'
          and quota_source = 'plan' and quota_state <> 'released' and created_at >= v_plan.period_start)
       < v_plan.ds_quota then
      source := 'plan'; v_paying := v_plan.is_paid;
    else
      v_pack := next_pack(v_me);
      if v_pack.id is not null then
        source := 'pack'; v_paying := true; pack_expires_at := v_pack.expires_at;
      elsif v_prof.welcome_used_at is null and setting_text('welcome_mode') = 'live' then
        source := 'welcome'; v_paying := false;                                   -- [PL-02a]
      else
        outcome := 'ds_quota_exhausted'; source := null; return next; return;   -- [EX-09]
      end if;
    end if;
  end if;

  -- Teto global do dia [EX-10]. Sem linha do dia e teto 0, também conta como atingido (falha fechada).
  if coalesce((select spent_cents + reserved_cents from spend_day where day = v_day), 0)
     >= setting_int('global_daily_cap_cents') then
    if not v_paying then
      outcome := 'global_daily_cap'; source := null; pack_expires_at := null; return next; return;
    end if;
    deferred := true;
  end if;

  insert into extraction_job (owner_id, kind, parent_job_id, url, source_host, source_domain,
                              quota_source, pack_id, defer_on_cap, priority, deferred_until, model, effort)
  values (v_me, 'ds_write', v_cap.id, v_cap.url, v_cap.source_host, v_cap.source_domain,
          source, v_pack.id, v_paying, case when v_paying then 1 else 0 end,
          case when deferred then app_next_midnight() end, setting_text('ds_model'), setting_text('ds_effort'))
  returning id into job_id;

  if source = 'pack' then
    insert into credit_entry (owner_id, pack_id, job_id, kind, delta) values (v_me, v_pack.id, job_id, 'reserve', -1);
  elsif source = 'welcome' then
    update user_profile set welcome_used_at = now() where user_id = v_me;
  end if;

  outcome := 'ok';
  perform log_event('ds_write_requested', v_me,
    jsonb_build_object('job_id', job_id, 'source', source, 'deferred', deferred));
  return next;
end $$;
grant execute on function request_ds_write(uuid) to app_user;
```

Na F2: fonte `unmetered` para admin e convidados, com os dois tetos (o registro de custo e o teto global entram já na F2 porque o portão precisa do custo medido, PRD §10).

### 4.3 Consumir pacote avulso, o que vence primeiro · `next_pack` (F3)

O "consumo" é a reserva `-1` em `credit_entry` feita por `request_ds_write`; a devolução `+1` sai em `finish_job` se o pedido falhar. Quem escolhe o pacote:

```sql
create function next_pack(p_owner uuid) returns credit_pack
language sql stable set search_path = public as $$
  select p.* from credit_pack p
  where p.owner_id = p_owner and p.revoked_at is null and p.expires_at > now()
    and p.units + coalesce((select sum(e.delta) from credit_entry e where e.pack_id = p.id), 0) > 0
  order by p.expires_at, p.id      -- o que vence primeiro é usado primeiro [PL-04]
  limit 1;
$$;
```

Sem `for update` de propósito: a trava é a linha de `user_profile` da conta, que todos os caminhos que mexem em saldo pegam antes (pedido, devolução vem do mesmo pedido, crédito do webhook só soma). **Shortcut**: uma unidade devolvida a um pacote que venceu durante o pedido se perde com ele; o pedido dura minutos, então só acontece no último minuto do pacote.

### 4.4 Plano efetivo e uso · `effective_plan`, `my_usage`, `has_paid_plan` (F3)

```sql
-- Plano pago vale enquanto a Stripe diz active, trialing ou past_due (ainda tentando cobrar) e o período não acabou;
-- cancelado no fim do período continua pago até current_period_end [PL-06]. Senão, o grátis no mês do calendário [PL-07].
create function effective_plan(p_user uuid)
returns table (product_code text, capture_quota int, ds_quota int,
               period_start timestamptz, period_end timestamptz, is_paid boolean)
language sql stable set search_path = public as $$
  select * from (
    select p.code, p.capture_quota, p.ds_quota, s.current_period_start, s.current_period_end, true
    from subscription s join product p on p.code = s.product_code
    where s.user_id = p_user and s.status in ('active', 'trialing', 'past_due') and s.current_period_end > now()
    union all
    select p.code, p.capture_quota, p.ds_quota, m.start, m.start + interval '1 month', false
    from product p,
         lateral (select date_trunc('month', now() at time zone 'America/Sao_Paulo')
                         at time zone 'America/Sao_Paulo' as start) m
    where p.code = 'free'
  ) x
  order by 6 desc
  limit 1;
$$;
grant execute on function effective_plan(uuid) to app_system;

create function has_paid_plan() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_paid from effective_plan(current_app_user_id())), false);
$$;
grant execute on function has_paid_plan() to app_user;

-- Tela Conta [PL-05]
create function my_usage()
returns table (product_code text, is_paid boolean, period_end timestamptz,
               captures_used int, captures_quota int, ds_used int, ds_quota int,
               pack_units_left int, pack_next_expiry timestamptz)
language sql stable security definer set search_path = public as $$
  with p as (select * from effective_plan(current_app_user_id())),
       packs as (
         select pk.expires_at,
                pk.units + coalesce((select sum(e.delta) from credit_entry e where e.pack_id = pk.id), 0) as left_units
         from credit_pack pk
         where pk.owner_id = current_app_user_id() and pk.revoked_at is null and pk.expires_at > now())
  select p.product_code, p.is_paid, p.period_end,
         (select count(*)::int from extraction_job j where j.owner_id = current_app_user_id() and j.kind = 'capture'
            and j.quota_source = 'plan' and j.quota_state <> 'released' and j.created_at >= p.period_start),
         p.capture_quota,
         (select count(*)::int from extraction_job j where j.owner_id = current_app_user_id() and j.kind = 'ds_write'
            and j.quota_source = 'plan' and j.quota_state <> 'released' and j.created_at >= p.period_start),
         p.ds_quota,
         (select coalesce(sum(left_units), 0)::int from packs where left_units > 0),
         (select min(expires_at) from packs where left_units > 0)
  from p;
$$;
grant execute on function my_usage() to app_user;
```

### 4.5 Pegar o próximo pedido da fila · `claim_next_job`

Um laço que pega o primeiro pedido livre com `FOR UPDATE SKIP LOCKED` (dois trabalhadores nunca pegam o mesmo). Antes de entregar: captura de domínio bloqueado vai para `blocked` sem abrir o site [EX-03]; escrita **reserva o custo estimado no teto global** (ameaças E3) e, se não couber, o pagante é adiado para a meia-noite e o grátis falha, sem chamar o modelo [EX-10].

Reservar por pedido, na hora de pegar, e não por chamada **(proposta de dados)**: pedido que começou sempre termina, e o estouro do teto fica limitado ao erro da estimativa (`ds_write_reserve_cents`, que deve ser o custo máximo de um pedido com `max_tokens` fixo).

```sql
create function claim_next_job(p_worker text)
returns table (job_id uuid, kind job_kind, url text, input_key text, model text, effort text, attempt int)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare
  j extraction_job;
  v_day date := app_today();
  v_est bigint;
  v_used bigint;
  v_input text;
begin
  loop
    select * into j from extraction_job
    where state = 'queued' and (deferred_until is null or deferred_until <= now())
    order by priority desc, queued_at, id
    limit 1
    for update skip locked;
    if not found then return; end if;                       -- fila vazia

    v_input := null;
    if j.kind = 'capture' then
      if blocked_reason(j.source_host) is not null then     -- bloqueado enquanto esperava [EX-03]
        perform finish_job(j.id, 'blocked', 'blocked_domain', null);
        continue;
      end if;
    else
      select f.r2_key into v_input from item_file f where f.job_id = j.parent_job_id and f.role = 'measurement';
      if v_input is null then                               -- a captura venceu enquanto o pedido esperava
        perform finish_job(j.id, 'failed', 'capture_expired', null);
        continue;
      end if;
      v_est := setting_int('ds_write_reserve_cents');
      insert into spend_day (day) values (v_day) on conflict do nothing;
      select spent_cents + reserved_cents into v_used from spend_day where day = v_day for update;
      if v_used + v_est > setting_int('global_daily_cap_cents') then
        perform mark_cap_hit(v_day);
        if j.defer_on_cap then
          update extraction_job set deferred_until = app_next_midnight() where id = j.id;
        else
          perform finish_job(j.id, 'failed', 'daily_cap', null);
        end if;
        continue;
      end if;
      update spend_day set reserved_cents = reserved_cents + v_est where day = v_day;
    end if;

    update extraction_job set
      state = case when j.kind = 'capture' then 'capturing'::job_state else 'writing'::job_state end,
      worker_id = p_worker,
      attempts = attempts + 1,
      started_at = coalesce(started_at, now()),
      stage_started_at = now(),
      lease_until = now() + make_interval(secs => setting_int('job_lease_seconds')),
      reserved_cents = case when j.kind = 'ds_write' then v_est else 0 end,
      reserved_day = case when j.kind = 'ds_write' then v_day end
    where id = j.id;
    perform log_event('job_state_changed', j.owner_id, jsonb_build_object('job_id', j.id, 'kind', j.kind,
      'from', 'queued', 'to', case when j.kind = 'capture' then 'capturing' else 'writing' end,
      'stage_seconds', extract(epoch from now() - j.queued_at)::int));

    return query select j.id, j.kind, j.url, v_input, j.model, j.effort, j.attempts + 1;
    return;
  end loop;
end $$;

create function mark_cap_hit(p_day date) returns void
language plpgsql set search_path = public as $$
begin
  update spend_day set cap_hit_at = now() where day = p_day and cap_hit_at is null;
  if found then        -- primeira vez no dia: evento; a rotina do app manda o e-mail e grava alert_sent_at
    perform log_event('global_cap_hit', null,
      (select jsonb_build_object('day', day, 'spent_cents', spent_cents, 'reserved_cents', reserved_cents)
       from spend_day where day = p_day));
  end if;
end $$;
```

O pedido entregue sai com `url` (o orquestrador repassa só a URL e o id do pedido à caixa do navegador, ameaças D2), a chave da medição para a escrita, e o modelo e esforço fotografados no pedido.

### 4.6 Etapa e sinal de vida · `job_set_stage`

```sql
-- Devolve false quando o pedido não é mais deste trabalhador (prazo esgotado): o trabalhador para.
create function job_set_stage(p_job uuid, p_worker text, p_stage job_state) returns boolean
language plpgsql security definer set search_path = public as $$
declare j extraction_job;
begin
  select * into j from extraction_job where id = p_job for update;
  if not found or j.worker_id is distinct from p_worker
     or j.state in ('queued', 'ready', 'failed', 'blocked') then
    return false;
  end if;
  if p_stage <> j.state
     and j.state::text || '>' || p_stage::text not in ('capturing>measuring', 'writing>generating', 'generating>storing') then
    raise exception 'transição inválida % -> %', j.state, p_stage;
  end if;

  update extraction_job set
    state = p_stage,
    stage_started_at = case when p_stage <> j.state then now() else stage_started_at end,
    lease_until = now() + make_interval(secs => setting_int('job_lease_seconds'))
  where id = p_job;
  if p_stage <> j.state then
    perform log_event('job_state_changed', j.owner_id, jsonb_build_object('job_id', j.id, 'kind', j.kind,
      'from', j.state, 'to', p_stage, 'stage_seconds', extract(epoch from now() - j.stage_started_at)::int));
  end if;
  return true;
end $$;
```

Chamar com `p_stage` igual ao estado atual só renova o prazo (sinal de vida).

### 4.7 Registrar o custo de uma chamada ao modelo · `record_model_call`

```sql
create function record_model_call(p_job uuid, p_worker text, p_request_id text, p_model text, p_effort text,
  p_input int, p_cache_read int, p_cache_write int, p_output int, p_cost_cents int)
returns void language plpgsql security definer set search_path = public as $$
declare j extraction_job; v_day date := app_today();
begin
  select * into j from extraction_job where id = p_job for update;
  -- Sem checar o estado: se o prazo esgotou e o pedido já falhou, o dinheiro foi gasto e conta no teto [EX-08].
  if not found or j.kind <> 'ds_write' or j.worker_id is distinct from p_worker then
    raise exception 'pedido % não é deste trabalhador', p_job;
  end if;

  insert into usage_ledger (owner_id, job_id, day, request_id, model, effort, input_tokens,
                            cache_read_tokens, cache_write_tokens, output_tokens, cost_cents)
  values (j.owner_id, j.id, v_day, p_request_id, p_model, p_effort, p_input,
          p_cache_read, p_cache_write, p_output, p_cost_cents)
  on conflict (request_id) do nothing;
  if not found then return; end if;            -- a mesma chamada registrada de novo não soma

  insert into spend_day (day) values (v_day) on conflict do nothing;
  update spend_day set spent_cents = spent_cents + p_cost_cents where day = v_day;
  if (select spent_cents >= setting_int('global_daily_cap_cents') from spend_day where day = v_day) then
    perform mark_cap_hit(v_day);
  end if;
  update extraction_job set cost_cents = cost_cents + p_cost_cents where id = p_job;
  perform log_event('job_cost_recorded', j.owner_id, jsonb_build_object('job_id', j.id, 'model', p_model,
    'effort', p_effort, 'input', p_input, 'cache_read', p_cache_read, 'cache_write', p_cache_write,
    'output', p_output, 'cents', p_cost_cents));
end $$;
```

O orquestrador calcula `p_cost_cents` pelos tokens e pela tabela de preços da configuração, arredondando para cima (D8). Enquanto o pedido roda, o gasto aparece em `spent_cents` e a reserva continua em `reserved_cents`: o teto fica mais apertado do que o real, nunca mais frouxo. `finish_job` solta a reserva.

### 4.8 Concluir e falhar · `complete_capture`, `complete_ds_write`, `fail_job`, `finish_job`

`finish_job` é o único lugar que leva um pedido a estado final. Regra [EX-08]: `pronto` consome a cota; `falhou` e `bloqueado` devolvem a cota (pacote ganha `+1`, boas-vindas volta a ficar livre); a reserva do teto global é solta nos três casos; o custo já gravado fica no teto global. A query string da URL é apagada no fim (ameaças A13, pergunta Q3).

```sql
create function finish_job(p_job uuid, p_state job_state, p_reason text, p_detail text)
returns void language plpgsql set search_path = public as $$
declare j extraction_job;
begin
  select * into j from extraction_job where id = p_job for update;
  if j.state in ('ready', 'failed', 'blocked') then return; end if;   -- já terminou: nada muda

  update extraction_job set
    state = p_state,
    reason = p_reason,
    error_detail = coalesce(left(p_detail, 4000), error_detail),
    quota_state = case when p_state = 'ready' then 'consumed'::quota_state else 'released'::quota_state end,
    url = regexp_replace(url, '[?#].*$', ''),
    lease_until = null,
    reserved_cents = 0,
    finished_at = now()
  where id = p_job;

  if j.reserved_cents > 0 then
    update spend_day set reserved_cents = greatest(reserved_cents - j.reserved_cents, 0) where day = j.reserved_day;
  end if;
  if p_state <> 'ready' then
    if j.quota_source = 'pack' then
      insert into credit_entry (owner_id, pack_id, job_id, kind, delta)
      values (j.owner_id, j.pack_id, j.id, 'release', 1) on conflict do nothing;
    elsif j.quota_source = 'welcome' then
      update user_profile set welcome_used_at = null where user_id = j.owner_id;
    end if;
  end if;

  perform log_event('job_state_changed', j.owner_id, jsonb_build_object('job_id', j.id, 'kind', j.kind,
    'from', j.state, 'to', p_state, 'reason', p_reason,
    'stage_seconds', extract(epoch from now() - coalesce(j.stage_started_at, j.queued_at))::int));
end $$;

-- p_files: [{"role","rel_path","r2_key","content_type","size_bytes","sha256"}], já validados pelo orquestrador (ameaças C1).
create function complete_capture(p_job uuid, p_worker text, p_files jsonb, p_capture_sha256 text, p_report jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare j extraction_job; v_exp timestamptz; v_mine boolean;
begin
  select * into j from extraction_job where id = p_job for update;
  v_mine := coalesce(found and j.worker_id = p_worker and j.state = 'measuring', false);
  if not v_mine or blocked_reason(j.source_host) is not null then   -- prazo esgotado, ou remoção aprovada no meio
    insert into storage_deletion (r2_key)
      select f.r2_key from jsonb_to_recordset(p_files) as f(r2_key text) on conflict do nothing;
    if v_mine then perform finish_job(p_job, 'blocked', 'blocked_domain', null); end if;
    return 'discarded';
  end if;

  v_exp := now() + make_interval(days => setting_int('capture_ttl_days')::int);
  insert into item_file (owner_id, job_id, role, rel_path, r2_key, content_type, size_bytes, sha256,
                         source_host, source_domain, expires_at)
  select j.owner_id, j.id, f.role, f.rel_path, f.r2_key, f.content_type, f.size_bytes, f.sha256,
         j.source_host, j.source_domain, v_exp
  from jsonb_to_recordset(p_files)
       as f(role file_role, rel_path text, r2_key text, content_type text, size_bytes bigint, sha256 text);
  if (select count(*) from item_file where job_id = p_job) <> 2 then
    raise exception 'a captura precisa de um ZIP e uma medição';
  end if;

  update extraction_job set capture_sha256 = p_capture_sha256, report = p_report, capture_expires_at = v_exp
  where id = p_job;
  perform finish_job(p_job, 'ready', null, null);
  return 'ready';
end $$;
```

```sql
-- Devolve o id do design system criado, ou null quando o pedido não era mais deste trabalhador (arquivos vão para a limpeza).
create function complete_ds_write(p_job uuid, p_worker text, p_title text, p_files jsonb,
                                  p_starter_prompt text, p_warnings jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  j extraction_job;
  v_item uuid;
  v_origin item_origin;
  v_blocked boolean;
begin
  select * into j from extraction_job where id = p_job for update;
  if not found or j.worker_id is distinct from p_worker or j.state <> 'storing' then
    insert into storage_deletion (r2_key)
      select f.r2_key from jsonb_to_recordset(p_files) as f(r2_key text) on conflict do nothing;
    return null;
  end if;
  if not exists (select 1 from jsonb_to_recordset(p_files) as f(role text) where f.role = 'design_md')
     or not exists (select 1 from jsonb_to_recordset(p_files) as f(role text) where f.role = 'tokens_json') then
    raise exception 'design system sem DESIGN.md ou sem tokens.json';
  end if;

  v_origin := case when j.quota_source = 'welcome' then 'welcome' else 'extraction' end;
  v_blocked := blocked_reason(j.source_host) is not null;   -- remoção aprovada no meio: guarda sem imagens

  insert into library_item (owner_id, kind, origin, title, source_url, source_host, source_domain, job_id,
                            build_warnings, images_removed_at)
  values (j.owner_id, 'design_system', v_origin, left(btrim(p_title), 200), regexp_replace(j.url, '[?#].*$', ''),
          j.source_host, j.source_domain, j.id, p_warnings, case when v_blocked then now() end)
  returning id into v_item;

  insert into item_file (owner_id, item_id, role, rel_path, r2_key, content_type, size_bytes, sha256,
                         source_host, source_domain)
  select j.owner_id, v_item, f.role, f.rel_path, f.r2_key, f.content_type, f.size_bytes, f.sha256,
         j.source_host, j.source_domain
  from jsonb_to_recordset(p_files)
       as f(role file_role, rel_path text, r2_key text, content_type text, size_bytes bigint, sha256 text)
  where not (v_blocked and f.role = 'image');
  if v_blocked then
    insert into storage_deletion (r2_key)
      select f.r2_key from jsonb_to_recordset(p_files) as f(role text, r2_key text) where f.role = 'image'
      on conflict do nothing;
  end if;

  -- [PP-01] prompt de partida ligado, montado pelo orquestrador por modelo fixo de texto, sem IA
  insert into library_item (owner_id, kind, origin, title, body, starter_for_item_id, source_host, source_domain)
  values (j.owner_id, 'prompt', v_origin, left('Prompt de partida: ' || btrim(p_title), 200), p_starter_prompt,
          v_item, j.source_host, j.source_domain);

  perform finish_job(p_job, 'ready', null, null);
  perform log_event('item_created', j.owner_id,
    jsonb_build_object('item_id', v_item, 'kind', 'design_system', 'origin', v_origin));
  return v_item;
end $$;

-- p_retry: o orquestrador diz se a falha é transitória. Nova tentativa só na captura (antes da IA, ameaças E2).
create function fail_job(p_job uuid, p_worker text, p_state job_state, p_reason text, p_detail text, p_retry boolean)
returns text language plpgsql security definer set search_path = public as $$
declare j extraction_job;
begin
  if p_state not in ('failed', 'blocked') then raise exception 'fail_job aceita só failed ou blocked'; end if;
  select * into j from extraction_job where id = p_job for update;
  if not found or j.worker_id is distinct from p_worker
     or j.state in ('queued', 'ready', 'failed', 'blocked') then
    return 'stale';
  end if;
  if p_retry and p_state = 'failed' and j.kind = 'capture' and j.attempts < setting_int('capture_max_attempts') then
    update extraction_job set state = 'queued', worker_id = null, lease_until = null, stage_started_at = null,
                              error_detail = left(p_detail, 4000)
    where id = p_job;                 -- mantém queued_at: volta ao mesmo lugar da fila
    return 'requeued';
  end if;
  perform finish_job(p_job, p_state, p_reason, p_detail);
  return p_state::text;
end $$;

grant execute on function claim_next_job(text), job_set_stage(uuid, text, job_state),
  record_model_call(uuid, text, text, text, text, int, int, int, int, int),
  complete_capture(uuid, text, jsonb, text, jsonb),
  complete_ds_write(uuid, text, text, jsonb, text, jsonb),
  fail_job(uuid, text, job_state, text, text, boolean)
  to app_worker;
```

### 4.9 Rotinas e leitura da fila

```sql
-- A cada minuto (app_system): pedido sem sinal de vida ou parado na etapa além de T_max vai para falhou [EX-05].
create function reap_stale_jobs() returns int
language plpgsql security definer set search_path = public as $$
declare r record; n int := 0;
begin
  for r in select id from extraction_job
           where state in ('capturing', 'measuring', 'writing', 'generating', 'storing')
             and (lease_until < now()
                  or stage_started_at < now() - make_interval(secs => setting_int('stage_timeout_seconds')))
           for update skip locked
  loop
    perform finish_job(r.id, 'failed', 'timeout', 'prazo esgotado ou trabalhador sem sinal');
    n := n + 1;
  end loop;
  return n;
end $$;

-- A cada hora (app_system): ZIP e medição vencidos saem do banco; o gatilho põe as chaves na limpeza do R2 [EX-06].
create function expire_captures() returns int
language sql security definer set search_path = public as $$
  with d as (delete from item_file where expires_at <= now() returning 1)
  select count(*)::int from d;
$$;

-- Posição na fila: só o número, nunca a lista (ameaças D3). Null se não está esperando ou está adiado.
create function job_queue_position(p_job uuid) returns int
language sql stable security definer set search_path = public as $$
  select (select count(*)::int + 1 from extraction_job q
          where q.state = 'queued' and (q.deferred_until is null or q.deferred_until <= now())
            and (q.priority > j.priority
                 or (q.priority = j.priority and (q.queued_at, q.id) < (j.queued_at, j.id))))
  from extraction_job j
  where j.id = p_job and j.owner_id = current_app_user_id() and j.state = 'queued'
    and (j.deferred_until is null or j.deferred_until <= now());
$$;

grant execute on function job_queue_position(uuid) to app_user;
grant execute on function reap_stale_jobs(), expire_captures() to app_system;
```

### 4.10 Aplicar evento da Stripe de forma idempotente · `apply_stripe_event` (F3)

Fluxo no app (molde do AtelieSys, ameaças E6): corpo cru → `stripe.webhooks.constructEvent` com `Stripe-Signature` → **reler o objeto pela API** → numa transação de `app_system`, `apply_stripe_event(event.id, event.type, objeto_relido)`. O `insert` em `webhook_event` é a trava: entregue duas vezes, a segunda devolve `duplicate` e nada muda [PL-03]. Como o objeto é relido, a ordem de chegada dos eventos não importa.

```sql
create function apply_stripe_event(p_event_id text, p_type text, p_object jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_user uuid;
  v_product product;
  v_pack credit_pack;
  v_left int;
  v_ref text;
begin
  insert into webhook_event (provider, event_key, event_type) values ('stripe', p_event_id, p_type)
  on conflict do nothing;
  if not found then return 'duplicate'; end if;

  if p_type in ('customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted') then
    select user_id into v_user from user_profile where stripe_customer_id = p_object ->> 'customer';
    select * into v_product from product
    where kind = 'plan' and stripe_price_id = p_object #>> '{items,data,0,price,id}';
    if v_user is null or v_product.code is null then return 'unknown_reference'; end if;

    -- Nas versões novas da API o período mora no item da assinatura; nas antigas, na assinatura (conferir na F3).
    insert into subscription (user_id, stripe_subscription_id, product_code, status, cancel_at_period_end,
                              current_period_start, current_period_end)
    values (v_user, p_object ->> 'id', v_product.code, p_object ->> 'status',
            coalesce((p_object ->> 'cancel_at_period_end')::boolean, false),
            to_timestamp(coalesce(p_object #>> '{items,data,0,current_period_start}', p_object ->> 'current_period_start')::bigint),
            to_timestamp(coalesce(p_object #>> '{items,data,0,current_period_end}', p_object ->> 'current_period_end')::bigint))
    on conflict (user_id) do update set
      stripe_subscription_id = excluded.stripe_subscription_id, product_code = excluded.product_code,
      status = excluded.status, cancel_at_period_end = excluded.cancel_at_period_end,
      current_period_start = excluded.current_period_start, current_period_end = excluded.current_period_end
    -- evento atrasado de uma assinatura antiga não derruba a nova
    where subscription.stripe_subscription_id = excluded.stripe_subscription_id
       or excluded.status in ('active', 'trialing', 'past_due');
    update webhook_event set user_id = v_user where provider = 'stripe' and event_key = p_event_id;
    perform log_event('subscription_changed', v_user, jsonb_build_object('status', p_object ->> 'status'));
    return 'subscription_applied';

  elsif p_type = 'checkout.session.completed' and p_object ->> 'mode' = 'payment' then
    if p_object ->> 'payment_status' <> 'paid' then return 'not_paid'; end if;
    -- client_reference_id e metadata.product_code são postos pelo servidor ao criar o checkout, nunca pela tela
    if coalesce(p_object ->> 'client_reference_id', '') !~ '^[0-9a-f-]{36}$' then return 'unknown_reference'; end if;
    v_user := (p_object ->> 'client_reference_id')::uuid;
    select * into v_product from product where kind = 'pack' and code = p_object #>> '{metadata,product_code}';
    if v_product.code is null or not exists (select 1 from "user" where id = v_user) then
      return 'unknown_reference';
    end if;

    perform 1 from user_profile where user_id = v_user for update;   -- mesma trava dos pedidos da conta
    insert into credit_pack (owner_id, product_code, units, expires_at, source,
                             stripe_checkout_session_id, stripe_payment_intent_id)
    values (v_user, v_product.code, v_product.pack_units,
            now() + make_interval(months => v_product.pack_validity_months), 'stripe',
            p_object ->> 'id', p_object ->> 'payment_intent')
    on conflict (stripe_checkout_session_id) do nothing;
    insert into revenue_entry (user_id, product_code, stripe_ref, amount_brl_cents, paid_at)
    values (v_user, v_product.code, p_object ->> 'id', (p_object ->> 'amount_total')::int, now())
    on conflict (stripe_ref) do nothing;
    update webhook_event set user_id = v_user where provider = 'stripe' and event_key = p_event_id;
    perform log_event('pack_purchased', v_user,
      jsonb_build_object('units', v_product.pack_units, 'cents', (p_object ->> 'amount_total')::int));
    return 'pack_granted';

  elsif p_type = 'invoice.paid' then
    select s.user_id, s.product_code into v_user, v_ref
    from subscription s join user_profile u on u.user_id = s.user_id
    where u.stripe_customer_id = p_object ->> 'customer';
    if v_user is null then return 'unknown_reference'; end if;
    insert into revenue_entry (user_id, product_code, stripe_ref, amount_brl_cents, paid_at)
    values (v_user, v_ref, p_object ->> 'id', (p_object ->> 'amount_paid')::int, now())
    on conflict (stripe_ref) do nothing;
    return 'revenue_recorded';

  elsif p_type in ('charge.refunded', 'charge.dispute.created') then
    -- ameaças E6: reembolso ou contestação retiram o saldo não usado do pacote
    select * into v_pack from credit_pack where stripe_payment_intent_id = p_object ->> 'payment_intent';
    if v_pack.id is null or v_pack.revoked_at is not null then return 'ignored'; end if;
    perform 1 from user_profile where user_id = v_pack.owner_id for update;
    v_left := v_pack.units + coalesce((select sum(delta) from credit_entry where pack_id = v_pack.id), 0);
    if v_left > 0 then
      insert into credit_entry (owner_id, pack_id, kind, delta) values (v_pack.owner_id, v_pack.id, 'revoke', -v_left);
    end if;
    update credit_pack set revoked_at = now() where id = v_pack.id;
    if p_type = 'charge.refunded' then
      update revenue_entry set refunded_brl_cents = least(amount_brl_cents, (p_object ->> 'amount_refunded')::int)
      where stripe_ref = v_pack.stripe_checkout_session_id;
    end if;
    return 'pack_revoked';
  end if;

  return 'ignored';
end $$;
grant execute on function apply_stripe_event(text, text, jsonb) to app_system;
```

### 4.11 Copiar do catálogo · `copy_catalog_item` (F4)

O app confere antes (barato), copia os objetos no R2 para chaves novas `items/<uuid>.<ext>` (cópia real, nunca referência ao objeto do catálogo, ameaças D4) e chama a função. Se ela recusar, o app põe as chaves novas em `storage_deletion`.

```sql
create function copy_catalog_item(p_catalog_item uuid, p_files jsonb, p_starter_prompt text,
                                  p_as_welcome boolean default false)
returns table (item_id uuid, outcome text)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare
  v_me uuid := current_app_user_id();
  c catalog_item;
  v_origin item_origin := 'catalog';
begin
  perform 1 from user_profile where user_id = v_me for update;
  if not found then raise exception 'sem usuário na transação' using errcode = '42501'; end if;
  if not (select "emailVerified" from "user" where id = v_me) then
    outcome := 'email_unverified'; return next; return;
  end if;
  select * into c from catalog_item where id = p_catalog_item and unpublished_at is null;
  if not found then outcome := 'not_found'; return next; return; end if;

  select id into item_id from library_item where owner_id = v_me and catalog_item_id = c.id;
  if item_id is not null then outcome := 'already_copied'; return next; return; end if;   -- [CA-02]

  if p_as_welcome then                                                                     -- [PL-02b]
    if not c.is_welcome or (select welcome_used_at from user_profile where user_id = v_me) is not null then
      outcome := 'welcome_unavailable'; return next; return;
    end if;
    v_origin := 'welcome';
    update user_profile set welcome_used_at = now() where user_id = v_me;
  elsif c.tier = 'paid' and not coalesce((select is_paid from effective_plan(v_me)), false) then
    outcome := 'needs_plan'; return next; return;                                          -- [CA-03]
  end if;

  if exists (select 1 from jsonb_to_recordset(p_files) as f(role text, r2_key text)
             where f.role not in ('design_md', 'tokens_json', 'tokens_css', 'tailwind_theme', 'motion_ts', 'preview_html')
                or f.r2_key not like 'items/%') then
    raise exception 'arquivo fora do permitido para cópia do catálogo';
  end if;

  insert into library_item (owner_id, kind, origin, title, body, source_host, source_domain, catalog_item_id)
  values (v_me, c.kind, v_origin, c.title, c.body, c.source_host, c.source_domain, c.id)
  returning id into item_id;
  insert into item_file (owner_id, item_id, role, rel_path, r2_key, content_type, size_bytes, sha256,
                         source_host, source_domain)
  select v_me, item_id, f.role, f.rel_path, f.r2_key, f.content_type, f.size_bytes, f.sha256,
         c.source_host, c.source_domain
  from jsonb_to_recordset(p_files)
       as f(role file_role, rel_path text, r2_key text, content_type text, size_bytes bigint, sha256 text);
  if c.kind = 'design_system' then
    insert into library_item (owner_id, kind, origin, title, body, starter_for_item_id, source_host, source_domain)
    values (v_me, 'prompt', v_origin, left('Prompt de partida: ' || c.title, 200), p_starter_prompt,
            item_id, c.source_host, c.source_domain);
  end if;

  perform log_event('catalog_item_copied', v_me, jsonb_build_object('catalog_item_id', c.id, 'tier', c.tier));
  perform log_event('item_created', v_me, jsonb_build_object('item_id', item_id, 'kind', c.kind, 'origin', v_origin));
  outcome := 'ok';
  return next;
end $$;
grant execute on function copy_catalog_item(uuid, jsonb, text, boolean) to app_user;
```

### 4.12 Executar a remoção aprovada · `apply_takedown` (F4)

Numa transação só [RM-02]: bloqueia o domínio, tira do catálogo todo item daquele domínio, apaga ZIPs, medições e imagens daquele domínio **de todas as contas** e marca os itens afetados. `DESIGN.md` e tokens nas bibliotecas privadas ficam (spec §6.2).

```sql
create function apply_takedown(p_request uuid, p_admin uuid) returns takedown_request
language plpgsql security definer set search_path = public as $$
declare r takedown_request; v_cat int; v_files int; v_items int;
begin
  select * into r from takedown_request where id = p_request and status = 'open' for update;
  if not found then raise exception 'pedido % não está aberto', p_request; end if;

  insert into blocked_domain (domain, reason, takedown_request_id) values (r.domain, 'takedown', r.id)
  on conflict (domain) do update set reason = 'takedown', takedown_request_id = r.id;

  with u as (update catalog_item set unpublished_at = now()
             where unpublished_at is null and (source_host = r.domain or source_host like ('%.' || r.domain))
             returning 1)
  select count(*) into v_cat from u;

  -- shortcut: o "like" sobre o host não usa índice; é uma ação rara do admin sobre milhares de linhas
  with d as (delete from item_file
             where role in ('capture_zip', 'measurement', 'image')
               and (source_host = r.domain or source_host like ('%.' || r.domain))
             returning item_id),
       i as (update library_item set images_removed_at = now()
             where id in (select item_id from d where item_id is not null) returning 1)
  select (select count(*) from d), (select count(*) from i) into v_files, v_items;

  update takedown_request set status = 'approved', decided_at = now(), decided_by = p_admin,
    catalog_items_removed = v_cat, files_deleted = v_files, library_items_affected = v_items
  where id = r.id
  returning * into r;

  insert into admin_action (admin_user_id, action, target, detail)
  values (p_admin, 'takedown_approved', r.domain,
          jsonb_build_object('request_id', r.id, 'catalog', v_cat, 'files', v_files, 'items', v_items));
  perform log_event('takedown_resolved', p_admin, jsonb_build_object('domain', r.domain, 'decision', 'approved',
    'files', v_files));
  return r;
end $$;
grant execute on function apply_takedown(uuid, uuid) to app_system;
```

Pedido na fila daquele domínio vira `bloqueado` no `claim_next_job`; pedido rodando é descartado em `complete_capture` ou guardado sem imagens em `complete_ds_write`.

### 4.13 Apagar a conta e expurgo · `delete_account`, `purge_expired` (Lançamento)

```sql
-- Ordem no app [CT-05]: cancelar a assinatura e apagar o cliente na Stripe → delete_account → a rotina
-- esvazia storage_deletion no R2 → e-mail de confirmação. Molde do AtelieSys (admin/close-account.ts).
create function delete_account(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if (select is_admin from user_profile where user_id = p_user) then
    raise exception 'conta de administrador: encerrar à mão';
  end if;
  insert into account_tombstone (user_id) values (p_user) on conflict do nothing;
  delete from "user" where id = p_user;          -- a cascata leva o resto (seção 5.2)
  if not found then raise exception 'conta % não existe', p_user; end if;
  perform log_event('account_deleted', null, '{}');
end $$;

-- Uma vez por dia (app_system). Prazos da seção 5.1, todos (proposta de dados) salvo onde citado.
create function purge_expired() returns jsonb
language plpgsql security definer set search_path = public as $$
declare r jsonb := '{}'; n int;
begin
  delete from extraction_job where finished_at < now() - interval '6 months';
  get diagnostics n = row_count; r := r || jsonb_build_object('jobs', n);
  delete from analytics_event where occurred_at < now() - interval '25 months';
  get diagnostics n = row_count; r := r || jsonb_build_object('events', n);
  delete from webhook_event where received_at < now() - interval '90 days';
  delete from "session" where "expiresAt" < now();
  delete from verification where "expiresAt" < now();
  delete from "rateLimit" where "lastRequest" < (extract(epoch from now() - interval '1 day') * 1000)::bigint;
  update takedown_request set contact_email = 'removido@invalid.invalid', relationship = '[removido]',
                              description = '[removido]'
  where decided_at < now() - interval '2 years' and description <> '[removido]';
  delete from admin_action where created_at < now() - interval '2 years';
  delete from account_tombstone where deleted_at < now() - interval '45 days';
  return r;
end $$;
grant execute on function delete_account(uuid), purge_expired() to app_system;
```

Depois de restaurar um backup: `delete from "user" where id in (select user_id from account_tombstone)` antes de abrir o app.

---

## 5. Retenção e LGPD

### 5.1 O que expira

| Dado | Prazo | Como sai | Fonte |
|---|---|---|---|
| ZIP da captura e medição (`item_file` `capture_zip`, `measurement`) | 7 dias da captura pronta | `expire_captures()` de hora em hora apaga a linha → gatilho → `storage_deletion` → rotina apaga no R2. Rede de segurança: regra de ciclo de vida do R2 com 8 dias nos prefixos `captures/` e `measurements/`. A rota de download recusa depois de `expires_at` | spec §6.2; ameaças C5 |
| Link assinado de download | 5 min | não fica no banco | PRD §4.3 |
| Arquivos e imagens do item da biblioteca | enquanto o item existir | apagar item, conta ou remoção aprovada | spec §6.2 (Jean); pergunta Q4 |
| Pedidos (`extraction_job`, com URL) | 6 meses depois de terminar | `purge_expired()`; a query string some já no fim do pedido | ameaças A11, A13 e §5; pergunta Q3 |
| Custo por chamada (`usage_ledger`) | sem prazo; fica sem dono quando a conta é apagada | `on delete set null` | PRD CT-05 |
| Receita (`revenue_entry`) | sem prazo; sem dono depois de apagar a conta | `on delete set null` | PRD CT-05 (registros de pagamento) |
| Eventos (`analytics_event`) | 25 meses; sem dono depois de apagar a conta | `purge_expired()` **(proposta de dados; Lumen confirma)** | |
| `webhook_event` | 90 dias | `purge_expired()` | **(proposta de dados)**: a Stripe reenvia por até 3 dias |
| Sessões, links de verificação, `rateLimit` | ao vencer | `purge_expired()` | |
| Pedido de remoção | contato anonimizado 2 anos depois da decisão; domínio e decisão ficam | `purge_expired()` | **(proposta de dados)**, pergunta Q5 |
| `admin_action` | 2 anos | `purge_expired()` | **(proposta de dados)** |
| `account_tombstone` | 45 dias (janela do backup + folga) | `purge_expired()` | **(proposta de dados)** |
| Lista de espera | até o Jean decidir (Q5) | à mão | |
| Backup do banco | 30 dias, cifrado, no R2 | rotina do `forge` | ameaças F3 (proposta) |

### 5.2 O que se apaga quando a conta é apagada [CT-05]

`delete from "user"` leva em cascata: `session`, `account`, `twoFactor`, `user_profile`, `category`, `tag`, `library_item` (e `library_item_tag`, prompts de partida), `item_file` (cada linha põe a chave em `storage_deletion`), `extraction_job`, `subscription`, `credit_pack` e `credit_entry`.

Fica, sem dado pessoal: `usage_ledger` (custo, `owner_id` nulo), `revenue_entry` (`user_id` nulo), `analytics_event` (`user_id` nulo), `webhook_event` (só ids da Stripe, `user_id` nulo), `admin_action`, `account_tombstone` por 45 dias. Fica na Stripe o que a lei fiscal pede (o app já apagou o cliente lá antes). Itens do catálogo que vieram da biblioteca do Jean ficam (`source_item_id` nulo); a conta de admin não se apaga por esta função.

Em backups, a conta apagada some em até 30 dias; restaurou, reaplica pela `account_tombstone`. A política de privacidade diz isso.

### 5.3 O que um pedido de remoção aprovado apaga [RM-02]

Apaga: ZIPs, medições e imagens daquele domínio e subdomínios, em todas as contas (e no R2, pela fila de limpeza); tira do catálogo os itens do domínio; bloqueia o domínio para captura e para imagem no envio manual. Não apaga: `DESIGN.md`, tokens e demais textos nas bibliotecas privadas (marcados com `images_removed_at`), cópias já feitas do catálogo (que nunca têm imagem), histórico de pedidos e de custo.

### 5.4 Dados pessoais e onde estão

| Campo | Tabela | Sensível porque | Minimização |
|---|---|---|---|
| e-mail, nome, foto do GitHub | `"user"` | identifica a pessoa | só `app_system` lê; nome opcional |
| IP e user-agent | `session` | rastreio | some quando a sessão vence |
| tokens OAuth do GitHub | `account` | dá acesso à conta do GitHub | o app não usa depois do login: cifrar (opção de cifrar tokens OAuth do Better Auth, conferir na versão) ou não guardar |
| hash de senha | `account."password"` | | scrypt do Better Auth |
| URL pedida | `extraction_job.url`, `library_item.source_url` | revela clientes e projetos do dev; pode ter token na query (A13) | query e fragmento apagados no fim do pedido; fora dos logs; 6 meses |
| e-mail e texto de quem pede remoção | `takedown_request` | pessoa externa | anonimizado em 2 anos; IP só como HMAC |
| e-mail da lista de espera | `waitlist_entry` | | consentimento com versão da política |
| ids da Stripe | `user_profile`, `subscription`, `credit_pack` | | cartão nunca chega ao app |
| dados de terceiros dentro das capturas (equipe, depoimentos) | R2 (ZIP 7 dias; imagens enquanto o item existir) | ameaças F1 | prazo das imagens é a pergunta Q4 |

### 5.5 Logs

Nada de banco aqui, mas vale para quem escreve código que toca dados: log de aplicação sem e-mail, sem query string de URL, sem texto de prompt, sem conteúdo de arquivo e sem segredo (PRD §7; ameaças F3, G5). `error_detail` do pedido é para o admin e segue a mesma regra: mensagem técnica, sem cabeçalho de requisição nem chave. Log de acesso do Caddy (IP) por 6 meses só se o Jean confirmar a obrigação do Marco Civil (ameaças, pergunta 7).

---

## 6. Migrations em ordem e o que entra em cada fase

| Fase | Arquivo | Entra |
|---|---|---|
| F0 | `20261201120000_base.sql` | `citext`, `unaccent`, domínios `hostname` e `sha256hex`, grants de schema, revoke de `EXECUTE` para PUBLIC, `current_app_user_id`, `app_today`, `app_next_midnight`, `host_suffixes`, `touch_updated_at`, `app_setting` e `setting_*` |
| F0 | `20261201120100_better_auth.sql` | tabelas do Better Auth (`uuid`), com os plugins usados |
| F0 | `20261201120200_profile_events.sql` | `user_profile`, `signup_invite` [CT-06], `analytics_event`, `log_event` |
| F1 | `20261208120000_library.sql` | `category`, `tag`, `library_item`, `library_item_tag`, `item_file`, `storage_deletion`, gatilhos de busca e de limpeza, RLS da biblioteca |
| F1 | `20261208120100_blocklists.sql` | `blocked_domain`, `sensitive_path_pattern` com a lista inicial, `blocked_reason`, policy que recusa imagem de domínio bloqueado [EM-02] |
| F2 | `20261215120000_jobs.sql` | enums do pedido, `extraction_job` e índices da fila, FKs de `library_item.job_id` e `item_file.job_id`, `spend_day`, `usage_ledger`, configurações do motor |
| F2 | `20261215120100_job_functions.sql` | `request_capture` e `request_ds_write` sem cota (`unmetered`, só admin e convidados), `claim_next_job`, `mark_cap_hit`, `job_set_stage`, `record_model_call`, `finish_job` (sem pacote nem boas-vindas), `complete_capture`, `complete_ds_write`, `fail_job`, `reap_stale_jobs`, `expire_captures`, `job_queue_position` |
| Portão | `20261222120000_waitlist.sql` | `waitlist_entry` [WL-01, WL-02] |
| F3 | `20270105120000_billing.sql` | `product`, `user_profile.stripe_customer_id`, `subscription`, `credit_pack`, `credit_entry`, `extraction_job.pack_id`, `webhook_event`, `revenue_entry`, `welcome_mode` |
| F3 | `20270105120100_quota_functions.sql` | `effective_plan`, `has_paid_plan`, `next_pack`, `my_usage`, `apply_stripe_event`; `create or replace` de `request_capture`, `request_ds_write` e `finish_job` com cotas, pacote e boas-vindas |
| F4 | `20270119120000_catalog.sql` | `catalog_item`, `catalog_file`, `library_item.catalog_item_id`, policies do catálogo, `copy_catalog_item` |
| F4 | `20270119120100_takedown_admin.sql` | `takedown_request`, `admin_action`, `blocked_domain.takedown_request_id`, `apply_takedown` |
| L | `20270126120000_account_deletion_retention.sql` | `account_tombstone`, `delete_account`, `purge_expired` |

Regras de migration:
- Só para frente em produção; toda migration funciona com o código da versão anterior (expand/contract do AtelieSys). Coluna nova nasce nula ou com padrão; restrição que exige dado vem numa migration seguinte, depois do preenchimento em lotes.
- Cada arquivo tem `migrate:down` e passa por up → down → up no Postgres do compose antes do PR.
- Depois de cada migration, `pnpm db:pull` regenera o schema do Drizzle.
- Função nova que alguém executa precisa de `grant execute` explícito (o padrão de PUBLIC está desligado).

Seeds (`db/seeds/dev.sql`, só desenvolvimento e testes, nunca dados reais) **(proposta de dados)**: `product` com números de mentira e nomes que dizem isso (`free` com 3 capturas e 0 design systems; `pro_dev` com 10 e 5; `pack_dev` com 5 unidades e 12 meses), `app_setting` com tetos de teste (teto global 500, por conta 200, reserva 100, modelo e esforço de teste), `blocked_domain` com `banco-exemplo.test` (`sensitive`) e `removido-exemplo.test` (`takedown`). As contas de teste (`ana@exemplo.test`, `bruno@exemplo.test`) nascem por um script que chama a API do Better Auth, para o hash da senha sair certo; os itens delas, por SQL.

Testes de banco obrigatórios (para o `argus`):
1. Isolamento entre duas contas, tabela por tabela e função por função (seção 3).
2. Corrida: dois `request_ds_write` ao mesmo tempo com uma unidade de cota → um `ok`, um `ds_quota_exhausted` [EX-09]. Idem com uma unidade de pacote.
3. Dois `claim_next_job` ao mesmo tempo → pedidos diferentes ou um vazio.
4. Webhook entregue duas vezes → `duplicate` e saldo igual [PL-03].
5. Falha depois da chamada ao modelo → cota devolvida, custo no `spend_day.spent_cents` [EX-08].
6. Teto global: pagante adiado com `deferred_until` na meia-noite de Brasília; grátis em `failed`/`daily_cap`; nenhum modelo chamado [EX-10].
7. Apagar item → linhas de `item_file` somem e as chaves aparecem em `storage_deletion` [BI-06].
8. Remoção aprovada → contagens certas, item privado com `images_removed_at`, captura na fila vira `bloqueado`.
9. `app_worker` tenta `select` em qualquer tabela → permissão negada.

---

## 7. Consultas quentes e o índice de cada uma

### 7.1 Fila

Pegar o próximo (dentro de `claim_next_job`):

```sql
select * from extraction_job
where state = 'queued' and (deferred_until is null or deferred_until <= now())
order by priority desc, queued_at, id
limit 1
for update skip locked;
```

Índice: `extraction_job_queue_idx (priority desc, queued_at, id) where state = 'queued'`. O índice parcial tem só as linhas em espera (dezenas, não o histórico de milhares) e já está na ordem do `order by`: o plano é um Index Scan com `Limit`, sem sort. O filtro de `deferred_until` roda nas poucas linhas lidas; adiadas são raras (só com o teto travado). `SKIP LOCKED` pula a linha que outro trabalhador travou.

Posição na fila [EX-05] (`job_queue_position`): o mesmo índice, contando as linhas antes da do pedido.

Derrubar pedido sem sinal de vida (`reap_stale_jobs`): `extraction_job_running_idx (lease_until) where state in (…rodando)`; no começo, um pedido por vez, então é uma linha.

Admin, fila do dia [AD-01] (`app_system`): `select … from extraction_job where state not in ('ready','failed','blocked') order by priority desc, queued_at` lê pelos índices parciais de fila e de execução.

### 7.2 Biblioteca com busca por texto e etiqueta [BI-01, BI-03]

```sql
-- app_user, numa transação com app.user_id; $q chega com % e _ escapados pelo app
select i.id, i.kind, i.title, i.source_host, i.category_id, i.created_at
from library_item i
where i.owner_id = $me                       -- repetido de propósito: a RLS já filtra, mas assim o plano usa o índice
  and ($kind::item_kind is null or i.kind = $kind)
  and ($category::uuid is null or i.category_id = $category)
  and ($tag::uuid is null or exists (
        select 1 from library_item_tag lt where lt.item_id = i.id and lt.tag_id = $tag))
  and ($q::text is null or i.search_text like '%' || lower(unaccent($q)) || '%')
order by i.created_at desc
limit 50;
```

Índices: `library_item_owner_recent_idx (owner_id, created_at desc)` entrega as linhas da conta já na ordem da tela; o filtro de texto roda sobre elas (até 500 por conta pelo PRD: abaixo de 5 ms). A etiqueta entra pelo `exists` na PK `(item_id, tag_id)`. O filtro por categoria pode usar `library_item_category_idx`. Sugestão de etiquetas: `tag (owner_id, name)` pelo índice único. Conferir com `EXPLAIN ANALYZE` numa conta com 500 itens antes de fechar a F1.

### 7.3 Painel do gasto do dia [AD-03]

```sql
-- app_system
select d.spent_cents, d.reserved_cents, setting_int('global_daily_cap_cents') as cap_cents, d.cap_hit_at,
       (select count(*) from extraction_job where state = 'queued' and deferred_until > now()) as deferred_jobs
from spend_day d
where d.day = app_today();

-- custo médio por design system pronto, por modelo e esforço, em 7 e 30 dias
select model, effort,
       count(*) filter (where finished_at >= now() - interval '7 days')        as ds_7d,
       round(avg(cost_cents) filter (where finished_at >= now() - interval '7 days')) as avg_cents_7d,
       count(*)                                                               as ds_30d,
       round(avg(cost_cents))                                                 as avg_cents_30d
from extraction_job
where kind = 'ds_write' and state = 'ready' and finished_at >= now() - interval '30 days'
group by model, effort;

-- margem do mês: custo de IA ÷ receita (o app converte centavos de dólar pelo câmbio da configuração)
select (select coalesce(sum(cost_cents), 0) from usage_ledger
        where day >= date_trunc('month', app_today())::date) as ai_usd_cents,
       (select coalesce(sum(amount_brl_cents - refunded_brl_cents), 0) from revenue_entry
        where paid_at >= date_trunc('month', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo')
         as revenue_brl_cents;
```

Índices: `spend_day` pela PK (uma linha); adiados pelo índice parcial da fila; custo médio por `extraction_job_finished_idx (finished_at desc) where finished_at is not null`; margem por `usage_ledger_day_idx` e `revenue_entry_paid_idx`. Volume esperado: centenas de pedidos por mês.

### 7.4 Outras que rodam muito

| Consulta | Onde | Índice |
|---|---|---|
| Teto por conta (custo de hoje) | `request_ds_write` | `usage_ledger_owner_day_idx` |
| Cota do período | `request_*`, `my_usage` | `extraction_job_owner_recent_idx` (poucos pedidos por conta por mês) |
| Um pedido aberto por conta | `request_*` | `extraction_job_one_open_uq` (e ele mesmo barra a corrida) |
| Capturas por domínio no dia | `request_capture` | `extraction_job_domain_day_idx` |
| Domínio bloqueado | pedido, fila, envio manual | PK de `blocked_domain` com `host_suffixes` |
| Saldo do pacote | `next_pack`, `my_usage` | `credit_pack_owner_expiry_idx` + `credit_entry_pack_idx` |
| Captura vencida | `expire_captures` | `item_file_expires_idx` |
| Catálogo | `/catalogo` | `catalog_item_published_idx` |

---

## 8. Perguntas para o Jean e riscos

### 8.1 Perguntas

| # | Pergunta | Proposta | Afeta |
|---|---|---|---|
| Q1 | O papel de admin vem de `user_profile.is_admin` (o PRD diz "do banco") ou de `ADMIN_USER_IDS` (a ameaça D5)? | Coluna no banco, gravada à mão pelo operador, mais verificação em duas etapas obrigatória para entrar no `/admin` | F2 |
| Q2 | Usuário sem plano pode ler o `DESIGN.md` inteiro de um item pago do catálogo? O CA-01 diz que vê o `DESIGN.md`; a ameaça D4 diz que o acesso é checado no download | A policy fecha os arquivos do item pago para quem não tem plano; a tela mostra título, descrição, técnica e preview. Se você quiser o `DESIGN.md` aberto, a policy libera o papel `design_md` | F4 |
| Q3 | Guardar a query string da URL pedida? Ela pode ter token (A13) e é útil para algumas páginas | Fica enquanto o pedido roda; apagada quando ele termina, inclusive no `source_url` do item | F2 |
| Q4 | Telas e recortes na biblioteca ficam para sempre ou com prazo? (ameaças, pergunta 4) | Para sempre, como você decidiu; se mudar, entra `item_file.last_accessed_at` e uma rotina de 12 meses com aviso | F1 |
| Q5 | Prazos: pedidos 6 meses, eventos 25 meses, contato do pedido de remoção 2 anos, lista de espera até 90 dias depois do lançamento, backup 30 dias | Esses | L |
| Q6 | Um pedido aberto por conta vale também para você? | Sim no começo (índice único); se atrapalhar, a regra vira "um por conta, exceto admin" | F2 |
| Q7 | Dia do teto e mês do grátis no horário de Brasília? A Anthropic fatura em UTC | Brasília (é o que o dev lê na tela) | F2 |
| Q8 | Pacote reembolsado ou contestado: retira só o saldo não usado? | Sim; o que já foi usado não volta | F3 |
| Q9 | Antes do teste pago da F2 você grava os cinco valores sem padrão: teto global, teto por conta, reserva por pedido, modelo e esforço. Até lá a escrita não roda (falha fechada). De acordo? | Sim | F2 |

### 8.2 Para a Titan e o Kepler (cabe a eles fechar)

- Configuração em tabela (`app_setting`, `product`) e não em variável de ambiente: as funções precisam dos tetos dentro da transação. Se a Titan preferir variável, os tetos passam a entrar como parâmetro das funções e a gente perde "trocar sem deploy" do PRD.
- `app_worker` só com `EXECUTE` em funções, sem grant em tabela: mais estrito que o "SELECT/UPDATE em extraction_job" da ameaça D2. O orquestrador recebe da `claim_next_job` tudo o que precisa.
- Reserva no teto global por pedido, na hora de pegar da fila (não por chamada).
- Domínio registrável (`source_domain`) é calculado no app com a Public Suffix List; o banco só guarda.
- O app valida esquema, porta, usuário na URL e endereço interno depois do DNS antes de chamar `request_capture` [EX-01, EX-02]; o banco não resolve DNS. A barreira de verdade é a rede da caixa (ameaças A1).

### 8.3 Riscos

| Risco | Efeito | Mitigação |
|---|---|---|
| Função `SECURITY DEFINER` com bug de filtro de dono | Vazamento entre contas, por fora da RLS | Toda função do usuário lê o dono só de `current_app_user_id()`; teste de isolamento função por função; revisão do `sage` e do `sentinel` em cada uma |
| Padrão `EXECUTE` para PUBLIC esquecido numa extensão nova | Função de extensão sem permissão para `app_user`, ou função nossa aberta a todos | `alter default privileges` na base; regra escrita na seção 6 |
| Estimativa de reserva por pedido abaixo do custo real | O teto global estoura pela diferença | `max_tokens` fixo por chamada e reserva = custo máximo; o limite de gasto do workspace da Anthropic é a última trava (ameaças E4) |
| Campo de período da assinatura muda de lugar conforme a versão da API da Stripe | Período errado, cota que não renova | `apply_stripe_event` lê do item e cai para a assinatura; fixar a versão da API e testar no sandbox na F3 |
| Domínio registrável errado (lista de sufixos desatualizada) | Limite por domínio e remoção por domínio erram | Biblioteca de PSL atualizada no app; remoção também casa por host e subdomínio |
| Um trabalhador só e a linha de `spend_day` travada durante a reserva | Nenhum agora; com vários trabalhadores, fila curta na reserva | Reserva é um `update` de uma linha; medir antes de pôr o segundo trabalhador |
| Cascata grande ao apagar conta com milhares de arquivos | Transação longa | Aceitável no volume da v1; se crescer, apagar arquivos em lotes antes do `delete from "user"` |
| `uuidv7` mostra a hora de criação do item | Quem tem o endereço sabe quando o item nasceu | Aceito: o endereço já é privado do dono |
| Enum novo (estado, papel de arquivo) | `ALTER TYPE … ADD VALUE` não pode ser usado na mesma transação | Valor novo numa migration, uso noutra |
