-- migrate:up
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

-- migrate:down
drop function setting_bool(text), setting_text(text), setting_int(text);
drop table app_setting;
drop function touch_updated_at(), host_suffixes(text), app_next_midnight(), app_today(), current_app_user_id();
drop domain sha256hex;
drop domain hostname;
alter default privileges in schema public revoke select, insert, update, delete on tables from app_system;
alter default privileges grant execute on functions to public;
revoke usage on schema public from app_user, app_system, app_worker;
drop extension unaccent;
drop extension citext;
