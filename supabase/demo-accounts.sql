-- Run once after seed.sql in a demo project. This creates fictional users only.
-- Save the returned passwords privately. Re-running skips linked profiles.
with demo as materialized (
  select id, email, gen_random_uuid() as user_id,
         'Cp7!' || encode(extensions.gen_random_bytes(15), 'hex') as password
  from public.profiles
  where auth_user_id is null
    and ((role = 'manager' and email = 'manager@example.com')
      or (role = 'employee' and email ~ '^employee(0[1-9]|1[0-9]|20)@example[.]com$'))
),
accounts as (
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    email_change_token_current, reauthentication_token,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  select
    '00000000-0000-0000-0000-000000000000', user_id, 'authenticated', 'authenticated',
    email, extensions.crypt(password, extensions.gen_salt('bf', 10)), now(),
    '', '', '', '', '', '',
    '{"provider":"email","providers":["email"]}', '{}', now(), now()
  from demo
  returning id, email
),
identities as (
  insert into auth.identities (user_id, provider_id, identity_data, provider, created_at, updated_at)
  select id, id::text,
         jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true, 'phone_verified', false),
         'email', now(), now()
  from accounts
  returning user_id
)
update public.profiles p
set auth_user_id = demo.user_id
from demo join identities on identities.user_id = demo.user_id
where p.id = demo.id
returning p.email, demo.password;
