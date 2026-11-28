-- migrate:up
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

-- migrate:down
drop function log_event(text, uuid, jsonb);
drop table analytics_event;
drop table signup_invite;
drop table user_profile;
