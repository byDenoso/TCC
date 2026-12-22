import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { asset } from '../observatorio/assets';
import { keep, narrationKey, narrationPreference } from '../observatorio/memoria';
import tracks from '../observatorio/gravacoes.json';
import type { Lesson } from '../observatorio/Journey';
import type { Stage } from './palco';
import { Sound, type Hit } from './som';
import { progressKey, type Progress } from './memoria';
import {
  byId,
  clockAt,
  clockText,
  delay,
  forks,
  moonStart,
  moonUnit,
  opening,
  span,
  type Scene,
  type World,
} from './roteiro';

const cues = tracks as Record<string, number[]>;
// Sem WebGL o filme segue com ilustrações do próprio site.
const stills: Record<World, string> = {
  terra: '/luz/mundo.webp',
  sol: '/luz/star.webp',
  voo: '/viagem/estrelas-1200.webp',
  eclipse: '/luz/hero-eclipse.webp',
  saturno: '/viagem/saturno-1200.webp',
  estrela: '/luz/star.webp',
  buraco: '/viagem/buraco-negro-1200.webp',
  lente: '/viagem/galaxias-1200.webp',
  tempo: '/luz/cosmic-web.webp',
  volta: '/luz/milky-way.webp',
};
const hits: Record<string, Hit> = { apaga: 'apaga', explode: 'explode', salto: 'acende', total: 'encaixa', anel: 'encaixa', escurece: 'apaga' };
const seamless = (a: Scene, b: Scene) => a.world === b.world || (a.id === 'volta' && b.id === 'chegada');
const later = (ms: number) => new Promise((done) => setTimeout(done, ms));
const voices = (s: Scene) => [...new Set(s.beats.flatMap((b) => (b.say ? [b.say[0]] : [])))];

const branches = new Set(forks.flatMap((f) => f.options.map((o) => o.to)));

export type FilmProps = {
  lessons: Lesson[];
  // Cena em que o filme recomeça e os caminhos já vistos.
  from?: Progress;
  // O som só pode nascer de um toque. Quem chega pelo endereço vê antes o botão.
  armed: boolean;
  close: (target?: string) => void;
};
type Spot = { scene: string; beat: number };

export default function Filme({ lessons, from, armed, close }: FilmProps) {
  const dialog = useRef<HTMLDialogElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    ring = useRef<HTMLElement>(null),
    slider = useRef<HTMLInputElement>(null),
    veil = useRef<HTMLDivElement>(null),
    clock = useRef<HTMLElement>(null);
  const [at, move] = useState<Spot>({ scene: from && byId.has(from.scene) ? from.scene : opening, beat: 0 });
  const [begun, begin] = useState(armed);
  const [paused, pause] = useState(false);
  const [voiced, setVoiced] = useState(() => narrationPreference(true));
  const [ended, finish] = useState(false);
  const [waiting, wait] = useState(true);
  const [built, setBuilt] = useState(false);
  const [flat, flatten] = useState(false);
  const [idle, rest] = useState(false);
  const [path, setPath] = useState<string[]>(from?.path ?? []);
  const sound = useMemo(() => new Sound(), []);
  const stage = useRef<Stage | null>(null);
  const live = useRef({
    // Tempo dentro do plano, quanto o gesto já andou e para onde ele vai.
    pos: 0,
    g: 0,
    goal: 0,
    held: false,
    latched: false,
    press: 0,
    drag: null as null | { x: number; y: number; g: number; dir: number },
    time: 0,
    look: [0, 0] as [number, number],
    aim: [0, 0] as [number, number],
    cutting: false,
    voice: false,
  });
  const scene = byId.get(at.scene)!,
    beat = scene.beats[at.beat];
  const still = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const state = useRef({ paused, ended, begun, waiting });
  state.current = { paused, ended, begun, waiting };
  // O laço de quadros lê daqui: o React pode levar mais de um quadro para trocar de plano.
  const spot = useRef(at);
  const roads = useRef(path);
  // Quem volta do final para ver o outro lado não precisa rever o resto do filme.
  const detour = useRef(false);
  const place = useCallback((next: Spot) => {
    spot.current = next;
    move(next);
  }, []);

  // Ir para outra cena: escurece, prepara o cenário e só então corta.
  const go = useCallback(
    async (id: string, beatIndex = 0) => {
      const v = live.current,
        now = byId.get(spot.current.scene)!,
        next = byId.get(id)!;
      if (v.cutting) return;
      v.cutting = true;
      sound.hush();
      const smooth = seamless(now, next) && !state.current.ended;
      const curtain = veil.current!;
      if (!smooth) {
        curtain.classList.add('shut');
        await later(420);
      }
      const slowLoad = window.setTimeout(() => wait(true), 500);
      try {
        // Uma fala atrasada não segura o filme por mais de um segundo e meio.
        const heard = Promise.race([Promise.all(voices(next).map((id) => sound.load(id))), later(1500)]);
        await stage.current?.prepare(next.world);
        await heard;
      } catch {
        flatten(true);
      }
      clearTimeout(slowLoad);
      wait(false);
      if (!veil.current) return;
      const keepGate = smooth && now.id !== 'noite';
      Object.assign(v, { pos: 0, g: keepGate ? v.g : 0, goal: 0, held: false, latched: false, drag: null, cutting: false });
      finish(false);
      place({ scene: id, beat: beatIndex });
      requestAnimationFrame(() => requestAnimationFrame(() => curtain.classList.remove('shut')));
    },
    [place, sound],
  );
  const advance = useCallback(() => {
    const now = spot.current,
      s = byId.get(now.scene)!,
      v = live.current;
    if (v.cutting || state.current.ended) return;
    if (now.beat < s.beats.length - 1) {
      Object.assign(v, { pos: 0, held: false, latched: false, drag: null });
      // O gesto seguinte sempre começa do zero.
      if (s.beats[now.beat + 1].gate) v.g = v.goal = 0;
      place({ scene: s.id, beat: now.beat + 1 });
    } else if (s.next && !(detour.current && branches.has(s.id))) void go(s.next);
    else {
      sound.hush();
      keep(progressKey, { scene: opening, path: roads.current, done: true });
      state.current.ended = true;
      finish(true);
    }
  }, [go, place, sound]);
  const choose = (to: string) => {
    roads.current = [...path.filter((x) => x !== to), to];
    setPath(roads.current);
    void go(to);
  };

  // Palco e relógio de quadros.
  useEffect(() => {
    let frame = 0,
      alive = true,
      last = 0,
      shown = '';
    const v = live.current;
    const tick = (now: number) => {
      if (!alive) return;
      frame = requestAnimationFrame(tick);
      const dt = last ? now - last : 0;
      last = now;
      const { paused: stopped, ended: over, begun: open, waiting: held } = state.current;
      const { scene: id, beat: index } = spot.current;
      const s = byId.get(id)!,
        b = s.beats[index];
      const running = open && !held && !stopped && !over && !v.cutting;
      for (const i of [0, 1] as const) v.look[i] += (v.aim[i] - v.look[i]) * Math.min(1, dt / 420);
      let p = 0;
      if (b.gate) {
        if (running) {
          if (b.gate === 'hold') {
            const need = b.need ?? 2000;
            v.g += v.held || v.latched ? dt / need : -dt / (need * 1.6);
            v.g = Math.min(1, Math.max(0, v.g));
          } else if (b.gate === 'drag') v.g += (v.goal - v.g) * Math.min(1, dt / 130);
          if (b.gate !== 'choose') sound.press(v.g, s.mood);
          const done = b.gate === 'hold' ? v.g >= 1 : b.gate === 'drag' && v.goal >= 1 && v.g > 0.985;
          if (done) {
            v.g = 1;
            advance();
          }
        }
        ring.current?.style.setProperty('--g', String(v.g));
        if (slider.current && document.activeElement !== slider.current) slider.current.value = String(v.goal * 100);
      } else {
        const total = span(b, b.say && cues[b.say[0]], v.voice);
        if (running) v.pos += dt;
        p = Math.min(1, v.pos / total);
        if (running && v.pos >= total) advance();
      }
      if (running) v.time += dt / 1000;
      const left = b.key === 'salto' ? delay * (1 - p) ** 2 : b.key === 'acender' ? 0 : clockAt(s, index, p);
      const text = left == null ? '' : clockText(left);
      if (clock.current && text !== shown) {
        clock.current.textContent = text;
        shown = text;
      }
      stage.current?.draw({
        world: s.world,
        beat: b.key,
        p: still && !b.gate ? 0.72 : p,
        g: v.g,
        look: still ? [0, 0] : v.look,
        time: still ? 3 : v.time + 3,
      });
    };
    let undo = () => {};
    void import('./palco')
      .then(async ({ createStage }) => {
        if (!alive) return;
        const made = createStage(canvas.current!);
        stage.current = made;
        const lost = (e: Event) => {
          e.preventDefault();
          flatten(true);
        };
        const node = canvas.current!;
        node.addEventListener('webglcontextlost', lost);
        const fit = new ResizeObserver(() => made.resize());
        fit.observe(node);
        undo = () => {
          node.removeEventListener('webglcontextlost', lost);
          fit.disconnect();
          made.dispose();
        };
        await made.prepare(byId.get(spot.current.scene)!.world);
      })
      .catch(() => flatten(true))
      .finally(() => {
        if (!alive) return;
        setBuilt(true);
        veil.current?.classList.remove('shut');
        frame = requestAnimationFrame(tick);
      });
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      undo();
      stage.current = null;
      sound.dispose();
    };
  }, [advance, sound, still]);

  useEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
    d.querySelector<HTMLElement>('.raio-start button, .raio-stage')?.focus({ preventScroll: true });
    document.documentElement.dataset.film = 'yes';
    return () => {
      delete document.documentElement.dataset.film;
    };
  }, []);
  useEffect(() => {
    if (!begun) return;
    sound.start(voiced);
    sound.resume();
    if (!built) return;
    let alive = true;
    const heard = Promise.all(voices(byId.get(spot.current.scene)!).map((id) => sound.load(id)));
    void Promise.race([heard, later(1500)]).then(() => alive && wait(false));
    return () => {
      alive = false;
    };
  }, [begun, built]);
  // Cada plano escolhe a fala, o ambiente e o que já vale adiantar.
  useEffect(() => {
    if (!begun || ended || waiting) return;
    sound.mood(scene.mood);
    const hit = hits[beat.key];
    if (hit) sound.hit(hit);
    if (at.beat === 0 && scene.id !== opening)
      keep(progressKey, { scene: scene.id, path: roads.current });
    const ahead = scene.next ? [scene.next] : scene.beats.flatMap((b) => b.options?.map((o) => o.to) ?? []);
    for (const id of ahead) for (const rec of voices(byId.get(id)!)) void sound.load(rec);
    const timer = window.setTimeout(() => {
      for (const id of ahead) stage.current?.prepare(byId.get(id)!.world).catch(() => undefined);
    }, 900);
    return () => clearTimeout(timer);
  }, [at, begun, ended, waiting]);
  useEffect(() => {
    const v = live.current;
    v.voice = false;
    if (!begun || waiting || paused || ended || !beat.say) {
      sound.hush();
      return;
    }
    const [id, i] = beat.say;
    const start = cues[id][i - 1] ?? 0;
    // Um quadro de atraso não pode comer a primeira sílaba.
    v.voice = voiced && sound.say(id, start + (v.pos < 200 ? 0 : v.pos / 1000), cues[id][i]);
  }, [at, begun, waiting, paused, ended, voiced]);
  useEffect(() => {
    if (!begun) return;
    if (paused) sound.pause();
    else sound.resume();
  }, [paused, begun]);
  useEffect(() => {
    const hide = () => document.hidden && pause(true);
    document.addEventListener('visibilitychange', hide);
    // A tela do celular não pode apagar no meio de um plano.
    let lock: { release: () => Promise<void> } | undefined;
    const wake = (navigator as { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }).wakeLock;
    if (begun && !paused && !ended) wake?.request('screen').then((l) => (lock = l)).catch(() => undefined);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      lock?.release().catch(() => undefined);
    };
  }, [begun, paused, ended]);
  // Na vez da pessoa o teclado já está no controle certo. Depois ele volta para a tela.
  useEffect(() => {
    if (!begun || waiting) return;
    const d = dialog.current!;
    if (ended) d.querySelector<HTMLElement>('.raio-end')?.focus({ preventScroll: true });
    else if (beat.gate) d.querySelector<HTMLElement>('.raio-hold,.raio-drag,.raio-choices button')?.focus({ preventScroll: true });
    else if (!d.contains(document.activeElement) || document.activeElement === d)
      d.querySelector<HTMLElement>('.raio-stage')?.focus({ preventScroll: true });
  }, [at, begun, waiting, ended]);
  // Os controles somem quando ninguém mexe.
  useEffect(() => {
    let timer = 0;
    const wakeUp = () => {
      rest(false);
      clearTimeout(timer);
      timer = window.setTimeout(() => rest(true), 2600);
    };
    wakeUp();
    const d = dialog.current!;
    for (const e of ['pointermove', 'pointerdown', 'keydown', 'focusin']) d.addEventListener(e, wakeUp);
    return () => {
      clearTimeout(timer);
      for (const e of ['pointermove', 'pointerdown', 'keydown', 'focusin']) d.removeEventListener(e, wakeUp);
    };
  }, []);

  const press = () => {
    live.current.held = true;
    live.current.press = performance.now();
  };
  const release = () => {
    const v = live.current;
    // Um toque rápido também vale: a ação segue sozinha até o fim.
    if (v.held && performance.now() - v.press < 260) v.latched = true;
    v.held = false;
  };
  const down = (e: React.PointerEvent) => {
    if (e.button || !begun || paused || (e.target as Element).closest('button,input,a')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    sound.resume();
    if (beat.gate === 'hold') press();
    if (beat.gate === 'drag') live.current.drag = { x: e.clientX, y: e.clientY, g: live.current.goal, dir: 0 };
  };
  const slide = (e: React.PointerEvent) => {
    const v = live.current;
    v.aim = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1];
    if (!v.drag || beat.gate !== 'drag') return;
    const small = Math.min(innerWidth, innerHeight),
      dx = e.clientX - v.drag.x,
      dy = e.clientY - v.drag.y;
    let g = v.drag.g;
    if (scene.id === 'lua') {
      // A Lua acompanha o dedo ao longo do caminho até o Sol.
      const tall = innerHeight > innerWidth;
      const [mx, my] = moonStart(tall).map((x) => x * moonUnit(tall) * small);
      g += (dx * mx + dy * my) / (mx * mx + my * my);
    } else {
      const d = beat.axis === 'y' ? dy : dx;
      // A primeira puxada decide o sentido. Assim nenhum lado parece travado.
      if (!v.drag.dir && Math.abs(d) > 10) v.drag.dir = v.drag.g > 0.02 ? 1 : Math.sign(d);
      g += (d * (v.drag.dir || 1)) / (small * (beat.axis === 'y' ? 0.42 : 0.55));
    }
    v.goal = g > 0.96 ? 1 : Math.max(0, g);
  };
  const up = () => {
    release();
    // Quem solta perto do fim não precisa acertar o último milímetro.
    if (live.current.drag && live.current.goal > 0.8) live.current.goal = 1;
    live.current.drag = null;
    if (matchMedia('(pointer: coarse)').matches) live.current.aim = [0, 0];
  };
  const key = (e: React.KeyboardEvent) => {
    if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLInputElement || e.target instanceof HTMLAnchorElement) return;
    if (e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) pause((x) => !x);
    }
    if (e.key === 'ArrowRight' && !beat.options) advance();
  };
  const turn = begun && !ended && !!beat.gate;
  const card = !beat.say && !!beat.text;
  const other = forks.flatMap((f) => f.options.filter((o) => !path.includes(o.to)));
  const seen = [...new Set(['lua', 'saturno', 'mansa', 'gigante'].filter((x) => path.includes(x)).concat('buraco', 'lente', 'tempo'))];
  const watched = seen.map((id) => byId.get(id)!).slice(0, 5);
  return (
    <dialog
      ref={dialog}
      className={
        'raio' + (turn ? ' your-turn' : '') + (idle && !turn && !paused && !ended ? ' quiet' : '') + (scene.id === 'volta' ? ' passing' : '')
      }
      aria-label="O Último Raio, filme interativo"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={key}
    >
      <div
        className="raio-stage"
        tabIndex={-1}
        data-scene={scene.id}
        data-beat={beat.key}
        data-gate={beat.gate}
        onPointerDown={down}
        onPointerMove={slide}
        onPointerUp={up}
        onPointerCancel={up}
        onContextMenu={(e) => e.preventDefault()}
      >
        {flat ? (
          <img key={scene.world} className="raio-still" src={asset(stills[scene.world])} alt="" />
        ) : (
          <canvas ref={canvas} role="img" aria-label={scene.title + (beat.text ? '. ' + beat.text : '')} />
        )}
        <i className="matte top" aria-hidden="true" />
        <i className="matte bottom" aria-hidden="true" />
        <div ref={veil} className="veil shut" />
        {waiting && (
          <p className="raio-loading" role="status">
            Preparando a cena…
          </p>
        )}
        {begun && !ended && (
          <>
            {(scene.clock || beat.key === 'salto') && (
              <div className="raio-clock" key={scene.id === 'noite' ? 'noite' : 'filme'}>
                <b ref={clock} role="timer" aria-live="off" />
                <span>{scene.id === 'noite' && beat.key !== 'salto' ? 'a última luz chegou' : 'até a luz chegar'}</span>
              </div>
            )}
            <div className="raio-words" aria-live="polite">
              {beat.text && (
                <p key={scene.id + beat.key} className={card ? 'card' : 'spoken'}>
                  {beat.text}
                </p>
              )}
              {beat.gate && (
                <p key={scene.id + beat.key} className="ask" id="raio-ask">
                  {beat.prompt}
                </p>
              )}
            </div>
            {beat.gate === 'hold' && (
              <button
                key={scene.id + beat.key}
                type="button"
                className="raio-hold"
                aria-label={beat.prompt}
                onPointerDown={(e) => {
                  if (e.button) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  press();
                }}
                onPointerUp={release}
                onPointerCancel={release}
                onKeyDown={(e) => {
                  if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                    e.preventDefault();
                    press();
                  }
                }}
                onKeyUp={(e) => (e.key === ' ' || e.key === 'Enter') && release()}
                onClick={(e) => {
                  // Leitores de tela acionam o botão sem ponteiro nem tecla.
                  if (!e.detail && !live.current.held) live.current.latched = true;
                }}
              >
                <i ref={ring} />
              </button>
            )}
            {beat.gate === 'drag' && (
              <input
                key={scene.id + beat.key}
                ref={slider}
                className="raio-drag"
                type="range"
                min="0"
                max="100"
                defaultValue="0"
                aria-labelledby="raio-ask"
                onChange={(e) => {
                  const g = +e.target.value / 100;
                  live.current.goal = g > 0.95 ? 1 : g;
                }}
              />
            )}
            {beat.options && (
              <div className="raio-choices">
                {beat.options.map((o) => (
                  <button type="button" key={o.to} onClick={() => choose(o.to)}>
                    {o.label}
                    {path.includes(o.to) && <small>já visto</small>}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        {!begun && (
          <div className="raio-start">
            <h2>O Último Raio</h2>
            <p>E se o Sol se apagasse agora? Um filme em que você decide o caminho.</p>
            <button type="button" autoFocus onClick={() => {
                // O toque libera o som no celular.
                sound.start(voiced);
                begin(true);
              }}>
              Começar
            </button>
          </div>
        )}
        {ended && (
          <div className="raio-end" tabIndex={-1}>
            <h2>{other.length ? 'Este foi um dos caminhos.' : 'Você viu todos os caminhos.'}</h2>
            <p>
              {other.length
                ? 'Em ' + (other.length > 1 ? 'dois momentos' : 'um momento') + ' o filme podia ter seguido por outro lado.'
                : 'Agora é a sua vez de mexer em cada fenômeno.'}
            </p>
            <div className="raio-roads">
              {other.map((o) => (
                <button
                  type="button"
                  key={o.to}
                  onClick={() => {
                    // Volta um plano antes do cruzamento e já segue pelo lado que faltava.
                    detour.current = true;
                    roads.current = [...roads.current, o.to];
                    setPath(roads.current);
                    void go(o.to);
                  }}
                >
                  {o.again}
                </button>
              ))}
              {!other.length && (
                <button
                  type="button"
                  onClick={() => {
                    detour.current = false;
                    void go(opening);
                  }}
                >
                  Ver de novo
                </button>
              )}
            </div>
            <h3>Mexa no que você acabou de ver</h3>
            <ul>
              {watched.map((s) => (
                <li key={s.id}>
                  <a
                    href={'#aula-' + s.lesson}
                    onClick={(e) => {
                      e.preventDefault();
                      close('aula-' + s.lesson);
                    }}
                  >
                    {lessons[s.lesson! - 1]?.copy[0]}
                  </a>
                </li>
              ))}
            </ul>
            <button type="button" className="raio-all" onClick={() => close('atalhos')}>
              Ver as 118 aulas
            </button>
          </div>
        )}
        <div className="raio-tools">
          {begun && !ended && (
            <>
              <button type="button" aria-label={paused ? 'Continuar o filme' : 'Pausar o filme'} onClick={() => pause(!paused)}>
                <i className={paused ? 'play' : 'stop'} />
              </button>
              <button
                type="button"
                aria-label="Som"
                aria-pressed={voiced}
                title={voiced ? 'Desligar o som' : 'Ligar o som'}
                onClick={() => {
                  setVoiced(!voiced);
                  keep(narrationKey, !voiced);
                  sound.mute(voiced);
                }}
              >
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" />
                  {voiced ? <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /> : <path d="m16 9.5 5 5m0-5-5 5" />}
                </svg>
              </button>
              {!beat.options && (
                <button type="button" className="ahead" onClick={advance}>
                  Avançar
                </button>
              )}
            </>
          )}
          <button type="button" className="leave" aria-label="Sair do filme" onClick={() => close()}>
            ×
          </button>
        </div>
        {paused && !ended && (
          <button type="button" className="raio-paused" onClick={() => pause(false)}>
            Continuar
          </button>
        )}
      </div>
    </dialog>
  );
}
