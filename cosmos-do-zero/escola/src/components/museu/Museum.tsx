import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import { OrbitMark } from '../Frame';
import { estacoes } from '../viagem/estacoes';
import { stops, type Stop } from './catalog';
import { Experiment, Measurement } from './Experiment';
import { useMuseumMotion, useStageCamera } from './StageMotion';

const Palco = dynamic(() => import('../viagem/Palco'), { ssr: false });
const levels = stops.map((s) => Math.log10(s.meters));
const imageSizes = '(max-width: 800px) calc(100vw - 2rem), (max-width: 1536px) 62vw, 920px';
const formats = [new Intl.NumberFormat('pt-BR'), new Intl.NumberFormat('en-US')];
const min = -15,
  max = levels[levels.length - 1];
const defaultIndex = stops.findIndex((s) => s.id === 'saturno');
const isStation = (s: Stop) => Boolean(s.image);
const initials = Object.fromEntries(estacoes.map((s) => [s.id, s.controle.inicial]));

const power = (n: number) => String(n).replace(/[-0-9]/g, (c) => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]);
function notation(value: number, lang: 0 | 1) {
  let exponent = Math.floor(Math.log10(value)),
    mantissa = Number((value / 10 ** exponent).toPrecision(3));
  if (mantissa >= 10) {
    mantissa = 1;
    exponent++;
  }
  return (mantissa === 1 ? '' : formats[lang].format(mantissa) + ' × ') + '10' + power(exponent) + ' m';
}
function Micro({ id }: { id: string }) {
  return (
    <div className={'mu-object mu-' + id} aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  );
}
function Artwork({ log, lang, stop }: { log: number; lang: 0 | 1; stop: Stop }) {
  let right = levels.findIndex((l) => l > log);
  if (right === -1) right = levels.length - 1;
  const left = Math.max(0, right - 1);
  const fraction = Math.max(0, Math.min(1, (log - levels[left]) / (levels[right] - levels[left] || 1)));
  // Interpolate between the two neighboring exhibits. The metric grid below
  // remains in the same coordinate system even when the illustration changes.
  const ids = left === right || fraction === 0 ? [left] : fraction === 1 ? [right] : [left, right];
  return (
    <div className="mu-art" role="img" aria-label={(stop.description ?? stop.credit)[lang]}>
      <div className="mu-depth-media">
        {ids.map((i) => {
          const s = stops[i],
            alpha = left === right ? 1 : i === left ? 1 - fraction : fraction;
          const middleSize = s.id === 'saturno' ? '/museu/fotografias/saturno-832.webp 832w, ' : '';
          return (
            <div
              className="mu-layer"
              key={s.id}
              style={{
                opacity: alpha,
                transform:
                  'scale(' + Math.exp(Math.max(-0.65, Math.min(0.65, (levels[i] - log) * 0.18))) + ')',
              }}
            >
              {s.image ? (
                <img
                  src={s.image}
                  srcSet={
                    s.width
                      ? `${s.image.replace('.webp', '-608.webp')} 608w, ${middleSize}${s.image} ${s.width}w`
                      : undefined
                  }
                  sizes={s.width ? imageSizes : undefined}
                  width={s.width ?? 1200}
                  height={s.height ?? 750}
                  alt=""
                  fetchPriority={i === defaultIndex ? 'high' : 'auto'}
                  decoding="async"
                  draggable={false}
                />
              ) : (
                <Micro id={s.id} />
              )}
              {s.id === 'teia-cosmica' && (
                <>
                  <img
                    className="mu-web-middle"
                    src="/museu/teia-meio.webp"
                    width="1024"
                    height="640"
                    alt=""
                    draggable={false}
                  />
                  <img
                    className="mu-web-near"
                    src="/museu/teia-frente.webp"
                    width="1024"
                    height="640"
                    alt=""
                    draggable={false}
                  />
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
function MetricRuler({ log, lang }: { log: number; lang: 0 | 1 }) {
  const decade = Math.floor(log),
    phase = log - decade;
  const grid = 10 ** -phase * 100;
  return (
    <div className="mu-ruler">
      <div className="mu-ticks" style={{ backgroundSize: grid + '% 100%' }} />
      <div
        className="mu-ticks mu-minor"
        style={{ backgroundSize: grid / 10 + '% 100%', opacity: 1 - phase }}
      />
      <span>
        {lang ? 'Major tick' : 'Divisão maior'} · 10{power(decade)} m
      </span>
    </div>
  );
}
export default function Museum() {
  const [lang, setLang] = useState<0 | 1>(0);
  const [log, setLog] = useState(levels[defaultIndex]);
  const [indexOpen, setIndexOpen] = useState(false);
  const [live, setLive] = useState(false);
  const [compare, setCompare] = useState(false);
  const [experiment, setExperiment] = useState(false);
  const [values, setValues] = useState(initials);
  const [glError, setGlError] = useState(false);
  const [ready, setReady] = useState<string | null>(null);
  const motion = useMuseumMotion();
  const { stage, visible } = useStageCamera(motion.enabled, live || compare);
  const enabledRef = useRef(motion.enabled);
  const destination = useRef<number | null>(null);
  const frame = useRef(0),
    current = useRef(log),
    nav = useRef<HTMLDivElement>(null);
  const indexButton = useRef<HTMLButtonElement>(null);
  const apply = useCallback((x: number) => {
    const v = Math.max(min, Math.min(max, x));
    current.current = v;
    setLog(v);
  }, []);
  useEffect(() => {
    enabledRef.current = motion.enabled;
    if (!motion.enabled && destination.current !== null) {
      cancelAnimationFrame(frame.current);
      apply(destination.current);
      destination.current = null;
    }
  }, [motion.enabled, apply]);
  const jump = useCallback(
    (i: number, animate: boolean) => {
      cancelAnimationFrame(frame.current);
      setIndexOpen(false);
      setCompare(false);
      setLive(false);
      setExperiment(false);
      setGlError(false);
      const end = levels[i];
      const start = current.current;
      destination.current = null;
      if (!animate || !enabledRef.current || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        apply(end);
        return;
      }
      destination.current = end;
      const begin = performance.now(),
        duration = Math.min(950, 250 + Math.abs(end - start) * 32);
      const draw = (now: number) => {
        const t = Math.min(1, (now - begin) / duration);
        apply(start + (end - start) * (t * t * (3 - 2 * t)));
        if (t < 1) frame.current = requestAnimationFrame(draw);
        else destination.current = null;
      };
      frame.current = requestAnimationFrame(draw);
    },
    [apply],
  );
  useEffect(() => {
    document.documentElement.dataset.ready = 'true';
    if (location.hash === '#programa') {
      location.replace('/programa/#programa');
      return;
    }
    const locate = () => {
      const i = stops.findIndex((s) => '#' + s.id === location.hash);
      if (i >= 0) jump(i, false);
    };
    let stored: string | null = null;
    try {
      stored = localStorage.getItem('cosmos-museum-lang');
    } catch {}
    if (stored === 'en') setLang(1);
    if (location.hash) locate();
    else {
      let previous: string | null = null;
      try {
        previous = localStorage.getItem('cosmos-museum-scale');
      } catch {}
      if (previous !== null && Number.isFinite(+previous)) apply(+previous);
    }
    window.addEventListener('hashchange', locate);
    return () => {
      cancelAnimationFrame(frame.current);
      window.removeEventListener('hashchange', locate);
    };
  }, [jump, apply]);
  useEffect(() => {
    document.documentElement.lang = lang ? 'en' : 'pt-BR';
    return () => {
      document.documentElement.lang = 'pt-BR';
    };
  }, [lang]);
  function switchLang(next: 0 | 1) {
    setLang(next);
    try {
      localStorage.setItem('cosmos-museum-lang', next ? 'en' : 'pt');
    } catch {}
  }
  const nearest = levels.reduce(
    (best, l, i) => (Math.abs(l - log) < Math.abs(levels[best] - log) ? i : best),
    0,
  );
  const s = stops[nearest];
  function choose(i: number) {
    if (i < 0 || i >= stops.length) return;
    if (location.hash !== '#' + stops[i].id) history.pushState(null, '', '#' + stops[i].id);
    jump(i, true);
    try {
      localStorage.setItem('cosmos-museum-scale', String(levels[i]));
    } catch {}
  }
  function slide(v: number) {
    destination.current = null;
    cancelAnimationFrame(frame.current);
    setCompare(false);
    setLive(false);
    setExperiment(false);
    setGlError(false);
    apply(v);
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  }
  function saveScale() {
    try {
      localStorage.setItem('cosmos-museum-scale', String(current.current));
    } catch {}
  }
  const scene = estacoes.find((e) => e.id === s.id);
  const ids = stops.filter(isStation);
  const rank = ids.findIndex((x) => x.id === s.id);
  const title = lang
    ? 'Cosmos from Zero · The scale of the Universe'
    : 'Cosmos do Zero · As escalas do Universo';
  const txt = (pt: string, en: string) => (lang ? en : pt);
  useEffect(() => {
    if (!indexOpen) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIndexOpen(false);
        indexButton.current?.focus();
      }
    };
    const outside = (e: PointerEvent) => {
      if (nav.current && !nav.current.contains(e.target as Node)) setIndexOpen(false);
    };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('keydown', close);
      document.removeEventListener('pointerdown', outside);
    };
  }, [indexOpen]);
  useEffect(() => {
    if (!live || ready === s.id) return;
    const timeout = window.setTimeout(() => {
      setLive(false);
      setGlError(true);
    }, 25000);
    return () => window.clearTimeout(timeout);
  }, [live, ready, s.id]);

  function toggleLive() {
    if (live) {
      setLive(false);
      return;
    }
    try {
      const el = document.createElement('canvas');
      const context = el.getContext('webgl2');
      if (!context) {
        setGlError(true);
        return;
      }
      context.getExtension('WEBGL_lose_context')?.loseContext();
      setReady(null);
      setCompare(false);
      setLive(true);
    } catch {
      setGlError(true);
    }
  }
  return (
    <div
      id="cosmos-museum"
      data-station={s.id}
      data-motion={motion.reduced ? 'reduce' : motion.enabled ? 'on' : 'off'}
      lang={lang ? 'en' : 'pt-BR'}
    >
      <Head>
        <title>{title}</title>
        <meta
          name="description"
          content={txt(
            'Explore a escala do Universo em uma viagem interativa, do próton à luz fóssil.',
            'Explore the scale of the Universe from a proton to fossil light in an interactive museum.',
          )}
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#08090a" />
        <link rel="icon" href="/simbolo.svg" />
        <link rel="canonical" href="https://cosmos.denerpereira.com.br/" />
      </Head>
      <a className="mu-skip" href="#cosmos-zoom">
        {txt('Ir ao zoom', 'Skip to zoom')}
      </a>
      <header className="mu-header">
        <a className="mu-brand" href="/">
          <OrbitMark />
          <span>
            Cosmos <small>do Zero</small>
          </span>
        </a>
        <nav aria-label={txt('Navegação', 'Navigation')}>
          <div ref={nav} className="mu-nav-index">
            <button
              ref={indexButton}
              type="button"
              aria-expanded={indexOpen}
              aria-controls="station-index"
              onClick={() => setIndexOpen(!indexOpen)}
            >
              {txt('Estações', 'Stations')} <span aria-hidden="true">⌄</span>
            </button>
            {indexOpen && (
              <div id="station-index" className="mu-menu">
                {stops.map((stop, i) => (
                  <button
                    key={stop.id}
                    type="button"
                    aria-current={stop === s ? 'step' : undefined}
                    onClick={() => {
                      choose(i);
                      indexButton.current?.focus();
                    }}
                  >
                    {stop.name[lang]}
                  </button>
                ))}
              </div>
            )}
          </div>
          <a className="mu-school" href="/programa/" hrefLang="pt-BR">
            {txt('Escola', 'School (PT)')}
          </a>
          <div className="mu-lang" aria-label={txt('Idioma', 'Language')}>
            <button lang="pt" aria-pressed={!lang} onClick={() => switchLang(0)}>
              PT
            </button>
            <button lang="en" aria-pressed={!!lang} onClick={() => switchLang(1)}>
              EN
            </button>
          </div>
        </nav>
      </header>
      <main className="mu-main">
        <noscript>
          <p>
            Para ler as estações com JavaScript desativado,{' '}
            <a href="/programa/">abra o programa de estudos</a>.
          </p>
        </noscript>
        <div className="mu-banner">
          <span className="mu-rule" />
          <p>{txt('Museu interativo', 'Interactive museum')}</p>
          <span>{txt('As escalas do Universo', 'The scale of the Universe')}</span>
        </div>
        <article className="mu-exhibit">
          <figure className="mu-plate" data-comparison={compare}>
            <div
              ref={stage}
              className="mu-figure"
              data-active-view={s.id}
              data-visible={visible}
              data-live={live}
            >
              <Artwork log={log} lang={lang} stop={s} />
              {compare && (
                <div className="mu-eht-plate">
                  <img
                    src="/museu/fotografias/sgr-a-eht.webp"
                    width="920"
                    height="920"
                    alt={txt(
                      'Um anel alaranjado envolve o centro escuro de Sagitário A* na reconstrução do EHT.',
                      'An orange ring surrounds the dark centre of Sagittarius A* in the EHT reconstruction.',
                    )}
                  />
                </div>
              )}
              <div
                className="mu-camera-pad"
                role="group"
                tabIndex={motion.enabled && !live && !compare ? 0 : -1}
                aria-hidden={live || compare || undefined}
                aria-label={txt(
                  'Mover a câmera. Use as setas ou arraste na horizontal. Início centraliza a vista.',
                  'Move the camera. Use the arrow keys or drag horizontally. Home centres the view.',
                )}
              />

              {live && scene && (
                <div
                  className="mu-gl"
                  data-scene-ready={ready === s.id}
                  aria-label={txt('Modelo 3D de ', '3D model of ') + s.name[lang]}
                  role="img"
                >
                  <Palco
                    id={s.id}
                    valor={values[s.id]}
                    movimento={motion.enabled && visible && ready === s.id}
                    tracadoEstatico={s.id === 'buraco-negro'}
                    deslocamento={0}
                    ativo={visible}
                    onPronto={setReady}
                  />
                </div>
              )}

              {live && ready !== s.id && (
                <p className="mu-gl-error" role="status">
                  {txt('Carregando o modelo 3D…', 'Loading the 3D model…')}
                </p>
              )}
              {glError && (
                <p className="mu-gl-error" role="status">
                  {txt(
                    'O modelo 3D não carregou neste aparelho. Imagem da estação exibida.',
                    'The 3D model could not load on this device. Showing the station image.',
                  )}
                </p>
              )}
            </div>
            <figcaption className="mu-plate-caption">
              {compare ? (
                <div className="mu-compare-legend">
                  <p>
                    <strong>{txt('Modelo do disco', 'Disc model')}</strong>
                    {txt(
                      'Simulação da luz ao redor de um buraco negro sem rotação.',
                      'Simulated light around a non-rotating black hole.',
                    )}
                  </p>
                  <p>
                    <strong>{txt('Sagitário A* · EHT', 'Sagittarius A* · EHT')}</strong>
                    {txt('Reconstrução em ondas de rádio.', 'Reconstruction from radio waves.')}{' '}
                    <a href="https://www.eso.org/public/images/eso2208-eht-mwa/">EHT Collaboration</a>
                  </p>
                </div>
              ) : (
                <div className="mu-plate-record">
                  <strong>
                    {live ? txt('Modelo 3D interativo', 'Interactive 3D model') : s.plate[lang]}
                  </strong>
                  {live ? (
                    <span>
                      {s.id === 'buraco-negro'
                        ? txt('Traçado de raios', 'Ray tracing')
                        : 'Blender · Cosmos do Zero'}
                    </span>
                  ) : s.archive ? (
                    <span>
                      <a href={s.archive}>{s.credit[lang]}</a>
                      {s.licence && (
                        <>
                          {' '}
                          · <a href={s.licence.url}>{s.licence.name}</a>
                        </>
                      )}
                    </span>
                  ) : (
                    <span>{s.credit[lang]}</span>
                  )}
                </div>
              )}
              <div className="mu-plate-tools">
                <button
                  type="button"
                  className="mu-motion-toggle"
                  aria-pressed={motion.enabled}
                  disabled={motion.reduced}
                  onClick={motion.toggle}
                >
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
                    {motion.enabled ? (
                      <path d="M3.5 2.5h3v11h-3zm6 0h3v11h-3z" />
                    ) : (
                      <path d="m4 2 9 6-9 6z" />
                    )}
                  </svg>
                  {motion.reduced
                    ? txt('Movimento reduzido', 'Reduced motion')
                    : motion.enabled
                      ? txt('Pausar movimento', 'Pause motion')
                      : txt('Animar cena', 'Animate scene')}
                </button>
                {scene && (
                  <button type="button" className="mu-live" aria-pressed={live} onClick={toggleLive}>
                    {live
                      ? txt('Fechar 3D', 'Close 3D')
                      : s.id === 'buraco-negro'
                        ? txt('Traçar raios em 3D', 'Trace rays in 3D')
                        : txt('Explorar em 3D', 'Explore in 3D')}
                  </button>
                )}
                {s.id === 'buraco-negro' && (
                  <button
                    type="button"
                    className="mu-observation-toggle"
                    aria-pressed={compare}
                    onClick={() => {
                      setLive(false);
                      setGlError(false);
                      setCompare(!compare);
                    }}
                  >
                    {compare
                      ? txt('Fechar comparação', 'Close comparison')
                      : txt('Comparar com o EHT', 'Compare with EHT')}
                  </button>
                )}
              </div>
            </figcaption>
          </figure>
          <div className="mu-copy">
            <div className="mu-overline">
              <i />
              {rank < 0
                ? txt('Marco de escala', 'Scale landmark')
                : txt('Estação', 'Station') +
                  ' ' +
                  String(rank + 1).padStart(2, '0') +
                  ' / ' +
                  String(ids.length).padStart(2, '0')}
            </div>
            <h1 key={s.id} id="station-title">
              {s.title[lang]}
            </h1>
            <p className="mu-story">{s.story[lang]}</p>
            <dl className="mu-fact">
              <dt>{s.subject[lang]}</dt>
              <dd>{s.measure[lang]}</dd>
            </dl>
            <div className="mu-citations">
              <a href={s.source}>{txt('Referência', 'Reference')}</a>
              {s.description && !live && !compare && (
                <details key={s.id} className="mu-reading">
                  <summary>{txt('Sobre a imagem', 'About the image')}</summary>
                  <p>{s.description[lang]}</p>
                </details>
              )}
            </div>
          </div>
        </article>
        <section className="mu-controls" aria-label={txt('Navegar pela escala', 'Navigate the scale')}>
          <div className="mu-control-head">
            <label htmlFor="cosmos-zoom">{txt('Escala contínua', 'Continuous scale')}</label>
            <output htmlFor="cosmos-zoom">{notation(10 ** log, lang)}</output>
          </div>
          <div
            className="mu-metric"
            aria-label={txt(
              'Régua de comprimento independente do enquadramento',
              'Length ruler independent of image framing',
            )}
          >
            <MetricRuler log={log} lang={lang} />
          </div>
          <input
            id="cosmos-zoom"
            type="range"
            min={min}
            max={max}
            step="any"
            value={log}
            aria-valuetext={notation(10 ** log, lang)}
            onChange={(e) => slide(Number(e.target.value))}
            onKeyDown={(e) => {
              const deltas: Record<string, number> = {
                ArrowLeft: -0.05,
                ArrowDown: -0.05,
                ArrowRight: 0.05,
                ArrowUp: 0.05,
                PageUp: 1,
                PageDown: -1,
              };
              if (e.key in deltas || e.key === 'Home' || e.key === 'End') {
                e.preventDefault();
                slide(e.key === 'Home' ? min : e.key === 'End' ? max : current.current + deltas[e.key]);
                saveScale();
              }
            }}
            onPointerUp={saveScale}
            onBlur={saveScale}
          />
          <div className="mu-ends">
            <span>10⁻¹⁵ m · {txt('Próton', 'Proton')}</span>
            <span>{txt('Universo observável', 'Observable Universe')}</span>
          </div>
        </section>
        {s.id === 'medidas' && <Measurement lang={lang} />}
        {scene && (
          <section className="mu-lab">
            <button
              aria-expanded={experiment}
              aria-controls="experiment"
              onClick={() => setExperiment(!experiment)}
            >
              <span>{txt('Experimente a física', 'Try the physics')}</span>
              <b aria-hidden="true">{experiment ? '−' : '+'}</b>
            </button>
            {experiment && (
              <div id="experiment">
                <Experiment
                  id={s.id}
                  lang={lang}
                  value={values[s.id]}
                  update={(v) => setValues((prev) => ({ ...prev, [s.id]: v }))}
                />
              </div>
            )}
          </section>
        )}
        <div className="mu-index-head">
          <h2>{txt('Estações do museu', 'Museum stations')}</h2>
          <div>
            <button
              aria-label={txt('Escala anterior', 'Previous scale')}
              disabled={nearest === 0}
              onClick={() => choose(nearest - 1)}
            >
              ‹
            </button>
            <button
              aria-label={txt('Próxima escala', 'Next scale')}
              disabled={nearest === stops.length - 1}
              onClick={() => choose(nearest + 1)}
            >
              ›
            </button>
          </div>
        </div>
        <nav className="mu-shelf" aria-label={txt('Escolha uma estação', 'Choose a station')}>
          {ids.map((stop) => (
            <button
              key={stop.id}
              aria-current={stop === s ? 'step' : undefined}
              onClick={() => choose(stops.indexOf(stop))}
            >
              <img
                src={stop.thumb ?? '/museu/' + (stop.id === 'medidas' ? 'desi' : stop.id) + '-thumb.webp'}
                width="144"
                height="88"
                alt=""
                loading="lazy"
              />
              <span>{stop.name[lang]}</span>
            </button>
          ))}
        </nav>
      </main>
      <footer className="mu-footer">
        <span>Cosmos do Zero · Dener Pereira</span>
        <a href="/programa/" hrefLang="pt-BR">
          {txt('Programa de estudos', 'Study programme (PT)')}
        </a>
        <a href="/fontes/" hrefLang="pt-BR">
          {txt('Fontes e créditos', 'Sources and credits (PT)')}
        </a>
      </footer>
    </div>
  );
}
