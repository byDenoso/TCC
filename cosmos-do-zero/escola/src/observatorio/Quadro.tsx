import type { CSSProperties } from 'react';
import { asset } from './assets';

export function Still({ n, alt, deferred = false }: { n: number; alt: string; deferred?: boolean }) {
  const slot = (n - 1) % 6;
  // Cada rolo tem duas colunas e três linhas. A janela 16:9 exclui as bordas.
  const style = {
    '--cx': slot % 2 ? '75%' : '25%',
    '--cy': ((Math.floor(slot / 2) + 0.5) * 100) / 3 + '%',
  } as CSSProperties;
  const media = asset('/luz/cena-' + Math.floor((n - 1) / 6) + '.webp');
  return (
    <img
      className="film-still"
      style={style}
      src={deferred ? undefined : media}
      data-defer={deferred ? media : undefined}
      alt={alt}
      loading="lazy"
      decoding="async"
      width={1254}
      height={1254}
    />
  );
}
