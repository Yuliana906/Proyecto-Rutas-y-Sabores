-- Solo establece portadas e imágenes del catálogo en registros existentes.
-- El resumen al final distingue los cambios realizados de las filas compatibles.
BEGIN;

-- Ejecutar antes 2026-12-11-portada-rutas.sql. Esta consulta solo actualiza imágenes.

WITH
lugares (nombres, imagen) AS (
  VALUES
    (ARRAY['restaurante el deleite de santuario'], '/img/ilustrativa-lugar-restaurante-el-deleite-de-santuario.webp'),
    (ARRAY['ancestral café y helado'], '/img/ilustrativa-lugar-ancestral-cafe-y-helado-con-reposteria.webp'),
    (ARRAY['restaurante tatamá'], '/img/ilustrativa-lugar-restaurante-tatama.webp'),
    (ARRAY['bella vista mirador', 'mirador panorámico tatamá'], '/img/ilustrativa-bella-vista-mirador.webp'),
    (ARRAY['parque principal de santuario'], '/img/ilustrativa-parque-principal-de-santuario.webp'),
    (ARRAY['hotel santuario plaza'], '/img/ilustrativa-hotel-santuario-plaza-habitacion-colonial.webp'),
    (ARRAY['panadería servi pan'], '/img/ilustrativa-lugar-panaderia-servi-pan.webp'),
    (ARRAY['panadería el cafetal'], '/img/ilustrativa-lugar-panaderia-el-cafetal.webp'),
    (ARRAY['centro de visitantes planes de san rafael'], '/img/ilustrativa-centro-visitantes-planes-san-rafael.webp'),
    (ARRAY['parque nacional natural tatamá'], '/img/lugar-parque-nacional-natural-tatama.webp'),
    (ARRAY['tienda del café asocafé tatamá'], '/img/ilustrativa-lugar-tienda-del-cafe-asocafe-tatama.webp')
),
platos (lugar, nombres, imagen) AS (
  VALUES
    ('restaurante el deleite de santuario', ARRAY['bandeja paisa tradicional'], '/img/plato-bandeja-paisa-tradicional.webp'),
    ('restaurante el deleite de santuario', ARRAY['sopa de sancocho trifásico'], '/img/ilustrativa-sopa-de-sancocho-trifasico.webp'),
    ('restaurante el deleite de santuario', ARRAY['trucha a la plancha'], '/img/ilustrativa-trucha-a-la-plancha.webp'),
    ('restaurante el deleite de santuario', ARRAY['mondongo santuareño'], '/img/ilustrativa-mondongo-santuareno.webp'),
    ('restaurante el deleite de santuario', ARRAY['lomo de cerdo en salsa de mora'], '/img/ilustrativa-lomo-de-cerdo-en-salsa-de-mora.webp'),
    ('restaurante el deleite de santuario', ARRAY['churrasco 300g'], '/img/plato-churrasco-300g.webp'),
    ('restaurante el deleite de santuario', ARRAY['pechuga a la plancha'], '/img/ilustrativa-pechuga-a-la-plancha.webp'),
    ('restaurante el deleite de santuario', ARRAY['costillas bbq'], '/img/plato-costillas-bbq.webp'),
    ('ancestral café y helado', ARRAY['espresso de origen'], '/img/plato-espresso-de-origen.webp'),
    ('ancestral café y helado', ARRAY['cappuccino cremoso'], '/img/ilustrativa-cappuccino-cremoso.webp'),
    ('ancestral café y helado', ARRAY['torta artesanal de café'], '/img/ilustrativa-torta-artesanal-de-cafe.webp'),
    ('ancestral café y helado', ARRAY['granizado de café especial'], '/img/ilustrativa-granizado-de-cafe-especial.webp'),
    ('ancestral café y helado', ARRAY['cold brew artesanal'], '/img/plato-cold-brew-artesanal.webp'),
    ('ancestral café y helado', ARRAY['waffle con frutos rojos'], '/img/ilustrativa-waffle-con-frutos-rojos.webp'),
    ('ancestral café y helado', ARRAY['latte macchiato'], '/img/plato-latte-macchiato.webp'),
    ('ancestral café y helado', ARRAY['cheesecake de maracuyá'], '/img/plato-cheesecake-de-maracuya.webp'),
    ('ancestral café y helado', ARRAY['té verde con jengibre y limón'], '/img/ilustrativa-te-verde-con-jengibre-y-limon.webp'),
    ('ancestral café y helado', ARRAY['muffin de arándanos'], '/img/plato-muffin-de-arandanos.webp'),
    ('restaurante tatamá', ARRAY['pan de bono tradicional'], '/img/ilustrativa-pan-de-bono-tradicional.webp'),
    ('restaurante tatamá', ARRAY['fiambre santuareño'], '/img/ilustrativa-fiambre-santuareno.webp'),
    ('restaurante tatamá', ARRAY['sudado de muchacho'], '/img/ilustrativa-sudado-de-muchacho.webp'),
    ('restaurante tatamá', ARRAY['caldo de costilla'], '/img/plato-caldo-de-costilla.webp'),
    ('restaurante tatamá', ARRAY['arepa con todo'], '/img/ilustrativa-arepa-con-todo.webp'),
    ('restaurante tatamá', ARRAY['chorizo santuareño artesanal'], '/img/ilustrativa-chorizo-santuareno-artesanal.webp'),
    ('restaurante tatamá', ARRAY['ajiaco santafereño'], '/img/ilustrativa-ajiaco-santafereno.webp'),
    ('restaurante tatamá', ARRAY['sobrebarriga en salsa', 'sobrebarruga en salsa'], '/img/ilustrativa-sobrebarriga-en-salsa.webp'),
    ('restaurante tatamá', ARRAY['picada familiar para 4'], '/img/ilustrativa-picada-familiar-para-4.webp'),
    ('hotel santuario plaza', ARRAY['desayuno campesino'], '/img/ilustrativa-desayuno-campesino.webp'),
    ('hotel santuario plaza', ARRAY['cena gourmet colonial'], '/img/ilustrativa-cena-gourmet-colonial.webp'),
    ('hotel santuario plaza', ARRAY['coctel de bienvenida tatamá'], '/img/ilustrativa-coctel-de-bienvenida-tatama.webp'),
    ('hotel santuario plaza', ARRAY['noche romántica - vino & quesos'], '/img/ilustrativa-noche-romantica-vino-quesos.webp'),
    ('panadería servi pan', ARRAY['buñuelo colombiano'], '/img/plato-bunuelo-colombiano.webp'),
    ('panadería el cafetal', ARRAY['pan aliñado'], '/img/ilustrativa-pan-alinado.webp'),
    ('tienda del café asocafé tatamá', ARRAY['café tostado perla dorada'], '/img/plato-cafe-tostado-perla-dorada.webp'),
    ('tienda del café asocafé tatamá', ARRAY['tinto de origen'], '/img/plato-tinto-de-origen.webp')
),
itinerarios (nombre, token, imagen) AS (
  VALUES
    ('ruta del café y la vista tatamá', 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', '/img/ilustrativa-ruta-cafe-y-vista-tatama.webp'),
    ('sabores tradicionales de santuario', 'f6e5d4c3-b2a1-0987-6543-21fedcba0987', '/img/ilustrativa-ruta-sabores-tradicionales.webp')
),
lugares_unicos AS (
  SELECT l.imagen, min(e.id) AS id
  FROM lugares l
  JOIN public.establecimientos e ON lower(btrim(e.nombre)) = ANY (l.nombres)
  GROUP BY l.imagen HAVING count(*) = 1
),
establecimientos_por_nombre AS (
  SELECT lower(btrim(nombre)) AS nombre, min(id) AS id
  FROM public.establecimientos
  GROUP BY lower(btrim(nombre)) HAVING count(*) = 1
),
platos_unicos AS (
  SELECT m.imagen, min(p.id) AS id
  FROM platos m
  JOIN establecimientos_por_nombre e ON e.nombre = m.lugar
  JOIN public.menu_platos p ON p.establecimiento_id = e.id AND lower(btrim(p.nombre_plato)) = ANY (m.nombres)
  GROUP BY m.imagen HAVING count(*) = 1
),
rutas_unicas AS (
  SELECT t.imagen, min(r.id) AS id
  FROM itinerarios t
  JOIN public.rutas r ON r.token_publico = t.token OR (
    lower(btrim(r.nombre)) = t.nombre AND NOT EXISTS (
      SELECT 1 FROM public.rutas preferida WHERE preferida.token_publico = t.token
    )
  )
  GROUP BY t.imagen HAVING count(*) = 1
),
lugares_actualizados AS (
  UPDATE public.establecimientos e SET imagen_portada = m.imagen
  FROM lugares_unicos m
  WHERE e.id = m.id AND e.imagen_portada IS DISTINCT FROM m.imagen
  RETURNING e.id
),
platos_actualizados AS (
  UPDATE public.menu_platos p SET imagen_url = m.imagen
  FROM platos_unicos m
  WHERE p.id = m.id AND p.imagen_url IS DISTINCT FROM m.imagen
  RETURNING p.id
),
rutas_actualizadas AS (
  UPDATE public.rutas r SET imagen_portada = m.imagen
  FROM rutas_unicas m
  WHERE r.id = m.id AND r.imagen_portada IS DISTINCT FROM m.imagen
  RETURNING r.id
)
SELECT 'Establecimientos' AS seccion, (SELECT count(*) FROM lugares) AS catalogo,
       (SELECT count(*) FROM lugares_unicos) AS coincidencias, (SELECT count(*) FROM lugares_actualizados) AS actualizadas
UNION ALL
SELECT 'Platos', (SELECT count(*) FROM platos),
       (SELECT count(*) FROM platos_unicos), (SELECT count(*) FROM platos_actualizados)
UNION ALL
SELECT 'Rutas', (SELECT count(*) FROM itinerarios),
       (SELECT count(*) FROM rutas_unicas), (SELECT count(*) FROM rutas_actualizadas);

COMMIT;
