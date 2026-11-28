-- ====================================================================
-- Blue Lotus Skincare - Supabase Database Schema & Initial Data
-- Instructions: Copy and paste this script into Supabase SQL Editor and click RUN.
-- ====================================================================

-- 1. PRODUCTS TABLE
create table if not exists public.products (
  id text primary key,
  name text not null,
  name_en text,
  category text,
  price numeric not null,
  original_price numeric,
  stock integer default 20,
  description text,
  image text,
  rating numeric default 5.0,
  reviews_count integer default 12,
  is_featured boolean default true,
  created_at timestamptz default now()
);

-- 2. PROMO CODES & MARKETERS TABLE
create table if not exists public.promo_codes (
  id text primary key,
  code text unique not null,
  marketer_name text not null,
  marketer_phone text,
  discount_type text default 'percentage',
  discount_value numeric default 10,
  target_type text default 'all',
  target_product_id text,
  target_product_name text,
  product_rules jsonb default '[]'::jsonb,
  max_uses integer default 50,
  current_uses integer default 0,
  expiry_date text,
  commission_type text default 'percentage',
  commission_value numeric default 15,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 3. ORDERS TABLE
create table if not exists public.orders (
  id text primary key,
  order_number text not null,
  customer_name text not null,
  customer_phone text not null,
  customer_whatsapp text,
  governorate text not null,
  address text not null,
  notes text,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric not null default 0,
  discount numeric not null default 0,
  shipping_cost numeric not null default 0,
  total numeric not null default 0,
  promo_code_used text,
  marketer_name text,
  marketer_commission numeric default 0,
  status text default 'pending',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 4. STORE SETTINGS TABLE
create table if not exists public.store_settings (
  id text primary key default 'singleton',
  official_whatsapp text default '01012345678',
  social_links jsonb default '[]'::jsonb,
  admin_password text default 'andro_abdo',
  free_shipping_threshold numeric default 1200,
  updated_at timestamptz default now()
);

-- 5. GOVERNORATES SHIPPING TABLE
create table if not exists public.governorates (
  id text primary key,
  name_ar text not null,
  name_en text not null,
  cost numeric not null default 60
);

-- ====================================================================
-- ENABLE ROW LEVEL SECURITY (RLS) & PUBLIC ACCESS POLICIES
-- ====================================================================

alter table public.products enable row level security;
alter table public.promo_codes enable row level security;
alter table public.orders enable row level security;
alter table public.store_settings enable row level security;
alter table public.governorates enable row level security;

-- Policies for products
create policy "Allow public read products" on public.products for select using (true);
create policy "Allow public insert products" on public.products for insert with check (true);
create policy "Allow public update products" on public.products for update using (true);
create policy "Allow public delete products" on public.products for delete using (true);

-- Policies for promo_codes
create policy "Allow public read promo_codes" on public.promo_codes for select using (true);
create policy "Allow public insert promo_codes" on public.promo_codes for insert with check (true);
create policy "Allow public update promo_codes" on public.promo_codes for update using (true);
create policy "Allow public delete promo_codes" on public.promo_codes for delete using (true);

-- Policies for orders
create policy "Allow public read orders" on public.orders for select using (true);
create policy "Allow public insert orders" on public.orders for insert with check (true);
create policy "Allow public update orders" on public.orders for update using (true);
create policy "Allow public delete orders" on public.orders for delete using (true);

-- Policies for store_settings
create policy "Allow public read store_settings" on public.store_settings for select using (true);
create policy "Allow public insert store_settings" on public.store_settings for insert with check (true);
create policy "Allow public update store_settings" on public.store_settings for update using (true);

-- Policies for governorates
create policy "Allow public read governorates" on public.governorates for select using (true);
create policy "Allow public update governorates" on public.governorates for update using (true);

-- ====================================================================
-- ENABLE REALTIME REPLICATION (Instant cross-user sync)
-- ====================================================================
begin;
  -- Add tables to realtime publication if not already added
  alter publication supabase_realtime add table public.products;
  alter publication supabase_realtime add table public.promo_codes;
  alter publication supabase_realtime add table public.orders;
  alter publication supabase_realtime add table public.store_settings;
  alter publication supabase_realtime add table public.governorates;
commit;

-- ====================================================================
-- SEED INITIAL DATA (Only if empty)
-- ====================================================================

-- Initial Settings
insert into public.store_settings (id, official_whatsapp, social_links, admin_password, free_shipping_threshold)
values (
  'singleton',
  '01012345678',
  '[{"id":"soc-1","platform":"instagram","url":"https://instagram.com"},{"id":"soc-2","platform":"facebook","url":"https://facebook.com"},{"id":"soc-3","platform":"tiktok","url":"https://tiktok.com"}]'::jsonb,
  'andro_abdo',
  1200
)
on conflict (id) do nothing;

-- Initial Products
insert into public.products (id, name, name_en, category, price, original_price, stock, description, image, rating, reviews_count, is_featured)
values
  ('prod-1', 'زيت اللوتس الأزرق الملكي المركز 50ml', 'Royal Blue Lotus Essential Facial Oil', 'عناية بالبشرة والوجه', 450, 580, 25, 'زيت نقي مستخلص بالتقطير البارد من زهور اللوتس الزرقاء المصرية النادرة. يرطب بعمق، يحارب علامات تقدم السن، ويمنح البشرة إشراقة مخملية فائقة.', 'https://images.unsplash.com/photo-1608248597359-25f0a4005ba9?auto=format&fit=crop&w=800&q=80', 5.0, 24, true),
  ('prod-2', 'كريم اللوتس الليلي الفاخر للتجديد 100g', 'Blue Lotus Ultra-Nourishing Night Cream', 'كريمات الترطيب الفاخرة', 380, 490, 30, 'كريم مرطب غني بمستخلص اللوتس وزبدة الشيا الطبيعية وفيتامين E. يجدد خلايا البشرة أثناء النوم لتستيقظي ببشرة ناعمة ومشرقة ومشدودة.', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80', 4.9, 18, true),
  ('prod-3', 'لوشن اليدين والجسم باللووتس والياسمين 250ml', 'Velvet Blue Lotus Body & Hand Lotion', 'عناية بالجسم واليدين', 320, 420, 40, 'تركيبة غنية وسريعة الامتصاص لحماية وتنعيم اليدين والأظافر مع لمسة ترطيب مخملية وعطر زهرة اللوتس المنعش دون أي ملمس دهني.', 'https://images.unsplash.com/photo-1608248597359-25f0a4005ba9?auto=format&fit=crop&w=800&q=80', 5.0, 15, true),
  ('prod-4', 'سيروم اللوتس الأزرق المركز للنضارة 30ml', 'Blue Lotus Radiant Glow Face Serum', 'سيروم ونضارة', 490, 620, 15, 'سيروم مكثف بمضادات الأكسدة وحمض الهيالورونيك وخلاصة اللوتس لشد البشرة وتوحيد لونها ومحاربة علامات الإجهاد والتجاعيد المبكرة.', 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80', 4.9, 11, true)
on conflict (id) do nothing;

-- Initial Governorates
insert into public.governorates (id, name_ar, name_en, cost)
values
  ('gov-1', 'القاهرة', 'Cairo', 50),
  ('gov-2', 'الجيزة', 'Giza', 50),
  ('gov-3', 'الإسكندرية', 'Alexandria', 60),
  ('gov-4', 'القليوبية', 'Qalyubia', 55),
  ('gov-5', 'الشرقية', 'Al Sharqia', 60),
  ('gov-6', 'الدقهلية', 'Dakahlia', 60),
  ('gov-7', 'البحيرة', 'Beheira', 65),
  ('gov-8', 'كفر الشيخ', 'Kafr El Sheikh', 65),
  ('gov-9', 'الغربية', 'Gharbia', 60),
  ('gov-10', 'المنوفية', 'Monufia', 60),
  ('gov-11', 'دمياط', 'Damietta', 65),
  ('gov-12', 'بورسعيد', 'Port Said', 65),
  ('gov-13', 'الإسماعيلية', 'Ismailia', 65),
  ('gov-14', 'السويس', 'Suez', 65),
  ('gov-15', 'بني سويف', 'Beni Suef', 70),
  ('gov-16', 'الفيوم', 'Fayoum', 70),
  ('gov-17', 'المنيا', 'Minya', 75),
  ('gov-18', 'أسيوط', 'Asyut', 75),
  ('gov-19', 'سوهاج', 'Sohag', 80),
  ('gov-20', 'قنا', 'Qena', 80),
  ('gov-21', 'الأقصر', 'Luxor', 85),
  ('gov-22', 'أسوان', 'Aswan', 85),
  ('gov-23', 'البحر الأحمر', 'Red Sea', 90),
  ('gov-24', 'جنوب سيناء', 'South Sinai', 95),
  ('gov-25', 'شمال سيناء', 'North Sinai', 95),
  ('gov-26', 'مطروح', 'Matrouh', 85),
  ('gov-27', 'الوادي الجديد', 'New Valley', 95)
on conflict (id) do nothing;
