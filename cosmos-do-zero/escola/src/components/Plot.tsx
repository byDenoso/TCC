import { memo, useId, useState } from 'react';
import { scaleLinear } from 'd3-scale';
import { line } from 'd3-shape';
import { compact } from '../lib/school';
export type XY = [number, number];
function extent(values: number[]): [number, number] {
  const lo = Math.min(...values),
    hi = Math.max(...values);
  return hi === lo ? [lo - 1, hi + 1] : [lo, hi];
}
export const Plot = memo(function Plot({
  points,
  trace,
  xLabel,
  yLabel,
  caption,
  reference,
  selection,
  yDomain,
  discrete = false,
  inspect = true,
  reader,
}: {
  points: XY[];
  trace?: XY[];
  xLabel: string;
  yLabel: string;
  caption?: string;
  reference?: XY[];
  selection?: { point: XY; label: string; referencePoint?: XY };
  yDomain?: XY;
  discrete?: boolean;
  inspect?: boolean;
  reader?: { point: number; from: number; read: (index: number) => void };
}) {
  const id = useId(),
    [fraction, setFraction] = useState(0.5),
    [tableOpen, setTableOpen] = useState(false);
  const valid = points.filter((p) => p.every(Number.isFinite)),
    other = (reference || []).filter((p) => p.every(Number.isFinite));
  if (!valid.length) return <p>Esta configuração está fora do domínio do gráfico.</p>;
  const both = valid.concat(other),
    X = scaleLinear()
      .domain(extent(both.map((p) => p[0])))
      .range([79, 542]),
    Y = scaleLinear()
      .domain(yDomain ?? extent(both.map((p) => p[1])))
      .nice(4)
      .range([190, 25]);
  // Leave room for long numbers such as 10.000 K on narrow screens.
  const tickCandidates = X.ticks(5);
  const ticks = reader && tickCandidates.some((t) => compact(t).length >= 4) ? X.ticks(3) : tickCandidates;
  const curve = line<XY>()
    .x((p) => X(p[0]))
    .y((p) => Y(p[1]));
  const index = reader?.point ?? Math.round(fraction * (valid.length - 1)),
    current = selection?.point ?? valid[index];
  const fixed = selection?.referencePoint ?? (reader && valid[reader.from]);
  const description = xLabel + ' ' + compact(current[0]) + ', ' + yLabel + ' ' + compact(current[1]);
  function selectIndex(i: number) {
    if (reader) reader.read(i);
    else setFraction(i / Math.max(1, valid.length - 1));
  }
  const referenceCurve = other.length > 0 && <path d={curve(other) ?? ''} className="baseline" />;
  return (
    <figure
      className="plot"
      data-selection={selection ? 'true' : undefined}
      data-discrete={discrete ? 'true' : undefined}
    >
      <span className="plot-mobile-title" aria-hidden="true">
        {yLabel}
      </span>
      <svg
        viewBox="0 0 560 235"
        role="img"
        aria-labelledby={id}
        onClick={
          reader
            ? (event) => {
                const matrix = event.currentTarget.getScreenCTM();
                if (!matrix) return;
                const px = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()).x;
                selectIndex(
                  valid.reduce(
                    (best, [x], i) => (Math.abs(X(x) - px) < Math.abs(X(valid[best][0]) - px) ? i : best),
                    0,
                  ),
                );
              }
            : undefined
        }
        aria-describedby={selection ? id + '-value' : undefined}
      >
        <title id={id}>
          {yLabel +
            ' em função de ' +
            xLabel +
            (discrete ? '. Pontos discretos, sem interpolação.' : '') +
            (caption ? '. ' + caption : '')}
        </title>
        <text x="14" y="14" className="plot-axis-title">
          {yLabel}
        </text>
        {Y.ticks(4).map((t) => (
          <g key={t} className="plot-y-tick">
            <path d={'M79 ' + Y(t) + ' H542'} className="gridline" />
            <text x="73" y={Y(t) + 4} textAnchor="end">
              {compact(t)}
            </text>
          </g>
        ))}
        {(discrete ? ticks.filter(Number.isInteger) : ticks).map((t) => (
          <g key={t} className="plot-x-tick">
            <path d={'M' + X(t) + ' 25 V190'} className="gridline" />
            <text x={X(t)} y="209" textAnchor={reader && X(t) > 508 ? 'end' : 'middle'}>
              {compact(t)}
            </text>
          </g>
        ))}
        <text x="540" y="230" textAnchor="end" className="plot-axis-title">
          {xLabel}
        </text>
        {!selection && referenceCurve}
        {discrete ? (
          valid.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r="4.5" className="plot-sample" />)
        ) : (
          <path d={curve(trace ?? valid) ?? ''} pathLength={1} className="plotline" />
        )}
        {selection && referenceCurve}
        {fixed && <circle cx={X(fixed[0])} cy={Y(fixed[1])} r="8" className="reference-point" />}
        {(inspect || selection) && (
          <>
            <path d={'M' + X(current[0]) + ' 25 V190'} className="cursorline" />
            <circle cx={X(current[0])} cy={Y(current[1])} r="5" className="cursorpoint" />
          </>
        )}
      </svg>
      <span className="plot-mobile-title plot-mobile-title--x" aria-hidden="true">
        {xLabel}
      </span>
      {inspect && !selection && (
        <label className="plot-reader">
          <span>Ler ponto</span>
          <input
            aria-label="Selecionar ponto no gráfico"
            type="range"
            min="0"
            max={Math.max(1, valid.length - 1)}
            value={index}
            aria-valuetext={reader ? description : undefined}
            onChange={(e) => selectIndex(+e.target.value)}
          />
          <output>
            {reader ? (
              <>
                <span>
                  {xLabel} <b>{compact(current[0])}</b>
                </span>
                <span>
                  {yLabel} <b>{compact(current[1])}</b>
                </span>
              </>
            ) : (
              <>
                {compact(current[0])} · {compact(current[1])}
              </>
            )}
          </output>
        </label>
      )}
      {(caption || selection) && (
        <figcaption>
          {selection && <span id={id + '-value'}>{selection.label}</span>}
          {caption && <span>{caption}</span>}
        </figcaption>
      )}
      {inspect && (
        <details onToggle={(e) => setTableOpen(e.currentTarget.open)}>
          <summary>Valores em tabela</summary>
          {tableOpen && (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>{xLabel}</th>
                    <th>{yLabel}</th>
                  </tr>
                </thead>
                <tbody>
                  {valid.map(([x, y], i) => (
                    <tr key={i}>
                      <td>{compact(x)}</td>
                      <td>{compact(y)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </details>
      )}
    </figure>
  );
});
