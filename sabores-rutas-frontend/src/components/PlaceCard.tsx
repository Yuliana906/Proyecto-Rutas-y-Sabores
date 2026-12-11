import { Link } from 'react-router-dom';
import type { Establecimiento } from '../types';

import { CatalogImage } from './CatalogImage';
import { placeImage } from '../services/catalogImages';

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
        <CatalogImage src={place.imagen_portada} catalogSrc={placeImage(place.nombre)} className="card-img" />
        <span className="price-badge">{formatoPrecio}</span>
      </div>

      <div className="card-content">
        <h3 className="card-title">{place.nombre}</h3>
        <p className="card-desc">{place.descripcion}</p>

        <div className="card-footer">
          <div className="address-tag">
            <span>{place.direccion}</span>
          </div>
          <Link className="button secondary" to={`/establecimientos/${place.id}`}>Ver lugar</Link>
        </div>
      </div>
    </article>
  );
};
