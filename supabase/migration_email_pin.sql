-- Email PIN signup support
-- Run in Supabase SQL Editor once.

-- Store contact email on profiles (null for older phone-only test accounts)
alter table public.profiles
  add column if not exists email text;

create unique index if not exists profiles_email_unique_idx
  on public.profiles (lower(email))
  where email is not null;

-- Allow login with phone: resolve the Auth email for that phone.
-- Existing test accounts keep their phone→fake-email identity.
create or replace function public.auth_email_for_phone(p_phone text)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select u.email
  from public.profiles p
  join auth.users u on u.id = p.id
  where p.phone = p_phone
  limit 1;
$$;

revoke all on function public.auth_email_for_phone(text) from public;
grant execute on function public.auth_email_for_phone(text) to anon, authenticated;

-- Include email from signup metadata when creating profiles
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta_role text := coalesce(new.raw_user_meta_data->>'role', 'rider');
  meta_phone text := coalesce(new.raw_user_meta_data->>'phone', '');
  meta_name text := coalesce(new.raw_user_meta_data->>'full_name', 'Rider');
  meta_email text := nullif(lower(trim(coalesce(new.raw_user_meta_data->>'contact_email', new.email, ''))), '');
begin
  if meta_role not in ('rider', 'admin') then
    meta_role := 'rider';
  end if;

  -- Legacy phone-auth emails are not real contact emails
  if meta_email like '%@riders.kakveraglobal.com' then
    meta_email := null;
  end if;

  insert into public.profiles (id, phone, full_name, role, verification_status, email)
  values (
    new.id,
    meta_phone,
    meta_name,
    meta_role,
    case when meta_role = 'admin' then 'approved' else 'unsubmitted' end,
    meta_email
  )
  on conflict (id) do update
    set email = coalesce(public.profiles.email, excluded.email);

  return new;
end;
$$;
