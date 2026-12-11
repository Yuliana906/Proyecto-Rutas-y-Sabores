import { useState } from 'react';

const fallbackImage = '/img/respaldo-santuario.webp';

export function CatalogImage({ src, catalogSrc, className = '' }: {
  src?: string | null;
  catalogSrc?: string;
  className?: string;
}) {
  const value = src?.trim();
  const image = value?.startsWith('img/') ? `/${value}` : value;
  const sources = [...new Set([image, catalogSrc, fallbackImage].filter((path): path is string => Boolean(path)))];
  return <CatalogPhoto key={sources.join('\n')} sources={sources} className={className} />;
}

function CatalogPhoto({ sources, className }: { sources: string[]; className: string }) {
  const [index, setIndex] = useState(0);
  const displayImage = sources[index];

  return <div className={`catalog-image ${className}`}>
    {displayImage && <img src={displayImage} alt="" loading="lazy" decoding="async"
      onError={() => {
        if (import.meta.env.DEV) console.warn('[CatalogImage] Error al cargar la imagen:', displayImage);
        setIndex(index + 1);
      }} />}
    {displayImage?.startsWith('/img/ilustrativa-') && <span className="image-credit-badge">Ilustrativa</span>}
  </div>;
}
