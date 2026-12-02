import {
  Component,
  memo,
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import CosmosHeader from '../CosmosHeader';
import { Opening, Finale, JourneyProgress, ContinueJourney } from './JourneyPages';
import { estacoes } from '../viagem/estacoes';
import { stops, journey, micro, final, findStop, type Stop } from './catalog';
import { Experiment } from './Experiment';
import { useMuseumMotion, useStageCamera } from './StageMotion';
import {
  levels,
  minimum as min,
  maximum as max,
  nearestLevel,
  travelPixels,
  useScaleScroll,
} from './useScaleScroll';
import AudioControls from './AudioControls';

const Palco = dynamic(() => import('../viagem/Palco'), { ssr: false });
const ScaleScene = dynamic(() => import('./ScaleScene'), { ssr: false });
const ScaleExperiment = dynamic(() => import('./ScaleExperiment'));
const scaleSceneIds = new Set([
  'humano',
  'celula',
  'atomo',
  'proton',
  'proxima-centauri',
  'via-lactea',
  'cidade',
  'terra',
  'ano-luz',
]);

class SceneBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
const imageSizes = '(max-width: 800px) calc(100vw - 2rem), (max-width: 1536px) 62vw, 920px';
const formats = [new Intl.NumberFormat('pt-BR'), new Intl.NumberFormat('en-US')];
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
function Micro({ stop, lang }: { stop: Stop; lang: 0 | 1 }) {
  const { id } = stop;
  if (id === 'proxima-centauri')
    return (
      <svg className="mu-schematic" viewBox="0 0 600 220" aria-hidden="true">
        <line x1="88" x2="512" y1="112" y2="112" stroke="#9e937f" strokeDasharray="4 6" />
        <circle cx="88" cy="112" r="9" fill="#f2d59c" />
        <circle cx="512" cy="112" r="4" fill="#e7a283" />
        <text x="88" y="85" textAnchor="middle">
          {lang ? 'Sun' : 'Sol'}
        </text>
        <text x="512" y="85" textAnchor="middle">
          Proxima
        </text>
        <text x="300" y="149" textAnchor="middle">
          {stop.measure[lang]}
        </text>
      </svg>
    );
  if (id === 'via-lactea')
    return (
      <svg className="mu-schematic" viewBox="0 0 600 220" aria-hidden="true">
        <ellipse cx="300" cy="101" rx="214" ry="21" fill="#9e8f7d" opacity=".45" />
        <ellipse cx="300" cy="101" rx="57" ry="26" fill="#c3aa83" opacity=".7" />
        <path d="M86 145v14m0 -7h428m0 -7v14" stroke="#ddc7a3" fill="none" />
        <text x="300" y="187" textAnchor="middle">
          {stop.measure[lang]}
        </text>
      </svg>
    );
  if (id === 'humano')
    return (
      <svg className="mu-human-drawing" viewBox="0 0 340 480" aria-hidden="true">
        <path
          fill="#d3c4a8"
          d="M157 22c-12 0-21 9-21 24 0 10 4 19 10 24l-2 11-21 9c-10 5-14 14-17 30l-9 54-10 43c-2 10-4 19-2 24 2 5 8 5 11-2l8-24 20-59 7-23 2 48-5 39c-4 23-3 49 0 75l5 47 1 53-4 30c-1 7 2 10 11 10h8c6 0 8-3 7-9l-2-25 5-66 6-63 6 63 5 66-2 25c-1 6 1 9 7 9h8c9 0 12-3 11-10l-4-30 1-53 5-47c3-26 4-52 0-75l-5-39 2-48 7 23 20 59 8 24c3 7 9 7 11 2 2-5 0-14-2-24l-10-43-9-54c-3-16-7-25-17-30l-21-9-2-11c6-5 10-14 10-24 0-15-9-24-21-24z"
        />
        <g fill="none" stroke="#b9a98b">
          <path d="M243 22v413m-6-413h12m-12 413h12" />
          <path d="M73 436h180" opacity=".55" />
        </g>
        <text x="255" y="233">
          {stop.measure[lang]}
        </text>
      </svg>
    );
  return (
    <div className={'mu-object mu-' + id} aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  );
}
const ExhibitImage = memo(function ExhibitImage({ stop, priority }: { stop: Stop; priority: boolean }) {
  const [loaded, setLoaded] = useState(false);
  const full = stop.image!;
  const hasPreview = Boolean(stop.thumb && stop.thumb !== full);
  const medium = stop.id === 'saturno' ? '/museu/fotografias/saturno-832.webp 832w, ' : '';
  return (
    <>
      {hasPreview && <img className="mu-preview-image" src={stop.thumb} alt="" draggable={false} />}
      <img
        src={full}
        srcSet={
          stop.width
            ? `${full.replace('.webp', '-608.webp')} 608w, ${medium}${full} ${stop.width}w`
            : undefined
        }
        sizes={stop.width ? imageSizes : undefined}
        width={stop.width ?? 1200}
        height={stop.height ?? 750}
        alt=""
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        draggable={false}
        style={hasPreview ? { opacity: loaded ? 1 : 0 } : undefined}
        onLoad={hasPreview ? () => setLoaded(true) : undefined}
      />
    </>
  );
});
const StationExperiment = memo(Experiment);
const StationScaleExperiment = memo(ScaleExperiment);
const Progress = memo(JourneyProgress);
const NextStation = memo(ContinueJourney);
const Epilogue = memo(Finale);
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

          return (
            <div
              className="mu-layer"
              data-layer-id={s.id}
              key={s.id}
              style={{
                opacity: alpha,
                transform:
                  'scale(' + Math.exp(Math.max(-0.65, Math.min(0.65, (levels[i] - log) * 0.18))) + ')',
              }}
            >
              {s.image ? <ExhibitImage stop={s} priority={s === stop} /> : <Micro stop={s} lang={lang} />}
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
function HumanReference({ log, lang }: { log: number; lang: 0 | 1 }) {
  // A 120 CSS-pixel reference span represents the currently selected length.
  const pixels = (120 * journey[0].meters) / 10 ** log;
  if (pixels < 1) {
    const description = lang
      ? 'You are 1.7 metres tall. At this scale your height would be smaller than one pixel.'
      : 'Você tem 1,7 metro de altura. Nesta escala, sua altura ocuparia menos de um pixel.';
    return (
      <div className="mu-human-ref mu-human-point" role="img" aria-label={description} title={description}>
        <i aria-hidden="true" />
        <span>{lang ? 'You · 1.7 m' : 'Você · 1,7 m'}</span>
      </div>
    );
  }
  const oversize = pixels > 125;
  return (
    <div
      className="mu-human-ref"
      role="img"
      aria-label={
        oversize
          ? lang
            ? 'Your height exceeds this reference span.'
            : 'Sua altura excede o comprimento de referência.'
          : lang
            ? 'Your height, 1.7 metres at the selected scale.'
            : 'Sua altura, 1,7 metro na escala selecionada.'
      }
    >
      <div className="mu-human-window">
        {oversize ? (
          <i />
        ) : (
          <svg height={pixels} viewBox="0 0 12 30" fill="currentColor">
            <circle cx="6" cy="3" r="2.4" />
            <path d="M4 7h4l3 9-1.6.6-2.2-6.2.5 8L8.7 29H7l-1-9-1 9H3.3l1-10.6.5-8-2.2 6.2-1.6-.6z" />
          </svg>
        )}
      </div>
      <span>
        {oversize
          ? lang
            ? '1.7 m exceeds this span'
            : '1,7 m excede esta escala'
          : lang
            ? 'You · 1.7 m'
            : 'Você · 1,7 m'}
      </span>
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
type Language = 0 | 1;
type Motion = ReturnType<typeof useMuseumMotion>;
type View = 'opening' | 'final' | Stop;
function Chapter({
  destinationStop,
  showEnding,
  visit,
  lang,
  motion,
  onStation,
}: {
  destinationStop: Stop;
  showEnding: boolean;
  visit: number;
  lang: Language;
  motion: Motion;
  onStation: (id: string) => void;
}) {
  const txt = (pt: string, en: string) => (lang ? en : pt);
  const { track, ending, log, inEnding, move, save } = useScaleScroll(
    stops.indexOf(destinationStop),
    visit,
    !motion.enabled,
    showEnding,
  );
  const [live, setLive] = useState(false);
  const [inspect, setInspect] = useState(false);
  const reading = useRef<HTMLDivElement>(null);
  const [compare, setCompare] = useState(false);
  const [values, setValues] = useState(initials);
  const [glError, setGlError] = useState(false);
  const [ready, setReady] = useState<string | null>(null);
  const { stage, visible } = useStageCamera(motion.enabled, live || compare);
  const nearest = nearestLevel(log);
  const s = stops[nearest];
  const onMotion = useRef(log);
  function slide(value: number) {
    move(value);
  }
  useEffect(() => {
    if (Math.abs(log - onMotion.current) > 0.04) {
      setLive(false);
      setCompare(false);
      onMotion.current = log;
    }
  }, [log]);
  useEffect(() => {
    setInspect(false);
    setGlError(false);
  }, [s.id]);
  const changeExperiment = useCallback(
    (v: number) => setValues((previous) => ({ ...previous, [s.id]: v })),
    [s.id],
  );
  const scene = estacoes.find((e) => e.id === s.id);
  const scaleScene = scaleSceneIds.has(s.id);
  const sceneReady = useCallback(() => setReady(s.id), [s.id]);
  const failScene = useCallback(() => {
    setLive(false);
    setGlError(true);
  }, []);
  const experimentRef = useRef<HTMLElement>(null);
  function goExperiment() {
    setInspect(true);
    requestAnimationFrame(() => {
      if (reading.current && experimentRef.current) {
        const top =
          experimentRef.current.getBoundingClientRect().top -
          reading.current.getBoundingClientRect().top +
          reading.current.scrollTop;
        reading.current.scrollTo({ top: Math.max(0, top - 46), behavior: 'instant' });
        experimentRef.current
          .querySelector<HTMLInputElement>('input[type=range]')
          ?.focus({ preventScroll: true });
      }
    });
  }
  useEffect(() => onStation(inEnding ? final.anchor : s.id), [inEnding, s.id, onStation]);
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
      const probe = document.createElement('canvas');
      const context = probe.getContext('webgl2');
      if (!context) {
        failScene();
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
    <>
      <div
        ref={track}
        className="mu-scroll-track"
        style={{ '--mu-travel': travelPixels + 'px' } as CSSProperties}
        data-angle={log}
      >
        <div className="mu-scroll-console" data-inspect={inspect}>
          <div className="mu-rail-tools">
            <Progress stop={s} lang={lang} />
            <details className="mu-sound-panel">
              <summary>{txt('Áudio', 'Audio')}</summary>
              <AudioControls log={log} lang={lang} station={inEnding ? final : s} />
            </details>
          </div>
          <article className="mu-chapter" aria-labelledby="station-title">
            <div className="mu-chapter-heading">
              <div>
                <h1 id="station-title" tabIndex={-1}>
                  {s.title[lang]}
                </h1>
                {s === journey[0] && (
                  <a className="mu-micro-link" href={'#' + micro[micro.length - 1].anchor}>
                    {txt('Explorar a trilha microscópica', 'Explore the microscopic trail')}{' '}
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M3 3l8 8M5 11h6V5" />
                    </svg>
                  </a>
                )}
              </div>
              <dl className="mu-fact">
                <dt>{s.subject[lang]}</dt>
                <dd>{s.measure[lang]}</dd>
              </dl>
            </div>
            <figure className="mu-plate" data-comparison={compare}>
              <div
                ref={stage}
                className="mu-figure"
                data-active-view={s.id}
                data-visible={visible}
                data-live={live}
              >
                <div aria-hidden={(live && ready === s.id) || undefined}>
                  <Artwork log={log} lang={lang} stop={s} />
                </div>
                {!live && !compare && <HumanReference log={log} lang={lang} />}
                <span className="mu-nature">
                  {live || compare
                    ? txt('Simulação', 'Simulation')
                    : s.nature === 'observation' || s.nature === 'map'
                      ? txt('Observação', 'Observation')
                      : s.nature === 'simulation'
                        ? txt('Simulação', 'Simulation')
                        : txt('Diagrama', 'Diagram')}
                </span>
                {compare && (
                  <div className="mu-eht-plate">
                    <span className="mu-nature">{txt('Observação', 'Observation')}</span>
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

                {live && (scene || scaleScene) && (
                  <div
                    className="mu-gl"
                    data-scene-ready={ready === s.id}
                    aria-label={txt('Modelo 3D de ', '3D model of ') + s.name[lang]}
                    role={scaleScene ? 'group' : 'img'}
                  >
                    <SceneBoundary onFailure={failScene}>
                      {scene ? (
                        <Palco
                          id={s.id}
                          valor={values[s.id]}
                          movimento={motion.enabled && visible && ready === s.id}
                          tracadoEstatico={s.id === 'buraco-negro'}
                          deslocamento={0}
                          ativo={visible}
                          onPronto={setReady}
                        />
                      ) : (
                        <ScaleScene
                          id={s.id}
                          lang={lang}
                          motion={motion.enabled && visible}
                          onReady={sceneReady}
                        />
                      )}
                    </SceneBoundary>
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
                          : scaleScene
                            ? txt(
                                'Geometria tridimensional · Cosmos do Zero',
                                'Three-dimensional geometry · Cosmos do Zero',
                              )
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
                  {(scene || scaleScene) && (
                    <button type="button" className="mu-live" aria-pressed={live} onClick={toggleLive}>
                      {live ? txt('Fechar 3D', 'Close 3D') : txt('Ver em 3D', 'View in 3D')}
                    </button>
                  )}
                  {(scene || scaleScene) && (
                    <button
                      type="button"
                      className="mu-experiment-link"
                      aria-controls="experiment"
                      onClick={goExperiment}
                    >
                      {txt('Experimente a física', 'Try the physics')}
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

            <div
              className="mu-chapter-reading"
              ref={reading}
              role="region"
              aria-label={txt('Leitura e experimento desta escala', 'Reading and experiment at this scale')}
              tabIndex={0}
            >
              {inspect && (
                <button
                  className="mu-return-scale"
                  type="button"
                  onClick={() => {
                    setInspect(false);
                    document.getElementById('cosmos-zoom')?.focus({ preventScroll: true });
                  }}
                >
                  {txt('Voltar à escala', 'Back to the scale')}
                </button>
              )}
              <section className="mu-copy">
                {!inspect && (
                  <button
                    className="mu-read-more"
                    onClick={() => {
                      setInspect(true);
                      requestAnimationFrame(() => {
                        reading.current?.scrollTo({ top: 0, behavior: 'instant' });
                        reading.current?.focus({ preventScroll: true });
                      });
                    }}
                    type="button"
                  >
                    {txt('Ler', 'Read')}
                  </button>
                )}
                <p className="mu-human-comparison">{s.comparison[lang]}</p>
                <p className="mu-story">{s.story[lang]}</p>
                <p className="mu-lesson-links">
                  <a href={'/aulas/' + s.lesson + '/'}>
                    {txt('Aprofundar na aula →', 'Study this lesson (PT) →')}
                  </a>{' '}
                  <a href={s.source}>{txt('Referência científica', 'Scientific reference')}</a>
                </p>
                {s.description && !live && !compare && (
                  <details key={s.id} className="mu-reading">
                    <summary>{txt('Sobre a imagem', 'About the image')}</summary>
                    <p>{s.description[lang]}</p>
                  </details>
                )}
              </section>
              {(scene || scaleScene) && (
                <section
                  id="experiment"
                  ref={experimentRef}
                  className="mu-lab"
                  aria-labelledby="mu-lab-title"
                >
                  <h2 id="mu-lab-title">{txt('Experimente a física', 'Try the physics')}</h2>
                  {scene ? (
                    <StationExperiment id={s.id} lang={lang} value={values[s.id]} update={changeExperiment} />
                  ) : (
                    <StationScaleExperiment key={s.id} id={s.id} lang={lang} />
                  )}
                </section>
              )}
            </div>
          </article>
          <section className="mu-controls" aria-label={txt('Navegar pela escala', 'Navigate the scale')}>
            <div className="mu-control-head">
              <label htmlFor="cosmos-zoom">
                {txt(
                  'Role para viajar · arraste a régua para saltar',
                  'Scroll to travel · drag the scale to jump',
                )}
              </label>
              <span className="mu-scale-caption">
                {s.subject[lang]} · <strong>{s.measure[lang]}</strong>
              </span>
            </div>
            <div className="mu-scale-position">
              <span>{txt('Comprimento selecionado', 'Selected length')}</span>
              <output htmlFor="cosmos-zoom">
                {Math.abs(log - Math.log10(s.meters)) < 1e-8 ? s.measure[lang] : notation(10 ** log, lang)}
              </output>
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
                  const step = motion.enabled
                    ? log + deltas[e.key]
                    : levels[Math.min(levels.length - 1, Math.max(0, nearest + Math.sign(deltas[e.key])))];
                  slide(e.key === 'Home' ? min : e.key === 'End' ? max : step);
                }
              }}
              onPointerUp={save}
              onBlur={save}
            />
            <div className="mu-ends">
              <span>10⁻¹⁵ m · {txt('Próton', 'Proton')}</span>
              <a
                href={'#' + journey[0].anchor}
                className="mu-human-tick"
                style={{ left: ((Math.log10(journey[0].meters) - min) / (max - min)) * 100 + '%' }}
              >
                {txt('Você', 'You')}
              </a>
              <span>{txt('Universo observável', 'Observable Universe')}</span>
            </div>
          </section>
          <NextStation stop={s} lang={lang} />
        </div>
      </div>
      <div ref={ending} className="mu-after-horizon">
        <Epilogue lang={lang} embedded />
      </div>
    </>
  );
}

export default function Museum() {
  const [lang, setLang] = useState<Language>(0);
  const [view, setView] = useState<View>('opening');
  const [visit, setVisit] = useState(0);
  const navigationFocus = useRef<Element | null>(null);
  const [activeId, setActiveId] = useState(journey[0].id);
  const motion = useMuseumMotion();
  const txt = (pt: string, en: string) => (lang ? en : pt);
  const title = txt('Cosmos do Zero · As escalas do Universo', 'Cosmos do Zero · The scale of the Universe');
  useEffect(() => {
    document.documentElement.dataset.ready = 'true';
    try {
      if (localStorage.getItem('cosmos-museum-lang') === 'en') setLang(1);
    } catch {}
    function locate(event?: HashChangeEvent) {
      const hash = location.hash.slice(1);
      if (hash === 'programa') {
        location.replace('/programa/#programa');
        return;
      }
      if (!hash) setView('opening');
      else if (hash === final.anchor || final.aliases.includes(hash)) setView('final');
      else {
        const stop = findStop(hash);
        if (!stop) return;
        setView(stop);
        setVisit((n) => n + 1);
        setActiveId(stop.id);
      }
      navigationFocus.current = event ? document.activeElement : null;
      if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
    }
    locate();
    function revisit(event: MouseEvent) {
      const target =
        event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      if (!target || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0)
        return;
      const hash = target.hash.slice(1);
      if (
        target.hash === location.hash &&
        (findStop(hash) || hash === final.anchor || final.aliases.includes(hash))
      ) {
        event.preventDefault();
        locate(new HashChangeEvent('hashchange'));
      }
    }
    document.addEventListener('click', revisit);
    window.addEventListener('hashchange', locate);
    return () => {
      document.removeEventListener('click', revisit);
      window.removeEventListener('hashchange', locate);
    };
  }, []);
  useEffect(() => {
    const previous = navigationFocus.current;
    navigationFocus.current = null;
    if (previous && (document.activeElement === previous || document.activeElement === document.body)) {
      document
        .getElementById(
          view === 'opening' ? 'opening-title' : view === 'final' ? 'mu-ending-heading' : 'station-title',
        )
        ?.focus({ preventScroll: true });
    }
  }, [view, visit]);
  useEffect(() => {
    document.documentElement.lang = lang ? 'en' : 'pt-BR';
    return () => {
      document.documentElement.lang = 'pt-BR';
    };
  }, [lang]);
  function switchLang(next: Language) {
    setLang(next);
    try {
      localStorage.setItem('cosmos-museum-lang', next ? 'en' : 'pt');
    } catch {}
  }
  const screen = view === 'opening' ? 'opening' : activeId === final.anchor ? 'final' : 'station';
  return (
    <div
      id="cosmos-museum"
      lang={lang ? 'en' : 'pt-BR'}
      data-screen={screen}
      data-station={screen === 'station' ? activeId : screen === 'final' ? final.anchor : 'abertura'}
      data-motion={motion.reduced ? 'reduce' : motion.enabled ? 'on' : 'off'}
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
        <link rel="canonical" href="https://cosmos.denerpereira.com.br/escala/" />
      </Head>

      <a href="#museum-main" className="mu-skip">
        {txt('Pular para o conteúdo', 'Skip to content')}
      </a>
      <CosmosHeader section="museum" lang={lang} onLanguageChange={switchLang} />
      <main id="museum-main" className="mu-main">
        <noscript>
          <p>
            Para ler as aulas sem JavaScript, <a href="/programa/">abra o programa de estudos</a>.
          </p>
        </noscript>
        {view === 'opening' ? (
          <Opening lang={lang} />
        ) : (
          <Chapter
            destinationStop={view === 'final' ? journey[journey.length - 1] : view}
            showEnding={view === 'final'}
            visit={visit}
            lang={lang}
            motion={motion}
            onStation={setActiveId}
          />
        )}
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
