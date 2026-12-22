import { Shortcuts } from '../observatorio/Trilha';
import { useScene } from '../observatorio/memoria';
import { useEffect, useRef, useState } from 'react';
import { useStudent } from '../lib/student';
import { summarize } from '../lib/records';
import { book, chapters, code, findStop, route } from './book';
import { byKey, completed, itinerary, resumePlace } from './bridges';
import type { Destination } from './thread';
const paths = {
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM16 8l-3 5-5 3 3-5z',
  play: 'M7 4v16l13-8z',
  pause: 'M8 5v14M16 5v14',
  reset: 'M4 11a8 8 0 1 1 1.7 6M4 5v6h6',
  back: 'M6 5v14m12-13-9 6 9 6z',
  next: 'M18 5v14M6 6l9 6-9 6z',
  full: 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
  small: 'M9 4v5H4m11-5v5h5M4 15h5v5m6 0v-5h5',
  sound: 'M2 10v4m4-7v10m4-14v18m4-15v12m4-10v8m4-6v4',
  quiet: 'M3 11v2m4-5v8m4-11v14m5-10 6 6m0-6-6 6',
  bookmark: 'M6 3h12v18l-6-4-6 4Z',
  pin: 'M5 4h14v11H5zM9 20h6M12 15v5',
  check: 'M4 12l5 5 11-11',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  down: 'M5 9l7 7 7-7',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  note: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4',
  close: 'M5 5l14 14M19 5 5 19',
};
export function Icon({ n }: { n: keyof typeof paths }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[n]} />
    </svg>
  );
}
export function useTravel() {
  const student = useStudent(),
    stats = summarize(student.entries),
    current = byKey.get(stats.latest),
    target = resumePlace(stats),
    recent = findStop(target?.group ?? current?.group ?? ''),
    resume = target?.href ?? (current ? '/mapa/' : '');
  const visualNext =
    current?.station && stats.discoveries.has(current.key)
      ? book
          .slice(book.findIndex((x) => x.id === current.group) + 1)
          .find((s) => !stats.discoveries.has('viagem-' + s.id))
      : undefined;
  return { student, stats, resume, recent, visualNext };
}
export function Invitation({ en, film = false }: { en: boolean; film?: boolean }) {
  const { resume, visualNext } = useTravel();
  return (
    <div className="jr-invite">
      {!film && (
        <a className="jr-action" href={resume || route(book[0].id)}>
          {resume
            ? en
              ? 'Continue (PT)'
              : 'Continuar de onde parei'
            : en
              ? 'Start the journey (PT)'
              : 'Começar a viagem'}
          <Icon n="arrow" />
        </a>
      )}
      <a className="jr-free" href="/mapa/">
        <Icon n="compass" />
        {en ? 'Explore freely (PT)' : 'Explorar livremente'}
      </a>
      {visualNext && !film && (
        <a className="jr-start" href={route(visualNext.id)}>
          {en ? 'Next station (PT)' : 'Só estações'} · {visualNext.name}
        </a>
      )}
      {resume && !film && (
        <a className="jr-start" href={route(book[0].id)}>
          {en ? 'Start over (PT)' : 'Começar a viagem'}
        </a>
      )}
    </div>
  );
}
export const special = [
  ['endereco', 'A escala do Universo', '/atlas/terra.webp', 'Scale of the Universe'],
  ['calendario', 'O calendário cósmico', '/atlas/m31.webp', 'Cosmic calendar'],
  ['foton', 'A viagem de um fóton', '/museu/fotografias/planck-cmb-mapa.webp', 'Journey of a photon'],
  ['universo', 'Construa um Universo', '/museu/teia-cosmica-thumb.webp', 'Build a universe'],
  ['estrela', 'A vida de uma estrela', '/imagens/mini/estrela-440.webp', 'Life of a star'],
  ['janelas', 'O céu que não vemos', '/caranguejo/optical.jpg', 'Invisible skies'],
];
export function Highlights({ en }: { en: boolean }) {
  const rail = useRef<HTMLDivElement>(null);
  function turn(sign: number) {
    const el = rail.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth,
      position = el.scrollLeft;
    el.scrollTo({
      left:
        sign > 0 && position >= max - 6
          ? 0
          : sign < 0 && position <= 6
            ? max
            : position + sign * (el.firstElementChild!.clientWidth + 20),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }
  return (
    <section className="jr-feature">
      <div className="jr-between">
        <h2>{en ? 'Featured experiences' : 'Experiências em destaque'}</h2>
        <div>
          <button
            onClick={() => turn(-1)}
            aria-label={en ? 'Previous experiences' : 'Experiências anteriores'}
          >
            <Icon n="left" />
          </button>
          <button onClick={() => turn(1)} aria-label={en ? 'Next experiences' : 'Próximas experiências'}>
            <Icon n="right" />
          </button>
        </div>
      </div>
      <div className="jr-film" ref={rail}>
        {special.map(([id, name, img, eng], i) => (
          <a href={route(id)} key={id}>
            <img alt="" loading="lazy" src={img} />
            <small>
              {code(i + 1)} {en ? '· PT' : ''}
            </small>
            <strong>
              {en ? eng : name}
              <Icon n="arrow" />
            </strong>
          </a>
        ))}
      </div>
    </section>
  );
}
