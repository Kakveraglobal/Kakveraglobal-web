-- After running schema.sql and creating an Auth user for the admin:
-- 1) Supabase Dashboard → Authentication → Users → Add user
--    Email:    08011111111@riders.kakveraglobal.com
--    Password: (choose a strong password)
--    Auto Confirm: ON
--    User Metadata (JSON):
--      { "phone": "08011111111", "full_name": "Kakvera Ops Admin", "role": "admin" }
--
-- 2) Promote the profile to admin (safe in SQL Editor):

alter table public.profiles disable trigger protect_profile_updates;

update public.profiles
set
  role = 'admin',
  full_name = 'Kakvera Ops Admin',
  phone = '08011111111',
  verification_status = 'approved'
where id = (
  select id from auth.users
  where email = '08011111111@riders.kakveraglobal.com'
  limit 1
);

alter table public.profiles enable trigger protect_profile_updates;

-- Optional: confirm it worked
-- select id, phone, full_name, role, verification_status from public.profiles where phone = '08011111111';

-- Auth setting required for phone-style login:
-- Authentication → Providers → Email → disable "Confirm email"
