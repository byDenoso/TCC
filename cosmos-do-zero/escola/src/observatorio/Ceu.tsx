import { saved } from './Trilha';
import { useEffect, useState, useRef } from 'react';
import { asset } from './assets';
const art = [
  ['iss-sunrise', 'Terra em órbita · NASA'],
  ['solar-system', 'Sistema Solar · ilustração'],
  ['carina-cosmic-cliffs', 'Carina · Webb'],
  ['hero-eclipse', 'Eclipse · ilustração'],
  ['solar-system-880', 'Disco em formação · ilustração'],
  ['galaxies', 'Encontro de galáxias · ilustração'],
  ['primordial-880', 'Plasma primordial · ilustração'],
  ['dark-matter', 'Halo de matéria escura · ilustração'],
  ['webb-deep-field', 'Campo profundo · Webb'],
  ['hubble-lens', 'Lente gravitacional · Hubble'],
];
const intro = [
  'Da sua janela ao espaço',
  'A Terra como régua',
  'O que a luz carrega',
  'Uma queda sem fim',
  'A origem dos elementos',
  'O caminho do Sol',
  'Antes das estrelas',
  'As pistas da gravidade',
  'O olhar de quem pesquisa',
  'Perguntas em aberto',
];
export function Banner({ i, name }: { i: number; name: string }) {
  const [file, legend] = art[i];
  return (
    <div className="chapter-scene">
      <img loading="lazy" decoding="async" src={asset('/luz/' + file + '.webp')} alt="" />
      <div>
        <span className="kicker">{intro[i]}</span>
        <h2>{name}</h2>
      </div>
      <small>{legend}</small>
    </div>
  );
}
export function Ocular() {
  const ref = useRef<HTMLDivElement>(null);
  const [infra, setInfra] = useState(true);
  const [paused, pause] = useState(false);
  useEffect(() => {
    const el = ref.current!,
      win = el.closest('.ex-hero') as HTMLElement;
    let px = innerWidth < 800 ? 0.54 : 0.35,
      py = innerWidth < 800 ? 0.55 : 0.36;
    function place() {
      const w = el.clientWidth,
        h = el.clientHeight,
        d = el.firstElementChild!.clientWidth;
      const x = d / 2 + (w - d) * px,
        y = d / 2 + (h - d) * py;
      el.style.setProperty('--left', x + 'px');
      el.style.setProperty('--above', y + 'px');
      const pt = win.querySelector('img')!.getBoundingClientRect(),
        bounds = el.getBoundingClientRect();
      const scale = Math.max(pt.width / 1920, pt.height / 1303);
      const cx = (bounds.left - pt.left + x - pt.width / 2) / scale;
      const cy = (bounds.top - pt.top + y - pt.height / 2) / scale;
      const mag = scale * (pt.width < 760 ? 2.25 : 1.64);
      el.style.setProperty('--diameter', 1920 * mag + 'px');
      el.style.setProperty('--pos', d / 2 - mag * (960 + cx) + 'px ' + (d / 2 - mag * (651.5 + cy)) + 'px');
    }
    const ro = new ResizeObserver(place);
    ro.observe(el);
    place();
    el.onpointerdown = el.onpointermove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && !e.buttons) return;
      const r = el.getBoundingClientRect();
      px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      py = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      place();
    };
    el.onkeydown = (e) => {
      if (!e.key.startsWith('Arrow')) return;
      e.preventDefault();
      px = Math.max(0, Math.min(1, px + (e.key === 'ArrowRight' ? 0.12 : e.key === 'ArrowLeft' ? -0.12 : 0)));
      py = Math.max(0, Math.min(1, py + (e.key === 'ArrowDown' ? 0.12 : e.key === 'ArrowUp' ? -0.12 : 0)));
      place();
    };
    return () => ro.disconnect();
  }, []);
  return (
    <>
      <div
        className="finder"
        ref={ref}
        tabIndex={0}
        role="group"
        aria-label="Lente de Órion. Mova com as setas ou arraste e alterne entre faixas do infravermelho."
      >
        <div
          className="oculus"
          style={{
            backgroundImage:
              'url(' + asset(infra ? '/atlas/orion-short.webp' : '/atlas/orion-long.webp') + ')',
          }}
        >
          <div className="ticks" />
          <b />
          <i />
        </div>
      </div>
      <div className="scope-caption">
        <div>Arraste a lente em Órion</div>
        <button aria-pressed={infra} onClick={() => setInfra(true)}>
          Ondas curtas
        </button>
        <button aria-pressed={!infra} onClick={() => setInfra(false)}>
          Ondas longas
        </button>
      </div>
      <button
        type="button"
        className="pause-drift"
        aria-label={paused ? 'Retomar movimento do céu' : 'Pausar movimento do céu'}
        onClick={(e) => {
          e.currentTarget.closest('section')!.classList.toggle('still', !paused);
          pause(!paused);
        }}
      >
        {paused ? '▶' : 'II'}
      </button>
    </>
  );
}
export function Find({
  lessons,
  chapters,
}: {
  lessons: { number: number; copy: string[]; chapter: number }[];
  chapters: string[];
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  const [search, set] = useState('');
  const [tab, choose] = useState('Capítulos');
  const [pins, read] = useState<number[]>([]);
  const [show, opened] = useState(false);
  const clean = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  const list = search.trim()
    ? lessons
        .filter((l) => clean(l.copy.join(' ')).includes(clean(search.trim())))
        .map((l) => [l.copy[0], '#aula-' + l.number])
    : tab === 'Salvas'
      ? lessons.filter((l) => pins.includes(l.number)).map((l) => [l.copy[0], '#aula-' + l.number])
      : tab === 'Aulas'
        ? lessons.map((l) => [l.copy[0], '#aula-' + l.number])
        : chapters.map((c, i) => [c, '#capitulo-' + (i + 1)]);
  useEffect(() => {
    const close = (e: Event) => {
      if (!menu.current?.contains(e.target as Node) && menu.current) menu.current.open = false;
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);
  return (
    <details
      ref={menu}
      onToggle={(e) => {
        read(saved());
        opened(e.currentTarget.open);
        if (!e.currentTarget.open) {
          set('');
          choose('Capítulos');
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          menu.current!.open = false;
          menu.current!.querySelector('summary')!.focus();
        }
      }}
    >
      <summary>Capítulos</summary>
      <div className="catalog">
        <input
          type="search"
          placeholder="Busque Lua, GPS, galáxia…"
          aria-label="Buscar uma aula"
          value={search}
          onChange={(e) => set(e.target.value)}
        />
        <section className="tabs">
          {['Capítulos', 'Aulas', 'Salvas'].map((k) => (
            <button
              type="button"
              key={k}
              aria-pressed={!search && tab === k}
              onClick={() => {
                choose(k);
                set('');
              }}
            >
              {k}
            </button>
          ))}
        </section>
        {show &&
          (list.length ? (
            list.map(([title, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => {
                  menu.current!.open = false;
                  set('');
                }}
              >
                {href.startsWith('#capitulo') && (
                  <img
                    loading="lazy"
                    alt=""
                    src={asset('/luz/' + art[Number(href.slice(10)) - 1][0] + '.webp')}
                  />
                )}
                {title}
              </a>
            ))
          ) : (
            <p>
              {!search && tab === 'Salvas'
                ? 'Use o marcador no rodapé da aula para guardar aqui.'
                : 'Nenhuma aula encontrada.'}
            </p>
          ))}
        {show && !search && (
          <button
            className="random"
            onClick={() => {
              menu.current!.open = false;
              location.hash = 'aula-' + (1 + Math.floor(Math.random() * lessons.length));
            }}
          >
            Me surpreenda →
          </button>
        )}
      </div>
    </details>
  );
}
