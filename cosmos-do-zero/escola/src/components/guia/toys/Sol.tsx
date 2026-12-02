import { useEffect, useRef, useState, type PointerEvent as RPointerEvent, type KeyboardEvent } from 'react';
import type { Lang } from '../shared';

// Na fotografia (1536 px), o disco solar ocupa 1274 px: 82,9 % da largura.
// A Terra tem 1/109 do diâmetro do Sol, então ocupa 0,76 % da largura da imagem.
const DISC = 1274 / 1536;
const EARTH = DISC / 109.1;
const CENTER = { x: 769 / 1536, y: 768.5 / 1536 };
const SPOT = { x: 0.4697, y: 0.6097 };
const LENS_BIG = 132;
const LENS_SMALL = 104;

export default function Sol({ lang }: { lang: Lang }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Na lupa, a Terra aparece com cerca de 30 px de diâmetro em qualquer tela.
  const zoom = width ? Math.min(14, Math.max(5, 30 / (EARTH * width))) : 1;
  const LENS = width && width < 420 ? LENS_SMALL : LENS_BIG;
  const [pos, setPos] = useState({ x: 0.68, y: 0.4 });
  const [drag, setDrag] = useState(false);
  const [row, setRow] = useState(false);
  const [moved, setMoved] = useState(false);

  function place(e: RPointerEvent) {
    const r = box.current!.getBoundingClientRect();
    setPos({
      x: Math.min(0.99, Math.max(0.01, (e.clientX - r.left) / r.width)),
      y: Math.min(0.99, Math.max(0.01, (e.clientY - r.top) / r.height)),
    });
    setMoved(true);
  }
  function key(e: KeyboardEvent) {
    const step = e.shiftKey ? 0.05 : 0.01;
    const d: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setPos(SPOT);
      setMoved(true);
      return;
    }
    if (!d[e.key]) return;
    e.preventDefault();
    setPos((p) => ({ x: Math.min(0.99, Math.max(0.01, p.x + d[e.key][0])), y: Math.min(0.99, Math.max(0.01, p.y + d[e.key][1])) }));
    setMoved(true);
  }
  const onSun = (pos.x - CENTER.x) ** 2 + (pos.y - CENTER.y) ** 2 < (DISC / 2) ** 2;
  const nearSpot = Math.hypot(pos.x - SPOT.x, pos.y - SPOT.y) < 0.03;
  const count = Math.floor(109.1);
  return (
    <div className="gx-toy gx-sol">
      <div
        ref={box}
        className="gx-sol-stage"
        data-drag={drag}
        onPointerDown={(e) => {
          (e.target as Element).setPointerCapture?.(e.pointerId);
          setDrag(true);
          place(e);
        }}
        onPointerMove={(e) => drag && place(e)}
        onPointerUp={() => setDrag(false)}
        onPointerCancel={() => setDrag(false)}
      >
        <img
          src="/museu/fotografias/estrelas.webp"
          srcSet="/museu/fotografias/estrelas-608.webp 608w, /museu/fotografias/estrelas.webp 1536w"
          sizes="(max-width: 800px) 92vw, 640px"
          width={1536}
          height={1536}
          alt={lang ? 'Photograph of the Sun with a few dark sunspots.' : 'Fotografia do Sol com algumas manchas escuras.'}
          draggable={false}
        />
        {row && (
          <div className="gx-sol-row" aria-hidden="true" style={{ left: (CENTER.x - DISC / 2) * 100 + '%', width: DISC * 100 + '%', top: CENTER.y * 100 + '%' }}>
            {Array.from({ length: count }, (_, i) => (
              <i key={i} style={{ animationDelay: i * 12 + 'ms' }} />
            ))}
          </div>
        )}
        <div
          className="gx-earth-marker"
          role="slider"
          tabIndex={0}
          aria-label={lang ? 'Earth, drawn to scale. Use the arrow keys to move it; Enter drops it on a sunspot.' : 'Terra, desenhada em escala. Use as setas para mover; Enter leva até uma mancha solar.'}
          aria-valuetext={onSun ? (nearSpot ? (lang ? 'on a sunspot' : 'sobre uma mancha solar') : lang ? 'over the Sun' : 'sobre o Sol') : lang ? 'outside the Sun' : 'fora do Sol'}
          onKeyDown={key}
          style={{ left: pos.x * 100 + '%', top: pos.y * 100 + '%', width: EARTH * 100 + '%' }}
        >
          <i />
        </div>
        {width > 0 && (
          <div
            className="gx-lens"
            aria-hidden="true"
            data-below={pos.y * width < LENS + 40}
            style={{
              left: pos.x * 100 + '%',
              top: pos.y * 100 + '%',
              width: LENS,
              height: LENS,
              backgroundSize: `${zoom * width}px ${zoom * width}px`,
              backgroundPosition: `${LENS / 2 - pos.x * zoom * width}px ${LENS / 2 - pos.y * zoom * width}px`,
            }}
          >
            <i style={{ width: EARTH * zoom * width, height: EARTH * zoom * width }} />
            <span>{lang ? 'Earth · magnified' : 'Terra · ampliada'}</span>
          </div>
        )}
        {!moved && <p className="gx-drag-hint">{lang ? 'Drag the Earth' : 'Arraste a Terra'}</p>}
      </div>
      <div className="gx-actions">
        <button type="button" className="gx-btn" aria-pressed={row} onClick={() => setRow(!row)}>
          {row ? (lang ? 'Remove the row' : 'Tirar a fila') : lang ? 'Line up Earths across the Sun' : 'Enfileirar Terras no Sol'}
        </button>
        <span className="gx-hint" aria-live="polite">
          {nearSpot
            ? lang
              ? 'Earth and the sunspot are about the same size.'
              : 'A Terra e a mancha têm quase o mesmo tamanho.'
            : onSun
              ? lang
                ? 'Look for a dark spot.'
                : 'Procure uma manchinha escura.'
              : ''}
        </span>
      </div>
    </div>
  );
}
