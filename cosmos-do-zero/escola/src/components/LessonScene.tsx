import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { hasTimeEvolution, labs, orbitUnitsPerAU, simulate } from '../lib/model';
import { SceneBoundary, temWebGL } from './Laboratory';
import { Plot } from './Plot';
import { isDiscreteLessonGraph, type Lesson } from '../lib/school';
import { lessonVisualPresets, visualScene } from '../lib/lessonVisual';
import { isThermoVisual, thermoFrame } from '../lib/thermoVisual';
import styles from './LessonScene.module.css';

const Scene3D = dynamic(() => import('./Scene3D'), {
  ssr: false,
  loading: () => <div className="lesson-scene-espera">Carregando a cena…</div>,
});

type LessonVisual = Pick<Lesson, 'slug' | 'graph'>;

function GraphPreview({ graph, slug }: LessonVisual) {
  return (
    <div className={styles.graphPreview}>
      <Plot points={graph.points} xLabel={graph.xLabel} yLabel={graph.yLabel} inspect={false} discrete={isDiscreteLessonGraph(slug)} />
    </div>
  );
}

function PreviewLegend({ graph, status }: { graph: Lesson['graph']; status?: string }) {
  return (
    <div className="lesson-scene-legenda">
      <p><strong>Relação física da aula.</strong> {graph.caption}{status ? ' ' + status : ''}</p>
      <a className="btn dark" href="#grafico">Explorar o gráfico</a>
    </div>
  );
}

/** A visualização inicial corresponde ao assunto da aula, não ao laboratório complementar. */
export function LessonScene({ lesson }: { lesson: LessonVisual }) {
  const labId = visualScene(lesson.slug);
  if (!labId) return (
    <section id="visual" className="lesson-scene" data-lesson-visual="graph" aria-label="Relação física da aula">
      <div className="lesson-scene-palco"><GraphPreview graph={lesson.graph} slug={lesson.slug} /></div>
      <PreviewLegend graph={lesson.graph} />
    </section>
  );
  return <LabScene key={lesson.slug} labId={labId} lesson={lesson} />;
}

function LabScene({ labId, lesson }: { labId: string; lesson: LessonVisual }) {
  const lab = labs.find((l) => l.id === labId);
  const thermo = isThermoVisual(labId);
  if (!lab && !thermo) throw new Error('Cena sem modelo: ' + labId);
  const valores = useMemo(
    () => lab ? lab.presets.find((p) => p.name === lessonVisualPresets[lesson.slug])?.values ?? lab.parameters.map((p) => p.initial) : [],
    [lab, lesson.slug],
  );
  const caixa = useRef<HTMLElement>(null);
  const [pronto, setPronto] = useState<boolean | null>(null);
  const [visivel, setVisivel] = useState(false);
  const [visitado, setVisitado] = useState(false);
  const [foreground, setForeground] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const fail = useCallback(() => setPronto(false), []);
  const [tempo, setTempo] = useState(0);
  const [giro, setGiro] = useState(0);
  const anima = thermo ? labId === 'termo-gas' : hasTimeEvolution(labId);

  useEffect(() => setPronto(temWebGL()), []);
  useEffect(() => {
    const el = caixa.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisivel(true);
      setVisitado(true);
      return;
    }
    const obs = new IntersectionObserver(([e]) => {
      setVisivel(e.isIntersecting);
      if (e.isIntersecting) setVisitado(true);
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => { setReducedMotion(motion.matches); setForeground(!document.hidden); };
    sync();
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => { motion.removeEventListener('change', sync); document.removeEventListener('visibilitychange', sync); };
  }, []);
  const running = anima && visivel && pronto === true && foreground && !reducedMotion;
  useEffect(() => {
    if (!running) return;
    let raf = 0,
      antes = performance.now();
    const passo = (agora: number) => {
      if (agora - antes >= 30) {
        const dt = Math.min(0.12, (agora - antes) / 1000);
        antes = agora;
        setTempo((t) => t + dt);
      }
      raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const cena = useMemo(() => isThermoVisual(labId) ? thermoFrame(labId, tempo) : { ...simulate(labId, valores, tempo), title: lab!.title }, [labId, lab, valores, tempo]);
  const orbital = labId === 'orbitas';
  const centro = orbital ? orbitUnitsPerAU * valores[0] * valores[1] : 0;

  // Keep the visited canvas mounted and its camera intact. Scene3D itself stops drawing offscreen.
  const show3D = pronto && visitado;

  return (
    <section id="visual" className="lesson-scene" ref={caixa} data-lesson-visual={thermo ? "thermo" : "lab"} data-lesson-lab={labId} data-visual-mode={show3D ? '3d' : 'graph'} aria-label={show3D ? 'Cena 3D: ' + cena.title : 'Relação física da aula'}>
      <div className="lesson-scene-palco">
        {show3D ? (
          <SceneBoundary onFail={fail}><Scene3D
            lab={labId}
            dots={cena.dots}
            segments={cena.segments}
            referenceOrbit={[]}
            orbital={orbital}
            center={centro}
            turn={giro}
            resetView={0}
            running={running}
            onFail={fail}
          /></SceneBoundary>
        ) : (
          <GraphPreview graph={lesson.graph} slug={lesson.slug} />
        )}
        {show3D && (
          <button type="button" className="lesson-scene-girar" onClick={() => setGiro((g) => g + 0.35)}>
            Girar
          </button>
        )}
      </div>
      {show3D ? (
        <div className="lesson-scene-legenda">
          <p>
            <strong>{cena.title}.</strong> {cena.caption} Arraste para girar a cena.
          </p>
          <a className="btn dark" href={thermo ? '#grafico' : '/laboratorios/' + labId + '/'}>
            {thermo ? 'Explorar o gráfico' : 'Mudar os parâmetros'}
          </a>
        </div>
      ) : (
        <PreviewLegend graph={lesson.graph} status={pronto === false ? 'A cena 3D requer WebGL.' : undefined} />
      )}
    </section>
  );
}
