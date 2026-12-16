import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Establecimiento } from '../types';

import { CatalogImage } from './CatalogImage';
import { placeImage } from '../services/catalogImages';

interface PlaceCardProps {
  place: Establecimiento;
  priceReference?: boolean;
  variant?: 'plan';
}

export const PlaceCard = ({ place, priceReference = false, variant }: PlaceCardProps) => {

  const formatoPrecio = place.precio_promedio
    ? `$${Number(place.precio_promedio).toLocaleString('es-CO')}`
    : 'Variado';

  const price = priceReference && !(Number(place.precio_promedio) > 0) ? 'Precio sin confirmar' : formatoPrecio;
  const detailUrl = `/establecimientos/${place.id}`;

  return (
    <article className="place-card">
      <div className="card-thumb">
        <CatalogImage src={place.imagen_portada} catalogSrc={placeImage(place.nombre)} className="card-img" />
        {variant !== 'plan' && <span className="price-badge">{price}</span>}
      </div>

      <div className="card-content">
        <h3 className="card-title">{place.nombre}</h3>
        <p className="card-desc">{place.descripcion}</p>

        <div className="card-footer">
          {variant === 'plan' ? <>
            <Link className="plan-result-link" to={detailUrl}>Ver lugar <ArrowRight size={16} aria-hidden="true" /></Link>
            {priceReference && <span className="plan-result-price">{price}</span>}
          </> : <>
            <div className="address-tag">
              <span>{place.direccion}</span>
            </div>
            <Link className="button secondary" to={detailUrl}>Ver lugar</Link>
          </>}
        </div>
      </div>
    </article>
  );
};
