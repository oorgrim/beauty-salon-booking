-- Seed data for development
-- Run AFTER schema.sql

-- Create admin user via Supabase dashboard first, then run:
-- update public.profiles set role = 'admin' where id = '<your-user-id>';

-- Sample services
insert into public.services (name, description, price, duration, category) values
  ('Стрижка женская', 'Модельная стрижка с укладкой', 8000, 60, 'Волосы'),
  ('Окрашивание', 'Полное окрашивание волос любой сложности', 15000, 120, 'Волосы'),
  ('Маникюр классический', 'Обработка ногтей + покрытие гель-лак', 5000, 60, 'Ногти'),
  ('Педикюр', 'Аппаратный педикюр + покрытие', 6000, 90, 'Ногти'),
  ('Брови (архитектура)', 'Коррекция и окрашивание бровей', 3500, 45, 'Брови и ресницы'),
  ('Наращивание ресниц', 'Классика / 2D / 3D', 9000, 120, 'Брови и ресницы');
