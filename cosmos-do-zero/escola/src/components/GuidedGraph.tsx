import { useState } from 'react';
import type { FirstLook } from '../lib/firstLook';
import { compact, isDiscreteLessonGraph, type Lesson } from '../lib/school';
import { Friction } from './Friction';
import { StarClocks } from '../journey/StarClocks';
import { Plot } from './Plot';
import { modelCurve } from '../film/series';

// Comparing two existing samples never changes the curriculum or assessment.
export function GuidedGraph({ lesson, guide: g }: { lesson: Lesson; guide: FirstLook }) {
  const { graph, slug } = lesson;
  const { points } = graph;
  const discrete = isDiscreteLessonGraph(slug);
  const from = points.findIndex(([x]) => x === g.start);
  const to = points.findIndex(([x]) => x === g.end);
  const [point, read] = useState(from);
  const [choice, choose] = useState<string | null>(null);
  const choices = [g.answer, g.other];
  if ((slug.charCodeAt(slug.length - 1) + slug.length) % 2) choices.reverse();
  const result = choice !== null;
  function compare(prediction: string) {
    choose(prediction);
    read(to);
  }
  function reset() {
    choose(null);
    read(from);
  }
  return (
    <div className="first-look" id="grafico">
      <span className="first-prompt">Sua previsão · sem nota</span>
      <div className="first-choices" role="group" aria-label="Previsão sem nota">
        {choices.map((option) => (
          <button type="button" key={option} aria-pressed={choice === option} onClick={() => compare(option)}>
            {option}
          </button>
        ))}
        <button type="button" className="first-skip" onClick={result ? reset : () => compare('')}>
          {result ? 'Tentar de novo' : 'Ver sem responder'}
        </button>
      </div>
      <div className="first-reply" role="status" aria-atomic="true">
        {result && (
          <p>
            <strong>
              {!choice
                ? 'O que acontece'
                : choice === g.answer
                  ? 'Sua previsão se confirmou'
                  : 'Compare com sua previsão'}{' '}
              · {g.answer}.
            </strong>{' '}
            {g.why}
          </p>
        )}
      </div>
      <div className="first-pair" role="group" aria-label="Pontos de comparação">
        <span />
        <button type="button" aria-pressed={point === from} onClick={() => read(from)}>
          Referência
        </button>
        <button type="button" aria-pressed={point === to} onClick={() => (result ? read(to) : compare(''))}>
          Comparar
        </button>
        {[g.x, g.y].map((label, j) => (
          <div key={label} className="first-pair-row">
            <span>{label}</span>
            <b>{compact(points[from][j])}</b>
            <b>{j === 1 && !result && point !== to ? '?' : compact(points[to][j])}</b>
          </div>
        ))}
      </div>
      <p className="first-guide">O anel marca a referência. Mova o ponto dourado para ler outros valores.</p>
      <Plot
        points={points}
        xLabel={g.x}
        yLabel={g.y}
        trace={modelCurve(slug, points, discrete)}
        discrete={discrete}
        reader={{ point, from, read }}
      />
      {slug === 'quando-o-atrito-cede' && (
        <Friction pull={points[point][0]} resistance={points[point][1]} limit={points[points.length - 1][0]} />
      )}
      {slug === 'quanto-tempo-dura-uma-estrela' && (
        <StarClocks mass={points[point][0]} simple={points[point][1]} />
      )}
      <details className="first-meta">
        <summary>O que o gráfico representa?</summary>
        <p>{graph.caption}</p>
        <p>
          Na horizontal, {graph.xLabel}. Na vertical, {graph.yLabel}.
        </p>
      </details>
    </div>
  );
}
