-- Run once in Supabase SQL Editor to enable open-job claiming.
-- Safe to re-run.
-- Without this, approved riders cannot SEE open (unassigned) jobs.

-- 1) Allow claim_pending status
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders
  add constraint orders_status_check
  check (status in ('unassigned', 'claim_pending', 'assigned', 'picked_up', 'delivered', 'cancelled'));

-- 2) Helpers
create or replace function public.is_approved_rider()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.role = 'rider'
      and p.verification_status = 'approved'
  );
$$;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_approved_rider() to authenticated;

-- 3) Riders can see open jobs + their own jobs
drop policy if exists orders_select on public.orders;
create policy orders_select on public.orders
for select to authenticated
using (
  public.is_admin()
  or rider_id = auth.uid()
  or (status = 'unassigned' and rider_id is null and public.is_approved_rider())
);

-- 4) Riders can update open jobs (to claim) or their own jobs
drop policy if exists orders_update on public.orders;
create policy orders_update on public.orders
for update to authenticated
using (
  public.is_admin()
  or rider_id = auth.uid()
  or (status = 'unassigned' and rider_id is null and public.is_approved_rider())
)
with check (
  public.is_admin()
  or rider_id = auth.uid()
);

-- 5) Reliable open-job list for approved riders (bypasses select-policy edge cases)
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
    and public.is_approved_rider()
  order by o.updated_at desc;
$$;

grant execute on function public.list_open_orders() to authenticated;

-- 6) Allow claim transition in protect_order_updates
create or replace function public.protect_order_updates()
returns trigger
language plpgsql
as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;

  -- Approved rider claims an open job
  if old.status = 'unassigned'
    and old.rider_id is null
    and new.status = 'claim_pending'
    and new.rider_id = auth.uid()
    and public.is_approved_rider()
  then
    if new.created_by_admin_id is distinct from old.created_by_admin_id
      or new.reference is distinct from old.reference
      or new.payout_amount_ngn is distinct from old.payout_amount_ngn
      or new.payout_marked_paid is distinct from old.payout_marked_paid
      or new.payout_paid_at is distinct from old.payout_paid_at
      or new.pickup_address is distinct from old.pickup_address
      or new.dropoff_address is distinct from old.dropoff_address
    then
      raise exception 'Riders cannot change order details while claiming.';
    end if;
    return new;
  end if;

  if new.rider_id is distinct from old.rider_id
    or new.created_by_admin_id is distinct from old.created_by_admin_id
    or new.reference is distinct from old.reference
    or new.payout_amount_ngn is distinct from old.payout_amount_ngn
    or new.payout_marked_paid is distinct from old.payout_marked_paid
    or new.payout_paid_at is distinct from old.payout_paid_at
    or new.pickup_address is distinct from old.pickup_address
    or new.dropoff_address is distinct from old.dropoff_address
  then
    raise exception 'Riders cannot change order assignment or payout fields.';
  end if;

  if old.status = 'assigned' and new.status = 'picked_up' then
    return new;
  end if;
  if old.status = 'picked_up' and new.status = 'delivered' then
    return new;
  end if;
  if new.status is not distinct from old.status then
    return new;
  end if;

  raise exception 'Invalid status transition for rider.';
end;
$$;
