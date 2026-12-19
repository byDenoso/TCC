import { Still } from './Quadro';
import { NextStep, specials, light } from './Imersao';
import { keep, position, recordStep } from './memoria';
import { predictions } from './Pistas';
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
  7: 66,
  14: 73,
  16: 62,
  18: 46,
  22: 46,
  26: 96,
  30: 52,
  37: 55,
  48: 43,
  54: 62,
  56: 46,
  62: 18,
  67: 66,
  75: 73,
  77: 88,
  79: 75,
  89: 68,
  90: 76,
  96: 66,
  100: 18,
  108: 36,
  110: 74,
  117: 19,
  118: 18,
};
const origins: Record<number, string> = {
  1: 'Modelo · mapa NASA e nuvens ilustrativas',
  5: 'Modelo · Lua, dados LROC',
  7: 'Modelo · NASA e Hubble',
  22: 'Webb · Órion em duas faixas do infravermelho',
  37: 'Ilustração sobre imagem do Hubble',
  58: 'DESI · David Kirkby e colaboração DESI',
  50: 'Modelo · disco de acreção',
  55: 'Ilustração sobre imagem do Hubble',
  72: 'Ilustração sobre fotografia da estação espacial',
  77: 'Mapa de micro-ondas · ESA e colaboração Planck',
  81: 'Supernova ilustrativa sobre imagem do SDSS',
  103: 'Hipóteses ilustrativas · imagem do Webb',
  106: 'Planck e Hubble · clarão ilustrativo',
  108: 'Hubble · Andrômeda e espectro ilustrativo',
  111: 'Arco simulado sobre imagem do Hubble',
};
const fixed: Record<number, number> = { 7: 10, 18: 5, 62: 100 };
type Controls = { cinema?: boolean; n: number; act: string[]; title: string };
function Verdict() {
  const host = useRef<HTMLDivElement>(null);
  const [answer, pick] = useState(-1);
  useEffect(() => {
    const fig = host.current!.closest('figure')!;
    const show = () => pick(0),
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
          <strong>Qual ponto acompanha o céu?</strong>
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
                ? 'Isso! O dourado mudou de pixel junto com o céu. É um candidato a fonte real.'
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
  const states = tools.querySelectorAll<HTMLButtonElement>('.state');
  const linked = bindExperiment(n, display, tools, bar, stop, draw, set);

  const goal = targets[n],
    tips = host.querySelectorAll<HTMLElement>('.experiment-goal');
  let prior: boolean | undefined;
  let canvas: HTMLCanvasElement | undefined,
    gen = 0,
    frame = 0,
    playFrame = 0,
    alive = true,
    near = false,
    engaged = false,
    renderer: typeof import('./cenas') | undefined;
  let scale = 0;
  let fall = 1;
  let pending = 0;
  const reveal = () => display.classList.add('reveal');
  host.closest('article')?.querySelector('.guess')?.addEventListener('click', reveal);
  const storeValue = () => {
    clearTimeout(pending);
    pending = 0;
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
  function stop() {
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

    if (goal) {
      const success = +bar.value >= goal.from && +bar.value <= goal.to;
      if (success && prior === false && engaged && ![75, 117, 118].includes(n)) light(n);
      if (prior !== success) {
        prior = success;
        for (const tip of tips) {
          tip.textContent = success ? goal.answer : goal.ask;
          tip.classList.toggle('reached', success);
        }
      }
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
        720,
        Math.min(1600, Math.ceil((room(target as HTMLElement) * Math.min(devicePixelRatio, 2)) / 16) * 16),
      );
      canvas.width = scale;
      canvas.height = (scale * 9) / 16;
    }
    canvas.dataset.variant = display.dataset.variant || '';
    canvas.dataset.home = display.dataset.home || '0';
    canvas.dataset.fly = display.dataset.fly || '1';
    if (n === 2) canvas.dataset.drop = String(fall);
    const valid = renderer.paint(canvas, n, +bar.value / 100);
    if (valid) {
      gen = 0;
      canvas.style.opacity = '1';
      canvas.dataset.drawn = bar.value;
    } else if (gen++ < 270) frame = requestAnimationFrame(render);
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
    if (n === 2) {
      dropKey();
      return;
    }
    const v = Number(bar.value);
    const start = v > 92 ? 0 : v;
    const time = performance.now();
    const animateStep = (now: number) => {
      const p = Math.min(100, start + (now - time) / ([5, 31, 32, 53, 62, 117].includes(n) ? 90 : 54));
      set(p);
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
    set(+bar.value);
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
  function zone(el: HTMLElement) {
    let id = -1,
      x = 0,
      y = 0,
      v = 0,
      shifted = false;
    el.onpointerdown = (e) => {
      if (e.button !== 0 || (e.target as Element).closest('button')) return;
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
      if (n === 22 || n === 106) set(px / 9.6);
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
        const rect = el.getBoundingClientRect();
        const px = ((e.clientX - rect.left) * 960) / rect.width;
        if (n === 65) {
          engage();
          linked.changeHome(px, (540 * (e.clientY - rect.top)) / rect.height);
        } else if (n === 75) set((px - 74) / 4.06);
        else if (n === 117) set((px - 127) / 7.06);
        else if (n === 6) set((644 - px) / 5.45);
        else if (n === 37) set(100 - Math.abs(px - 480) / 3.1);
        else set(px / 9.6);
      }
      if (id === e.pointerId && linked.launch) linked.fly();
      id = -1;
    };
    el.onpointercancel = () => {
      id = -1;
    };
  }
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
  const io = new IntersectionObserver(
    ([e]) => {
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
    { rootMargin: '380px 0px' },
  );
  const visibility = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting && !modal.open) stop();
  });
  status();
  io.observe(display);
  visibility.observe(display);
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
    if (document.hidden) stop();
  };
  document.addEventListener('visibilitychange', hidden);
  media.addEventListener('change', stop);
  return () => {
    video?.removeEventListener('timeupdate', syncFilm);
    alive = false;
    window.clearTimeout(preload);
    stop();
    flush();
    host.closest('article')?.querySelector('.guess')?.removeEventListener('click', reveal);
    window.removeEventListener('pagehide', flush);
    tools.removeEventListener('experiment', dropKey);
    linked.dispose();
    cancelAnimationFrame(frame);
    io.disconnect();
    visibility.disconnect();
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
    if (n !== 50) return stage(n, ref.current!, range.current!, modal.current!);
  }, [n]);
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') immersive(false);
    }
    if (full) window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [full]);
  const [ray, showRay] = useState(false);
  const trace = () => {
    showRay(!ray);
    keep(position(50), ray ? 0 : 1);
  };
  const film = films.includes(n);
  const kind = mode(n);

  const tip = targets[n] ? (
    <span role="status" className="experiment-goal">
      {targets[n].ask}
    </span>
  ) : predictions[n] ? null : (
    act[3]
  );
  return (
    <figure className={full ? 'ex-view horizon-full' : 'ex-view'} ref={ref}>
      <div className="lens">
        <div className="ex-window">
          <Still n={n} alt={'Ilustração artística · ' + title} />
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
              onClick={trace}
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
              <circle cx="470" cy="258" r="11" fill="white" />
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
                <div>
                  <span>{act[1]}</span>
                  <span>{act[2]}</span>
                </div>
              </div>
              {kind !== 'rail' && kind !== 'time' && (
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
      {cinema && (
        <div className="cinema-actions">
          <button data-screen={n} aria-label={'Cinema · ' + (specials[n] || title)}>
            <span aria-hidden="true" className="play-shape"></span> {specials[n] || 'Ver em modo cinema'}
          </button>
          {n !== 50 && (
            <button
              className="original-view"
              onClick={() => {
                const view = ref.current?.querySelector('.ex-window');
                if (view) {
                  ref.current?.querySelector<HTMLButtonElement>('.play-lab.running')?.click();
                  view.classList.remove('reveal');
                }
              }}
            >
              Rever imagem
            </button>
          )}
          <NextStep n={n} />
        </div>
      )}
      <Extras n={n} />
      {n === 118 && <Verdict />}
      {n === 50 && !open && (
        <button className="mission" aria-pressed={ray} onClick={trace}>
          {ray ? 'Ocultar trajeto ilustrativo' : 'De onde vem essa luz?'}
        </button>
      )}
      <figcaption id={'dica-' + n}>
        {tip}
        {ray && !open && (
          <span role="status">
            A faixa vem do lado de trás do disco. A gravidade desvia a luz no caminho até você.
          </span>
        )}
        <small>Arte ilustrativa · {origins[n] || 'Ilustração interativa'}</small>
        <Evidence n={n} />
        {n === 1 && <Address />}
      </figcaption>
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
