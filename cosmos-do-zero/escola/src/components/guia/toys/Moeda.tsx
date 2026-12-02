import { useEffect, useRef, useState } from 'react';
import { useFrame, useInView, type Lang } from '../shared';

// Modelo em metros: o Sistema Solar até a órbita de Netuno (60 UA de diâmetro) vira uma moeda de 2,5 cm.
// Proxima Centauri fica a 268 800 UA, o que nesse modelo dá cerca de 112 m.
const COIN_R = 0.0125;
const AU_M = COIN_R / 30.07;
const PROXIMA = 268800 * AU_M;
const FIELD = { x0: 0, x1: 105, h: 68 };
const ORBITS = [0.387, 0.723, 1, 1.524, 5.203, 9.537, 19.19, 30.07];
const W0 = 0.034;
const W1 = 128;

export default function Moeda({ lang }: { lang: Lang }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const svgBox = useRef<HTMLDivElement>(null);
  const [px, setPx] = useState(600);
  const [z, setZ] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  useEffect(() => {
    const el = svgBox.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPx(el.clientWidth || 600));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useFrame(inView && target !== null, (dt) => {
    setZ((v) => {
      const t = target ?? v;
      const next = v + Math.sign(t - v) * dt * 0.28;
      if ((t - v) * (t - next) <= 0) {
        setTarget(null);
        return t;
      }
      return next;
    });
  });
  const w = W0 * (W1 / W0) ** z;
  const h = w * 0.56;
  const cx = (PROXIMA / 2 + 1.5) * Math.min(1, Math.max(0, (z - 0.55) / 0.45)) ** 1.3;
  const k = w / px; // metros por pixel de tela
  const coinOnly = z < 0.08;
  const label =
    z < 0.15
      ? lang
        ? 'The whole Solar System, every orbit out to Neptune, shrunk to the size of a coin.'
        : 'O Sistema Solar inteiro, com as órbitas até Netuno, encolhido ao tamanho de uma moeda.'
      : z < 0.9
        ? lang
          ? 'Zooming out… still no other star in sight.'
          : 'Afastando… ainda nenhuma outra estrela à vista.'
        : lang
          ? 'The coin is at one goal. The nearest star sits just past the other goal.'
          : 'A moeda está num gol. A estrela mais próxima fica logo depois do outro gol.';
  return (
    <div className="gx-toy gx-moeda" ref={ref}>
      <div className="gx-moeda-view" ref={svgBox}>
        <svg viewBox={`${cx - w / 2} ${-h / 2} ${w} ${h}`} role="img" aria-label={label} preserveAspectRatio="xMidYMid slice">
          <rect x={cx - w} y={-h} width={w * 2} height={h * 2} fill="#0b1210" />
          <g opacity={Math.min(1, Math.max(0, (z - 0.35) / 0.25))}>
            <rect x={FIELD.x0} y={-FIELD.h / 2} width={FIELD.x1 - FIELD.x0} height={FIELD.h} fill="#1f4a2c" />
            {Array.from({ length: 10 }, (_, i) => (
              <rect key={i} x={i * 10.5} y={-FIELD.h / 2} width={5.25} height={FIELD.h} fill="#245433" />
            ))}
            <g fill="none" stroke="#e8efe6" strokeWidth={1.4} vectorEffect="non-scaling-stroke" opacity=".85">
              <rect x={FIELD.x0} y={-FIELD.h / 2} width={FIELD.x1} height={FIELD.h} vectorEffect="non-scaling-stroke" />
              <line x1={52.5} x2={52.5} y1={-FIELD.h / 2} y2={FIELD.h / 2} vectorEffect="non-scaling-stroke" />
              <circle cx={52.5} cy={0} r={9.15} vectorEffect="non-scaling-stroke" />
              <rect x={0} y={-20.16} width={16.5} height={40.32} vectorEffect="non-scaling-stroke" />
              <rect x={105 - 16.5} y={-20.16} width={16.5} height={40.32} vectorEffect="non-scaling-stroke" />
            </g>
          </g>
          <circle cx={0} cy={0} r={COIN_R * 1.08} fill="#c9a253" opacity={coinOnly ? 0.25 : 0.9} />
          <g fill="none" stroke="#f3e6c4" strokeWidth={1} vectorEffect="non-scaling-stroke" opacity={Math.max(0, 1 - z * 5)}>
            {ORBITS.map((a) => (
              <circle key={a} cx={0} cy={0} r={a * AU_M} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          <circle cx={0} cy={0} r={Math.max(COIN_R * 0.02, 2.5 * k)} fill="#ffd27a" />
          <circle cx={PROXIMA} cy={0} r={4 * k} fill="#ff9b72" />
          <circle cx={PROXIMA} cy={0} r={11 * k} fill="#ff9b72" opacity=".22" />
          {z > 0.85 && (
            <>
              <text x={PROXIMA + 6 * k} y={-16 * k} style={{ fontSize: 13 * k }} textAnchor="end" className="gx-svg-label">
                {lang ? 'nearest star' : 'estrela mais próxima'}
              </text>
              <text x={0} y={-16 * k} style={{ fontSize: 13 * k }} textAnchor="start" className="gx-svg-label">
                {lang ? 'coin: the Solar System' : 'moeda: o Sistema Solar'}
              </text>
            </>
          )}
        </svg>
      </div>
      <label className="gx-range">
        <span>{lang ? 'Zoom out' : 'Afastar'}</span>
        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(z * 1000)}
          aria-valuetext={label}
          onChange={(e) => {
            setTarget(null);
            setZ(Number(e.target.value) / 1000);
          }}
        />
      </label>
      <div className="gx-actions">
        <button type="button" className="gx-btn" onClick={() => setTarget(z > 0.5 ? 0 : 1)}>
          {z > 0.5 ? (lang ? 'Back to the coin' : 'Voltar à moeda') : lang ? 'Find the next star' : 'Procurar a próxima estrela'}
        </button>
      </div>
      <p className="gx-status" aria-live="polite">{label}</p>
    </div>
  );
}
