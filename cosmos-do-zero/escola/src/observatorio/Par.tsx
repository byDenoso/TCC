import { instantes } from './instantes';
import { useState, useRef, useEffect } from 'react';
import { challenges } from './desafios';
import { read, keep, attemptKey, type Attempts } from './memoria';
import type { Lesson } from './Journey';
import { paint } from './cenas';
import { project } from './filme';

// Alguns movimentos dão uma volta completa. A segunda tomada precisa mostrar a virada.
const pairs: Record<number, [number, number, string, string]> = {
  1: [0.2, 0.64, 'Índico', 'Brasil'],
  3: [0, 0.51, 'Atrás', 'Lado a lado'],
  5: [0, 0.5, 'Lua nova', 'Lua cheia'],
  10: [0.5, 1, 'Na Lua', 'De volta'],
  17: [0.7, 0.7, 'Duas fendas', 'Uma fenda'],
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
  const [attempt, respond] = useState('');
  const [question, correct, other, hint] = challenges[n - 1];
  const answers = (n * 47) % 101 < 51 ? [correct, other] : [other, correct];
  const solved = attempt === correct;
  const remember = useRef('');
  const [running, run] = useState(false);
  const replay = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const surfaces = Array.from(dialog.current!.querySelectorAll('canvas'));
    const width = innerWidth <= 520 ? Math.min(960, Math.ceil((innerWidth * 2) / 16) * 16) : 960;
    for (const canvas of surfaces) {
      canvas.width = width;
      canvas.height = (width * 9) / 16;
    }
    return () => {
      for (const canvas of surfaces) canvas.width = 0;
    };
  }, []);
  function compare(pos: number) {
    run(false);
    set(pos);
  }
  useEffect(() => {
    if (!running) return;
    const cv = replay.current!;
    if (!cv.width) cv.width = 640;
    let start = 0,
      last = 0,
      frame = 0;
    const stopAt = instantes[n][0] / 100;
    const render = (now: number) => {
      if (document.hidden || (start && now - start > 4950)) {
        run(false);
        return;
      }
      frame = requestAnimationFrame(render);
      if (last && now - last < 32) return;
      last = now;
      const elapsed = start ? now - start : 0;
      const clock = Math.max(0, Math.min(1, (elapsed - 1600) / 1800));
      const t =
        elapsed < 1600
          ? stopAt * (1 - (1 - elapsed / 1600) ** 2)
          : elapsed < 3400
            ? stopAt
            : stopAt + (1 - stopAt) * Math.min(1, (elapsed - 3400) / 1450) ** 2;
      if (start && clock > 0 && clock < 1 && cv.dataset.still === 'yes') return;
      cv.dataset.still = clock > 0 && clock < 1 ? 'yes' : 'no';
      const twice = t < 0.5 ? t * 2 : (t - 0.5) * 2;
      const variant =
        n === 51 || (n === 17 && t >= 0.52) || (n === 117 && t >= 0.5) || (n === 20 && t >= 0.5);
      if (n === 17) cv.dataset.aperture = 'yes';
      cv.dataset.variant = variant ? 'yes' : 'no';
      if ([55, 71, 99, 111].includes(n)) cv.dataset.take = t < 0.5 ? '0' : '1';
      // Mesma simulação da aula. No trem e no trânsito planetário repetimos o evento em duas condições.
      const ready = [2, 9, 26, 47, 50, 79, 118].includes(n)
        ? project(cv, n, n === 2 ? 0.5 + 0.5 * t : t, n === 47, undefined)
        : paint(cv, n, n === 17 ? 0.7 : n === 51 ? 1 - t : n === 117 || n === 20 ? twice : t);
      if (ready && !start) {
        start = now;
        cv.style.visibility = 'visible';
      }
    };
    frame = requestAnimationFrame(render);
    const stop = () => run(false);
    document.addEventListener('visibilitychange', stop);
    const timeout = window.setTimeout(stop, 6000);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      cv.width = 0;
      document.removeEventListener('visibilitychange', stop);
    };
  }, [n, running]);
  function check(a: string) {
    if (!remember.current) remember.current = a;
    respond(a);
    if (a !== correct) return;
    const old = read<Attempts>(attemptKey, {});
    if (!old[n])
      keep(attemptKey, { ...old, [n]: { first: remember.current, observation: turn[1], name: turn[0] } });
    window.dispatchEvent(new Event('cosmos:achado'));
    set(n === 51 ? 100 : 0);
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) run(true);
  }
  const [start, end, left, right] = pairs[n] || [0, 1, act[1], act[2]];
  const split = value > 0 && value < 100;
  useEffect(() => {
    const el = dialog.current!;
    if (!el.open) el.showModal();
    const images = Array.from(el.querySelectorAll<HTMLCanvasElement>('canvas:not(.replay)'));
    for (const cv of images) cv.dataset.split = split ? 'yes' : 'no';
    if (n === 37) for (const cv of images) cv.dataset.blind = solved ? 'no' : 'yes';
    if (n === 17) for (const cv of images) cv.dataset.aperture = 'yes';
    if (n === 51) for (const cv of images) cv.dataset.variant = 'yes';
    if (n === 17 || n === 20 || n === 117 || n === 118) images[0].dataset.variant = 'yes';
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
  }, [n, start, end, split, solved]);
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
                onPointerDown={() => run(false)}
                onChange={(e) => compare(+e.target.value)}
              />
            </>
          ) : (
            <span role="status">
              {state === 'failed' ? 'Sem imagem. Feche e tente novamente.' : 'Preparando as duas cenas…'}
            </span>
          )}
          {running && (
            <canvas
              ref={replay}
              className="replay"
              width="640"
              height="360"
              style={{ visibility: 'hidden', pointerEvents: 'none' }}
              aria-hidden="true"
            />
          )}
        </div>
        <div className="pair-buttons">
          <button aria-pressed={!running && value === 100} onClick={() => compare(100)}>
            {left}
          </button>
          <button aria-label="Centralizar divisória" onClick={() => compare(50)}>
            ↔
          </button>
          <button aria-pressed={!running && value === 0} onClick={() => compare(0)}>
            {right}
          </button>
        </div>
        {solved ? (
          <button className="replay-action" onClick={() => run(!running)}>
            {running ? 'Parar movimento' : 'Rever com pausa'}
          </button>
        ) : (
          <small>Arraste a linha. Toque num nome para ver a cena inteira.</small>
        )}
        <section className="my-test" aria-live="polite">
          {solved ? (
            <>
              <strong>Você descobriu</strong>
              <p>{running ? instantes[n][1] : turn[1]}</p>
              <div className="pair-foot">
                <button
                  onClick={() => {
                    respond('');
                    compare(50);
                  }}
                >
                  Refazer
                </button>
                <button
                  onClick={() => {
                    onClose();
                    const diary = document.querySelector<HTMLDetailsElement>('#diario .findings');
                    if (diary) diary.open = true;
                    if (location.hash === '#diario') diary?.scrollIntoView();
                    else location.hash = 'diario';
                  }}
                >
                  Meu diário →
                </button>
              </div>
            </>
          ) : (
            <>
              <p>{question}</p>
              <div className="answer-options">
                {answers.map((a) => (
                  <button key={a} aria-pressed={attempt === a} onClick={() => check(a)}>
                    {a}
                  </button>
                ))}
              </div>
              {attempt && <p className="retry">{hint}</p>}
            </>
          )}
        </section>
      </div>
    </dialog>
  );
}
