export type Id = string | number;
export type Decimal = string | number;

export interface Categoria {
  id: number;
  nombre: string;
  tipo: 'GASTRONOMIA' | 'TURISMO';
}

export interface Establecimiento {
  id: Id;
  propietario_id?: Id | null;
  categoria_id: number;
  nombre: string;
  descripcion: string | null;
  direccion: string;
  latitud?: Decimal;
  longitud?: Decimal;
  precio_promedio?: number | string;
  etiquetas?: string[];
  imagen_portada?: string | null;
  valoracion_prom?: Decimal | null;
}

export interface MenuPlato {
  id: Id;
  establecimiento_id: Id;
  nombre_plato: string;
  descripcion?: string | null;
  precio: Decimal;
  alergenos?: string | null;
  disponible: boolean;
  imagen_url?: string | null;
}
export type EstadoReserva = 'PENDIENTE' | 'CONFIRMADA' | 'CANCELADA' | 'COMPLETADA';

export interface Reserva {
  id: Id;
  establecimiento_id: Id;
  local?: string;
  cliente?: string;
  fecha_reserva: string;
  personas: number;
  estado: EstadoReserva;
}

export interface Usuario {
  id: Id;
  nombre: string;
  rol: 'CLIENTE' | 'PROPIETARIO' | 'ADMIN';
}

export interface Resena {
  id: Id;
  usuario_id: Id;
  calificacion: number;
  comentario: string | null;
  fecha: string;
  autor: string;
}

export interface Ruta {
  id: Id;
  nombre: string;
  descripcion: string | null;
  token_publico: string;
  es_publica?: boolean;
  total_paradas?: Id;
  imagen_portada?: string | null;
  categoria_id?: number | null;
  nombre_parada?: string | null;
}

export type Parada = Pick<Establecimiento, 'id' | 'nombre' | 'direccion' | 'latitud' | 'longitud' | 'categoria_id' | 'imagen_portada'> & {
  orden: number;
  nota: string | null;
};
