-- ============================================================
--  Chile Tejidos: tablas de la tienda
--  Copiar todo y pegarlo en Supabase → SQL Editor → Run.
-- ============================================================

-- Patrones a la venta. El precio que se cobra sale de aquí (no del navegador).
create table if not exists productos (
  id      text primary key,          -- igual al id del patrón en js/data-*.js
  titulo  text not null,
  precio  integer not null check (precio > 0),   -- pesos chilenos
  activo  boolean not null default true
);

-- Compras de las clientas.
create table if not exists compras (
  id         uuid primary key default gen_random_uuid(),
  usuario    uuid not null references auth.users(id) on delete cascade,
  patron     text not null,
  monto      integer not null,
  estado     text not null default 'pendiente',  -- pendiente | pagado | prueba
  proveedor  text,                                -- flow | mercadopago | prueba
  ref_pago   text,
  creado     timestamptz not null default now(),
  pagado     timestamptz
);
create index if not exists compras_usuario on compras(usuario);

-- Instrucciones completas de los patrones pagados (opcional, ver TIENDA.md).
create table if not exists patrones_contenido (
  id      text primary key,
  partes  jsonb not null
);

-- Seguridad: cada clienta ve solo lo suyo.
alter table productos enable row level security;
alter table compras enable row level security;
alter table patrones_contenido enable row level security;

drop policy if exists "productos visibles" on productos;
create policy "productos visibles" on productos for select using (true);

drop policy if exists "ver mis compras" on compras;
create policy "ver mis compras" on compras for select using (auth.uid() = usuario);

drop policy if exists "contenido solo si lo compró" on patrones_contenido;
create policy "contenido solo si lo compró" on patrones_contenido for select using (
  exists (select 1 from compras c where c.usuario = auth.uid() and c.patron = patrones_contenido.id and c.estado in ('pagado', 'prueba'))
);

-- SOLO PARA EL MODO DE PRUEBA: permite que la página registre compras simuladas.
-- Al pasar a pagos reales, borre esta regla ejecutando:
--   drop policy "compras de prueba" on compras;
drop policy if exists "compras de prueba" on compras;
create policy "compras de prueba" on compras for insert with check (auth.uid() = usuario and estado = 'prueba');

-- Precios de ejemplo (cámbielos o agregue los suyos).
insert into productos (id, titulo, precio) values
  ('chaleco-v', 'Chaleco Escote en V', 9500),
  ('chal-triangular', 'Chal Triangular con Calados', 7500),
  ('gorro-trenzas', 'Gorro con Trenzas', 5500),
  ('pollito', 'Pollito Amigurumi', 4500)
on conflict (id) do nothing;
