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
export function Sound({ en = false }: { en?: boolean }) {
  const ctx = useRef<AudioContext | null>(null),
    [on, toggle] = useState(false),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    const visibility = () => {
      if (document.hidden) {
        void ctx.current?.suspend();
        toggle(false);
      }
    };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      void ctx.current?.close();
    };
  }, []);
  const change = async () => {
    try {
      if (!ctx.current) {
        const context = new AudioContext();
        ctx.current = context;
        [110, 164.81, 220.34, 329.63].forEach((hz, i) => {
          const osc = context.createOscillator(),
            gain = context.createGain(),
            lfo = context.createOscillator(),
            depth = context.createGain();
          osc.frequency.value = hz;
          gain.gain.value = 0.016 / (i + 1);
          depth.gain.value = 0.012 / (i + 1);
          lfo.frequency.value = 0.035 + i * 0.017;
          lfo.connect(depth).connect(gain.gain);
          osc.connect(gain).connect(context.destination);
          lfo.start();
          osc.start();
        });
      }
      if (on) await ctx.current.suspend();
      else await ctx.current.resume();
      toggle(!on);
    } catch {
      setFailed(true);
    }
  };
  const label = en ? 'Ambient score' : 'Trilha ambiente';
  return (
    <button
      className="jr-sound"
      type="button"
      aria-label={label}
      title={en ? 'Original music' : 'Música original, criada para a viagem'}
      aria-pressed={on}
      onClick={change}
    >
      <Icon n={on ? 'sound' : 'quiet'} />
      {failed && <small>{en ? 'Unavailable' : 'Indisponível'}</small>}
    </button>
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
export function OrbitMap({ places }: { places: Destination[] }) {
  const scene = useScene(itinerary);
  const { stats, resume, recent } = useTravel(),
    [page, setPage] = useState(1);
  useEffect(() => {
    const follow = () => {
      const i = Number(location.hash.slice(1).replace(/^capitulo-/, ''));
      if (i >= 1 && i <= 10 && Number.isInteger(i)) {
        setPage(i);
        if (location.hash.startsWith('#capitulo-')) {
          requestAnimationFrame(() => document.getElementById('capitulo-' + i)?.scrollIntoView());
        }
      } else if (scene) setPage(itinerary[scene - 1].chapter);
      else if (recent) setPage(recent.ch);
    };
    follow();
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, [recent, scene]);
  const list = book.filter((s) => s.ch === page);
  return (
    <div className="jr-wrap jr-map">
      <div className="jr-between">
        <div>
          <p className="jr-eyebrow">Exploração livre</p>
          <h1>Mapa da viagem</h1>
          <p className="path-map-intro">
            {itinerary.length} aulas em 10 capítulos · 36 estações e 82 aprofundamentos
          </p>
        </div>
        <a
          className="jr-action"
          href={scene ? '/#aula-' + scene : resume && resume != '/mapa/' ? resume : '/#aula-1'}
        >
          {scene
            ? 'Continuar a viagem · ' + scene
            : resume && resume != '/mapa/'
              ? 'Continuar estudando'
              : 'Começar a viagem'}
          <Icon n="arrow" />
        </a>
      </div>
      <Shortcuts map />
      <nav className="chapter-rail" aria-label="Escolher capítulo">
        {chapters.map((title, i) => (
          <a key={title} href={'#' + (i + 1)} aria-current={page === i + 1 ? 'step' : undefined}>
            {title}
          </a>
        ))}
      </nav>
      <div className="jr-grid-map">
        <div className="jr-orbits">
          <svg viewBox="0 0 520 520" aria-hidden="true">
            <defs>
              <radialGradient id="sun">
                <stop stopColor="#fff" />
                <stop offset=".32" stopColor="#ffdf9e" />
                <stop offset=".4" stopColor="#ffb859" stopOpacity=".35" />
                <stop offset="1" stopColor="#e2b877" stopOpacity="0" />
              </radialGradient>
            </defs>
            {[111, 161, 211, 250].map((r) => (
              <circle
                key={r}
                cx="260"
                cy="260"
                r={r}
                fill="none"
                stroke="#a9cfed"
                strokeOpacity=".32"
                strokeDasharray={r === 250 ? '2 8' : undefined}
              />
            ))}
            <circle cx="260" cy="260" r="78" fill="url(#sun)" />
          </svg>
          {chapters.map((title, i) => {
            const r = [111, 161, 211][i === 9 ? 1 : i % 3] / 5.2,
              ang = (i * Math.PI) / 5 - Math.PI / 2;
            return (
              <a
                href={'#' + (i + 1)}
                key={title}
                style={{ left: 50 + r * Math.cos(ang) + '%', top: 50 + r * Math.sin(ang) + '%' }}
                aria-label={code(i + 1) + ' ' + title}
                aria-current={page === i + 1 ? 'step' : undefined}
              >
                {code(i + 1)}
              </a>
            );
          })}
        </div>
        <div className="jr-route">
          <p className="jr-eyebrow">Capítulo {code(page)} / 10</p>
          <h2>{chapters[page - 1]}</h2>
          {list.map((s, i) => (
            <a key={s.id} href={route(s.id)}>
              <small>
                {stats.discoveries.has('viagem-' + s.id) ? (
                  <span aria-label="Concluída">✓</span>
                ) : (
                  code(i + 1)
                )}
              </small>
              {s.name}
              <Icon n="arrow" />
            </a>
          ))}
          <div className="jr-between">
            <a href={'#' + (page === 1 ? 10 : page - 1)}>
              <Icon n="left" />
              Anterior
            </a>
            <a href={'#' + (page === 10 ? 1 : page + 1)}>
              Próximo
              <Icon n="right" />
            </a>
          </div>
          <p>
            {stats.discoveries.size} de {book.length} descobertas · {stats.done.size} de{' '}
            {itinerary.length - book.length} exercícios · <a href="/painel/">Meu espaço</a>
          </p>
        </div>
      </div>
      <h2 id="jornada">Jornada completa</h2>
      <p>
        Comece por uma pergunta. Nas estações, registre a descoberta. Nos aprofundamentos, conclua a leitura
        ou resolva o exercício. Os cálculos são opcionais.
      </p>
      <div className="jr-list">
        {chapters.map((name, i) => (
          <details id={'capitulo-' + (i + 1)} key={name} open={i + 1 === page}>
            <summary>
              <small>{code(i + 1)}</small>
              {name}
              <Icon n="down" />
            </summary>
            {places
              .filter((p) => p.chapter === i + 1)
              .map((p) => (
                <a
                  className={p.station ? 'path-map-stop' : 'path-map-extra'}
                  href={p.href}
                  key={p.key}
                  aria-current={p.href === resume ? 'step' : undefined}
                >
                  <span>{p.number}</span>
                  <span>
                    {p.question}
                    {completed(p, stats) && (
                      <small>
                        {' '}
                        ·{' '}
                        {p.station
                          ? 'Descoberta registrada'
                          : stats.done.has(p.key)
                            ? 'Exercício resolvido'
                            : 'Leitura concluída'}
                      </small>
                    )}
                  </span>
                  <Icon n="arrow" />
                </a>
              ))}
          </details>
        ))}
      </div>
      <div className="jr-links">
        <a href="/guia/">Guia visual · PT / EN</a>
        <a href="/escala/">Régua do Universo</a>
        <a href="/trilhas/">Buscar uma aula</a>
        <a href="/programa/">Aprofundamento com cálculos</a>
        <a href="/explorador/">Atlas interativo</a>
      </div>
    </div>
  );
}
