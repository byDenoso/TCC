import { useState, useEffect, useRef } from 'react';
import { asset } from './assets';

// O primeiro quadro é Órion, seguido de sete mudanças de escala.
const stops = [
  ['Órion', '', '', ''],
  [
    'Terra',
    'No chão, parece que o céu começa longe. Daqui, o ar que você respira é uma linha azul.',
    'earth',
    '',
  ],
  [
    'Terra e Lua',
    'O espaço entre os dois discos é a maior parte da viagem. Caberiam quase trinta Terras nesse intervalo.',
    '',
    '',
  ],
  [
    'Sol',
    'Imagine uma fileira de Terras. Seria preciso mais de uma centena para atravessar o disco do Sol.',
    'star',
    'Terra ampliada',
  ],
  [
    'Vizinhança solar',
    'Da estrela vizinha, o Sol seria mais um ponto. Até a luz leva anos para fazer essa travessia.',
    '',
    'Sol',
  ],
  [
    'Via Láctea',
    'As estrelas mais próximas de nós cabem juntas em um trecho minúsculo de um dos braços.',
    'milky-way',
    'Estamos aqui',
  ],
  [
    'Grupo Local',
    'Nossa galáxia e Andrômeda fazem parte de uma família. A gravidade mantém esse grupo unido.',
    '',
    'Via Láctea',
  ],
  [
    'Teia cósmica',
    'Agora até o Grupo Local some de vista. Os fios que você vê reúnem galáxias e aglomerados.',
    'cosmic-web',
    'Grupo Local',
  ],
];
export function Scales() {
  return (
    <>
      {stops.slice(1).map(([name, copy, file, mark], i) => (
        <section key={name} className="ex-layer panorama" data-stop={i + 1}>
          <div className={'field ' + (file ? 'photo-field' : 'diagram-field')}>
            {file ? (
              <img
                alt=""
                loading="lazy"
                fetchPriority="low"
                src={i === 0 ? asset('/luz/earth.webp') : undefined}
                data-photo={i === 0 ? undefined : '/luz/' + file + '.webp'}
              />
            ) : i === 1 ? (
              <div className="separation">
                <i style={{ backgroundImage: 'url(' + asset('/luz/earth.webp') + ')' }} />
                <b />
                <div className="magnified">
                  <img src={asset('/luz/earth.webp')} loading="lazy" alt="" />
                  <img loading="lazy" alt="" data-photo="/luz/mapa-lua.webp" />
                </div>
                <span>Terra</span>
                <span>Lua</span>
              </div>
            ) : i === 3 ? (
              <div className="near-stars">
                <div className="stardust" data-sky="/luz/milky-way.webp" />
                <i />
                <b>Próxima Centauri</b>
              </div>
            ) : (
              <div className="local-group">
                {[0, 1, 2].map((k) => (
                  <img key={k} loading="lazy" alt="" data-photo="/luz/espiral.webp" />
                ))}
                <b>Andrômeda</b>
              </div>
            )}
            {mark && <span className="locator">{mark}</span>}
          </div>
          <div className="travel-words">
            <small>
              {i === 1 ? 'Linha em escala · detalhes ampliados' : 'Ilustração · posição aproximada'}
            </small>
            <h2>{name}</h2>
            <p>{copy}</p>
          </div>
        </section>
      ))}
      <canvas className="travelling" aria-hidden="true" />
      <div className="waypoints" role="group" aria-label="Escolha a escala">
        {stops.map(([key], i) => (
          <button
            key={key}
            type="button"
            aria-label={key}
            title={key}
            onClick={(e) => {
              const box = e.currentTarget.closest('.ex-flight') as HTMLElement;
              window.scrollBy({
                top:
                  box.getBoundingClientRect().top +
                  ((box.offsetHeight - box.firstElementChild!.clientHeight) * i) / 7.24,
                behavior: 'instant',
              });
            }}
          >
            <i />
          </button>
        ))}
        <a href="#capitulo-1" aria-label="Ir aos capítulos">
          ↓
        </a>
      </div>
    </>
  );
}

export function driveFlight(box: HTMLElement) {
  const layers = Array.from(box.querySelectorAll<HTMLElement>('.ex-layer'));
  const links = Array.from(box.querySelectorAll<HTMLButtonElement>('.waypoints button'));
  const canvas = box.querySelector<HTMLCanvasElement>('.travelling')!;
  const ctx = canvas.getContext('2d')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const head = box.closest('.ex')!.querySelector('header')!;
  const sticky = box.firstElementChild as HTMLElement;
  let seed = 37;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const particles = Array.from({ length: 640 }, () => [rand() * 2 - 1, rand() * 2 - 1, rand(), rand()]);
  let last = -1,
    raf = 0,
    previous = -1;
  function hydrateLayer(layer: HTMLElement) {
    if (layer.dataset.loaded) return;
    layer.dataset.loaded = 'yes';
    for (const photo of layer.querySelectorAll<HTMLImageElement>('[data-photo]'))
      photo.src = asset(photo.dataset.photo!);
    for (const sky of layer.querySelectorAll<HTMLElement>('[data-sky]'))
      sky.style.backgroundImage = 'url(' + asset(sky.dataset.sky!) + ')';
  }
  function compose() {
    raf = 0;
    const y = -box.getBoundingClientRect().top;
    const h = sticky.clientHeight,
      w = sticky.clientWidth,
      range = box.offsetHeight - h;
    head.classList.toggle('in-space', y < box.offsetHeight - 52);
    if (reduced.matches) {
      layers.forEach((el) => {
        hydrateLayer(el);
        el.inert = false;
        el.style.removeProperty('opacity');
        el.style.removeProperty('--text-opacity');
      });
      previous = last = -1;
      return;
    }
    const t = Math.min(7, Math.max(0, (y * 7.24) / Math.max(range, 1)));
    if (t === last && canvas.width === w && canvas.height === h) return;
    last = t;
    const closest = Math.round(t);
    if (previous !== closest) {
      links.forEach((b, i) => b.setAttribute('aria-pressed', String(i === closest)));
      layers.forEach((el, i) => (el.inert = i !== closest));
      previous = closest;
    }
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    if (t > 0.01 && y < box.offsetHeight) {
      const fade = Math.min(1, t * 2.5);
      for (const [x, y, z, f] of particles) {
        const d = (z + 0.49 * t) % 1;
        ctx.globalAlpha = fade * Math.sin(Math.PI * d) * (0.2 + 0.76 * f);
        ctx.fillStyle = f < 0.15 ? '#ffd4a4' : f < 0.6 ? '#b5deff' : 'white';
        const r = (1.9 - 1.4 * d) * (0.45 + 0.7 * f);
        ctx.fillRect(
          w * ((w < 801 ? 0.5 : 0.715) + x / (0.36 + 2 * d)),
          h * ((w < 801 ? 0.32 : 0.47) + y / (0.36 + 1.86 * d)),
          r,
          r,
        );
      }
    }
    layers.forEach((layer, i) => {
      const phase = t - i,
        a = Math.abs(phase);
      if (a < 1.86) hydrateLayer(layer);
      layer.style.opacity = String(Math.min(1, Math.max(0, (0.89 - a) * 2.6)));
      if (a > 0.92) return;
      layer.style.setProperty('--text-opacity', String(Math.max(0, Math.min(1, (0.5 - a) * 5))));
      if (i) {
        layer.style.setProperty('--zoom', String(Math.exp(-phase * (phase > 0 ? 2.8 : 1.55))));
        layer.style.setProperty('--lift', phase * -70 + 'px');
      }
    });
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(compose);
  }
  compose();
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  reduced.addEventListener('change', schedule);
  return () => {
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    reduced.removeEventListener('change', schedule);
    cancelAnimationFrame(raf);
  };
}

export function Atmosphere() {
  const sound = useRef<AudioContext | null>(null);
  const [playing, set] = useState(false);
  useEffect(() => {
    function hide() {
      if (document.hidden) {
        sound.current?.suspend();
        set(false);
      }
    }
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      sound.current?.close();
    };
  }, []);
  async function toggle() {
    if (!sound.current) {
      const ac = (sound.current = new AudioContext());
      const master = ac.createGain();
      master.gain.setValueAtTime(0, ac.currentTime);
      master.gain.linearRampToValueAtTime(0.068, ac.currentTime + 1.4);
      master.connect(ac.destination);
      [110, 164.81, 220.1, 277.18, 329.65, 493.88].forEach((hz, i) => {
        const note = ac.createOscillator(),
          amp = ac.createGain(),
          lfo = ac.createOscillator(),
          mod = ac.createGain();
        note.frequency.value = hz;
        lfo.frequency.value = 0.044 + i * 0.016;
        mod.gain.value = 0.22 / (i + 1);
        amp.gain.value = 0.27 / (i + 1);
        lfo.connect(mod).connect(amp.gain);
        note.connect(amp).connect(master);
        note.start();
        lfo.start();
      });
    }
    if (playing) await sound.current.suspend();
    else await sound.current.resume();
    set(!playing);
  }
  return (
    <button
      type="button"
      className="sound"
      onClick={toggle}
      aria-pressed={playing}
      title="Trilha ambiente"
      aria-label={playing ? 'Desligar trilha ambiente' : 'Ouvir trilha ambiente'}
    >
      <i />
      <i />
      <i />
      <i />
      <i />
    </button>
  );
}
