import type { CSSProperties } from 'react';
import { asset } from './assets';

export function Still({
  n,
  alt,
  deferred = false,
  small = false,
}: {
  n: number;
  alt: string;
  deferred?: boolean;
  small?: boolean;
}) {
  const slot = (n - 1) % 6;
  // Cada rolo tem duas colunas e três linhas. A janela 16:9 exclui as bordas.
  const style = {
    '--cx': slot % 2 ? '75%' : '25%',
    '--cy': ((Math.floor(slot / 2) + 0.5) * 100) / 3 + '%',
  } as CSSProperties;
  const media = asset((small ? '/luz/mini-' : '/luz/cena-') + Math.floor((n - 1) / 6) + '.webp');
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

// A ilustração da aula em tamanho de lista.
export function Thumb({ n }: { n: number }) {
  return (
    <i className="nx-thumb" aria-hidden="true">
      <Still small n={n} alt="" />
    </i>
  );
}

// A mesma ilustração em um quadro largo, para cartões.
export function Picture({ n, src }: { n?: number; src?: string }) {
  return (
    <span className="nx-pic" aria-hidden="true">
      {n ? <Still n={n} alt="" /> : <img src={src && asset(src)} alt="" loading="lazy" decoding="async" />}
    </span>
  );
}
