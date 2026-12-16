import { ArrowRight, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';
import PlanFinder from './PlanFinder';

export default function HomeHero() {
  return <section className="home-hero" aria-labelledby="inicio-titulo">
    <img className="home-hero-photo" src="/img/portada-santuario.png"
      alt="Montañas y una taza de café con la inscripción Santuario, Risaralda"
      width={2172} height={724} fetchPriority="high" />
    <h1 id="inicio-titulo">Ruta<br />gastronómica<br />y cultural</h1>
    <div className="home-hero-actions">
      <Link to="/#lugares" className="button"><ArrowRight aria-hidden="true" /> Explorar lugares</Link>
      <Link to="/reservas" className="button"><CalendarDays aria-hidden="true" /> Reservar ahora</Link>
      <PlanFinder />
    </div>
  </section>;
}
