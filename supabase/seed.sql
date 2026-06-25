insert into auth.users (
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_anonymous
)
values (
  '00000000-0000-0000-0000-000000000001',
  'authenticated',
  'authenticated',
  'moderador@nocaigas.local',
  crypt('nocaigas-dev', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{}'::jsonb,
  false
)
on conflict (id) do nothing;

insert into public.profiles (id, role)
values ('00000000-0000-0000-0000-000000000001', 'admin')
on conflict (id) do update set role = excluded.role;

insert into public.reported_numbers (id, phone_raw, phone_normalized, country_code)
values
  ('10000000-0000-0000-0000-000000000001', '+53 5 123 4567', '+5351234567', 'CU'),
  ('10000000-0000-0000-0000-000000000002', '+53 5 765 4321', '+5357654321', 'CU')
on conflict (phone_normalized) do nothing;

insert into public.reports (
  reported_number_id,
  created_by,
  report_type,
  description,
  moderated_description,
  has_evidence,
  status,
  useful_votes_count,
  created_at,
  reviewed_at,
  reviewed_by
)
values
  (
    '10000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    'fake_sale',
    'Solicitaron una transferencia por una supuesta venta y luego dejaron de responder.',
    'Solicitaron una transferencia por una supuesta venta y luego dejaron de responder.',
    true,
    'approved',
    18,
    now() - interval '2 days',
    now() - interval '1 day',
    '00000000-0000-0000-0000-000000000001'
  ),
  (
    '10000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    'fake_sale',
    'Presionaron para pagar rapido y cambiaron las condiciones despues del pago.',
    'Presionaron para pagar rapido y cambiaron las condiciones despues del pago.',
    false,
    'approved',
    9,
    now() - interval '5 days',
    now() - interval '4 days',
    '00000000-0000-0000-0000-000000000001'
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001',
    'fake_rental',
    'Pidieron adelanto para reservar un alquiler sin permitir verificacion suficiente.',
    'Pidieron adelanto para reservar un alquiler sin permitir verificacion suficiente.',
    true,
    'approved',
    7,
    now() - interval '30 hours',
    now() - interval '26 hours',
    '00000000-0000-0000-0000-000000000001'
  );

select public.recalculate_number_stats('10000000-0000-0000-0000-000000000001');
select public.recalculate_number_stats('10000000-0000-0000-0000-000000000002');
