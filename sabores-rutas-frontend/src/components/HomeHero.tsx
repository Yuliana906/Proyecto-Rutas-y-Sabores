import { ArrowRight, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HomeHero() {
  return <section className="home-hero" aria-labelledby="inicio-titulo">
    <div className="home-hero-copy">
      <h1 id="inicio-titulo">Ruta gastronómica y cultural</h1>
      <p>Descubre los mejores cafés de origen, gastronomía tradicional y paisajes inolvidables al pie del Parque Nacional Natural Tatamá.</p>
      <div className="home-hero-actions">
        <Link to="/#lugares" className="button home-primary">Explorar lugares <ArrowRight aria-hidden="true" size={19} /></Link>
        <Link to="/reservas" className="button home-outline"><CalendarDays aria-hidden="true" size={19} /> Reservar ahora</Link>
      </div>
    </div>
    <img className="home-hero-photo" src="/img/calle-real-santuario.webp"
      alt="Balcones de la Calle Real y torre de la iglesia de Santuario, Risaralda"
      width={1200} height={900} fetchPriority="high" />
  </section>;
}
