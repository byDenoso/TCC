import { mysteries, routeFor } from './misterios';
import { Still } from './Quadro';
import { keep, read } from './memoria';
import { bridge, terms, score } from './busca';
import { saved } from './Trilha';
import { useEffect, useState, useRef } from 'react';
import { asset } from './assets';
const art = [1, 7, 15, 26, 47, 56, 75, 79, 89, 117];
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
export function Banner({ i, name, count }: { i: number; name: string; count: number }) {
  return (
    <div className="chapter-scene">
      <div className="chapter-frame">
        <Still deferred n={art[i]} alt="" />
      </div>
      <div>
        <span className="kicker">{intro[i]}</span>
        <h2>{name}</h2>
        <a className="open-chapter" href={'#capitulo-' + (i + 1)} aria-label={'Abrir ' + name}>
          Abrir · {count} aulas
        </a>
        <p className="opening-line">
          {
            [
              'Encontre seu país. Depois, embarque num trem com uma chave na mão.',
              'Até onde dá para medir com uma régua feita de luz?',
              'Uma estrela manda uma mensagem. Ela está escondida nas cores.',
              'Jogue algo para a frente. Com impulso suficiente, a queda pode durar anos.',
              'Para descobrir de onde vieram os seus átomos, entre numa estrela.',
              'O Sol leva a gente numa viagem que dura milhões de anos.',
              'Volte até a época em que a luz mal conseguia atravessar o espaço.',
              'Quanta matéria falta na conta de uma galáxia?',
              'Estique o braço e feche um olho. Seu dedo vai ajudar a medir o céu.',
              'Um pontinho some na luz de uma estrela. É outro mundo ou um truque da câmera?',
            ][i]
          }
        </p>
        <a className="feature-link" href={'#aula-' + [1, 9, 22, 37, 50, 56, 75, 79, 91, 117][i]}>
          {
            [
              'Encontrar o Brasil',
              'Seguir o último clarão',
              'Ver através da poeira',
              'Dobrar a luz',
              'Explorar um buraco negro',
              'Cruzar duas galáxias',
              'Criar um eclipse',
              'Revelar matéria invisível',
              'Medir com os olhos',
              'Procurar um planeta',
            ][i]
          }{' '}
          →
        </a>
      </div>
      <small>Ilustração artística · Cosmos do Zero</small>
    </div>
  );
}
export function Ocular() {
  const [seen, see] = useState(false);
  const [near, load] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [infra, setInfra] = useState(true);
  const [paused, pause] = useState(false);
  useEffect(() => {
    const el = ref.current!,
      win = el.closest('.ex-hero') as HTMLElement;
    // Coordenadas no par de imagens registrado do Webb. A aula 22 usa a mesma referência.
    const home = innerWidth <= 800 ? [875, 286] : [1305, 446];
    const remembered = read<number[]>('cosmos:orion', home);
    let [sx, sy] = remembered.length === 2 ? remembered : home;
    const target = document.querySelector<HTMLElement>('#aula-22 .ex-window')!;
    const clamp = (u: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, u));
    function place(localX?: number, localY?: number) {
      const w = el.clientWidth,
        h = el.clientHeight,
        d = el.firstElementChild!.clientWidth;
      const bounds = el.getBoundingClientRect(),
        pt = win.getBoundingClientRect();
      const scale = Math.max(pt.width / 1920, pt.height / 1303);
      const ox = pt.left + pt.width / 2 - bounds.left,
        oy = pt.top + pt.height / 2 - bounds.top;
      const x = clamp(localX ?? ox + (sx - 960) * scale, d / 2, w - d / 2);
      const y = clamp(localY ?? oy + (sy - 651.5) * scale, d / 2, h - d / 2);
      if (localX !== undefined) {
        sx = clamp(960 + (x - ox) / scale, 32, 1888);
        sy = clamp(651.5 + (y - oy) / scale, 146, 1157);
      }
      el.style.setProperty('--left', x + 'px');
      el.style.setProperty('--above', y + 'px');
      const mag = scale * (pt.width < 760 ? 2.25 : 1.64);
      el.style.setProperty('--diameter', 1920 * mag + 'px');
      el.style.setProperty('--pos', d / 2 - mag * sx + 'px ' + (d / 2 - mag * sy) + 'px');
      // A comparação ocupa um quadro 16:9 centralizado na imagem de 1920 × 1303.
      target.style.setProperty('--ox', (100 * sx) / 1920 + '%');
      target.style.setProperty('--oy', (100 * (sy - 111.5)) / 1080 + '%');
    }
    const ro = new ResizeObserver(() => place());
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          load(true);
          io.disconnect();
        }
      },
      { rootMargin: '-4px 0px' },
    );
    io.observe(win);
    ro.observe(el);
    place();
    const save = () => keep('cosmos:orion', [sx, sy]);
    el.onpointerdown = el.onpointermove = (e: PointerEvent) => {
      if (!e.buttons) return;
      const r = el.getBoundingClientRect();
      place(e.clientX - r.left, e.clientY - r.top);
    };
    el.onpointerup = el.onpointercancel = save;
    el.onkeydown = (e) => {
      if (!e.key.startsWith('Arrow')) return;
      e.preventDefault();
      const x = parseFloat(el.style.getPropertyValue('--left')),
        y = parseFloat(el.style.getPropertyValue('--above'));
      place(
        x + (e.key === 'ArrowLeft' ? -16 : e.key === 'ArrowRight' ? 16 : 0),
        y + (e.key === 'ArrowUp' ? -16 : e.key === 'ArrowDown' ? 16 : 0),
      );
      save();
    };
    return () => {
      ro.disconnect();
      io.disconnect();
    };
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
            backgroundImage: near
              ? 'url(' + asset(infra ? '/atlas/orion-short.webp' : '/atlas/orion-long.webp') + ')'
              : undefined,
          }}
        >
          <div className="ticks" />
          <span className="sight" />
          <b />
          <i />
        </div>
      </div>
      <div className="scope-caption">
        <div role="status">
          {seen
            ? infra
              ? 'Que pontos reapareceram?'
              : 'A poeira ficou mais visível?'
            : 'Troque a luz e olhe dentro do círculo.'}
        </div>
        <button
          aria-pressed={infra}
          onClick={() => {
            if (!infra) see(true);
            setInfra(true);
          }}
        >
          Ondas curtas
        </button>
        <button
          aria-pressed={!infra}
          onClick={() => {
            see(true);
            setInfra(false);
          }}
        >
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
  lessons: { number: number; copy: string[]; chapter: number; question: string; invite: string }[];
  chapters: string[];
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  const [search, set] = useState('');
  const [tab, choose] = useState('Capítulos');
  const [pins, read] = useState<number[]>([]);
  const [show, opened] = useState(false);
  const q = terms(search);
  const list = search.trim()
    ? lessons
        .map((l) => ({ l, rank: score(l.number, [...l.copy, l.invite, l.question], q) }))
        .filter((r) => r.rank > 0)
        .sort((a, b) => b.rank - a.rank)
        .map(({ l }) => [l.copy[0], '#aula-' + l.number])
    : tab === 'Salvas'
      ? lessons.filter((l) => pins.includes(l.number)).map((l) => [l.copy[0], '#aula-' + l.number])
      : tab === 'Aulas'
        ? lessons.map((l) => [l.copy[0], '#aula-' + l.number])
        : chapters.map((c, i) => [c, '#capitulo-' + (i + 1)]);
  const exact = search.trim() && lessons.find((l) => l.copy[0].toLowerCase() === search.trim().toLowerCase());
  const lead = exact ? undefined : bridge(search);
  if (lead || exact) {
    const n = exact ? exact.number : lead![1];
    const href = '#aula-' + n;
    const idx = list.findIndex(([, link]) => link === href);
    if (idx >= 0) list.splice(idx, 1);
    list.unshift([lessons[n - 1].copy[0], href]);
  }
  const match =
    search.trim() && !exact
      ? mysteries.findIndex((m) => m.title.toLowerCase() === search.trim().toLowerCase())
      : -1;
  const route =
    match >= 0
      ? match
      : !exact && lead && [51, 50, 117, 9, 15].includes(lead[1])
        ? /gps|rua errada/i.test(search)
          ? 1
          : /cair.*buraco/i.test(search)
            ? 0
            : /planeta escondido|trânsito de planeta/i.test(search)
              ? 2
              : /sol.*apag/i.test(search)
                ? 3
                : /composi.+sol/i.test(search)
                  ? 4
                  : -1
        : -1;
  if (route >= 0) list.unshift(['Mistério · ' + mysteries[route].title, routeFor(route)]);
  if (q.includes('saturno')) list.unshift(['Saturno e seus anéis · Guia interativo', '/guia/']);
  if (
    !lead &&
    q.some((t) => ['vida', 'extraterrestre', 'alienigena'].includes(t)) &&
    list[0]?.[1] === '#aula-117'
  )
    list[0][0] = 'Vida fora da Terra? Comece procurando planetas. O trânsito por si só não detecta vida.';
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
      <summary>Explorar</summary>
      <div className="catalog">
        <input
          type="search"
          placeholder="Por que a Lua não cai?"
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
        <button
          className="random"
          onClick={() => {
            menu.current!.open = false;
            location.hash = 'aula-' + (1 + Math.floor(Math.random() * lessons.length));
          }}
        >
          Me surpreenda →
        </button>
        {show && !search && tab === 'Capítulos' && (
          <section className="quick-nav">
            <a
              href="#misterios"
              onClick={() => {
                menu.current!.open = false;
              }}
            >
              Mistérios
            </a>
            <a href="#atalhos" onClick={() => (menu.current!.open = false)}>
              Experiências
            </a>
            <a href="#diario" onClick={() => (menu.current!.open = false)}>
              Meu diário
            </a>
            <a href="/mapa/">Mapa completo</a>
            <a href="/escala/">Régua do Universo</a>
            <a href="/universo/">História do Universo</a>
            <a href="/explorador/">Explorador</a>
            <a href="/laboratorios/">Laboratórios</a>
            <a href="/painel/">Meu espaço</a>
          </section>
        )}
        {show && search.trim() && (
          <p role="status">
            {list.length === 1
              ? 'Um resultado'
              : list.length
                ? list.length + ' resultados'
                : 'Tente uma destas perguntas'}
          </p>
        )}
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
                {lead && href === (route >= 0 ? routeFor(route) : '#aula-' + lead[1]) && (
                  <span className="mini-answer">{lead[2]}</span>
                )}
                {href.startsWith('#capitulo') && (
                  <span className="chapter-thumb">
                    <Still n={art[Number(href.slice(10)) - 1]} alt="" />
                  </span>
                )}
                {!exact && href === '#aula-26' && q.includes('lua')
                  ? 'Por que a Lua e a estação espacial continuam em órbita?'
                  : title}
              </a>
            ))
          ) : (
            <p>
              {!search && tab === 'Salvas' ? 'Use o marcador no rodapé da aula para guardar aqui.' : null}
            </p>
          ))}
        {show &&
          !list.length &&
          search.trim() &&
          [26, 50, 117].map((n) => (
            <a key={n} href={'#aula-' + n} onClick={() => (menu.current!.open = false)}>
              {lessons[n - 1].copy[0]}
            </a>
          ))}
        {show && !search && tab === 'Capítulos' && (
          <section className="quick-nav">
            <a href="/guia/">Guia de Saturno</a>
            <a href="/programa/">Estudar</a>
            <a href="/trilhas/">Trilhas</a>
            <a href="/fontes/">Fontes</a>
          </section>
        )}
      </div>
    </details>
  );
}
