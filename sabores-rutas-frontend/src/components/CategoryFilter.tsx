import type { Categoria } from '../types';
import { Coffee, Compass, Croissant, Landmark, LayoutGrid, Mountain, Trees, Utensils } from 'lucide-react';

interface CategoryFilterProps {
  categorias: Categoria[];
  categoriaSeleccionada: number | null;
  onSelectCategoria: (id: number | null) => void;
  showIcons?: boolean;
}

const icons = { café: Coffee, restaurante: Utensils, panadería: Croissant, mirador: Mountain, 'sitio histórico': Landmark, naturaleza: Trees };

const getCategoryIcon = (nombre: string) => {
  const name = (nombre || '').toLowerCase();
  if (name.includes('café') || name.includes('cafe')) return '☕';
  if (name.includes('restaurante')) return '🍽️';
  if (name.includes('panadería') || name.includes('panaderia')) return '🥐';
  if (name.includes('mirador')) return '🌄';
  if (name.includes('histórico') || name.includes('cultural') || name.includes('plaza')) return '🏛️';
  return '🏷️';
};

export const CategoryFilter = ({
  categorias,
  categoriaSeleccionada,
  onSelectCategoria,
  showIcons = false,
}: CategoryFilterProps) => {
  return (
    <div className="category-filter" role="group" aria-label="Categorías">
      <button
        type="button"
        className={showIcons ? 'filter-btn secondary' : `filter-btn ${categoriaSeleccionada === null ? 'active' : ''}`}
        aria-pressed={categoriaSeleccionada === null}
        onClick={() => onSelectCategoria(null)}
      >
        {showIcons ? <><LayoutGrid size={17} aria-hidden="true" /> Todos los lugares</> : '? Todos los Lugares'}
      </button>

      {categorias.map((cat) => {
        const Icon = icons[cat.nombre.trim().toLowerCase() as keyof typeof icons] ?? Compass;
        return (
        <button
          key={cat.id}
          type="button"
          className={showIcons ? 'filter-btn secondary' : `filter-btn ${categoriaSeleccionada === cat.id ? 'active' : ''}`}
          aria-pressed={categoriaSeleccionada === cat.id}
          onClick={() => onSelectCategoria(cat.id)}
        >
          {showIcons ? <Icon size={17} aria-hidden="true" /> : <span>{getCategoryIcon(cat.nombre)}</span>} <span>{cat.nombre}</span>
        </button>
        );
      })}
    </div>
  );
};
