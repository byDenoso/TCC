import { useState, useRef, useEffect } from 'react';
import type { Lesson } from './Journey';
import { paint } from './cenas';
import { project } from './filme';

// Alguns movimentos dão uma volta completa. A segunda tomada precisa mostrar a virada.
const pairs: Record<number, [number, number, string, string]> = {
  1: [0.2, 0.64, 'Índico', 'Brasil'],
  3: [0, 0.51, 'Atrás', 'Lado a lado'],
  5: [0, 0.5, 'Lua nova', 'Lua cheia'],
  10: [0.5, 1, 'Na Lua', 'De volta'],
  20: [1, 1, 'Do solo', 'Da nave'],
  26: [0, 1, 'Queda', 'Órbita'],
  32: [0, 0.5, 'Afastado', 'Perto do Sol'],
  33: [0, 0.25, 'Primeira costa', 'Um quarto de volta'],
  41: [0.74, 1, 'Equilíbrio', 'Força maior'],
  50: [0, 0.96, 'De longe', 'Mais perto'],
  51: [0, 1, 'Com correção', 'Sem correção'],
  53: [0, 0.5, 'Partida', 'Meia volta'],
  75: [0.15, 1, 'Fora de linha', 'Eclipse'],
  103: [0, 1, 'Explosões raras', 'Explosões comuns'],
  117: [0.5, 0.5, 'Planeta menor', 'Planeta maior'],
  118: [1, 1, 'Primeira foto', 'Câmera deslocada'],
};

export default function Par({ lesson, onClose }: { lesson: Lesson; onClose: () => void }) {
  const { number: n, act, turn } = lesson;
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [value, set] = useState(50);
  const [start, end, left, right] = pairs[n] || [0, 1, act[1], act[2]];
  const split = value > 0 && value < 100;
  useEffect(() => {
    const el = dialog.current!;
    if (!el.open) el.showModal();
    const images = Array.from(el.querySelectorAll('canvas'));
    for (const cv of images) cv.dataset.split = split ? 'yes' : 'no';
    if (n === 51) for (const cv of images) cv.dataset.variant = 'yes';
    if (n === 20 || n === 117 || n === 118) images[0].dataset.variant = 'yes';
    let frame = 0,
      startTime = performance.now(),
      a = false,
      b = false;
    const render = (cv: HTMLCanvasElement, q: number) =>
      n === 50 ? project(cv, n, q, false, undefined) : paint(cv, n, q);
    const draw = () => {
      a ||= render(images[1], start);
      b ||= render(images[0], end);
      if (a && b) setState('ready');
      else if (performance.now() - startTime > 12000) setState('failed');
      else frame = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [n, start, end, split]);
  return (
    <dialog
      className="comparison"
      ref={dialog}
      aria-labelledby="duo-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="duo-card">
        <div className="pair-top">
          <span>Dois olhares · {n} / 118</span>
          <button aria-label="Fechar comparação" onClick={onClose}>
            ×
          </button>
        </div>
        <h2 id="duo-title">{turn[0]}</h2>
        <div className="wipe" data-status={state}>
          <canvas width="960" height="540" aria-label={right} role="img" />
          <canvas
            width="960"
            height="540"
            aria-label={left}
            role="img"
            style={{ clipPath: 'inset(0 ' + (100 - value) + '% 0 0)' }}
          />
          {state === 'ready' ? (
            <>
              <i aria-hidden="true" style={{ left: value + '%' }} />
              <input
                type="range"
                min={0}
                max={100}
                aria-label={'Comparar ' + left + ' e ' + right}
                aria-valuetext={value === 0 ? right : value === 100 ? left : 'Divisão em ' + value + '%'}
                value={value}
                onChange={(e) => set(+e.target.value)}
              />
            </>
          ) : (
            <span role="status">
              {state === 'failed' ? 'Sem imagem. Feche e tente novamente.' : 'Preparando as duas cenas…'}
            </span>
          )}
        </div>
        <div className="pair-buttons">
          <button aria-pressed={value === 100} onClick={() => set(100)}>
            {left}
          </button>
          <button aria-label="Centralizar divisória" onClick={() => set(50)}>
            ↔
          </button>
          <button aria-pressed={value === 0} onClick={() => set(0)}>
            {right}
          </button>
        </div>
        <small>Arraste a linha. Toque num nome para ver a cena inteira.</small>
        <p>{turn[1]}</p>
      </div>
    </dialog>
  );
}
