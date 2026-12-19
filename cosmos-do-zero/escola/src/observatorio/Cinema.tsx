import { positionAt, secondsAt } from './leda';
import { asset } from './assets';
import tracks from './gravacoes.json';
import { script, recordingId } from './falas';
import { Still } from './Quadro';
import { useEffect, useRef, useState } from 'react';
import { Atmosphere } from './Travessia';
import { light, specials } from './Imersao';
import type { Lesson } from './Journey';
import { keep, read } from './memoria';
import { bookmark } from '../film/drive';

const places: Record<string, [number, number]> = {
  'barra mansa': [-22.54, -44.17],
  'rio de janeiro': [-22.9, -43.17],
  'sao paulo': [-23.55, -46.63],
  'belo horizonte': [-19.92, -43.94],
  resende: [-22.47, -44.44],
  'volta redonda': [-22.52, -44.1],
  brasilia: [-15.8, -47.9],
  salvador: [-12.97, -38.51],
  recife: [-8.05, -34.88],
  curitiba: [-25.43, -49.27],
  manaus: [-3.1, -60.02],
  'porto alegre': [-30, -51.2],
  fortaleza: [-3.73, -38.5],
};
function cityPoint(name: string) {
  return places[
    name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .split(/[,/-]/)[0]
      .trim()
      .toLowerCase()
  ];
}
const toggles: Record<number, string[]> = {
  26: ['Manter a gravidade', 'Desligar a gravidade'],
  47: ['Usar a massa do Sol', 'Usar estrela massiva'],
  79: ['Só movimento observado', 'Comparar com a matéria visível'],
  117: ['Planeta maior', 'Planeta menor'],
};
const cuts = Object.keys(specials).map(Number);
type Point = [number, number];
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function Cinema({ lessons, chapters }: { lessons: Lesson[]; chapters: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const [n, go] = useState(-2),
    [town, city] = useState(''),
    [coords, pin] = useState<Point>(),
    [message, say] = useState('');
  const [paused, pause] = useState(false),
    [voice, speak] = useState(false),
    [mode, change] = useState(false),
    [progress, seek] = useState(0),
    [speed, rate] = useState(1);
  const [finished, finish] = useState(false);
  const pos = useRef(0),
    pending = useRef(0),
    narration = useRef<HTMLAudioElement>(null);
  const track = recordingId(n, mode);
  const cues: number[] | undefined = (tracks as Record<string, number[]>)[track];
  const voiced = voice && !!cues;
  type Lens = NonNullable<Awaited<ReturnType<typeof import('./Horizon').makeLens>>>;
  const horizonRef = useRef<{ view: HTMLCanvasElement; lens: Lens; slow: number } | null>(null);
  const cachedVoice = useRef('');
  useEffect(
    () => () => {
      if (cachedVoice.current) URL.revokeObjectURL(cachedVoice.current);
      cachedVoice.current = '';
    },
    [track],
  );
  const lesson = lessons[n - 1],
    intro = n === 0,
    end = n === 119;
  const subs = n >= 0 ? script(n, lesson, town, mode) : [''];
  const idx = Math.min(subs.length - 1, Math.floor(progress * subs.length));
  const duration =
    subs.length * Math.max(intro || end ? 3300 : 4100, Math.max(...subs.map((t) => t.length)) * 55);
  const setTime = (t: number) => {
    pos.current = t;
    seek(t);
    finish(false);
  };
  function play(k: number) {
    change(false);
    setTime(0);
    go(k);
    pause(reduce());
    say('');
    if (k > 0 && k <= 118) {
      keep(bookmark, [lessons[k - 1].key, 0]);
      dispatchEvent(new CustomEvent('cosmos:filme', { detail: k }));
    }
  }
  function close(hash?: string) {
    pending.current++;
    dialog.current?.close();
    go(-2);
    speak(false);
    if (hash)
      requestAnimationFrame(() => {
        if (location.hash === '#' + hash) document.getElementById(hash)?.scrollIntoView();
        else location.hash = hash;
      });
  }
  useEffect(() => {
    const open = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest<HTMLElement>('[data-screen]');
      if (!target) return;
      const id = target.dataset.screen!;
      if (!dialog.current!.open) {
        document.querySelector<HTMLButtonElement>('.ex header .sound[aria-pressed="true"]')?.click();
        city(read('cosmos:cidade', ''));
        pin(undefined);
        dialog.current!.showModal();
      }
      play(id === 'origem' ? -1 : +id);
    };
    const hide = () => {
      if (document.hidden) pause(true);
    };
    document.addEventListener('click', open);
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('click', open);
      document.removeEventListener('visibilitychange', hide);
    };
  }, []);
  useEffect(() => {
    const player = narration.current;
    if (!player || !voiced || !cues || paused || finished) return;
    let active = true;
    const fail = () => {
      if (!active) return;
      speak(false);
      say('Não foi possível tocar a narração. Você pode seguir com as legendas.');
    };
    const src = cachedVoice.current || asset('/leda/' + track + '.mp3');
    const offset = secondsAt(cues, pos.current);
    const controller = new AbortController();
    // Alguns servidores respondem sempre com o arquivo inteiro. Nesse caso
    // o navegador pode limitar a busca ao segundo zero. Uma cópia local
    // devolve o avanço e o retrocesso e é liberada ao trocar de aula.
    const play = async () => {
      if (player.getAttribute('src') !== src) player.src = src;
      if (
        offset > 0.08 &&
        !src.startsWith('blob:') &&
        player.readyState >= 1 &&
        (!player.seekable.length || player.seekable.end(0) === 0)
      ) {
        const res = await fetch(src, { signal: controller.signal });
        if (!res.ok) throw Error('Áudio indisponível');
        const blob = await res.blob();
        if (!active) return;
        cachedVoice.current = URL.createObjectURL(blob);
        player.src = cachedVoice.current;
      }
      player.currentTime = offset;
      player.playbackRate = speed;
      await player.play();
    };
    const timer = window.setTimeout(() => {
      if (player.readyState < 2) fail();
    }, 12000);
    player.addEventListener('error', fail);
    play().catch(fail);
    return () => {
      active = false;
      controller.abort();
      clearTimeout(timer);
      player.removeEventListener('error', fail);
      player.pause();
    };
  }, [voiced, paused, finished, track, cues, mode]);
  useEffect(() => {
    if (narration.current) narration.current.playbackRate = speed;
  }, [speed]);
  useEffect(() => {
    if (
      n !== 50 ||
      reduce() ||
      ('connection' in navigator && (navigator.connection as { saveData?: boolean })?.saveData)
    )
      return;
    const view = document.createElement('canvas');
    if (!view.getContext('webgl2', { failIfMajorPerformanceCaveat: true, powerPreference: 'low-power' }))
      return;
    const controller = new AbortController();
    const { signal } = controller;
    void import('./Horizon')
      .then(async ({ makeLens }) => {
        if (signal.aborted) return;
        const lens = await makeLens(view, signal);
        if (!lens) return;
        if (signal.aborted) {
          lens.dispose();
          return;
        }
        horizonRef.current = { lens, view, slow: 0 };
      })
      .catch(() => {
        /* A cena pré-renderizada preserva o arco sem WebGL. */
      });
    return () => {
      controller.abort();
      horizonRef.current?.lens.dispose();
      horizonRef.current = null;
    };
  }, [n]);
  useEffect(() => {
    if (n < 0) return;
    let frame = 0,
      alive = true,
      last = 0,
      attempts = 0,
      drawn = -1;
    const target = canvas.current!;
    const point = coords || cityPoint(town);
    const quiet = reduce();
    target.removeAttribute('data-frame');
    const load = async () => {
      const { project } = await import('./filme');
      if (!alive) return;
      const tick = (now: number) => {
        if (!alive) return;
        if (last && now - last < 1000 / 31) {
          frame = requestAnimationFrame(tick);
          return;
        }
        const delta = last ? Math.min(125, now - last) : 0;
        last = now;
        const prev = pos.current;
        const player = narration.current;
        const t = paused
          ? prev
          : voiced && player && cues
            ? player.ended
              ? 1
              : player.readyState < 2
                ? prev
                : positionAt(cues, player.currentTime)
            : Math.min(1, prev + (delta * speed) / duration);
        const q = quiet ? Math.floor(t * 100) / 100 : t;
        if (q !== drawn) {
          const hole = horizonRef.current;
          if (n === 50 && hole && !hole.view.getContext('webgl2')?.isContextLost()) {
            const started = performance.now();
            hole.lens.draw(20 - 7 * q, 0.07 + 0.23 * Math.sin(q * Math.PI), q * 12);
            target.getContext('2d')!.drawImage(hole.view, 0, 0, target.width, target.height);
            // Preserve o ritmo da narração se a GPU não sustentar a simulação.
            hole.slow = performance.now() - started > 65 ? hole.slow + 1 : 0;
            if (hole.slow >= 3) {
              hole.lens.dispose();
              horizonRef.current = null;
            }
          } else if (!project(target, n, q, mode, point)) {
            if (++attempts < 160) {
              frame = requestAnimationFrame(tick);
              return;
            }
            say('A imagem não carregou. Você pode voltar à aula e tentar novamente.');
            pause(true);
            return;
          }
          drawn = q;
          target.dataset.frame = String(n);
        }
        pos.current = t;
        if (t !== prev || t === 1) seek(t);
        if (t >= 1 && !paused) {
          if (lesson) light(n);
          if (intro || end || cuts.includes(n) || n === 118) {
            finish(true);
            pause(true);
          } else play(n + 1);
          return;
        }
        if (!paused) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    load().catch(() => say('Não foi possível carregar o filme. Volte à aula e tente de novo.'));
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
    };
  }, [n, paused, mode, speed, duration, coords, voiced, cues, paused ? progress : null]);
  function gps() {
    if (!navigator.geolocation) {
      say('Localização indisponível. Você pode digitar sua cidade.');
      return;
    }
    const request = ++pending.current;
    say('Localizando…');
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        if (request !== pending.current) return;
        pin([c.latitude, c.longitude]);
        say('Ponto localizado. A posição só será usada nesta viagem.');
      },
      () => {
        if (request === pending.current)
          say('Sem acesso à localização. Digite sua cidade ou siga sem informar.');
      },
      { timeout: 6500, maximumAge: 300000 },
    );
  }
  function begin() {
    pending.current++;
    keep('cosmos:cidade', town.trim());
    dispatchEvent(new Event('cosmos:cidade'));
    play(0);
  }
  function scrub(x: number) {
    pause(true);
    setTime(Math.min(0.9999, Math.max(0, x)));
  }
  function drag(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!e.buttons && e.type !== 'pointerdown') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const box = e.currentTarget.getBoundingClientRect();
    scrub((e.clientX - box.left) / box.width);
  }
  const backTo = n === 117 ? 'tess' : end ? 'meu-ceu' : intro ? 'aula-1' : 'aula-' + n;
  return (
    <dialog
      className="theater"
      aria-label="Cinema interativo"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      {n !== -2 && (
        <div className="show">
          <audio ref={narration} preload="none" />
          <div className="show-top">
            <button aria-label="Fechar cinema" onClick={() => close()}>
              ×
            </button>
            <strong>
              {end ? 'A volta para casa' : lesson ? chapters[lesson.chapter - 1] : 'Cosmos do Zero'}
            </strong>
            <Atmosphere />
          </div>
          {n === -1 ? (
            <form
              className="origin"
              onSubmit={(e) => {
                e.preventDefault();
                begin();
              }}
            >
              <h2>Onde você está agora?</h2>
              <label>
                Sua cidade · opcional
                <input
                  placeholder="Ex. Barra Mansa"
                  maxLength={42}
                  value={town}
                  onChange={(e) => {
                    pending.current++;
                    pin(undefined);
                    city(e.target.value);
                    say('');
                  }}
                />
              </label>
              <button type="button" onClick={gps}>
                Usar minha localização
              </button>
              <p role="status">
                {message ||
                  (town && !cityPoint(town)
                    ? 'Vamos usar o nome na viagem. Para marcar o ponto no planeta, use sua localização.'
                    : 'A cidade fica neste navegador. As coordenadas não são gravadas.')}
              </p>
              <button className="primary">Partir da Terra →</button>
              <button type="button" onClick={() => close('aula-1')}>
                Pular abertura
              </button>
            </form>
          ) : (
            <>
              <div className="projection">
                <div className="cinema-screen">
                  <canvas
                    ref={canvas}
                    width={960}
                    height={540}
                    onPointerDown={drag}
                    onPointerMove={drag}
                    aria-label={subs[idx]}
                    role="img"
                  />
                  {lesson && progress < 0.13 && !paused && (
                    <div
                      key={n}
                      className="cinema-title"
                      style={{ opacity: Math.min(1, (0.13 - progress) * 20) }}
                    >
                      <Still n={n} alt="" />
                    </div>
                  )}
                </div>
                <small>
                  {n === 22
                    ? 'Caranguejo · VLA, Spitzer, Hubble, XMM-Newton e Chandra'
                    : n === 0 || end
                      ? 'Ilustração · distâncias fora de escala'
                      : 'Modelo ilustrativo · deslize para controlar'}
                </small>
              </div>
              <div className="subtitle">
                <strong>
                  {intro ? 'Sua viagem' : end ? town || 'Terra' : specials[n] || 'Cosmos do Zero'}
                </strong>
                <p>{subs[idx]}</p>
                {end && idx === 6 && <small>NEXO Research Institute</small>}
              </div>
              <div className="transport">
                {message && <small role="status">{message}</small>}
                <input
                  aria-label="Avançar e recuar na cena"
                  type="range"
                  min="0"
                  max="1000"
                  value={Math.round(progress * 1000)}
                  onChange={(e) => scrub(+e.target.value / 1000)}
                />
                <div>
                  <button aria-label="Aula anterior" disabled={!n} onClick={() => play(n - 1)}>
                    ‹
                  </button>
                  <button
                    aria-label={paused ? 'Reproduzir filme' : 'Pausar filme'}
                    onClick={() => {
                      if (finished) setTime(0);
                      pause(!paused);
                    }}
                  >
                    {finished ? '↻' : paused ? <i className="play-shape" /> : <i className="pause-shape" />}
                  </button>
                  <button
                    aria-label={end ? 'Ver meu céu' : 'Próxima aula'}
                    onClick={() => (end ? close('meu-ceu') : play(n + 1))}
                  >
                    ›
                  </button>
                  <button onClick={() => rate(speed === 1 ? 1.5 : speed === 1.5 ? 0.75 : 1)}>{speed}×</button>
                  <button
                    aria-pressed={voiced}
                    aria-label={voiced ? 'Desligar narração da Leda' : 'Ouvir narração da Leda'}
                    disabled={!cues}
                    onClick={() => {
                      say('');
                      speak(!voice);
                      if (paused && !voice) {
                        if (finished) setTime(0);
                        pause(false);
                      }
                    }}
                  >
                    {cues ? (voiced ? 'Leda ✓' : 'Leda ○') : 'CC'}
                  </button>
                </div>
                {toggles[n] && (
                  <button
                    onClick={() => {
                      setTime(0);
                      change(!mode);
                      pause(reduce());
                    }}
                  >
                    {toggles[n][+mode]}
                  </button>
                )}
                <div className="destinations">
                  <button className="primary" onClick={() => close(backTo)}>
                    {intro
                      ? 'Explorar a Terra'
                      : end
                        ? 'Meu céu'
                        : n === 117
                          ? 'Investigar com a TESS'
                          : n === 118
                            ? 'Testar a câmera'
                            : 'Experimentar'}{' '}
                    →
                  </button>
                  {!end && (
                    <button onClick={() => play(n + 1)}>
                      {intro ? 'Ver como filme' : n === 118 ? 'Voltar para casa' : 'Continuar filme'}
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </dialog>
  );
}
