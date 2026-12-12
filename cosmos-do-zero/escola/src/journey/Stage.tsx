import { useEffect, useState, useRef, type PointerEvent } from 'react';
import type { Id, Stop } from './book';
import { useInView } from '../components/guia/shared';
import { tools, knobs, show, indexAt, duration, start, reading, timeLabel, span } from './instruments';
import { Icon } from './navigation';
import { buildScene } from './scene';
import { observations, observed, pauseAt } from './experiments';
import { clamp, calendarEvents, atEvent, year, dateAt } from './physics';

type View = { v: number[]; t: number; x: number; y: number; zoom: number };
const defaults = (id: Id) => ({ v: tools[id].map((x) => x.init), t: start(id), zoom: 1, x: 0, y: 0 });
const presets: Partial<Record<Id, [string, number][]>> = {
  orbita: [
    ['Soltar', 0],
    ['Órbita', 7.07],
    ['Escape', 11],
  ],
  abismo: [
    ['Captura', 2.598],
    ['Limite externo', 2.599],
    ['Distante', 5],
  ],
  estrela: [
    ['1 massa solar', 1],
    ['15 sóis', 15],
    ['35 sóis', 35],
  ],
  lente: [
    ['Alinhar', 0],
    ['Deslocar', 62],
  ],
  assinatura: [['Alinhar a régua', 0]],
};
type Props = { s: Stop; storage: string; steps: number[] | null; onObservation: (next: number[]) => void };
export default function Stage({ s, storage, steps, onObservation }: Props) {
  const id = s.id;
  const goals = observations[id];
  const trial = useRef({ steps, onObservation });
  trial.current = { steps, onObservation };
  const awaitingPaint = useRef<View | null>(null);
  function inspect(next: View) {
    awaitingPaint.current = trial.current.steps ? next : null;
    set(next);
  }
  function paint() {
    const shown = state.current;
    const painted = scene.current?.draw({ ...shown, id });
    if (!painted || awaitingPaint.current !== shown) return;
    awaitingPaint.current = null;
    const { steps, onObservation } = trial.current;
    if (!steps) return;
    const next = observed(id, steps, shown);
    if (next !== steps) {
      onObservation(next);
      play(false);
    }
  }
  const [view, set] = useState<View>(() => defaults(id)),
    [rate, speed] = useState(1),
    [playing, play] = useState(false),
    [saved, freeze] = useState<View | null>(null),
    [full, expand] = useState(false),
    [ready, loaded] = useState(false);
  const { t, v, zoom } = view;
  const stage = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    refCanvas = useRef<HTMLCanvasElement>(null);
  const [field, inView] = useInView<HTMLDivElement>('0px');
  const scene = useRef<ReturnType<typeof buildScene> | null>(null);
  const state = useRef(view);
  state.current = view;
  const [value, caption] = reading(id, v, t);
  const values = knobs(id, v);
  const drag = useRef<{ x: number; y: number; view: View } | null>(null);
  const saveKey = 'cosmos-voyage:1:' + storage + ':' + id;
  useEffect(() => {
    if (!storage) return;
    try {
      const raw = JSON.parse(localStorage.getItem(saveKey) || 'null');
      if (
        raw &&
        Number.isFinite(raw.t) &&
        raw.t >= 0 &&
        raw.t <= 1 &&
        Array.isArray(raw.v) &&
        raw.v.length === tools[id].length &&
        knobs(id, raw.v).every(
          (k, i) =>
            Number.isFinite(raw.v[i]) &&
            raw.v[i] >= k.min &&
            raw.v[i] <= k.max &&
            (!k.options || Number.isInteger(raw.v[i])),
        )
      )
        set({ ...defaults(id), t: raw.t, v: raw.v });
    } catch {}
    loaded(true);
    const persist = () => {
      try {
        localStorage.setItem(saveKey, JSON.stringify({ v: state.current.v, t: state.current.t }));
      } catch {}
    };
    window.addEventListener('pagehide', persist);
    return () => {
      persist();
      window.removeEventListener('pagehide', persist);
    };
  }, [saveKey, storage, id]);
  useEffect(() => {
    const cv = canvas.current!;
    const engine = buildScene(cv, paint);
    scene.current = engine;
    const resize = () => {
      const low = navigator.hardwareConcurrency <= 4;
      const w = Math.max(
        360,
        Math.min(
          low ? 850 : 1460,
          Math.round(cv.clientWidth * Math.min(low ? 1.35 : 2, devicePixelRatio || 1)),
        ),
      );
      cv.width = w;
      cv.height = Math.round((w * 550) / 900);
      paint();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();
    return () => {
      ro.disconnect();
      engine.dispose();
      scene.current = null;
    };
  }, [id]);
  useEffect(() => {
    paint();
  }, [view, id]);
  useEffect(() => {
    if (!saved || !refCanvas.current) return;
    const cv = refCanvas.current;
    const engine = buildScene(cv, () => engine.draw({ ...saved, id }));
    engine.draw({ ...saved, id });
    return () => engine.dispose();
  }, [saved, id]);
  useEffect(() => {
    if (!playing || !inView) return;
    let frame = 0,
      last = 0;
    function tick(now: number) {
      if (document.hidden) {
        last = 0;
        return;
      }
      const prev = state.current;
      const target = clamp(prev.t + (last ? ((now - last) * rate) / (duration(id, prev.v) * 1000) : 0));
      const steps = trial.current.steps;
      const next = steps ? pauseAt(id, steps, prev, target) : target;
      last = now;
      const nv = [...prev.v];
      if (id === 'endereco') nv[0] = Math.round(next * 9);
      if (id === 'janelas') nv[0] = indexAt(5, next);
      if (id === 'lua') nv[0] = Math.round(next * 8) % 8;
      if (next !== prev.t) inspect({ ...prev, t: next, v: nv });
      if (next === 1) play(false);
      else frame = requestAnimationFrame(tick);
    }
    const wake = () => {
      last = 0;
      cancelAnimationFrame(frame);
      if (!document.hidden) frame = requestAnimationFrame(tick);
    };
    document.addEventListener('visibilitychange', wake);
    wake();
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', wake);
    };
  }, [playing, inView, id, rate]);
  useEffect(() => {
    if (!full) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') expand(false);
    };
    const prior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', key);
    const container = stage.current!,
      priorFocus = document.activeElement;
    const others: HTMLElement[] = [];
    let el: HTMLElement = container;
    while (el.parentElement && el !== document.body) {
      for (const child of el.parentElement.children)
        if (child !== el && child instanceof HTMLElement && !child.inert) {
          child.inert = true;
          others.push(child);
        }
      el = el.parentElement;
    }
    container.focus();
    return () => {
      document.body.style.overflow = prior;
      document.removeEventListener('keydown', key);
      others.forEach((el) => (el.inert = false));
      if (priorFocus instanceof HTMLElement) priorFocus.focus();
    };
  }, [full]);
  function seek(time: number) {
    play(false);
    const t = clamp(time),
      nv = [...v];
    if (id === 'endereco') nv[0] = Math.round(t * 9);
    if (id === 'janelas') nv[0] = indexAt(5, t);
    if (id === 'lua') nv[0] = Math.round(t * 8) % 8;
    if (t !== view.t) inspect({ ...view, t, v: nv });
  }
  function change(i: number, n: number) {
    const nv = [...v];
    nv[i] = n;
    let pos = t;
    if (id === 'endereco') pos = n / 9;
    if (id === 'janelas') pos = (n + 0.5) / 5;
    if (id === 'pulso') {
      pos = 0;
      if (i === 2 && n === 1) speed(1);
    }
    if (id === 'desvio' && !i) nv[1] = n ? Math.max(0, nv[1]) : Math.min(50, nv[1]);
    if (id === 'calendario') pos = n === 0 ? 0.667 : 0;
    if (id === 'expansao' && i === 2 && t === 0) pos = 1;
    if (id === 'lua') pos = n / 8;
    inspect({ ...view, v: nv, t: pos });
    play(false);
  }
  function run() {
    if (!playing && t >= 1) seek(0);
    play(!playing);
  }
  function pointer(e: PointerEvent<HTMLCanvasElement>, first = false) {
    const box = e.currentTarget.getBoundingClientRect(),
      dx = ((e.clientX - box.left) / box.width) * 900 - 450,
      dy = ((e.clientY - box.top) / box.height) * 550 - 275;
    if (first) {
      if (!e.isPrimary || e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { x: dx, y: dy, view };
    }
    const origin = drag.current;
    if (!origin) return;
    if (zoom !== 1) {
      set({
        ...view,
        x: clamp(origin.view.x + dx - origin.x, -450 * (zoom - 1), 450 * (zoom - 1)),
        y: clamp(origin.view.y + dy - origin.y, -275 * (zoom - 1), 275 * (zoom - 1)),
      });
      return;
    }
    if (id === 'lente') {
      change(0, Math.round(clamp(dx / 1.32, -100, 100)));
      return;
    }
    if (id === 'expansao') {
      const g = 64 * span(v[2], t),
        x = Math.round(dx / g),
        y = Math.round(dy / g);
      if (Math.abs(x) <= 1 && Math.abs(y) <= 1 && Math.hypot(dx - g * x, dy - g * y) < 33)
        change(1, 4 + x + y * 3);
      return;
    }
    if (!first) seek(origin.view.t + (dx - origin.x) / 700);
  }
  const action = id === 'pulso' ? 'Enviar pulso' : id === 'orbita' ? 'Lançar' : 'Reproduzir';
  const control = (label: string, n: Parameters<typeof Icon>[0]['n'], fn: () => void, disabled = false) => (
    <button type="button" title={label} aria-label={label} onClick={fn} disabled={disabled}>
      <Icon n={n} />
    </button>
  );
  const jumps = presets[id];
  return (
    <div
      className="jr-stage"
      tabIndex={-1}
      ref={stage}
      data-full={full}
      data-ready={ready}
      data-id={id}
      role={full ? 'dialog' : undefined}
      aria-label={full ? s.name : undefined}
    >
      <div className="jr-machine">
        <div className="jr-topline">
          <span>{s.kind}</span>
          <div>
            {control('Diminuir zoom', 'minus', () => set({ ...view, zoom: zoom - 0.5, x: 0, y: 0 }), zoom <= 1)}
            {control('Aumentar zoom', 'plus', () => set({ ...view, zoom: zoom + 0.5 }), zoom >= 3)}
            {control(full ? 'Sair da tela cheia' : 'Tela cheia', full ? 'small' : 'full', () => expand(!full))}
          </div>
        </div>
        <div className="jr-fields" data-compare={!!saved} ref={field}>
          {saved && (
            <div>
              <canvas
                ref={refCanvas}
                width={900}
                height={550}
                role="img"
                aria-label={'Referência · ' + reading(id, saved.v, saved.t).join('. ')}
              />
              <small>Referência · {reading(id, saved.v, saved.t)[0]}</small>
            </div>
          )}
          <div>
            <canvas
              ref={canvas}
              width={900}
              height={550}
              role="img"
              aria-label={s.name + '. ' + value + '. ' + caption}
              style={{ touchAction: zoom > 1 ? 'none' : 'pan-y' }}
              onPointerDown={(e) => pointer(e, true)}
              onPointerMove={(e) => pointer(e)}
              onPointerCancel={() => (drag.current = null)}
              onLostPointerCapture={() => (drag.current = null)}
              onPointerUp={() => (drag.current = null)}
            />
            {saved && <small>Atual · {value}</small>}
          </div>
        </div>
        <div className="jr-metric" aria-live={playing ? 'off' : 'polite'}>
          <strong>{value}</strong>
          <span>{timeLabel(id, v, t)}</span>
        </div>
        <div className="jr-deck">
          <input
            aria-label="Linha do tempo"
            aria-valuetext={timeLabel(id, v, t)}
            type="range"
            min={0}
            max={1}
            step={0.0001}
            value={t}
            onChange={(e) => seek(+e.target.value)}
          />
          <div className="jr-toolbar">
            {control('Retroceder', 'back', () => seek(t - 0.05))}
            <button
              className="jr-play"
              onClick={run}
              aria-label={playing ? 'Pausar' : action}
              title={playing ? 'Pausar' : action}
            >
              <Icon n={playing ? 'pause' : 'play'} />
              <span>{playing ? 'Pausar' : action}</span>
            </button>
            {control('Avançar', 'next', () => seek(steps ? pauseAt(id, steps, view, t + 0.05) : t + 0.05))}
            <select
              aria-label="Velocidade de reprodução"
              value={rate}
              disabled={id === 'pulso' && !!v[2]}
              onChange={(e) => speed(+e.target.value)}
            >
              {[0.25, 0.5, 1, 2, 4].map((n) => (
                <option key={n} value={n}>
                  {n}×
                </option>
              ))}
            </select>
            {control('Reiniciar', 'reset', () => {
              play(false);
              freeze(null);
              speed(1);
              set(defaults(id));
            })}
            <button
              className="jr-pin"
              aria-pressed={!!saved}
              onClick={() => freeze(saved ? null : view)}
              aria-label={saved ? 'Remover referência' : 'Fixar referência'}
              title={saved ? 'Remover referência' : 'Fixar referência'}
            >
              <Icon n={saved ? 'close' : 'pin'} />
              <span>{saved ? 'Remover' : 'Fixar'} referência</span>
            </button>
          </div>
        </div>
        <p className="jr-caption">{caption}</p>
      </div>
      <div className="jr-panel">
        <details open>
          <summary>
            Experimente
            <Icon n="down" />
          </summary>
          <p>{s.tryIt}</p>
          <div className="jr-trial">
            <p role="status">
              {steps === null
                ? 'Experimente uma cena pronta ou ajuste os controles abaixo.'
                : steps.length === goals.length
                  ? s.key
                  : steps.length
                    ? 'Compare agora com a outra cena.'
                    : 'Escolha uma cena para conferir sua previsão.'}
            </p>
            <div className="jr-presets">
              {goals.map((goal, index) => (
                <button
                  key={goal.label}
                  type="button"
                  aria-pressed={goal.accepts(v, t)}
                  onClick={() => {
                    play(false);
                    speed(1);
                    inspect({ ...defaults(id), v: [...goal.v], t: goal.t });
                    const bounds = canvas.current?.getBoundingClientRect();
                    if (!full && bounds && (bounds.bottom < 120 || bounds.top > innerHeight)) {
                      stage.current?.scrollIntoView({ block: 'start' });
                    }
                  }}
                >
                  {steps?.includes(index) && <Icon n="check" />}
                  {goal.label}
                </button>
              ))}
            </div>
          </div>
          {values.map((k, i) => (
            <label key={i} className="jr-knob">
              <span>
                {k.question}
                {!k.options && <output>{show(k, v[i])}</output>}
              </span>
              {k.options ? (
                <select aria-label={k.question} value={v[i]} onChange={(e) => change(i, +e.target.value)}>
                  {k.options.map((o, j) => (
                    <option key={j} value={j}>
                      {o}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="range"
                  aria-label={k.question}
                  min={k.min}
                  max={k.max}
                  step={k.step}
                  value={v[i]}
                  aria-valuetext={show(k, v[i])}
                  onChange={(e) => change(i, +e.target.value)}
                />
              )}
            </label>
          ))}
          {jumps && (
            <div className="jr-presets">
              {jumps.map(([name, n]) => (
                <button key={name} onClick={() => change(id === 'assinatura' ? 1 : 0, n)}>
                  {name}
                </button>
              ))}
            </div>
          )}
          {id === 'calendario' && (
            <label className="jr-knob">
              Ir direto a um acontecimento
              <select
                value=""
                onChange={(e) => {
                  if (!e.target.value) return;
                  const i = +e.target.value,
                    sec = atEvent(i),
                    idx = i > 9 ? 5 : i > 8 ? 4 : i > 7 ? 1 : 0,
                    from = dateAt(0, idx);
                  inspect({ ...view, v: [idx], t: clamp((sec - from + 0.000001) / (year - from)) });
                  play(false);
                }}
              >
                <option value="">Escolha um marco</option>
                {calendarEvents.map((q, j) => (
                  <option key={j} value={j}>
                    {q[1]}
                  </option>
                ))}
              </select>
            </label>
          )}
        </details>
        <div className="jr-presets">
          <button onClick={() => freeze(defaults(id))}>Comparar com o início</button>
        </div>
        {saved && (
          <div className="jr-reference">
            Referência ·{' '}
            {knobs(id, saved.v)
              .map((k, i) => show(k, saved.v[i]))
              .join(' · ')}{' '}
            · {timeLabel(id, saved.v, saved.t)}
          </div>
        )}
      </div>
    </div>
  );
}
