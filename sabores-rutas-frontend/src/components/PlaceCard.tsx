import type { Establecimiento } from '../types';

import { CatalogImage } from './CatalogImage';

interface PlaceCardProps {
  place: Establecimiento;
}

export const PlaceCard = ({ place }: PlaceCardProps) => {

  const formatoPrecio = place.precio_promedio
    ? `$${Number(place.precio_promedio).toLocaleString('es-CO')}`
    : 'Variado';

  return (
    <article className="place-card">
      <div className="card-thumb">
        <CatalogImage src={place.imagen_portada} className="card-img" />
        <span className="price-badge">{formatoPrecio}</span>
      </div>

      <div className="card-content">
        <h3 className="card-title">{place.nombre}</h3>
        <p className="card-desc">{place.descripcion}</p>

        <div className="card-footer">
          <div className="address-tag">
            <span>📍</span>
            <span>{place.direccion}</span>
          </div>
          <a href={`/establecimientos/${place.id}`}>Ver lugar</a>
        </div>
      </div>
    </article>
  );
};
