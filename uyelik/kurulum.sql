-- Supabase > SQL Editor içine yapıştırıp bir kez çalıştır. Yeniden çalıştırmak zarar vermez.
create table if not exists public.profiller (
  id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  bilgi jsonb not null check (jsonb_typeof(bilgi) = 'object' and pg_column_size(bilgi) < 8000),
  bildirim boolean not null default true,
  guncel timestamptz not null default now()
);
create table if not exists public.gonderilen (
  kisi uuid not null references auth.users(id) on delete cascade,
  kadro text not null,
  tarih timestamptz not null default now(),
  primary key (kisi, kadro)
);
alter table public.profiller enable row level security;
alter table public.gonderilen enable row level security;  -- kural yok: yalnızca günlük bildirim erişir

revoke all on public.profiller, public.gonderilen from anon, authenticated;
grant select, insert, update, delete on public.profiller to authenticated;
grant select, insert, update, delete on public.profiller, public.gonderilen to service_role;

drop policy if exists "kendi kaydini okur" on public.profiller;
drop policy if exists "kendi kaydini ekler" on public.profiller;
drop policy if exists "kendi kaydini degistirir" on public.profiller;
drop policy if exists "kendi kaydini siler" on public.profiller;
create policy "kendi kaydini okur" on public.profiller for select to authenticated using ((select auth.uid()) = id);
create policy "kendi kaydini ekler" on public.profiller for insert to authenticated with check ((select auth.uid()) = id);
create policy "kendi kaydini degistirir" on public.profiller for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "kendi kaydini siler" on public.profiller for delete to authenticated using ((select auth.uid()) = id);

create or replace function public.guncel_yaz() returns trigger language plpgsql set search_path = '' as $$
begin new.guncel := now(); return new; end $$;
drop trigger if exists guncel_yaz on public.profiller;
create trigger guncel_yaz before update on public.profiller for each row execute function public.guncel_yaz();

-- "Hesabımı sil": yalnızca isteği yapan kişinin hesabını siler, bilgileri de birlikte gider
create or replace function public.hesabimi_sil() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'giris gerekli'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.hesabimi_sil() from public, anon;
grant execute on function public.hesabimi_sil() to authenticated;
