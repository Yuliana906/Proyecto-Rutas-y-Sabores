const { Pool } = require('pg');

const requeridas = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const faltantes = requeridas.filter((k) => !process.env[k]);
if (faltantes.length) {
  console.error(`❌ Faltan variables en el .env: ${faltantes.join(', ')}`);
}

// ---------- Pool de conexión a Supabase (PostgreSQL) ----------
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 5432,
  ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
  connectionTimeoutMillis: 10000
});

pool.on('error', (err) => {
  console.error('Error inesperado en PostgreSQL:', err.message);
});

// ---------- Prueba de conexión al arrancar ----------
pool
  .query('SELECT current_user')
  .then((r) => console.log(`✅ Conectado a PostgreSQL como: ${r.rows[0].current_user}`))
  .catch((err) => console.error(`❌ No se pudo conectar a PostgreSQL: ${err.message}`));

module.exports = pool;
