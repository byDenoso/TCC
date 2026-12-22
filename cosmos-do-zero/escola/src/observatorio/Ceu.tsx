import { openings } from './capitulos';
import { Still } from './Quadro';
import { keep, read } from './memoria';
import { useEffect, useState, useRef } from 'react';
import { asset } from './assets';
export function Banner({ i, name, count }: { i: number; name: string; count: number }) {
  const { art, line, go } = openings[i];
  return (
    <div className="chapter-scene">
      <div className="chapter-frame">
        <Still deferred n={art} alt="" />
      </div>
      <div>
        <h2>{name}</h2>
        <p className="opening-line">{line}</p>
        <a className="open-chapter" href={'#capitulo-' + (i + 1)} aria-label={'Abrir ' + count + ' aulas: ' + name}>
          Abrir {count} aulas
        </a>
        <a className="feature-link" href={'#aula-' + go[0]}>
          {go[1]}
        </a>
      </div>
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
    // Coordenadas no par de fotos alinhadas do ESO (luz visível e infravermelho). A aula 22 usa a mesma
    // referência. O ponto de partida é a faixa de estrelas jovens que a poeira esconde na luz visível.
    // No celular a foto é cortada dos lados, então a lente começa mais ao centro, longe da borda e do menu.
    const home = innerWidth <= 800 ? [862, 318] : [820, 262];
    const remembered = read<number[]>('cosmos:orion-eso', home);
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
    const save = () => keep('cosmos:orion-eso', [sx, sy]);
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
        aria-label="Lente de Órion. Mova com as setas ou arraste e alterne entre infravermelho e luz visível."
      >
        <div
          className="oculus"
          style={{
            backgroundImage: near
              ? 'url(' + asset(infra ? '/atlas/orion-infravermelho.webp' : '/atlas/orion-visivel.webp') + ')'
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
              ? 'Quantas estrelas apareceram?'
              : 'Para onde elas foram?'
            : 'Troque a luz e olhe dentro do círculo.'}
        </div>
        <button
          aria-pressed={infra}
          onClick={() => {
            if (!infra) see(true);
            setInfra(true);
          }}
        >
          Infravermelho
        </button>
        <button
          aria-pressed={!infra}
          onClick={() => {
            see(true);
            setInfra(false);
          }}
        >
          Luz visível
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
