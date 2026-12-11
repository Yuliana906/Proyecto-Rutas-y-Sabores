const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { test } = require('node:test');
const { Pool } = require('pg');

const origin = 'http://localhost:3019';
const password = 'integration-pass';
const pool = new Pool({
  host: '127.0.0.1', port: 55439, database: 'santuario_integration', user: 'sandbox',
  connectionTimeoutMillis: 2000,
});

async function request(method, path, { body, token, status = 200 } = {}) {
  const response = await fetch(`${origin}/api/v1${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const payload = await response.json();
  assert.equal(response.status, status, `${method} ${path}: ${payload.message ?? response.status}`);
  return payload;
}

async function account(rol) {
  const email = `${rol.toLowerCase()}-${randomUUID()}@example.invalid`;
  const { user } = await request('POST', '/auth/register', {
    body: { nombre: rol, email, password, acepta_politica: true }, status: 201,
  });
  assert.equal(user.rol, 'CLIENTE');
  if (rol !== 'CLIENTE') await pool.query('UPDATE usuarios SET rol = $1 WHERE id = $2', [rol, user.id]);
  const login = await request('POST', '/auth/login', { body: { email, password } });
  assert.equal(login.user.rol, rol);
  assert.equal((await request('GET', '/auth/me', { token: login.token })).data.id, user.id);
  return login;
}

test('integración HTTP con PostgreSQL temporal', async (t) => {
  t.after(() => pool.end());
  assert.equal((await fetch(`${origin}/health`)).status, 200);
  const place = {
    nombre: 'Café de prueba', categoria_id: 1, direccion: 'Carrera 1', latitud: '5.07510000',
    longitud: '-75.96300000', precio_promedio: '18500.50', descripcion: 'Descripción de prueba',
    imagen_portada: '/img/plato-bandeja-paisa-tradicional.jpg',
  };
  const client = await account('CLIENTE');
  const owner = await account('PROPIETARIO');
  const admin = await account('ADMIN');
  await request('POST', '/auth/login', { body: { email: client.user.email, password: 'incorrecta' }, status: 401 });
  await request('POST', '/auth/register', {
    body: { nombre: 'Duplicado', email: client.user.email, password, acepta_politica: true }, status: 409,
  });

  let id;
  let dishId;
  let adminId;
  await t.test('catálogo, permisos y CRUD de establecimientos', async () => {
    assert.ok((await request('GET', '/categorias')).data.some((category) => category.tipo === 'GASTRONOMIA'));
    await request('GET', '/establecimientos/gestion', { status: 401 });
    await request('GET', '/establecimientos/gestion', { token: client.token, status: 403 });
    ({ id } = await request('POST', '/establecimientos', { token: owner.token, body: place, status: 201 }));
    assert.equal(typeof id, 'string');
    assert.ok(BigInt(id) > BigInt(Number.MAX_SAFE_INTEGER));
    const listed = (await request('GET', '/establecimientos?q=Caf%C3%A9')).data.find((row) => row.id === id);
    assert.equal(listed.precio_promedio, '18500.50');
    assert.equal(listed.latitud, '5.07510000');
    await request('PUT', `/establecimientos/${id}`, { token: owner.token, body: { ...place, nombre: 'Café actualizado' } });
    assert.equal((await request('GET', `/establecimientos/${id}`)).data.nombre, 'Café actualizado');
    ({ id: adminId } = await request('POST', '/establecimientos', { token: admin.token, body: { ...place, nombre: 'Mirador de prueba', categoria_id: 2 }, status: 201 }));
    await request('PUT', `/establecimientos/${adminId}`, { token: owner.token, body: place, status: 404 });
    const ownerPlaces = (await request('GET', '/establecimientos/gestion', { token: owner.token })).data;
    assert.ok(ownerPlaces.some((row) => row.id === id));
    assert.ok(!ownerPlaces.some((row) => row.id === adminId));
    assert.ok((await request('GET', '/establecimientos/gestion', { token: admin.token })).data.some((row) => row.id === id));
    await request('PUT', `/establecimientos/${id}`, { token: admin.token, body: { ...place, nombre: 'Café Santuario' } });
  });

  await t.test('CRUD de platos por propietario y administrador, disponibilidad y QR', async () => {
    const body = { establecimiento_id: id, nombre_plato: 'Trucha', precio: '29000.00', alergenos: 'Pescado', imagen_url: '/img/trucha.jpg' };
    ({ id: dishId } = await request('POST', '/menu/plato', { token: owner.token, body, status: 201 }));
    assert.equal((await request('GET', `/establecimientos/${id}/menu`)).data.find((row) => row.id === dishId).precio, '29000.00');
    assert.equal((await request('GET', `/establecimientos/${id}/menu`)).data[0].imagen_url, body.imagen_url);
    await request('PUT', `/menu/plato/${dishId}`, { token: owner.token, body: { ...body, disponible: false } });
    assert.equal((await request('GET', `/establecimientos/${id}/menu`)).data.length, 0);
    assert.equal((await request('GET', `/establecimientos/${id}/menu/gestion`, { token: owner.token })).data[0].disponible, false);
    await request('PUT', `/menu/plato/${dishId}`, { token: admin.token, body: { ...body, disponible: true } });
    const extra = await request('POST', '/menu/plato', { token: admin.token, body, status: 201 });
    await request('DELETE', `/menu/plato/${extra.id}`, { token: admin.token });
    const qr = (await request('GET', `/establecimientos/${id}/qr`, { token: owner.token })).data;
    assert.match(qr.qr, /^data:image\/png;base64,/);
    assert.equal(new URL(qr.url).pathname, `/menu/${id}`);
  });

  await t.test('reservas, estados por rol y reseña con visita completada', async () => {
    const body = { establecimiento_id: id, fecha_reserva: '2035-01-01T12:00:00-05:00', personas: 2 };
    const booking = await request('POST', '/reservas', { token: client.token, body, status: 201 });
    const change = (reserva, estado, token, status) =>
      request('PATCH', `/reservas/${reserva}/estado`, { body: { estado }, token, status });
    await change(booking.id, 'CONFIRMADA', client.token, 403);
    await change(booking.id, 'CANCELADA', client.token);
    const personal = (await request('GET', '/reservas/mias', { token: client.token })).data;
    assert.equal(personal.find((row) => row.id === booking.id).local, 'Café Santuario');
    assert.equal(personal.find((row) => row.id === booking.id).estado, 'CANCELADA');
    const review = { establecimiento_id: id, calificacion: 5, comentario: 'Muy buena comida' };
    await request('POST', '/resenas', { token: client.token, body: review, status: 403 });
    const visit = await request('POST', '/reservas', { token: client.token, body, status: 201 });
    assert.ok((await request('GET', `/reservas/local/${id}`, { token: owner.token })).data.some((row) => row.id === visit.id));
    await change(visit.id, 'CONFIRMADA', owner.token);
    await change(visit.id, 'COMPLETADA', admin.token);
    const anotherVisit = await request('POST', '/reservas', { token: owner.token, body, status: 201 });
    await change(anotherVisit.id, 'COMPLETADA', admin.token);
    const [firstReview, secondReview] = await Promise.all([
      request('POST', '/resenas', { token: client.token, body: review, status: 201 }),
      request('POST', '/resenas', { token: owner.token, body: { ...review, calificacion: 3 }, status: 201 }),
    ]);
    await request('POST', '/resenas', { token: client.token, body: review, status: 409 });
    const fetchDetail = async () => (await request('GET', `/establecimientos/${id}`)).data;
    const detail = await fetchDetail();
    assert.equal(detail.resenas.find((row) => row.id === firstReview.id).comentario, review.comentario);
    assert.equal(detail.valoracion_prom, '4.00');
    const reviewPath = `/resenas/${firstReview.id}`;
    await request('PUT', reviewPath, { token: owner.token, body: { calificacion: 2 }, status: 404 });
    await request('DELETE', reviewPath, { token: owner.token, status: 404 });
    await request('PUT', reviewPath, { token: client.token, body: { calificacion: 2, comentario: 'Editada' } });
    assert.equal((await fetchDetail()).valoracion_prom, '2.50');
    await request('DELETE', reviewPath, { token: client.token });
    assert.equal((await fetchDetail()).valoracion_prom, '3.00');
    await request('DELETE', `/resenas/${secondReview.id}`, { token: owner.token });
    const empty = await fetchDetail();
    assert.equal(empty.valoracion_prom, '0.00');
    assert.deepEqual(empty.resenas, []);
  });

  await t.test('crear, listar, consultar y eliminar una ruta con paradas ordenadas', async () => {
    const { data } = await request('POST', '/rutas', {
      body: { nombreRuta: 'Café y mirador', puntosInteres: [
        { establecimiento_id: id, nota: 'Almuerzo' }, { establecimiento_id: adminId },
      ] }, token: client.token, status: 201,
    });
    const token = new URL(data.enlacePublico).pathname.split('/').pop();
    assert.ok((await request('GET', '/rutas', { token: client.token })).data.some((row) => row.id === data.id));
    assert.equal((await request('GET', '/rutas/publicas')).data.find((row) => row.id === data.id).total_paradas, '2');
    const { paradas, imagen_portada } = (await request('GET', `/rutas/publica/${token}`)).data;
    assert.equal(imagen_portada, null);
    assert.equal(paradas[0].imagen_portada, place.imagen_portada);
    assert.deepEqual(paradas.map((row) => row.id), [id, adminId]);
    await request('DELETE', `/rutas/${data.id}`, { token: owner.token, status: 404 });
    await request('DELETE', `/rutas/${data.id}`, { token: client.token });
    await request('GET', `/rutas/publica/${token}`, { status: 404 });
  });

  await t.test('eliminar platos y establecimientos y validar que desaparecen del catálogo', async () => {
    await request('DELETE', `/menu/plato/${dishId}`, { token: owner.token });
    assert.deepEqual((await request('GET', `/establecimientos/${id}/menu`)).data, []);
    await request('DELETE', `/establecimientos/${id}`, { token: owner.token });
    await request('DELETE', `/establecimientos/${adminId}`, { token: admin.token });
    await request('GET', `/establecimientos/${id}`, { status: 404 });
    await request('GET', `/establecimientos/${adminId}`, { status: 404 });
  });
});
