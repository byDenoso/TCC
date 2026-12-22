import { EvidenceScene, Echo, tasks } from './Prova';
import {
  mysteries,
  mysteryKey,
  routeFor,
  storyRoute,
  pauseKey,
  recordKey,
  type Findings,
  type Checkpoint,
} from './misterios';
import { Voo, Signature } from './Voo';
import { pauses, caption } from './direcao';
import { positionAt, secondsAt } from './narrado';
import { asset } from './assets';
import tracks from './gravacoes.json';
import { script, recordingId } from './falas';
import { Still } from './Quadro';
import { useEffect, useRef, useState } from 'react';
import { Atmosphere } from './Travessia';
import { light } from './Imersao';
import { specials } from './capitulos';
import type { Lesson } from './Journey';
import { keep, read, narrationKey, narrationPreference } from './memoria';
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
// Pausas de escuta após uma frase completa. A explicação técnica continua em Mais detalhes.
const concise = new Set([63, 88, 97, 103, 104, 105, 107, 113]);
const quickVoice = new Set([1, 4, 5, 6, 8, 9, 10, 11, 25, 33, 45, 53, 92, 93, 96, 97]);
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
  const [mystery, chooseMystery] = useState(-1);
  const [answer, respond] = useState(-1);
  const chosenSpeed = useRef<number | null>(null);
  const story = mysteries[mystery];
  const index = story?.steps.indexOf(n) ?? -1;
  const lastStep = !!story && index === story.steps.length - 1;
  const [quiet, restoreQuiet] = useState(false);
  const [proof, setProof] = useState(-1);
  const [first, setFirst] = useState('');
  const trial = !!story && finished && lastStep && answer === story.correct;
  const solved = trial && proof === tasks[mystery].target;
  const phase = index < 2 ? index : solved ? 5 : trial ? 4 : answer >= 0 ? 3 : 2;
  const [linkCopied, copy] = useState(false);
  const task = tasks[mystery];
  const storyLine = story && (solved ? story.end : trial ? task.ask : story.clues[index]);
  function answerStory(i: number) {
    restoreQuiet(false);
    if (!first) setFirst(story.options[i]);
    respond(i);
  }
  function test(i: number) {
    if (solved) return;
    restoreQuiet(false);
    setProof(i);
    if (i !== task.target) return;
    const findings = read<Findings>(recordKey, {});
    if (!findings[mystery])
      keep(recordKey, {
        ...findings,
        [mystery]: { first: first || story.options[answer], proof: task.note },
      });
    if (mystery === 2) keep('cosmos:tess-amostra', 1);
    const saved = read<number[]>(mysteryKey, []);
    if (!saved.includes(mystery)) keep(mysteryKey, [...saved, mystery]);
    dispatchEvent(new Event('cosmos:enigma'));
  }
  const timeline = useRef<HTMLInputElement>(null),
    titleRef = useRef<HTMLDivElement>(null);
  const pos = useRef(0),
    pending = useRef(0),
    narration = useRef<HTMLAudioElement>(null);
  const [ask, question] = useState(false),
    [guess, mark] = useState(0.5),
    [quietView, hideTools] = useState(false);
  const asked = useRef(false),
    finger = useRef<number | null>(null);
  function preference(value: boolean) {
    speak(value);
    keep(narrationKey, value);
    dispatchEvent(new Event('cosmos:voz'));
  }
  const track = recordingId(n, mode);
  const originalCues: number[] | undefined = (tracks as Record<string, number[]>)[track];
  const brief = concise.has(n) || (!!story && [111, 116, 67].includes(n));
  const cues = brief ? originalCues?.slice(0, 2) : originalCues;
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
  const lines = n >= 0 ? script(n, lesson, '', mode) : [''];
  const subs = brief ? lines.slice(0, 2) : lines;
  const line = caption(subs, progress);
  const idx = Math.min(subs.length - 1, Math.floor(progress * subs.length));
  const [holdFrame, holdHere] = useState(false);
  const closing =
    n === 47 && !mode
      ? [
          'A última luz de uma gigante',
          'O núcleo da estrela massiva desaba. Se o que sobra for compacto o bastante, pode nascer um buraco negro.',
        ]
      : n === 26 && !mode
        ? [
            'A curva que sumiu',
            'Sem gravidade a estação seguiria em linha reta. É a queda contínua que curva o caminho em volta da Terra.',
          ]
        : n === 117 && mode
          ? [
              'Um eclipse em miniatura',
              'Na mesma estrela, o planeta maior cobre mais luz. O brilho cai mais durante a passagem.',
            ]
          : lesson?.turn;
  const readTime = Math.max(3400, (closing?.[1]?.length || 0) * 48);
  const automatic = !!lesson && !story && !cuts.includes(n) && n !== 118;
  useEffect(() => {
    if (!finished || !automatic || holdFrame || document.hidden || reduce()) return;
    const hold = window.setTimeout(() => play(n + 1), readTime);
    const stop = () => {
      if (document.hidden) {
        clearTimeout(hold);
        holdHere(true);
      }
    };
    document.addEventListener('visibilitychange', stop);
    return () => {
      clearTimeout(hold);
      document.removeEventListener('visibilitychange', stop);
    };
  }, [finished, automatic, n, holdFrame, readTime]);
  const duration =
    subs.length * Math.max(intro || end ? 3300 : 4100, Math.max(...subs.map((t) => t.length)) * 55);
  const setTime = (t: number) => {
    pos.current = t;
    seek(t);
    finish(false);
    holdHere(false);
  };
  function play(k: number, restore = false, savedStory?: Checkpoint) {
    restoreQuiet(!!savedStory?.finished);
    respond(savedStory?.answer ?? -1);
    setFirst(savedStory?.first || '');
    setProof(savedStory?.proof ?? -1);
    copy(false);
    rate(chosenSpeed.current ?? (quickVoice.has(k) ? (k === 10 ? 0.8 : 0.9) : 1));
    const saved = restore
      ? read<[number, boolean, boolean]>('cosmos:corte:' + k, [0, k === 47, false])
      : ([0, k === 47, false] as const);
    const start = savedStory?.pos ?? (saved[0] > 0 && saved[0] < 0.99 ? saved[0] : 0);
    const cue = pauses[k]?.[0];
    const gate = savedStory?.ask ?? (cue != null && !!(saved[2] || (cue === 0 && !start)));
    asked.current = cue == null || start >= cue;
    change(saved[1]);
    question(gate);
    hideTools(false);
    mark(0.5);
    setTime(start);
    go(k);
    finish(!!savedStory?.finished);
    pause(gate || reduce() || !!savedStory);
    say('');
    if (k >= 0 && k < 120) mark(read('cosmos:palpite-transito', 0.5));
    if (k > 0 && k <= 118) {
      keep(bookmark, [lessons[k - 1].key, 0]);
      dispatchEvent(new CustomEvent('cosmos:filme', { detail: k }));
    }
  }
  function storeStory() {
    if (!story || index < 0) return;
    keep(pauseKey(mystery), { scene: index, pos: pos.current, ask, finished, answer, first, proof, solved });
    dispatchEvent(new Event('cosmos:pista'));
  }
  function close(hash?: string) {
    if (story) {
      storeStory();
      keep('cosmos:experiencia', hash === story.lab ? mystery : -1);
      if (!hash || hash === 'misterios') {
        history.replaceState(history.state, '', routeFor(mystery));
        hash = undefined;
        requestAnimationFrame(() =>
          document.getElementById('misterios')?.scrollIntoView({ behavior: 'instant' }),
        );
      }
    }
    if (!story && n >= 0) keep('cosmos:corte:' + n, [pos.current, mode, ask]);
    pending.current++;
    dialog.current?.close();
    go(-2);
    if (hash)
      requestAnimationFrame(() => {
        if (location.hash === '#' + hash) document.getElementById(hash)?.scrollIntoView();
        else location.hash = hash;
      });
  }
  useEffect(() => {
    function enter(i: number, scene: number, restore: boolean) {
      const saved = restore ? read<Checkpoint | null>(pauseKey(i), null) : null;
      const resume = saved?.scene === scene ? saved : undefined;
      keep('cosmos:poster', i);
      chooseMystery(i);
      city(read('cosmos:cidade', ''));
      pin(undefined);
      speak(narrationPreference(true));
      if (!dialog.current!.open) dialog.current!.showModal();
      play(mysteries[i].steps[scene], false, resume);
      if (restore) pause(true);
    }
    const navigate = () => {
      const route = storyRoute(location.hash);
      if (route && route.scene >= 0) enter(route.i, route.scene, true);
      else if (dialog.current?.open) {
        dialog.current.close();
        go(-2);
      }
    };
    navigate();
    window.addEventListener('hashchange', navigate);
    const open = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest<HTMLElement>('[data-screen]');
      if (!target) return;
      const id = target.dataset.screen!;
      const route = target.dataset.mystery;
      if (route != null) {
        const i = Number(route),
          scene = mysteries[i].steps.indexOf(+id);
        document.querySelector<HTMLButtonElement>('.cz-header .sound[aria-pressed="true"]')?.click();
        history.pushState(history.state, '', routeFor(i, scene));
        enter(i, scene, target.dataset.continue === 'true');
        return;
      }
      chooseMystery(-1);
      if (!dialog.current!.open) {
        document.querySelector<HTMLButtonElement>('.cz-header .sound[aria-pressed="true"]')?.click();
        city(read('cosmos:cidade', ''));
        pin(undefined);
        dialog.current!.showModal();
      }
      if (target.dataset.narrated != null) preference(target.dataset.narrated === 'true');
      else speak(narrationPreference(route != null || id === '119'));
      play(id === 'origem' ? -1 : +id, route == null);
    };
    const hide = () => {
      if (document.hidden) pause(true);
    };
    document.addEventListener('click', open);
    document.addEventListener('visibilitychange', hide);
    return () => {
      window.removeEventListener('hashchange', navigate);
      document.removeEventListener('click', open);
      document.removeEventListener('visibilitychange', hide);
    };
  }, []);
  useEffect(() => {
    if (n < 0) return;
    if (story) {
      history.replaceState(history.state, '', routeFor(mystery, index));
      storeStory();
    }
    const save = () => (story ? storeStory() : keep('cosmos:corte:' + n, [pos.current, mode, ask]));
    const interval = story && !paused ? window.setInterval(storeStory, 1250) : 0;
    const page = () => {
      if (document.hidden) save();
    };
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', page);
    return () => {
      clearInterval(interval);
      window.removeEventListener('pagehide', save);
      document.removeEventListener('visibilitychange', page);
    };
  }, [n, mode, ask, story, answer, proof, finished, paused, paused ? progress : null]);
  useEffect(() => {
    hideTools(false);
    if (n < 0 || paused || ask || reduce()) return;
    const timer = setTimeout(() => hideTools(true), 3400);
    return () => clearTimeout(timer);
  }, [n, paused, ask, voice, speed]);
  useEffect(() => {
    const player = narration.current;
    if (!player || !voiced || !cues || paused || finished) return;
    let active = true;
    const fail = () => {
      if (!active) return;
      speak(false);
      say('Não foi possível tocar a narração. Você pode seguir com as legendas.');
    };
    const src = cachedVoice.current || asset('/narrado/' + track + '.mp3');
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
  }, [voiced, paused, finished, track, originalCues, mode]);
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
    const controller = new AbortController();
    const { signal } = controller;
    // Entregue primeiro a imagem do disco. A inicialização da GPU não bloqueia a abertura.
    let raf = 0;
    const limit = performance.now() + 6000;
    const prepare = () => {
      if (signal.aborted || performance.now() > limit) return;
      if (canvas.current?.dataset.frame !== '50') {
        raf = requestAnimationFrame(prepare);
        return;
      }
      const view = document.createElement('canvas');
      if (!view.getContext('webgl2', { failIfMajorPerformanceCaveat: true, powerPreference: 'low-power' }))
        return;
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
          /* O disco pré-renderizado continua animado. */
        });
    };
    raf = requestAnimationFrame(prepare);
    return () => {
      controller.abort();
      cancelAnimationFrame(raf);
      horizonRef.current?.lens.dispose();
      horizonRef.current = null;
    };
  }, [n]);
  useEffect(() => {
    if (n < 0 || trial) return;
    let frame = 0,
      alive = true,
      last = 0,
      attempts = 0,
      drawn = -1;
    const target = canvas.current!;
    if (n === 119) target.dataset.found = read<number[]>('cosmos:estrelas:1', []).join(',');
    let previousCaption = '',
      lastUI = -Infinity;
    target.dataset.town=town;
    const point = coords || cityPoint(town);
    // O projetor trabalha em coordenadas lógicas. Renderize na resolução de exibição
    // sem fazer uma segunda cópia de cada quadro e recupere os detalhes em pausa.
    const mobile = !paused && innerWidth <= 520 && n !== 119;
    let budget = mobile ? Math.min(656, Math.ceil((innerWidth * 1.45) / 16) * 16) : 960;
    let deadline = 0,
      late = 0;
    const buffer = target;
    if (n === 111 && story) target.dataset.blind = 'yes';
    else delete target.dataset.blind;
    const resize = () => {
      if (target.width !== budget) {
        target.width = budget;
        target.height = (budget * 9) / 16;
      }
    };
    resize();
    const quiet = reduce();
    target.removeAttribute('data-frame');
    const load = async () => {
      const { project } = await import('./filme');
      if (!alive) return;
      const tick = (now: number) => {
        if (!alive) return;
        if (last && now < deadline - 1.1) {
          frame = requestAnimationFrame(tick);
          return;
        }
        deadline = deadline && now - deadline < 32 ? deadline + 1000 / 30 : now + 1000 / 30;
        if (mobile && last && budget > 464) {
          late = now - last > 48 ? late + 1 : Math.max(0, late - 0.25);
          if (late >= 2) {
            budget = Math.max(464, budget - 80);
            resize();
            late = 0;
            drawn = -1;
          }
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
        if (!paused && !asked.current && pauses[n] && t >= pauses[n][0]) {
          asked.current = true;
          setTime(pauses[n][0]);
          pause(true);
          question(true);
          return;
        }
        const q = quiet ? Math.floor(t * 100) / 100 : t;
        if (q !== drawn) {
          const hole = horizonRef.current;
          if (n === 50 && hole && !hole.view.getContext('webgl2')?.isContextLost()) {
            const started = performance.now();
            hole.lens.draw(20 - 7 * q, 0.07 + 0.23 * Math.sin(q * Math.PI), q * 12);
            const ctx = target.getContext('2d')!;
            ctx.resetTransform();
            ctx.drawImage(hole.view, 0, 0, target.width, target.height);
            // Preserve o ritmo da narração se a GPU não sustentar a simulação.
            hole.slow = performance.now() - started > 65 ? hole.slow + 1 : 0;
            if (hole.slow >= 3) {
              hole.lens.dispose();
              horizonRef.current = null;
            }
          } else if (!project(buffer, n, q, mode, point)) {
            if (++attempts < 160) {
              frame = requestAnimationFrame(tick);
              return;
            }
            say('A imagem não carregou. Você pode voltar à aula e tentar novamente.');
            pause(true);
            return;
          }
          drawn = q;
          if (target.dataset.frame !== String(n)) target.dataset.frame = String(n);
          if (titleRef.current && q < 0.13)
            titleRef.current.style.opacity = String(Math.min(1, (0.13 - q) * 20));
        }
        pos.current = t;
        // A projeção acompanha o áudio. React só precisa atualizar o texto nos cortes.
        if (!paused) {
          if (timeline.current && (now - lastUI >= 80 || t === 1)) {
            timeline.current.value = String(Math.round(t * 1000));
            lastUI = now;
          }
          const next = caption(subs, t);
          if (previousCaption !== next || t === 1 || (prev < 0.13 && t >= 0.13)) {
            previousCaption = next;
            seek(t);
          }
        }
        if (t >= 1 && !paused) {
          if (!story) keep('cosmos:corte:' + n, [0, n === 47]);
          if (lesson) light(n);
          finish(true);
          pause(true);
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
  }, [
    n,
    paused,
    mode,
    speed,
    duration,
    coords,
    voiced,
    originalCues,
    ask,
    guess,
    trial,
    story,
    paused ? progress : null,
  ]);
  useEffect(() => {
    if (paused) seek(pos.current);
  }, [paused]);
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
    play(0, true);
  }
  useEffect(() => {
    if (timeline.current)
      timeline.current.value = String(Math.round(1000 * (ask && n === 117 ? guess : pos.current)));
  }, [n, paused, ask, guess, paused ? progress : null]);
  function scrub(x: number) {
    if (ask && n === 117) {
      mark(x);
      if (timeline.current) timeline.current.value = String(Math.round(x * 1000));
      return;
    }
    question(false);
    asked.current = true;
    pause(true);
    setTime(Math.min(0.9999, Math.max(0, x)));
  }
  function drag(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!e.buttons && e.type !== 'pointerdown') return;
    if (e.type === 'pointerdown') {
      finger.current = e.clientX;
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    if (finger.current != null && Math.abs(e.clientX - finger.current) < 5) return;
    finger.current = null;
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
        <div
          data-chapter={lesson?.chapter}
          className={
            'show' +
            (quietView ? ' watching' : '') +
            (story ? ' mystery-playing' : '') +
            (trial ? ' in-trial' : '') +
            (finished && lesson ? ' closing-shot' : '')
          }
          onFocusCapture={() => hideTools(false)}
          onKeyDown={(e) => {
            if (finished && automatic && e.key === 'Tab') holdHere(true);
          }}
          onPointerDownCapture={() => hideTools(false)}
        >
          <audio ref={narration} preload="none" />
          <div className="show-top">
            <button aria-label="Fechar cinema" onClick={() => close()}>
              ×
            </button>
            <strong>
              {story
                ? story.title
                : end
                  ? 'A volta para casa'
                  : lesson
                    ? chapters[lesson.chapter - 1]
                    : 'Cosmos do Zero'}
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
              <button className="primary">Partir da Terra</button>
              <button type="button" onClick={() => close('aula-1')}>
                Pular abertura
              </button>
            </form>
          ) : (
            <>
              <div
                className={'projection' + (story ? ' arrival' : '')}
                data-scene={n}
                data-focus={[1, 7, 12, 22, 47, 50, 52, 58, 68, 80, 111].includes(n) ? 'center' : 'wide'}
              >
                <div className="cinema-screen">
                  <canvas
                    ref={canvas}
                    width={960}
                    height={540}
                    onPointerDown={drag}
                    onPointerMove={drag}
                    onPointerUp={() => {
                      if (finger.current != null) hideTools(false);
                      finger.current = null;
                    }}
                    data-movie="yes"
                    data-prediction={n === 117 && asked.current ? guess : undefined}
                    data-opening={ask ? 'yes' : 'no'}
                    aria-label={subs[idx]}
                    role="img"
                  />
                  {trial && <EvidenceScene id={mystery} choice={proof} choose={test} town={town} />}
                  {story && !finished && <Voo key={n} burst />}
                  {lesson && progress < 0.13 && !pauses[n]?.length && !paused && (
                    <div key={n} ref={titleRef} className="cinema-title">
                      <Still n={n} alt="" />
                    </div>
                  )}
                </div>
                {story &&
                  (solved && finished ? (
                    <Signature id={mystery} />
                  ) : (
                    <div className="thread" aria-label={'Cena ' + (index + 1) + ' de 3'}>
                      {story.steps.map((step, j) => (
                        <i key={step} className={j <= index ? 'lit' : ''} />
                      ))}
                      <span>Cena {index + 1} de 3</span>
                    </div>
                  ))}
                {story && !finished ? (
                  <button
                    className="share-scene"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(
                          location.protocol === 'file:'
                            ? 'https://cosmos.denerpereira.com.br/' + location.hash
                            : location.href,
                        );
                        copy(true);
                      } catch {
                        say('Compartilhe o endereço desta página para abrir a mesma cena.');
                      }
                    }}
                  >
                    {linkCopied ? 'Link copiado ✓' : 'Copiar link da cena'}
                  </button>
                ) : (
                  <small>
                    {trial
                      ? 'Experiência guiada'
                      : n === 68
                        ? '← Do passado até hoje · Rebobinar →'
                        : n === 117
                          ? 'O telescópio TESS mede o brilho de estrelas.'
                          : n === 79
                            ? 'Movimento observado em azul · halo ilustrativo'
                            : n === 22
                              ? 'Caranguejo · VLA, Spitzer, ESO/VLT, XMM-Newton e Chandra'
                              : n === 0 || end
                                ? 'Ilustração · distâncias fora de escala'
                                : 'Modelo ilustrativo · deslize para controlar'}
                  </small>
                )}
              </div>
              <div className="subtitle">
                <strong>
                  {finished && lesson
                    ? story
                      ? solved
                        ? 'Mistério resolvido'
                        : trial
                          ? task.title
                          : lastStep
                            ? 'Qual é seu palpite?'
                            : 'A pista'
                      : closing[0]
                    : ask
                      ? 'Sua vez'
                      : intro
                        ? town || 'Sua viagem'
                        : end
                          ? town || 'Terra'
                          : lesson?.turn[0] || specials[n] || 'Cosmos do Zero'}
                </strong>
                <p key={finished ? 'closing' : ask ? 'cue' : line} role={finished ? 'status' : undefined}>
                  {finished && lesson ? (story ? storyLine : closing[1]) : ask ? pauses[n][1] : line}
                </p>
                {story && finished && !solved && (trial ? proof >= 0 : answer >= 0) && (
                  <div role="status" className="keep-hint">
                    {trial ? task.hint : story.hint}
                  </div>
                )}
                {trial && !solved && mystery !== 2 && (
                  <div className="cue-actions choices proof-actions">
                    {task.labels.map((label, i) => (
                      <button key={i} aria-pressed={proof === i} onClick={() => test(i)}>
                        {label}
                      </button>
                    ))}
                  </div>
                )}
                {finished && story && lastStep && !trial && (
                  <div className="cue-actions choices">
                    {story.options.map((option, i) => (
                      <button key={option} aria-pressed={i === answer} onClick={() => answerStory(i)}>
                        {option}
                      </button>
                    ))}
                  </div>
                )}
                {ask && (
                  <div className="cue-actions">
                    {pauses[n].slice(2).map((label, i) => (
                      <button
                        key={label}
                        onClick={() => {
                          if (n === 47) change(i === 0);
                          if (n === 117) {
                            keep('cosmos:palpite-transito', guess);
                            dispatchEvent(new Event('cosmos:palpite'));
                          }
                          question(false);
                          pause(false);
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
                {finished && story && (
                  <Echo
                    key={mystery + '-' + phase}
                    id={mystery}
                    phase={phase}
                    active={voice && !quiet}
                    speed={speed}
                  />
                )}
                {finished && !story && lesson && (
                  <button
                    className="challenge-link"
                    onClick={() => {
                      close('aula-' + n);
                      window.setTimeout(
                        () =>
                          document.querySelector<HTMLButtonElement>('#aula-' + n + ' .two-shots')?.click(),
                        90,
                      );
                    }}
                  >
                    Testar minha ideia
                  </button>
                )}
                {end && idx === 6 && <small>NEXO Research Institute</small>}
              </div>
              <div className="transport">
                {message && <small role="status">{message}</small>}
                <input
                  ref={timeline}
                  aria-label={
                    ask && n === 117 ? 'Marque o instante da queda de brilho' : 'Avançar e recuar na cena'
                  }
                  type="range"
                  min="0"
                  max="1000"
                  defaultValue={0}
                  onChange={(e) => scrub(+e.target.value / 1000)}
                />
                <div>
                  <button
                    aria-label={story ? 'Cena anterior' : 'Aula anterior'}
                    disabled={story ? index === 0 : !n}
                    onClick={() => play(story ? story.steps[index - 1] : n - 1)}
                  >
                    ‹
                  </button>
                  <button
                    aria-label={paused ? 'Reproduzir filme' : 'Pausar filme'}
                    onClick={() => {
                      question(false);
                      if (finished) {
                        respond(-1);
                        setProof(-1);
                        setFirst('');
                        setTime(0);
                        const first = pauses[n]?.[0] === 0;
                        asked.current = first;
                        if (first) {
                          question(true);
                          return;
                        }
                      }
                      pause(!paused);
                    }}
                  >
                    {finished ? '↻' : paused ? <i className="play-shape" /> : <i className="pause-shape" />}
                  </button>
                  <button
                    aria-label={
                      story
                        ? lastStep
                          ? 'Ver pergunta'
                          : 'Próxima cena'
                        : end
                          ? 'Ver meu céu'
                          : 'Próxima aula'
                    }
                    disabled={lastStep && finished}
                    onClick={() => {
                      if (story) {
                        if (!lastStep) play(story.steps[index + 1]);
                        else {
                          question(false);
                          asked.current = true;
                          setTime(1);
                          pause(true);
                          finish(true);
                        }
                      } else if (end) close('meu-ceu');
                      else play(n + 1);
                    }}
                  >
                    ›
                  </button>
                  <button
                    onClick={() => {
                      const next = speed === 1 ? 1.5 : speed === 1.5 ? 0.75 : 1;
                      chosenSpeed.current = next;
                      rate(next);
                    }}
                  >
                    {String(speed).replace('.', ',')}×
                  </button>
                  <button
                    aria-pressed={voiced}
                    aria-label="Narrado"
                    title={voiced ? 'Desligar narração' : 'Ouvir narração'}
                    disabled={!cues}
                    onClick={() => {
                      say('');
                      preference(!voice);
                      if (paused && !voice && !ask) {
                        if (finished) setTime(0);
                        pause(false);
                      }
                    }}
                  >
                    {cues ? (voiced ? 'Narrado ✓' : 'Narrado ○') : 'CC'}
                  </button>
                </div>
                {toggles[n] && !ask && (
                  <button
                    onClick={() => {
                      setTime(0);
                      question(false);
                      change(!mode);
                      pause(reduce());
                    }}
                  >
                    {toggles[n][+mode]}
                  </button>
                )}
                {story ? (
                  <div className="destinations">
                    {finished && !lastStep && (
                      <button className="primary" onClick={() => play(story.steps[index + 1])}>
                        Seguir a pista
                      </button>
                    )}
                    {solved && (
                      <button className="primary" onClick={() => close(story.lab)}>
                        {story.label}
                      </button>
                    )}
                    {finished && lastStep && !solved && (
                      <button onClick={() => play(story.steps[0])}>Rever pistas</button>
                    )}
                    {!finished && !ask && <button onClick={() => close(backTo)}>Experimentar</button>}
                    <button onClick={() => close('misterios')}>
                      {solved ? 'Outro mistério' : 'Sair da história'}
                    </button>
                  </div>
                ) : (
                  <>
                    {finished && automatic && !holdFrame && !reduce() && (
                      <button className="read-again" onClick={() => holdHere(true)}>
                        Ficar nesta cena
                      </button>
                    )}
                    <div className="destinations">
                      <button className="primary" onClick={() => close(backTo)}>
                        {intro
                          ? 'Explorar a Terra'
                          : end
                            ? 'Meu céu'
                            : n === 117
                              ? 'Dados do telescópio TESS'
                              : n === 118
                                ? 'Testar a câmera'
                                : 'Experimentar'}{' '}
                        →
                      </button>
                      {!end && (
                        <button
                          onClick={() => play(n + 1)}
                          className={finished && lessons[n] ? 'next-shot' : undefined}
                        >
                          {finished && lessons[n] ? (
                            <>
                              <span>A seguir →</span> {lessons[n].turn[0]}
                              {automatic && !holdFrame && (
                                <i aria-hidden="true" style={{ animationDuration: readTime + 'ms' }} />
                              )}
                            </>
                          ) : intro ? (
                            'Ver como filme'
                          ) : n === 118 ? (
                            'Voltar para casa'
                          ) : (
                            'Próxima aula'
                          )}
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </dialog>
  );
}
