import { deferStage, watchScene } from './visibilidade';
import { instantes } from './instantes';
import { guia } from './guia';
import { clearTake, Gestos, options, tone } from './Gestos';
import { Still } from './Quadro';
import { NextStep, light } from './Imersao';
import { specials } from './capitulos';
import { read, keep, position, recordStep } from './memoria';
import { Address } from './Descoberta';
import { mode } from './modos';
import { Switches, Extras, bindExperiment } from './Bancada';
import { Evidence } from './Pistas';
import { targets } from './missoes';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { asset } from './assets';
const Horizon = lazy(() => import('./Horizon'));
const films = [11, 26, 32, 47, 53];
const starts: Record<number, number> = {
  1: 54,
  21: 0,
  112: 0,
  27: 0,
  28: 0,
  35: 0,
  87: 0,
  103: 0,
  106: 0,
  2: 0,
  51: 65,
  65: 12,
  91: 0,
  3: 76,
  5: 32,
  6: 52,
  7: 0,
  8: 0,
  12: 48,
  23: 0,
  48: 0,
  58: 0,
  71: 0,
  85: 0,
  99: 0,
  105: 0,
  108: 0,
  111: 58,
  14: 73,
  16: 62,
  18: 46,
  22: 46,
  26: 96,
  30: 52,
  37: 55,

  54: 62,
  56: 46,
  62: 18,
  67: 66,
  75: 73,
  77: 0,
  79: 75,
  89: 68,
  90: 76,
  96: 66,
  100: 18,

  110: 74,
  117: 19,
  118: 18,
};
const origins: Record<number, string> = {
  1: 'Modelo · mapa NASA e nuvens ilustrativas',
  5: 'Modelo · Lua, dados LROC',
  7: 'Modelo · NASA, mapa da sonda Cassini',
  22: 'ESO/J. Emerson/VISTA e R. Gendler · Órion em luz visível e infravermelho',
  37: 'Ilustração sobre imagem dos Legacy Surveys / D. Lang (Perimeter Institute)',
  58: 'DESI · David Kirkby e colaboração DESI',
  50: 'Modelo · disco de acreção',
  55: 'Ilustração sobre imagem do SDSS',
  72: 'Ilustração sobre fotografia da estação espacial',
  77: 'Mapa de micro-ondas · ESA e colaboração Planck',
  81: 'Supernova ilustrativa sobre imagem do SDSS',
  103: 'Hipóteses ilustrativas · imagem do SDSS',
  106: 'Planck e SDSS · clarão ilustrativo',
  108: 'Andrômeda · T.A. Rector e B.A. Wolpa/NOIRLab/NSF/AURA · espectro ilustrativo',
  111: 'Arco simulado sobre imagem dos Legacy Surveys / D. Lang (Perimeter Institute)',
};
const fixed: Record<number, number> = { 7: 10, 18: 5, 62: 100 };
type Controls = { cinema?: boolean; n: number; act: string[]; title: string };
function Verdict() {
  const host = useRef<HTMLDivElement>(null);
  const [answer, pick] = useState(-1);
  useEffect(() => {
    const fig = host.current!.closest('figure')!;
    const show = () => {
        pick(0);
        requestAnimationFrame(() => {
          const box = fig.querySelector('.ex-window')?.getBoundingClientRect();
          const buttons = host.current?.querySelector('div')?.getBoundingClientRect();
          if (box && buttons && (buttons.bottom > innerHeight - 76 || box.top < 60))
            window.scrollBy({ top: box.top - 72, behavior: 'instant' });
        });
      },
      hide = () => pick(-1);
    fig.addEventListener('move-camera', show);
    fig.addEventListener('reset-camera', hide);
    return () => {
      fig.removeEventListener('move-camera', show);
      fig.removeEventListener('reset-camera', hide);
    };
  }, []);
  return (
    <div ref={host} className="decision">
      {answer >= 0 && (
        <>
          <strong>Qual sinal merece nova observação?</strong>
          <span className="camera-description">
            Ao mover a câmera, o ponto rosa ficou no mesmo lugar da tela. O dourado se deslocou junto com as
            estrelas.
          </span>
          <div>
            {['Rosa', 'Dourado'].map((v, i) => (
              <button
                key={v}
                className="mission"
                aria-pressed={answer === i + 1}
                onClick={() => {
                  pick(i + 1);
                  if (i === 1) {
                    recordStep('camera');
                    host.current?.closest('figure')?.classList.add('success');
                  }
                }}
              >
                {v}
              </button>
            ))}
          </div>
          <p role="status">
            {answer === 1
              ? 'O rosa ficou no mesmo pixel. Isso sugere um defeito do sensor. Tente o outro.'
              : answer === 2
                ? 'Isso! O dourado mudou de pixel junto com o céu. É um candidato a fonte real. Registrei sua escolha no diário.'
                : ''}
          </p>
        </>
      )}
    </div>
  );
}
function room(c: HTMLElement) {
  return c.getBoundingClientRect().width;
}
function stage(n: number, host: HTMLElement, bar: HTMLInputElement, modal: HTMLDialogElement) {
  const display = host.querySelector<HTMLDivElement>('.ex-window')!;
  const video = display.querySelector('video');
  const b = host.querySelector<HTMLButtonElement>('.play-lab')!;
  const restart = host.querySelector<HTMLButtonElement>('.reset-lab')!;
  const big = host.querySelector<HTMLButtonElement>('.enlarge')!;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const origin = Number(bar.defaultValue);
  const tools = host.querySelector<HTMLElement>('.ex-tools')!;
  const ends = tools.querySelectorAll<HTMLButtonElement>('[data-end]');
  const states = tools.querySelectorAll<HTMLButtonElement>('.state');
  const listeners = new AbortController();
  const linked = bindExperiment(n, display, tools, bar, stop, draw, set, (single) => {
    // Os gestos da mala só fazem sentido com as duas pesagens à vista.
    if (n !== 105) return;
    host.querySelector<HTMLElement>('.takes')!.style.display = single ? 'none' : '';
    clearTake(host);
    aux.take = display.dataset.take = '-1';
  });

  let town = read<string>('cosmos:cidade', '');
  const locate = () => {
    town = read<string>('cosmos:cidade', '');
    draw();
  };
  if ([1, 9, 51, 116].includes(n)) window.addEventListener('cosmos:cidade', locate);
  const goal = targets[n];
  const tips = host.querySelectorAll<HTMLElement>('.readout');
  const guide = display.querySelector<HTMLButtonElement>('.guide-start');
  const middle = tips[0].dataset.middle!;
  const [, low, high] = guia[n];
  let prior: boolean | undefined;
  let lastReading = '';
  function describe(value: number) {
    // O escape e a órbita circular usam o mesmo fim de curso, com impulsos distintos.
    const escape = n === 26 && aux.take === '2';
    const side = n === 75 && display.dataset.variant === 'yes';
    const success = !!goal && value >= goal.from && value <= goal.to && !escape && !side;
    let msg = middle;
    if (escape) msg = 'O impulso foi maior. A estação escapa em vez de completar a volta.';
    else if (side) msg = 'Vista de lado, a sombra da Lua atinge só uma parte da Terra.';
    else if (n === 45 && display.dataset.variant === 'yes' && value > 0)
      msg = 'Com mais tempo para ceder calor ao ambiente, o ar aquece menos.';
    else if (n === 51 && display.dataset.variant === 'yes')
      msg = value < 2
        ? 'Com os relógios corrigidos, as duas posições coincidem.'
        : 'O ponto azul é você. Corrija os relógios para trazer a posição calculada de volta.';
    else if (n === 51 && value > 0 && value < 100)
      msg = 'Compare os relógios no solo e em órbita. Aqui isolamos o efeito da gravidade.';
    else if (n === 105 && display.dataset.variant === 'yes')
      msg = value < 25
        ? 'Sem desvio, a balança marca um quilo. Agora desregule o zero.'
        : 'Com uma só pesagem, o erro do zero entra na leitura do livro.';
    else if (n === 105 && aux.take === '0')
      msg = 'Anote a leitura da mala. Agora ponha o livro e compare as duas pesagens.';
    else if (success) msg = goal.answer;
    else if (value === 0) msg = low;
    else if (value === 100) msg = high;
    else if (n === 1) {
      msg =
        value < goal.from
          ? 'Gire a Terra para a esquerda até o Brasil chegar ao centro.'
          : 'Gire um pouco para a direita para centralizar o Brasil.';
    } else if (n === 3 || n === 6 || n === 41) msg = value < goal.from ? low : high;
    if (success && prior === false && engaged && !demo && ![75, 117, 118].includes(n)) light(n);
    prior = success;
    if (lastReading === msg) return;
    lastReading = msg;
    for (const tip of tips) {
      tip.textContent = msg;
      tip.classList.toggle('reached', success);
    }
  }
  let canvas: HTMLCanvasElement | undefined,
    gen = 0,
    frame = 0,
    playFrame = 0,
    alive = true,
    near = false,
    engaged = false,
    renderer: typeof import('./cenas') | undefined;
  let scale = 0;
  let fall = 1,
    holdStart = 0;
  let sound: ReturnType<typeof tone> | undefined;
  const aux: Record<string, string> = {
    take: '-1',
    pinX: '',
    pinY: '',
    expect: '',
    previous: '',
    sketch: '',
  };
  let cameraStart = 0;
  let lastSound = -1;
  function sweep(to: number, ms = 1650, start = +bar.value) {
    stop();
    const begin = performance.now();
    const step = (now: number) => {
      const f = media.matches ? 1 : Math.min(1, Math.max(0, (now - begin) / ms));
      const p = [3, 9, 10, 11, 19, 28, 31, 32, 43, 57, 87, 96].includes(n) ? f : f * f * (3 - 2 * f);
      const value = start + (to - start) * p;
      if (f === 0 || f === 1 || Math.round(value) !== +bar.value) set(value);
      if (f < 1) playFrame = requestAnimationFrame(step);
      else {
        playFrame = 0;
        remember();
        stop();
      }
    };
    b.classList.add('running');
    b.setAttribute('aria-label', 'Pausar a cena');
    step(begin);
  }
  function take(e: Event) {
    const { i, hold } = (e as CustomEvent).detail;
    stop();
    if (hold) {
      holdStart = performance.now();
      sweep(100, 1700, 0);
      return;
    }
    if (n === 43 && i === 0) {
      set(holdStart ? (performance.now() - holdStart) / 17 : 55);
      holdStart = 0;
      return;
    }
    const [, v] = options[n][i];
    aux.take = String(i);
    display.dataset.take = aux.take;
    if ([4, 55, 85, 111].includes(n) && i === 0) {
      aux.pinX = '';
      aux.pinY = '';
    }
    if ([16, 18, 19, 96].includes(n)) {
      sound?.stop();
      sound = tone(n, +bar.value / 100);
    }
    if (n === 51 && display.dataset.variant !== 'yes')
      host.querySelector<HTMLButtonElement>('.vary')?.click();
    if (n === 81 || n === 109) aux.expect = bar.value;
    if (n === 109 && i === 1) {
      set(+bar.value < 50 ? 95 : 5);
      return;
    }
    if (n === 99 && i === 0) {
      set(Math.min(+bar.value + 7, 100));
      return;
    }
    if (n === 26 || n === 30) {
      aux.sketch = '';
      set(v!);
      linked.fly();
      return;
    }

    if (
      [
        3, 4, 7, 8, 9, 11, 19, 28, 39, 40, 41, 42, 51, 52, 55, 58, 62, 68, 74, 77, 85, 87, 89, 90, 96, 97,
        108, 112, 114, 116,
      ].includes(n) &&
      v != null
    )
      sweep(v, n === 19 ? 2400 : 1850, [3, 19, 28, 39, 87, 89, 90, 96, 97, 116].includes(n) ? 0 : +bar.value);
    else set(v ?? +bar.value);
  }
  const release = () => {
    holdStart = 0;
    stop();
  };
  host.addEventListener('take', take);
  host.addEventListener('release', release);
  let pending = 0;
  // O palpite põe a cena para rodar. A resposta aparece na imagem e no texto ao mesmo tempo.
  const guess = host.closest('article')?.querySelector('.guess');
  const tryGuess = (e: Event) => {
    const choice = (e.target as Element).closest('button');
    display.classList.add('reveal');
    if (!choice || choice.getAttribute('aria-pressed') === 'true' || video || playFrame) return;
    demo = false;
    startExperiment();
    if (!media.matches && ![2, 26, 118].includes(n)) sweep(100, 3200);
  };
  guess?.addEventListener('click', tryGuess);
  // Sem palpite, a cena se abre com um movimento curto e espera a mão do leitor.
  let demo = false,
    dwell = 0;
  const stopInvite = watchScene(
    display,
    (e) => {
      clearTimeout(dwell);
      if (!e.isIntersecting || engaged || guess || video || media.matches) return;
      const open = () => {
        if (engaged || modal.open || document.hidden || document.querySelector('dialog[open]')) return;
        // No meio do trajeto, abrir a cena mudaria a altura da página e tiraria a chegada do lugar.
        if (document.documentElement.dataset.passing) {
          dwell = window.setTimeout(open, 200);
          return;
        }
        const box = display.getBoundingClientRect();
        if (box.bottom < box.height / 2 || box.top > innerHeight - box.height / 2) return;
        demo = true;
        startExperiment();
        if (!linked.launch && n !== 7) sweep(origin || 22, 1700, Math.max(0, (origin || 22) - 27));
      };
      dwell = window.setTimeout(open, 900);
    },
    '0px',
    0.75,
  );
  const takeOver = () => {
    clearTimeout(dwell);
    demo = false;
  };
  for (const name of ['pointerdown', 'keydown']) host.addEventListener(name, takeOver, true);
  const storeValue = () => {
    clearTimeout(pending);
    pending = 0;
    if (demo) return;
    keep(position(n), Number(bar.value));
    if (display.dataset.variant && [20, 51, 53, 75, 117, 118].includes(n))
      keep('cosmos:vista:' + n, display.dataset.variant);
  };
  const flush = () => {
    if (pending || playFrame) storeValue();
  };
  window.addEventListener('pagehide', flush);
  const remember = () => {
    clearTimeout(pending);
    pending = window.setTimeout(storeValue, 180);
  };
  const focus = host.querySelector<HTMLButtonElement>('.watch-point');
  let watching = false;
  let saved = origin;
  let savedVariant = false;
  function stop() {
    if (playFrame && [10, 28, 95].includes(n)) sound?.stop();
    if (playFrame && alive) remember();
    linked.abort();
    cancelAnimationFrame(playFrame);
    playFrame = 0;
    b.classList.remove('running');
    b.setAttribute('aria-label', video && !engaged ? 'Experimentar' : 'Animar a cena');
  }
  function status() {
    const v = Number(bar.value) / 100;
    for (const button of states) {
      const target = Number(button.dataset.position);
      const active = Math.abs(target - Number(bar.value)) < 2;
      if (button.getAttribute('aria-pressed') !== String(active))
        button.setAttribute('aria-pressed', String(active));
    }

    if (watching) {
      let line = instantes[n][1];
      if (n === 45 && display.dataset.variant === 'yes')
        line = 'Compare com uma compressão rápida. Quando o ar aquece mais?';
      if (n === 51 && display.dataset.variant !== 'yes')
        line = 'Compare os relógios no solo. O que acontece quando o satélite sobe?';
      if (n === 105 && display.dataset.variant === 'yes')
        line = 'O livro não mudou. Por que a leitura mudou quando você desregulou o zero?';
      else if (n === 105 && aux.take === '0')
        line = 'Ponha o livro na mala. Que diferença aparece entre as duas leituras?';
      for (const tip of tips) if (tip.textContent !== line) tip.textContent = line;
    } else describe(+bar.value);
    for (const button of ends) {
      const selected = String(+bar.value === Number(button.dataset.end));
      if (button.getAttribute('aria-pressed') !== selected) button.setAttribute('aria-pressed', selected);
    }
    bar.style.setProperty('--fill', 100 * v + '%');
    bar.setAttribute(
      'aria-valuetext',
      v === 0
        ? bar.dataset.a!
        : v === 1
          ? bar.dataset.b!
          : 'Entre ' + bar.dataset.a + ' e ' + bar.dataset.b + ' · ' + Math.round(v * 100) + '%',
    );
  }
  function render() {
    frame = 0;
    if (!canvas || !renderer || (!near && !modal.open)) return;
    const target = modal.open ? modal.querySelector('.cinema')! : display;
    if (canvas.parentElement !== target) {
      target.appendChild(canvas);
      scale = 0;
    }
    if (!scale) {
      scale = Math.max(
        innerWidth <= 520 && !modal.open ? 544 : 720,
        Math.min(
          innerWidth <= 520 && !modal.open ? 736 : 1600,
          Math.ceil((room(target as HTMLElement) * Math.min(devicePixelRatio, 2)) / 16) * 16,
        ),
      );
      canvas.width = scale;
      canvas.height = (scale * 9) / 16;
    }
    for (const key in aux) if (canvas.dataset[key] !== aux[key]) canvas.dataset[key] = aux[key];
    if (n === 16 && sound && +bar.value !== lastSound) {
      lastSound = +bar.value;
      sound.volume(lastSound / 100);
    }
    if ((display.dataset.variant || '') !== canvas.dataset.variant)
      canvas.dataset.variant = display.dataset.variant || '';
    if (n === 65) {
      const home = display.dataset.home || '0';
      if (home !== canvas.dataset.home) {
        aux.previous = canvas.dataset.previous = canvas.dataset.home || '';
        canvas.dataset.home = home;
        cameraStart = performance.now();
      }
      const f = media.matches || !aux.previous ? 1 : Math.min(1, (performance.now() - cameraStart) / 480);
      canvas.dataset.pan = String(f * f * (3 - 2 * f));
      if (f < 1) draw();
    }
    if (linked.launch) canvas.dataset.fly = display.dataset.fly || '1';
    if (n === 117 && !canvas.dataset.prediction) {
      const predicted = read<number>('cosmos:palpite-transito', -1);
      if (predicted >= 0 && predicted <= 1) canvas.dataset.prediction = String(predicted);
    }
    if (n === 1 || n === 9 || n === 51 || n === 116) canvas.dataset.town = town;
    if (n === 2) canvas.dataset.drop = String(fall);
    const valid = renderer.paint(canvas, n, +bar.value / 100);
    if (valid) {
      gen = 0;
      if (!canvas.style.opacity) canvas.style.opacity = '1';
      canvas.dataset.drawn = bar.value;
    } else if (gen++ < 270) draw();
    else {
      stop();
      display.classList.remove('reveal');
    }
  }
  function draw() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  async function load() {
    if ((!near && !modal.open) || (video && !engaged)) return;
    if (!renderer) renderer = await import('./cenas');
    if (!alive || (!near && !modal.open) || (video && !engaged)) return;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'optics';
      canvas.setAttribute('aria-hidden', 'true');
      gen = 0;
    }
    draw();
  }
  function engage() {
    display.classList.add('reveal');
    if (video && !engaged) {
      video.dataset.manual = 'yes';
      video.pause();
      display.classList.add('experimenting');
      if (!playFrame) b.setAttribute('aria-label', 'Animar a cena');
    }
    engaged = true;
    load();
  }
  function set(v: number) {
    if (linked.launch) {
      linked.abort();
      const result = host.querySelector('.outcome');
      if (result?.textContent) result.textContent = '';
      delete display.dataset.fly;
    }
    bar.value = String(Math.round(Math.max(0, Math.min(100, v))));
    status();
    if (n === 75 && +bar.value >= 99 && display.dataset.variant !== 'yes') {
      recordStep('eclipse');
      host.classList.add('success');
    }
    if (n === 117 && Math.abs(+bar.value - 50) <= 3) {
      recordStep('transit');
      host.classList.add('success');
    }
    if (!playFrame) remember();
    engage();
  }
  // Trocar de câmera reproduz a mesma queda. Arrastar o controle muda só o referencial.
  function dropKey(restart?: Event) {
    stop();
    engage();
    fall = media.matches ? 1 : restart || fall === 1 ? 0 : fall;
    const from = fall;
    draw();
    if (media.matches) return;
    let start = 0;
    const step = (now: number) => {
      if (canvas?.dataset.drawn !== bar.value) {
        playFrame = requestAnimationFrame(step);
        return;
      }
      if (!start) start = now;
      fall = Math.min(1, from + (now - start) / 2350);
      draw();
      if (fall < 1) playFrame = requestAnimationFrame(step);
      else stop();
    };
    b.setAttribute('aria-label', 'Pausar a cena');
    b.classList.add('running');
    playFrame = requestAnimationFrame(step);
  }
  if (n === 2) tools.addEventListener('experiment', dropKey);
  function animate() {
    if (playFrame) {
      stop();
      return;
    }
    if (n === 26) {
      clearTake(host);
      aux.take = '-1';
      aux.sketch = '';
      display.dataset.take = aux.take;
    }
    if ((n === 10 || n === 28 || n === 95) && !media.matches && typeof AudioContext !== 'undefined') {
      sound?.stop();
      sound = tone(n, 1);
      sweep(100, 3000, 0);
      return;
    }
    if (n === 2) {
      dropKey();
      return;
    }
    const v = Number(bar.value);
    if (media.matches) {
      set(v > 92 ? 0 : 100);
      return;
    }
    const start = v > 92 ? 0 : v;
    const time = performance.now();
    const animateStep = (now: number) => {
      const duration = [5, 31, 32, 53, 62, 117].includes(n) ? 90 : 54;
      const progress = Math.min(1, (now - time) / ((100 - start) * duration));
      const p =
        n === 62 ? start + (100 - start) * (1 - (1 - progress) ** 2) : start + (100 - start) * progress;
      if (Math.round(p) !== +bar.value) set(p);
      if (p < 100) playFrame = requestAnimationFrame(animateStep);
      else stop();
    };
    b.setAttribute('aria-label', 'Pausar a cena');
    b.classList.add('running');
    playFrame = requestAnimationFrame(animateStep);
  }
  function restore() {
    stop();
    fall = 1;
    sound?.stop();
    delete display.dataset.take;
    clearTake(host);
    for (const k in aux) aux[k] = k === 'take' ? '-1' : '';
    linked.reset();
    set(origin);
    if (video) {
      engaged = false;
      b.setAttribute('aria-label', 'Experimentar');
      display.classList.remove('experimenting');
      if (canvas) canvas.width = 0;
      canvas?.remove();
      canvas = undefined;
      scale = 0;
    }
  }
  function setFilm() {
    if (engaged && video) restore();
  }
  const change = () => {
    stop();
    if (n === 26) {
      clearTake(host);
      aux.take = '-1';
      aux.sketch = '';
      display.dataset.take = aux.take;
    }
    set(+bar.value);
  };
  const cancelWatch = () => {
    watching = false;
    if (focus) focus.textContent = 'Ver pista';
    host.classList.remove('watching');
    lastReading = '';
  };
  const leave = (e: Event) => {
    if (watching && !(e.target as Element).closest('.watch-point')) {
      stop();
      cancelWatch();
      status();
    }
  };
  for (const name of ['pointerdown', 'keydown', 'input', 'click']) host.addEventListener(name, leave, true);
  if (focus)
    focus.onclick = () => {
      stop();
      if (watching) {
        cancelWatch();
        if (n === 118 && !savedVariant && display.dataset.variant === 'yes')
          host.querySelector<HTMLButtonElement>('.vary')?.click();
        sweep(saved, 650);
        return;
      }
      savedVariant = display.dataset.variant === 'yes';
      saved = +bar.value;
      watching = true;
      focus.textContent = 'Voltar';
      host.classList.add('watching');
      const to = instantes[n][0];
      if (n === 26) {
        clearTake(host);
        aux.take = display.dataset.take = '-1';
        aux.sketch = '';
      }
      if (n === 2) {
        set(100);
        fall = 1;
      } else if (n === 118) {
        if (display.dataset.variant !== 'yes') host.querySelector<HTMLButtonElement>('.vary')?.click();
        watching = true;
        host.classList.add('watching');
        focus.textContent = 'Voltar';
        set(to);
      } else sweep(to, 1550, Math.abs(saved - to) < 12 ? (to > 50 ? 0 : 100) : saved);
      status();
    };
  bar.oninput = change;
  b.onclick = () => {
    if (video && !engaged) {
      set(+bar.value);
      if (n === 26) linked.fly();
      return;
    }
    animate();
  };
  restart.onclick = restore;
  // Um toque na capa só abre o modelo. Um arraste continua controlando a cena de imediato.
  function startExperiment() {
    stop();
    if (!engaged) {
      if (n === 118) {
        set(85);
        if (display.dataset.variant !== 'yes') host.querySelector<HTMLButtonElement>('.vary')?.click();
      } else if (n === 2) dropKey();
      else if (n === 26 || n === 30) {
        set(+bar.value);
        linked.fly();
      } else set([1, 5, 6, 22, 37, 65, 75, 85, 111, 117, 118].includes(n) ? +bar.value : 0);
    } else engage();
  }
  if (guide)
    guide.onclick = (e) => {
      startExperiment();
      if (!e.detail)
        (tools.querySelector<HTMLButtonElement>('.alternates button') || bar).focus({ preventScroll: true });
    };
  for (const button of ends)
    button.onclick = () => {
      const to = Number(button.dataset.end);
      sweep(to, 1050);
    };
  function zone(el: HTMLElement) {
    let id = -1,
      x = 0,
      y = 0,
      v = 0,
      shifted = false;
    if (n === 58) {
      let gap = 0, initial = 0;
      const distance = ([a, b]: TouchList) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      el.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 2) return;
        id = -1;
        stop();
        gap = distance(e.touches);
        initial = +bar.value;
      }, { passive: true, signal: listeners.signal });
      el.addEventListener('touchmove', (e) => {
        if (e.touches.length !== 2 || !gap) return;
        if (e.cancelable) e.preventDefault();
        set(initial + (distance(e.touches) - gap) * 240 / room(el));
      }, { passive: false, signal: listeners.signal });
    }
    el.onpointerdown = (e) => {
      if (e.button !== 0 || (e.target as Element).closest('button')) return;
      if (n === 26) {
        clearTake(host);
        aux.take = display.dataset.take = '-1';
        aux.sketch = '';
      }
      id = e.pointerId;
      x = e.clientX;
      y = e.clientY;
      v = Number(bar.value);
      shifted = false;
      el.setPointerCapture(id);
    };
    el.onpointermove = (e) => {
      if (id !== e.pointerId) return;
      const dx = e.clientX - x;
      if (!shifted && Math.abs(dx) < 6) return;
      if (!shifted && Math.abs(e.clientY - y) > Math.abs(dx)) return;
      shifted = true;
      stop();
      const u = dx / room(el),
        px = ((e.clientX - el.getBoundingClientRect().left) * 960) / room(el);
      // Leve o corpo até a posição do ponteiro, sem deslocar a rolagem vertical.
      if (n === 26) {
        const strength = Math.abs(u) * 190;
        aux.take = strength > 135 ? '2' : '-1';
        display.dataset.take = aux.take;
        aux.sketch = String(Math.round(441 + Math.min(332, strength * 2.3)));
        set(strength);
      } else if (n === 15) set(((px - 209) * 100) / 207);
      else if (n === 67) set(v + u * 900);
      else if (n === 102) set(((px - 95) * 100) / 770);
      else if (n === 22 || n === 106) set(px / 9.6);
      else if (n === 75) set((px - 74) / 4.06);
      else if (n === 117) set((px - 127) / 7.06);
      else if (
        n === 6 &&
        Math.abs(((x - el.getBoundingClientRect().left) * 960) / room(el) - (644 - 5.45 * v)) < 88
      )
        set((644 - px) / 5.45);
      else if (n === 37) set(v - u * 210);
      else if (n === 1) set(v - u * 185);
      else if (linked.launch) set(Math.abs(u) * 190);
      else set(v + u * 140);
    };
    el.onpointerup = (e) => {
      if (id === e.pointerId && !shifted && Math.abs(e.clientY - y) < 6) {
        stop();
        if (el === display && !display.classList.contains('reveal') && !video) {
          id = -1;
          startExperiment();
          return;
        }
        const rect = el.getBoundingClientRect();
        const px = ((e.clientX - rect.left) * 960) / rect.width;
        if (n === 65) {
          engage();
          linked.changeHome(px, (540 * (e.clientY - rect.top)) / rect.height);
        } else if (n === 58) {
          const zoom = 1 + 1.8 * +bar.value / 100;
          aux.pinX = String((px - 480) / zoom);
          aux.pinY = String(((540 * (e.clientY - rect.top)) / rect.height - 270) / zoom);
          draw();
        } else if (n === 61 || n === 77) {
          aux.pinX = String(px);
          aux.pinY = String((540 * (e.clientY - rect.top)) / rect.height);
          draw();
        } else if (n === 13) {
          sweep(+bar.value > 50 ? 0 : 100, 750);
        } else if (n === 31) {
          aux.expect =
            Math.hypot(px - 480, (540 * (e.clientY - rect.top)) / rect.height - 270) < 157
              ? 'inner'
              : 'outer';
          sweep(100, 6600, 0);
        } else if ([4, 55, 85, 111].includes(n)) {
          aux.pinX = String(px);
          aux.pinY = String((540 * (e.clientY - rect.top)) / rect.height);
          aux.take = '0';
          set(n === 111 ? 58 : 0);
        } else if (n === 18) {
          sound?.stop();
          sound = tone(n, +bar.value / 100);
          engage();
        } else if (n === 82) set(Math.floor(px / 320) * 50);
        else if (n === 75) set((px - 74) / 4.06);
        else if (n === 117) set((px - 127) / 7.06);
        else if (n === 6) set((644 - px) / 5.45);
        else if (n === 37) set(100 - Math.abs(px - 480) / 3.1);
        else set(px / 9.6);
      }
      if (id === e.pointerId && n === 7) sweep(100);
      if (id === e.pointerId && linked.launch) linked.fly();
      id = -1;
    };
    el.onpointercancel = () => {
      id = -1;
    };
  }
  if (n === 45)
    host.querySelector<HTMLButtonElement>('.vary')?.addEventListener('click', () => {
      sweep(100, display.dataset.variant === 'yes' ? 3200 : 600, 0);
    }, { signal: listeners.signal });
  zone(display);
  zone(modal.querySelector('.cinema')!);

  const slot = host.querySelector<HTMLElement>('.ex-slot')!;
  big.onclick = () => {
    stop();
    document.querySelectorAll<HTMLVideoElement>('.ex video').forEach((v) => v.pause());
    modal.showModal();
    modal.querySelector('.cinema-panel')!.appendChild(tools);
    scale = 0;
    engage();
  };
  modal.onclose = () => {
    stop();
    slot.appendChild(tools);
    scale = 0;
    draw();
    big.focus({ preventScroll: true });
  };
  let preload = 0;
  const stopPreload = watchScene(
    display,
    (e) => {
      window.clearTimeout(preload);
      near = e.isIntersecting;
      if (near) preload = window.setTimeout(load, 95);
      else if (!modal.open) {
        stop();
        if (canvas) canvas.width = 0;
        canvas?.remove();
        canvas = undefined;
        scale = 0;
      }
    },
    '380px 0px',
  );
  const stopVisibility = watchScene(display, (e) => {
    if (!e.isIntersecting && !modal.open) {
      stop();
      sound?.stop();
    }
  });
  status();
  function syncFilm() {
    if (!video || engaged || !video.duration) return;
    if (n === 47) {
      const caption = display.querySelector('.stellar-titles')!;
      const end = video.currentTime >= 12.3;
      caption.querySelector('b')!.textContent =
        video.currentTime < 5 ? 'O gás se concentra' : end ? 'Destinos possíveis' : 'A estrela brilha';
      caption.children[1].textContent = end ? 'Anã branca' : 'Como o Sol';
      caption.children[2].textContent = end ? 'Estrela de nêutrons ou buraco negro' : 'Muito mais massiva';
    }
    if (n !== 11) return;
    bar.value = String(Math.round((100 * video.currentTime) / video.duration));
    status();
  }
  video?.addEventListener('timeupdate', syncFilm);
  video?.addEventListener('play', setFilm);
  const hidden = () => {
    if (document.hidden) {
      stop();
      sound?.stop();
    }
  };
  document.addEventListener('visibilitychange', hidden);
  media.addEventListener('change', stop);
  return () => {
    for (const name of ['pointerdown', 'keydown', 'input', 'click'])
      host.removeEventListener(name, leave, true);
    video?.removeEventListener('timeupdate', syncFilm);
    window.removeEventListener('cosmos:cidade', locate);
    alive = false;
    window.clearTimeout(preload);
    flush();
    stop();
    listeners.abort();
    bar.oninput = null;
    b.onclick = restart.onclick = big.onclick = modal.onclose = null;
    if (guide) guide.onclick = null;
    if (focus) focus.onclick = null;
    for (const button of ends) button.onclick = null;
    for (const zone of [display, modal.querySelector<HTMLElement>('.cinema')!])
      zone.onpointerdown = zone.onpointermove = zone.onpointerup = zone.onpointercancel = null;
    if (tools.parentElement !== slot) slot.appendChild(tools);
    guess?.removeEventListener('click', tryGuess);
    stopInvite();
    clearTimeout(dwell);
    for (const name of ['pointerdown', 'keydown']) host.removeEventListener(name, takeOver, true);
    window.removeEventListener('pagehide', flush);
    tools.removeEventListener('experiment', dropKey);
    sound?.stop();
    host.removeEventListener('take', take);
    host.removeEventListener('release', release);
    linked.dispose();
    cancelAnimationFrame(frame);
    stopPreload();
    stopVisibility();
    canvas?.remove();
    video?.removeEventListener('play', setFilm);
    media.removeEventListener('change', stop);
    document.removeEventListener('visibilitychange', hidden);
  };
}
export default function Experimento({ n, act, title, cinema = false }: Controls) {
  const ref = useRef<HTMLElement>(null),
    range = useRef<HTMLInputElement>(null),
    modal = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false),
    [fallback, fail] = useState(false);
  const [full, immersive] = useState(false);
  const onFail = useCallback(() => {
    immersive(false);
    fail(true);
    setOpen(false);
  }, []);
  useEffect(() => {
    if (n === 50) return;
    const host = ref.current!;
    return deferStage(host, () => stage(n, host, range.current!, modal.current!));
  }, [n]);
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') immersive(false);
    }
    if (full) window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [full]);
  useEffect(() => {
    if (n !== 117) return;
    const host = ref.current!;
    let frame = 0, version = 0, timeout = 0;
    let canvas: HTMLCanvasElement | undefined;
    const stop = () => {
      version++;
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      canvas?.remove();
      canvas = undefined;
      host.removeEventListener('pointerdown', stop);
      host.removeEventListener('keydown', stop);
      window.removeEventListener('hashchange', navigate);
    };
    const play = async (id: number) => {
      const { paint } = await import('./cenas');
      if (id !== version || location.hash !== '#aula-117') return;
      const display = host.querySelector<HTMLElement>('.ex-window')!;
      const layer = document.createElement('canvas');
      canvas = layer;
      layer.className = 'transit-cut';
      layer.dataset.transition = 'transit';
      layer.width = 640;
      layer.height = 360;
      display.appendChild(layer);
      const start = performance.now();
      const tick = (now: number) => {
        if (id !== version) return;
        const t = Math.max(0, (now - start) / 2100);
        if (t > 1) return stop();
        if (paint(layer, 117, 0.5)) {
          const c = layer.getContext('2d')!;
          const q = Math.min(1, t * 1.6);
          c.fillStyle = '#02040a';
          c.beginPath();
          c.arc(480, 229, 39 + 139 * (1 - q * q * (3 - 2 * q)), 0, Math.PI * 2);
          c.fill();
          layer.style.opacity = String(Math.min(1, t * 9, (1 - t) * 6));
        }
        frame = requestAnimationFrame(tick);
      };
      tick(start);
    };
    // O clique em 75 pode chegar antes da troca de capítulo. Espere pelo destino.
    const navigate = () => {
      if (location.hash !== '#aula-117') return stop();
      if (frame) return;
      clearTimeout(timeout);
      const id = version;
      frame = requestAnimationFrame(() => void play(id));
    };
    const begin = () => {
      stop();
      frame = 0;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      host.addEventListener('pointerdown', stop);
      host.addEventListener('keydown', stop);
      window.addEventListener('hashchange', navigate);
      if (location.hash === '#aula-117') navigate();
      else timeout = window.setTimeout(stop, 3000);
    };
    window.addEventListener('cosmos:passagem', begin);
    return () => {
      stop();
      window.removeEventListener('cosmos:passagem', begin);
    };
  }, [n]);
  const [ray, showRay] = useState(false);
  // Mostrar é idempotente, mesmo se o aluno já tiver tocado durante a rolagem.
  useEffect(() => {
    if (n !== 50) return;
    const figure = ref.current!;
    const restore = () => showRay(true);
    const guess = figure.closest('article')?.querySelector('.guess');
    figure.addEventListener('restore-ray', restore);
    guess?.addEventListener('click', restore);
    return () => {
      figure.removeEventListener('restore-ray', restore);
      guess?.removeEventListener('click', restore);
    };
  }, [n]);
  useEffect(() => {
    if (n === 50) ref.current?.dispatchEvent(new Event('trace'));
  }, [n, ray]);
  const dragRay = useRef<number | null>(null);
  const scrubRay = (e: React.PointerEvent<HTMLButtonElement>) => {
    const start = dragRay.current;
    if (start === null) return;
    const el = e.currentTarget;
    const dx = e.clientX - start;
    if (Math.abs(dx) < 5 && !el.hasAttribute('data-drag')) return;
    el.dataset.drag = 'yes';
    if (!ray) showRay(true);
    const rect = el.getBoundingClientRect();
    const pos = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    el.parentElement!.style.setProperty('--travel', 100 * pos + '%');
    el.parentElement!.classList.add('tracing');
  };
  const trace = () => {
    ref.current?.querySelector('.ex-window')?.classList.remove('tracing');
    showRay(!ray);
    keep(position(50), ray ? 0 : 1);
  };
  const film = films.includes(n);
  const kind = mode(n);

  const quick = (kind === 'rail' || kind === 'time') && !options[n] && !film;
  const tip =
    n === 50 ? null : (
      <span
        className={'readout' + (targets[n] ? ' experiment-goal' : '')}
        role="status"
        aria-atomic="true"
        data-middle={targets[n]?.ask || act[3]}
      />
    );
  return (
    <figure className={full ? 'ex-view horizon-full' : 'ex-view'} ref={ref}>
      <div className="lens">
        <div className="ex-window" data-variant={n === 51 ? 'yes' : undefined}>
          <div className="still-mask">
            <Still n={n} deferred alt={'Ilustração artística · ' + title} />
          </div>
          {!film && n !== 50 && (
            <button type="button" className="guide-start">
              <svg
                aria-hidden="true"
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M11 4v10m-3-3V7a3 3 0 0 1 6 0v4m0-1 5 2q2 1 1 5l-1 4H9l-5-7q-1-2 2-2l5 3M4 6a7 7 0 0 1 14 0" />
              </svg>
              {guia[n][0]}
            </button>
          )}
          {film && (
            <>
              <video
                muted
                playsInline
                loop
                preload="none"
                aria-label={title}
                data-src={asset('/observatorio/' + n + '.mp4')}
              />
              <button type="button" className="ex-control">
                Reproduzir
              </button>
              {n === 47 && (
                <div className="stellar-titles">
                  <b>O gás se concentra</b>
                  <span>Como o Sol</span>
                  <span>Muito mais massiva</span>
                </div>
              )}
            </>
          )}
          {n === 50 && !open && (
            <button
              className="follow-ray"
              aria-label="Seguir a faixa de luz"
              aria-pressed={ray}
              onPointerDown={(e) => {
                dragRay.current = e.clientX;
                delete e.currentTarget.dataset.drag;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={scrubRay}
              onPointerUp={(e) => {
                dragRay.current = null;
                if (e.currentTarget.dataset.drag) keep(position(50), 1);
              }}
              onPointerCancel={() => {
                dragRay.current = null;
              }}
              onClick={(e) => {
                if (!e.detail || !e.currentTarget.dataset.drag) trace();
                delete e.currentTarget.dataset.drag;
              }}
            >
              <i />
            </button>
          )}
          {n === 50 && open && (
            <Suspense fallback={<span className="loading">Abrindo o modelo…</span>}>
              <Horizon fail={onFail} />
            </Suspense>
          )}
          {n === 50 && ray && !open && (
            <svg
              viewBox="0 0 960 540"
              className="ray"
              aria-label="Esquema do caminho da luz do lado oculto ao observador"
            >
              <path
                d="M470 258 Q295 84 506 110 T822 348"
                stroke="#ffca70"
                strokeWidth="6"
                fill="none"
                strokeDasharray="13 9"
              />
              <circle className="photon" r="11" fill="white" />
              <path d="M795 332 L822 348 L825 315" fill="none" stroke="white" strokeWidth="7" />
            </svg>
          )}
          {n !== 50 && (
            <button className="enlarge" aria-label={'Ampliar · ' + act[0]} title="Ampliar experimento">
              <i />
            </button>
          )}
        </div>
        {n === 50 ? (
          <div className="disc-control">
            {!fallback ? (
              <>
                <button
                  className="ex-switch"
                  aria-expanded={open}
                  onClick={() => {
                    setOpen(!open);
                    immersive(false);
                  }}
                >
                  {open ? 'Fechar o modelo' : 'Explorar o disco em três dimensões'}
                </button>
                {open && (
                  <>
                    <label>
                      Inclinação <input type="range" min="-75" max="75" defaultValue="12" />
                    </label>
                    <label>
                      Distância{' '}
                      <input
                        aria-label="Distância da câmera"
                        type="range"
                        min="14"
                        max="31"
                        defaultValue="18"
                      />
                    </label>
                    <button className="larger-disc" onClick={() => immersive(!full)}>
                      {full ? 'Reduzir' : 'Ampliar'}
                    </button>
                  </>
                )}
              </>
            ) : (
              <p>O modelo precisa de WebGL. A imagem mostra a luz desviada acima e abaixo do disco.</p>
            )}
          </div>
        ) : (
          <div className="ex-slot">
            <div className={'ex-tools gear-' + kind}>
              <button
                type="button"
                className="play-lab"
                title={film ? 'Experimentar ou animar' : 'Animar ou pausar'}
                aria-label={film ? 'Experimentar' : 'Animar a cena'}
              >
                <i />
              </button>
              <Switches n={n} act={act} />
              <div className="ex-rail">
                <label htmlFor={'mover-' + n}>{act[0]}</label>
                <input
                  ref={range}
                  id={'mover-' + n}
                  type="range"
                  min="0"
                  max="100"
                  step={fixed[n] ? 100 / fixed[n] : 1}
                  defaultValue={starts[n] ?? 27}
                  data-a={act[1]}
                  data-b={act[2]}
                  aria-describedby={'dica-' + n}
                />
                <div className={quick ? 'compare-ends' : undefined}>
                  {act.slice(1, 3).map((label, i) =>
                    quick ? (
                      <button key={i} data-end={100 * i} aria-label={'Comparar · ' + label}>
                        {label}
                      </button>
                    ) : (
                      <span key={i}>{label}</span>
                    ),
                  )}
                </div>
              </div>
              {kind !== 'rail' && kind !== 'time' && kind !== 'launch' && (
                <button
                  className="adjust"
                  aria-expanded="false"
                  aria-label="Ajustar com precisão"
                  title="Ajustar com precisão"
                >
                  <i />
                  <i />
                </button>
              )}
              <button className="reset-lab" title="Restaurar a cena" aria-label="Restaurar a cena">
                ↺
              </button>
            </div>
          </div>
        )}
      </div>
      <figcaption id={'dica-' + n}>
        {n === 118 && <Verdict />}
        {n !== 50 && (
          <button type="button" className="watch-point" aria-label={'Pista da aula ' + n}>
            Ver pista
          </button>
        )}
        {tip}
        {ray && (
          <span role="status" className="readout">
            {open
              ? 'Incline a câmera. O azul marca a mesma região atrás do disco em cada vista.'
              : instantes[50][1]}
          </span>
        )}
        <Gestos n={n} />
        <Extras n={n} />
        {n === 50 && (
          <button className="mission" aria-pressed={ray} onClick={trace}>
            {ray ? 'Ocultar trajeto ilustrativo' : guia[50][0]}
          </button>
        )}
        <small className="source-art">
          {n === 50 ? origins[50] : film ? 'Filme ilustrativo' : 'Ilustração'}
        </small>
        {n !== 50 && <small className="source-model">{origins[n] || 'Simulação didática'}</small>}
        <Evidence n={n} />
        {n === 1 && <Address />}
      </figcaption>
      {cinema && (
        <div className="cinema-actions">
          <button data-screen={n} aria-label={'Cinema · ' + (specials[n] || title)}>
            <span aria-hidden="true" className="play-shape"></span> {specials[n] || 'Ver em filme'}
          </button>
          {n !== 50 && (
            <button
              className="original-view"
              onClick={() => {
                const view = ref.current?.querySelector('.ex-window');
                if (view) {
                  ref.current?.querySelector<HTMLButtonElement>('.play-lab.running')?.click();
                  if (view.querySelector('video')) {
                    ref.current?.querySelector<HTMLButtonElement>('.reset-lab')?.click();
                  }
                  view.classList.remove('reveal');
                  view
                    .querySelector<HTMLButtonElement>('.guide-start,.ex-control')
                    ?.focus({ preventScroll: true });
                }
              }}
            >
              {film ? 'Voltar ao vídeo' : 'Rever imagem'}
            </button>
          )}
          <NextStep n={n} />
        </div>
      )}
      {n !== 50 && (
        <dialog ref={modal} aria-label={act[0]} className="studio">
          <div className="studio-header">
            <strong>{act[0]}</strong>
            <button aria-label="Fechar ampliação" onClick={() => modal.current?.close()}>
              ×
            </button>
          </div>
          <div className="cinema-panel">
            <div className="cinema" />
          </div>
          <p>{tip}</p>
        </dialog>
      )}
    </figure>
  );
}
