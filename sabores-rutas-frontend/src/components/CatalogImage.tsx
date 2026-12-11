import { useState } from 'react';

export function CatalogImage({ src, className, eager = false }: {
  src?: string | null; className?: string; eager?: boolean;
}) {
  const value = src?.trim();
  const image = value?.startsWith('img/') ? `/${value}` : value;
  const [failedImage, setFailedImage] = useState<string>();
  if (!image || image === failedImage) {
    return <div className={`catalog-image-pending ${className ?? ''}`}>
      {image ? 'Foto no disponible' : 'Foto pendiente'}
    </div>;
  }

  return <img src={image} className={className} alt={image.startsWith('/img/pendiente-') ? 'Foto pendiente' : ''}
    loading={eager ? 'eager' : 'lazy'} onError={() => setFailedImage(image)} />;
}
