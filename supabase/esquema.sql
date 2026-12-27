-- Batuta: tablas y permisos. Pégalo entero en Supabase > SQL Editor y pulsa Run.
-- Se puede ejecutar más de una vez.
create table if not exists public.intentos (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (length(id) < 80),
  datos jsonb not null check (pg_column_size(datos) < 8000),
  subido timestamptz not null default clock_timestamp(),
  primary key (user_id, id)
);
create table if not exists public.canciones (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (length(id) < 80),
  datos jsonb not null check (pg_column_size(datos) < 400000),
  mod bigint not null,
  borrada boolean not null default false,
  subido timestamptz not null default clock_timestamp(),
  primary key (user_id, id)
);
create table if not exists public.ajustes (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  clave text not null check (length(clave) < 60),
  valor jsonb check (pg_column_size(valor) < 20000),
  mod bigint not null,
  primary key (user_id, clave)
);
create index if not exists intentos_subido on public.intentos (user_id, subido);
create index if not exists canciones_subido on public.canciones (user_id, subido);

-- El reloj lo pone el servidor, y una versión antigua nunca pisa a una más nueva
create or replace function public.sellar() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and tg_table_name <> 'intentos' then
    if new.mod < old.mod then return old; end if;
  end if;
  if tg_table_name <> 'ajustes' then new.subido := clock_timestamp(); end if;
  return new;
end $$;
drop trigger if exists sellar on public.intentos;
create trigger sellar before insert or update on public.intentos for each row execute function public.sellar();
drop trigger if exists sellar on public.canciones;
create trigger sellar before insert or update on public.canciones for each row execute function public.sellar();
drop trigger if exists sellar on public.ajustes;
create trigger sellar before insert or update on public.ajustes for each row execute function public.sellar();

-- Permisos: sin sesión no se ve nada, y cada persona solo llega a sus filas
alter table public.intentos enable row level security;
alter table public.canciones enable row level security;
alter table public.ajustes enable row level security;
revoke all on public.intentos, public.canciones, public.ajustes from anon, authenticated;
grant select, insert, update, delete on public.intentos, public.canciones, public.ajustes to authenticated;
do $$ declare t text; begin
  foreach t in array array['intentos', 'canciones', 'ajustes'] loop
    execute format('drop policy if exists "solo lo mio" on public.%I', t);
    execute format('create policy "solo lo mio" on public.%I for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
  end loop;
end $$;
