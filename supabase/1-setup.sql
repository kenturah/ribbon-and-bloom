-- ============================================================
-- RIBBON & BLOOM DATABASE. Run once: Supabase > SQL Editor > paste > Run.
-- Safe to run again: it never deletes products or orders.
-- Then run 2-products.sql, then 3-owner.sql.
-- ============================================================

-- Who may use the dashboard. Nobody can read or change this list from the website.
create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admins enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create table if not exists public.products (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{0,60}$'),
  name text not null check (length(name) between 1 and 80),
  category text not null check (category ~ '^[a-z]+$'),
  price integer not null check (price between 0 and 100000000),
  space integer not null default 3 check (space between 0 and 34),
  suits text[] not null default '{}',
  says text[] not null default '{}',
  description text not null default '' check (length(description) <= 400),
  options jsonb not null default '[]' check (jsonb_typeof(options) = 'array'),
  image text,
  stand_in boolean not null default false,
  sold_out boolean not null default false,
  hidden boolean not null default false,
  sort integer not null default 0
);
create table if not exists public.packaging (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{0,60}$'),
  name text not null check (length(name) between 1 and 80),
  price integer not null check (price between 0 and 100000000),
  holds integer not null check (holds between 1 and 100),
  look text not null check (look in ('kraft', 'navy', 'wicker', 'white', 'black')),
  description text not null default '' check (length(description) <= 200),
  image text,
  stand_in boolean not null default false,
  sort integer not null default 0
);
create table if not exists public.gifts (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{0,60}$'),
  name text not null check (length(name) between 1 and 80),
  description text not null default '' check (length(description) <= 400),
  packaging text not null references public.packaging(id),
  ribbon text not null default 'red' check (ribbon ~ '^[a-z]+$'),
  suits text[] not null default '{}',
  occasions text[] not null default '{}',
  items text[] not null check (cardinality(items) between 1 and 12),
  hidden boolean not null default false,
  sort integer not null default 0
);
create table if not exists public.settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{}' check (jsonb_typeof(data) = 'object')
);
create table if not exists public.orders (
  ref text primary key check (ref ~ '^RB-[A-Z0-9]{6,12}$'),
  created_at timestamptz not null default now(),
  name text not null, phone text not null, email text not null default '',
  receiver text not null, address text not null, zone text not null,
  wanted date, extra text not null default '',
  pay text not null check (pay in ('whatsapp', 'bank', 'paystack')),
  lines jsonb not null,
  subtotal integer not null, quote integer, delivery_fee integer,
  status text not null default 'new' check (status in ('new', 'confirmed', 'out', 'delivered', 'cancelled')),
  paid boolean not null default false,
  staff_note text not null default '' check (length(staff_note) <= 2000)
);
create index if not exists orders_created on public.orders (created_at desc);

-- ---------- who can do what ----------
alter table public.products  enable row level security;
alter table public.packaging enable row level security;
alter table public.gifts     enable row level security;
alter table public.settings  enable row level security;
alter table public.orders    enable row level security;

revoke all on public.admins, public.products, public.packaging, public.gifts, public.settings, public.orders from anon, authenticated;
grant select on public.products, public.packaging, public.gifts, public.settings to anon, authenticated;
grant insert, update, delete on public.products, public.gifts to authenticated;
grant update on public.packaging to authenticated;
grant insert, update on public.settings to authenticated;
grant select on public.orders to authenticated;
grant update (status, paid, delivery_fee, staff_note) on public.orders to authenticated;
grant all on public.admins, public.products, public.packaging, public.gifts, public.settings, public.orders to service_role;

drop policy if exists "shop reads products" on public.products;
drop policy if exists "owner edits products" on public.products;
create policy "shop reads products" on public.products for select using (not hidden or (select public.is_admin()));
create policy "owner edits products" on public.products for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "shop reads packaging" on public.packaging;
drop policy if exists "owner edits packaging" on public.packaging;
create policy "shop reads packaging" on public.packaging for select using (true);
create policy "owner edits packaging" on public.packaging for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "shop reads gifts" on public.gifts;
drop policy if exists "owner edits gifts" on public.gifts;
create policy "shop reads gifts" on public.gifts for select using (not hidden or (select public.is_admin()));
create policy "owner edits gifts" on public.gifts for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "shop reads settings" on public.settings;
drop policy if exists "owner edits settings" on public.settings;
create policy "shop reads settings" on public.settings for select using (true);
create policy "owner edits settings" on public.settings for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "owner reads orders" on public.orders;
drop policy if exists "owner updates orders" on public.orders;
create policy "owner reads orders" on public.orders for select to authenticated using ((select public.is_admin()));
create policy "owner updates orders" on public.orders for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ---------- placing an order ----------
-- One item: checks it exists and works out the price from OUR table, not from what the browser sends.
create or replace function public.rb_item(i jsonb, must_have boolean) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare p public.products; o jsonb; price integer; pick text; k integer; picks text[] := '{}'; n integer;
begin
  select * into p from public.products where id = i->>'id' and not hidden;
  if p.id is null or (must_have and p.sold_out) then raise exception 'item_gone'; end if;
  n := case when i->>'q' ~ '^[1-9][0-9]{0,2}$' then (i->>'q')::integer else 1 end;
  price := p.price;
  for o in select * from jsonb_array_elements(p.options) loop
    pick := i->'o'->>(o->>'n');
    select t.ord into k from jsonb_array_elements_text(o->'v') with ordinality t(v, ord) where t.v = pick limit 1;
    if k is null then k := 1; pick := o->'v'->>0; end if;
    price := price + coalesce((o->'add'->>(k - 1))::integer, 0);
    picks := picks || pick;
  end loop;
  return jsonb_build_object('name', p.name, 'choices', array_to_string(picks, ', '), 'q', n, 'price', price);
end $$;

create or replace function public.rb_date(t text) returns date language plpgsql immutable set search_path = '' as
$$ begin if t ~ '^20[0-9]{2}-[0-9]{2}-[0-9]{2}$' then return t::date; end if; return null; exception when others then return null; end $$;

create or replace function public.place_order(o jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare l jsonb; i jsonb; x jsonb; its jsonb; out_lines jsonb := '[]'; box public.packaging; total bigint := 0; line_total bigint; n integer;
  must_have boolean := coalesce(o->>'pay', '') <> 'whatsapp'; ph text := left(trim(coalesce(o->>'phone', '')), 40); fee integer; z text := coalesce(o->>'zone', ''); q integer; r public.orders;
begin
  if coalesce(o->>'ref', '') !~ '^RB-[A-Z0-9]{6,12}$' or length(trim(coalesce(o->>'name', ''))) = 0 or length(regexp_replace(ph, '\D', '', 'g')) < 10
     or length(trim(coalesce(o->>'to', ''))) = 0 or length(trim(coalesce(o->>'address', ''))) < 6 or z not in ('lagos', 'nationwide')
     or coalesce(o->>'pay', '') not in ('whatsapp', 'bank', 'paystack') or jsonb_typeof(o->'lines') is distinct from 'array' or jsonb_array_length(o->'lines') not between 1 and 40
  then raise exception 'bad_order'; end if;
  -- a flood of fake orders stops here
  if (select count(*) from public.orders where phone = ph and created_at > now() - interval '1 hour') >= 10
     or (select count(*) from public.orders where created_at > now() - interval '1 hour') >= 200 then raise exception 'too_many'; end if;

  for l in select * from jsonb_array_elements(o->'lines') loop
    n := case when l->>'q' ~ '^[1-9][0-9]{0,2}$' then (l->>'q')::integer else 1 end;
    if l->>'t' = 'box' then
      select * into box from public.packaging where id = l->>'c';
      if box.id is null or jsonb_typeof(l->'it') is distinct from 'array' or jsonb_array_length(l->'it') not between 1 and 60 then raise exception 'bad_order'; end if;
      its := '[]'; line_total := box.price;
      for i in select * from jsonb_array_elements(l->'it') loop
        x := public.rb_item(i, must_have); its := its || jsonb_build_array(x); line_total := line_total + (x->>'price')::bigint * (x->>'q')::integer;
      end loop;
      out_lines := out_lines || jsonb_build_array(jsonb_build_object('t', 'box', 'name', left(coalesce(nullif(l->>'title', ''), 'Your own box'), 80), 'q', n, 'price', line_total, 'items', its,
        'box', box.name, 'ribbon', left(coalesce(l->>'rib', ''), 20), 'tag', left(coalesce(l->>'name', ''), 24), 'note', left(coalesce(l->>'note', ''), 300), 'from', left(coalesce(l->>'from', ''), 40)));
    else
      x := public.rb_item(l, must_have); line_total := (x->>'price')::bigint;
      out_lines := out_lines || jsonb_build_array(x || jsonb_build_object('t', 'item', 'q', n));
    end if;
    total := total + line_total * n;
  end loop;
  if total > 100000000 then raise exception 'bad_order'; end if;

  select case when data->'delivery'->z->>'fee' ~ '^[0-9]{1,8}$' then (data->'delivery'->z->>'fee')::integer end into fee from public.settings where id = 1;
  q := case when o->>'quote' ~ '^[0-9]{1,9}$' then (o->>'quote')::integer end;
  if must_have and q is distinct from (total + coalesce(fee, 0))::integer then raise exception 'price_changed'; end if;

  -- pressing the button twice, or switching payment method, updates the same order
  insert into public.orders as t (ref, name, phone, email, receiver, address, zone, wanted, extra, pay, lines, subtotal, quote, delivery_fee)
  values (o->>'ref', left(trim(o->>'name'), 80), ph, left(coalesce(o->>'email', ''), 120), left(trim(o->>'to'), 80), left(trim(o->>'address'), 500), z,
    public.rb_date(o->>'date'),
    left(coalesce(o->>'extra', ''), 500), o->>'pay', out_lines, total, q, fee)
  on conflict (ref) do update set name = excluded.name, receiver = excluded.receiver, email = excluded.email, address = excluded.address, zone = excluded.zone, wanted = excluded.wanted,
    extra = excluded.extra, pay = excluded.pay, lines = excluded.lines, subtotal = excluded.subtotal, quote = excluded.quote, delivery_fee = excluded.delivery_fee
    where t.phone = excluded.phone and t.status = 'new' and not t.paid and t.created_at > now() - interval '1 day'
  returning * into r;
  if r.ref is null then raise exception 'bad_order'; end if;
  return jsonb_build_object('ref', r.ref, 'total', r.subtotal + coalesce(r.delivery_fee, 0));
end $$;

revoke all on function public.rb_item(jsonb, boolean), public.rb_date(text), public.place_order(jsonb), public.is_admin() from public, anon, authenticated;
grant execute on function public.place_order(jsonb), public.is_admin() to anon, authenticated;

-- ---------- photos she uploads ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 3145728, array['image/webp', 'image/jpeg']) on conflict (id) do nothing;
drop policy if exists "owner adds photos" on storage.objects;
drop policy if exists "owner removes photos" on storage.objects;
create policy "owner adds photos" on storage.objects for insert to authenticated with check (bucket_id = 'photos' and (select public.is_admin()));
create policy "owner removes photos" on storage.objects for delete to authenticated using (bucket_id = 'photos' and (select public.is_admin()));
