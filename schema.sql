-- LS SHOP Gestão: execute no SQL Editor do Supabase.
create extension if not exists pgcrypto;

create table if not exists public.allowed_users (
  email text primary key
);
insert into public.allowed_users(email) values
('samoel12062002@gmail.com'),('lucaszardinello@gmail.com')
on conflict do nothing;

create or replace function public.is_allowed_user()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.allowed_users where lower(email)=lower(auth.jwt()->>'email')) $$;

create table if not exists public.products (
 id uuid primary key default gen_random_uuid(),
 name text not null, category text not null, model text, storage text, color text,
 imei text, condition text not null default 'Seminovo',
 cost numeric(12,2) not null check(cost>=0),
 asking_price numeric(12,2) not null check(asking_price>=0),
 status text not null default 'available' check(status in ('available','sold','reserved','service')),
 created_by uuid references auth.users(id), created_at timestamptz not null default now()
);
create table if not exists public.sales (
 id uuid primary key default gen_random_uuid(),
 product_id uuid references public.products(id),
 price numeric(12,2) not null check(price>=0),
 cost_at_sale numeric(12,2) not null check(cost_at_sale>=0),
 payment_method text not null, customer text,
 created_by uuid references auth.users(id), created_at timestamptz not null default now()
);
create table if not exists public.expenses (
 id uuid primary key default gen_random_uuid(),
 description text not null, amount numeric(12,2) not null check(amount>0),
 category text not null default 'Operacional',
 created_by uuid references auth.users(id), created_at timestamptz not null default now()
);
create table if not exists public.audit_log (
 id uuid primary key default gen_random_uuid(),
 table_name text not null, record_id uuid, action text not null,
 user_id uuid references auth.users(id), changed_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.sales enable row level security;
alter table public.expenses enable row level security;
alter table public.audit_log enable row level security;
alter table public.allowed_users enable row level security;

create policy "allowed users can read products" on public.products for select to authenticated using(public.is_allowed_user());
create policy "allowed users can insert products" on public.products for insert to authenticated with check(public.is_allowed_user());
create policy "allowed users can update products" on public.products for update to authenticated using(public.is_allowed_user()) with check(public.is_allowed_user());
create policy "allowed users can delete products" on public.products for delete to authenticated using(public.is_allowed_user());

create policy "allowed users can read sales" on public.sales for select to authenticated using(public.is_allowed_user());
create policy "allowed users can insert sales" on public.sales for insert to authenticated with check(public.is_allowed_user());
create policy "allowed users can update sales" on public.sales for update to authenticated using(public.is_allowed_user()) with check(public.is_allowed_user());
create policy "allowed users can delete sales" on public.sales for delete to authenticated using(public.is_allowed_user());

create policy "allowed users can read expenses" on public.expenses for select to authenticated using(public.is_allowed_user());
create policy "allowed users can insert expenses" on public.expenses for insert to authenticated with check(public.is_allowed_user());
create policy "allowed users can update expenses" on public.expenses for update to authenticated using(public.is_allowed_user()) with check(public.is_allowed_user());
create policy "allowed users can delete expenses" on public.expenses for delete to authenticated using(public.is_allowed_user());

create policy "allowed users can read audit" on public.audit_log for select to authenticated using(public.is_allowed_user());
create policy "allowed users can read allowlist" on public.allowed_users for select to authenticated using(public.is_allowed_user());

-- Trigger básico de auditoria para inclusões, alterações e exclusões.
create or replace function public.log_change()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
 insert into public.audit_log(table_name,record_id,action,user_id)
 values(TG_TABLE_NAME,coalesce(NEW.id,OLD.id),TG_OP,auth.uid());
 if TG_OP='DELETE' then return OLD; else return NEW; end if;
end $$;
drop trigger if exists products_audit on public.products;
create trigger products_audit after insert or update or delete on public.products for each row execute function public.log_change();
drop trigger if exists sales_audit on public.sales;
create trigger sales_audit after insert or update or delete on public.sales for each row execute function public.log_change();
drop trigger if exists expenses_audit on public.expenses;
create trigger expenses_audit after insert or update or delete on public.expenses for each row execute function public.log_change();

-- Não exponha a service_role key no navegador. Use apenas a chave anon/public.
