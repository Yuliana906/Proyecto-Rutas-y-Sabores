import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';

const frontend = new URL('../', import.meta.url);
const img = new URL('public/img/', frontend);
const sql = new URL('../sabores-rutas-backend/sql/', frontend);
const credits = readFileSync(new URL('creditos.html', img), 'utf8');
const references = new Map();
for (const script of ['seed.sql', '2026-12-11-actualizar-imagenes.sql']) {
  const text = readFileSync(new URL(script, sql), 'utf8');
  const files = Array.from(text.matchAll(/'\/img\/([^']+)'/g), ([, file]) => file);
  assert.ok(files.length > 0, `No hay imágenes en ${script}`);
  assert.ok(!files.includes('respaldo-santuario.webp'), `El respaldo no es una imagen del catálogo: ${script}`);
  assert.equal(new Set(files).size, files.length, `Hay rutas repetidas en ${script}`);
  references.set(script, files.sort());
}
const [seed, update] = references.values();
assert.deepEqual(seed, update, 'Las imágenes del seed y de la actualización deben coincidir.');
const catalog = JSON.parse(readFileSync(new URL('src/services/catalogImagePaths.json', frontend), 'utf8'));
const localPaths = [...Object.values(catalog.places), ...Object.values(catalog.routes),
  ...Object.values(catalog.menus).flatMap(menu => Object.values(menu))];
assert.deepEqual(localPaths.map(path => path.replace(/^\/img\//, '')).sort(), seed,
  'El catálogo que usa el frontend debe coincidir con el SQL.');

const updateSql = readFileSync(new URL('2026-12-11-actualizar-imagenes.sql', sql), 'utf8');
const updateRows = updateSql.split('\n');
for (const [name, path] of Object.entries(catalog.places)) {
  assert.ok(updateRows.some(line => line.includes(`'${name}'`) && line.includes(`'${path}'`)), name);
}
for (const [place, menu] of Object.entries(catalog.menus)) {
  for (const [name, path] of Object.entries(menu)) {
    const row = updateRows.find(line => line.includes(`'${path}'`));
    assert.ok(row?.includes(`'${place}'`) && row.includes(`'${name}'`), `${place} · ${name}`);
  }
}
for (const [name, path] of Object.entries(catalog.routes)) {
  assert.ok(updateRows.some(line => line.includes(`'${name}'`) && line.includes(`'${path}'`)), name);
}

const oldPlaceholder = /pendiente-[\w-]+\.svg|foto\s+pendiente/i;
for (const source of readdirSync(new URL('src/', frontend), { recursive: true, withFileTypes: true })) {
  if (!source.isFile() || !/\.(tsx?|css)$/.test(source.name)) continue;
  assert.ok(!oldPlaceholder.test(readFileSync(`${source.parentPath}/${source.name}`, 'utf8')), source.name);
}
assert.ok(!oldPlaceholder.test(credits), 'Los créditos todavía mencionan un marcador anterior.');

const paths = readdirSync(img).filter(file => file !== 'creditos.html');
const unique = new Set();
for (const file of paths) {
  assert.match(file, /^[a-z0-9-]+\.webp$/);
  const bytes = readFileSync(new URL(file, img));
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', file);
  const hash = createHash('sha256').update(bytes).digest('hex');
  assert.ok(!unique.has(hash), `Contenido de imagen duplicado: ${file}`);
  unique.add(hash);
  assert.equal(credits.split(`href="${file}"`).length, 2, `Crédito ausente o repetido: ${file}`);
}
for (const file of [...seed, 'respaldo-santuario.webp']) {
  assert.ok(paths.includes(file), `Falta public/img/${file}`);
}
console.log(`${seed.length} rutas únicas por archivo SQL. ${paths.length} WebP distintos con crédito.`);
