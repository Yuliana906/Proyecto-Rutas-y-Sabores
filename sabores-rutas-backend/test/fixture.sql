-- Inicializar solo una base de datos temporal y vacía.
CREATE TYPE rol_usuario AS ENUM ('CLIENTE', 'PROPIETARIO', 'ADMIN');
CREATE TYPE tipo_categoria AS ENUM ('GASTRONOMIA', 'TURISMO');
CREATE TYPE estado_reserva AS ENUM ('PENDIENTE', 'CONFIRMADA', 'CANCELADA', 'COMPLETADA');

CREATE TABLE usuarios (
  id BIGSERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol rol_usuario NOT NULL DEFAULT 'CLIENTE',
  telefono VARCHAR(20),
  acepta_politica BOOLEAN NOT NULL DEFAULT FALSE,
  fecha_aceptacion TIMESTAMPTZ,
  fecha_registro TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE categorias (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL,
  tipo tipo_categoria NOT NULL,
  icono_url VARCHAR(255)
);
CREATE TABLE establecimientos (
  id BIGSERIAL PRIMARY KEY,
  propietario_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
  categoria_id INT NOT NULL REFERENCES categorias(id),
  nombre VARCHAR(150) NOT NULL,
  descripcion TEXT,
  direccion VARCHAR(255) NOT NULL,
  latitud NUMERIC(10,8) NOT NULL,
  longitud NUMERIC(11,8) NOT NULL,
  precio_promedio NUMERIC(10,2) DEFAULT 0,
  valoracion_prom NUMERIC(3,2) DEFAULT 0,
  imagen_portada VARCHAR(255)
);
CREATE TABLE menu_platos (
  id BIGSERIAL PRIMARY KEY,
  establecimiento_id BIGINT NOT NULL REFERENCES establecimientos(id) ON DELETE CASCADE,
  nombre_plato VARCHAR(100) NOT NULL,
  descripcion TEXT,
  precio NUMERIC(10,2) NOT NULL,
  disponible BOOLEAN NOT NULL DEFAULT TRUE,
  alergenos VARCHAR(255),
  imagen_url VARCHAR(255)
);
CREATE TABLE reservas (
  id BIGSERIAL PRIMARY KEY,
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  establecimiento_id BIGINT NOT NULL REFERENCES establecimientos(id) ON DELETE CASCADE,
  fecha_reserva TIMESTAMPTZ NOT NULL,
  personas INT NOT NULL DEFAULT 2 CHECK (personas >= 1),
  estado estado_reserva NOT NULL DEFAULT 'PENDIENTE'
);
CREATE TABLE resenas (
  id BIGSERIAL PRIMARY KEY,
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  establecimiento_id BIGINT NOT NULL REFERENCES establecimientos(id) ON DELETE CASCADE,
  calificacion SMALLINT NOT NULL CHECK (calificacion BETWEEN 1 AND 5),
  comentario TEXT,
  fecha TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (usuario_id, establecimiento_id)
);
CREATE TABLE rutas (
  id BIGSERIAL PRIMARY KEY,
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  nombre VARCHAR(120) NOT NULL,
  descripcion TEXT,
  imagen_portada VARCHAR(255) NULL,
  token_publico CHAR(36) NOT NULL UNIQUE,
  es_publica BOOLEAN NOT NULL DEFAULT FALSE,
  fecha_creacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE ruta_paradas (
  id BIGSERIAL PRIMARY KEY,
  ruta_id BIGINT NOT NULL REFERENCES rutas(id) ON DELETE CASCADE,
  establecimiento_id BIGINT NOT NULL REFERENCES establecimientos(id) ON DELETE CASCADE,
  orden INT NOT NULL,
  nota VARCHAR(255)
);
INSERT INTO categorias (nombre, tipo) VALUES ('Restaurante', 'GASTRONOMIA'), ('Mirador', 'TURISMO');
ALTER SEQUENCE establecimientos_id_seq RESTART WITH 9007199254740993;
