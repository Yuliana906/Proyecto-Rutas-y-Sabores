const pool = require('../config/db');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

async function guardarConValoracion(establecimientoId, guardar) {
  const connection = await pool.connect();
  try {
    await connection.query('BEGIN');
    // Serializa las escrituras y el recálculo para el mismo establecimiento.
    const local = await connection.query(
      'SELECT id FROM establecimientos WHERE id = $1 FOR NO KEY UPDATE',
      [establecimientoId],
    );
    if (!local.rowCount) throw new AppError('Establecimiento no encontrado', 404);
    const result = await guardar(connection);
    await connection.query(
      `UPDATE establecimientos SET valoracion_prom = COALESCE(
         (SELECT ROUND(AVG(calificacion), 2) FROM resenas WHERE establecimiento_id = $1), 0
       ) WHERE id = $1`,
      [establecimientoId],
    );
    await connection.query('COMMIT');
    return result;
  } catch (error) {
    await connection.query('ROLLBACK');
    throw error;
  } finally {
    connection.release();
  }
}

const crearResena = async (req, res) => {
  const { establecimiento_id, calificacion, comentario } = req.body;
  const visita = await pool.query(
    `SELECT id FROM reservas
     WHERE usuario_id = $1 AND establecimiento_id = $2 AND estado = 'COMPLETADA' LIMIT 1`,
    [req.user.id, establecimiento_id],
  );
  if (!visita.rowCount) throw new AppError('Solo puedes reseñar locales que visitaste', 403);

  const result = await guardarConValoracion(establecimiento_id, async (connection) => {
    const insert = await connection.query(
      `INSERT INTO resenas (usuario_id, establecimiento_id, calificacion, comentario)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (usuario_id, establecimiento_id) DO NOTHING RETURNING id`,
      [req.user.id, establecimiento_id, calificacion, comentario || null],
    );
    if (!insert.rowCount) throw new AppError('Ya reseñaste este local', 409);
    return insert;
  });
  res.status(201).json({ status: 'success', message: 'Reseña publicada', id: result.rows[0].id });
};

async function establecimientoDeResena(id, usuarioId) {
  const result = await pool.query(
    'SELECT establecimiento_id FROM resenas WHERE id = $1 AND usuario_id = $2',
    [id, usuarioId],
  );
  if (!result.rowCount) throw new AppError('Reseña no encontrada', 404);
  return result.rows[0].establecimiento_id;
}

const editarResena = async (req, res) => {
  const { id } = req.params;
  const { calificacion, comentario } = req.body;
  const establecimientoId = await establecimientoDeResena(id, req.user.id);
  await guardarConValoracion(establecimientoId, async (connection) => {
    const result = await connection.query(
      'UPDATE resenas SET calificacion = $1, comentario = $2 WHERE id = $3 AND usuario_id = $4',
      [calificacion, comentario || null, id, req.user.id],
    );
    if (!result.rowCount) throw new AppError('Reseña no encontrada', 404);
  });
  res.json({ status: 'success', message: 'Reseña actualizada' });
};

const borrarResena = async (req, res) => {
  const { id } = req.params;
  const establecimientoId = await establecimientoDeResena(id, req.user.id);
  await guardarConValoracion(establecimientoId, async (connection) => {
    const result = await connection.query(
      'DELETE FROM resenas WHERE id = $1 AND usuario_id = $2',
      [id, req.user.id],
    );
    if (!result.rowCount) throw new AppError('Reseña no encontrada', 404);
  });
  res.json({ status: 'success', message: 'Reseña eliminada' });
};

const getResenas = async (req, res) => {
  const result = await pool.query(
    `SELECT r.id, r.usuario_id, r.calificacion, r.comentario, r.fecha, u.nombre AS autor
     FROM resenas r JOIN usuarios u ON u.id = r.usuario_id
     WHERE r.establecimiento_id = $1 ORDER BY r.fecha DESC`,
    [req.params.id],
  );
  res.json({ status: 'success', data: result.rows });
};

module.exports = {
  crearResena: catchAsync(crearResena),
  editarResena: catchAsync(editarResena),
  borrarResena: catchAsync(borrarResena),
  getResenas: catchAsync(getResenas),
};
