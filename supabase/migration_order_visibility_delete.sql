-- Run once in Supabase SQL Editor.
-- Adds: hide/show open jobs from riders + admin delete order.
-- Safe to re-run.

-- 1) Visibility flag (default: visible)
alter table public.orders
  add column if not exists visible_to_riders boolean not null default true;

create index if not exists orders_visible_to_riders_idx
  on public.orders (visible_to_riders)
  where status = 'unassigned';

-- 2) Open-job list only includes visible jobs
create or replace function public.list_open_orders()
returns setof public.orders
language sql
stable
security definer
set search_path = public
as $$
  select o.*
  from public.orders o
  where o.status = 'unassigned'
    and o.rider_id is null
    and o.visible_to_riders = true
    and public.is_approved_rider()
  order by o.updated_at desc;
$$;

grant execute on function public.list_open_orders() to authenticated;

-- 3) Riders can only see open jobs that are visible
drop policy if exists orders_select on public.orders;
create policy orders_select on public.orders
for select to authenticated
using (
  public.is_admin()
  or rider_id = auth.uid()
  or (
    status = 'unassigned'
    and rider_id is null
    and visible_to_riders = true
    and public.is_approved_rider()
  )
);

-- 4) Riders can only claim visible open jobs
drop policy if exists orders_update on public.orders;
create policy orders_update on public.orders
for update to authenticated
using (
  public.is_admin()
  or rider_id = auth.uid()
  or (
    status = 'unassigned'
    and rider_id is null
    and visible_to_riders = true
    and public.is_approved_rider()
  )
)
with check (
  public.is_admin()
  or rider_id = auth.uid()
);

-- 5) Admins can delete orders
drop policy if exists orders_delete_admin on public.orders;
create policy orders_delete_admin on public.orders
for delete to authenticated
using (public.is_admin());
