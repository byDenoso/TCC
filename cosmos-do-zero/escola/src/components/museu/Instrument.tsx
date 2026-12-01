import { useId, useState, type ReactNode } from 'react';
import {
  distanciaLuzKm,
  periodoAnos,
  picoWienNm,
  raioSchwarzschildKm,
  razaoAneis,
  temperaturaCmb,
} from '../viagem/fisica';
import { LUA_DISTANCIA_KM } from '../../lib/astro-reference';
import styles from './Instrument.module.css';

type Props = { id: string; lang: 0 | 1; value: number };
type Locale = Pick<Props, 'lang'>;
type Axis = { min: number; max: number; log?: boolean; ticks: number[]; unit: string };
const mint = '#adf1d8',
  gold = '#ffc786',
  ink = '#b7c6c3',
  guide = '#526864';
const left = 51,
  right = 336,
  top = 20,
  bottom = 108;
const n = (x: number, lang: 0 | 1, digits = 3) =>
  x.toLocaleString(lang ? 'en-US' : 'pt-BR', { maximumSignificantDigits: digits });
function position(x: number, axis: Axis) {
  return axis.log
    ? Math.log(x / axis.min) / Math.log(axis.max / axis.min)
    : (x - axis.min) / (axis.max - axis.min);
}
function atFraction(t: number, axis: Axis) {
  return axis.log ? axis.min * (axis.max / axis.min) ** t : axis.min + t * (axis.max - axis.min);
}
function tickText(x: number, lang: 0 | 1) {
  if (x >= 1e4) return '10' + String(Math.log10(x)).replace(/[0-9]/g, (s) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(s)]);
  return n(x, lang);
}
function Figure({ name, caption, children }: { name: string; caption: string; children: ReactNode }) {
  return (
    <figure className={styles['mu-instrument']}>
      <svg role="img" aria-label={name} viewBox="0 0 360 148" preserveAspectRatio="xMidYMid meet">
        {children}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
function Note({
  x,
  y,
  children,
  anchor = 'middle',
}: {
  x: number;
  y: number;
  children: ReactNode;
  anchor?: 'start' | 'end' | 'middle';
}) {
  return (
    <text x={x} y={y} textAnchor={anchor}>
      {children}
    </text>
  );
}
function Point({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="8" fill={gold} fillOpacity=".18" />
      <circle cx={x} cy={y} r="4" fill={gold} stroke="#20170b" />
    </g>
  );
}
function Plot({
  xAxis,
  yAxis,
  fn,
  selected,
  lang,
}: { xAxis: Axis; yAxis: Axis; fn: (x: number) => number; selected: number } & Locale) {
  const x = (v: number) => left + (right - left) * position(v, xAxis);
  const y = (v: number) => bottom - (bottom - top) * position(v, yAxis);
  const path = Array.from({ length: 101 }, (_, i) => {
    const v = atFraction(i / 100, xAxis);
    return (i ? 'L' : 'M') + x(v).toFixed(2) + ',' + y(fn(v)).toFixed(2);
  }).join(' ');
  return (
    <>
      {xAxis.ticks.map((v) => (
        <g key={v}>
          <line x1={x(v)} x2={x(v)} y1={top} y2={bottom} stroke={guide} strokeDasharray="2 6" />
          <Note x={x(v)} y={125}>
            {tickText(v, lang)}
          </Note>
        </g>
      ))}
      {yAxis.ticks.map((v) => (
        <g key={v}>
          <line x1={left} x2={right} y1={y(v)} y2={y(v)} stroke={guide} strokeDasharray="2 6" />
          <Note x={left - 7} y={y(v) + 4} anchor="end">
            {tickText(v, lang)}
          </Note>
        </g>
      ))}
      <path d={`M${left} ${top}V${bottom}H${right}`} fill="none" stroke={ink} />
      <path d={path} fill="none" stroke={mint} strokeWidth="2.3" />
      <line
        x1={x(selected)}
        x2={x(selected)}
        y1={y(fn(selected))}
        y2={bottom}
        stroke={gold}
        strokeDasharray="3 4"
      />
      <Point x={x(selected)} y={y(fn(selected))} />
      <Note x={left} y={13} anchor="start">
        {yAxis.unit}
      </Note>
      <Note x={right} y={143} anchor="end">
        {xAxis.unit}
      </Note>
    </>
  );
}

function Measuring({ tab, lang }: { tab: number } & Locale) {
  const [d, setD] = useState(2);
  const rangeId = useId();
  const txt = (pt: string, en: string) => (lang ? en : pt);
  if (tab === 2) {
    const map = (h: number) => 75 + ((h - 64) / 12) * 249;
    return (
      <Figure
        name={txt(
          'Taxas de expansão com incertezas de um desvio padrão',
          'Expansion rates with one-standard-deviation uncertainties',
        )}
        caption={txt(
          'Cada segmento cobre a incerteza de 1σ do método. A diferença entre os centros é de 5,68 km/s/Mpc.',
          'Each segment spans the method’s 1σ uncertainty. The centres differ by 5.68 km/s/Mpc.',
        )}
      >
        {[64, 67, 70, 73, 76].map((h) => (
          <g key={h}>
            <line x1={map(h)} x2={map(h)} y1="24" y2="103" stroke={guide} strokeDasharray="2 5" />
            <Note x={map(h)} y={121}>
              {h}
            </Note>
          </g>
        ))}
        {[
          [67.36, 0.54],
          [73.04, 1.04],
        ].map(([h, err], i) => {
          const y = 42 + 40 * i,
            color = i ? gold : mint;
          return (
            <g key={h}>
              <Note x={8} y={y + 4} anchor="start">
                {i ? 'SH0ES' : 'Planck'}
              </Note>
              <path
                d={`M${map(h - err)},${y - 6}v12m0,-6H${map(h + err)}m0,-6v12`}
                stroke={color}
                strokeWidth="2"
                fill="none"
              />
              <circle cx={map(h)} cy={y} r="5" fill={color} />
            </g>
          );
        })}
        <Note x={324} y={142} anchor="end">
          H₀ (km/s/Mpc)
        </Note>
      </Figure>
    );
  }
  const bao = tab === 0;
  const wavelength = 147.09; // Comoving drag horizon in Mpc (Planck 2018, flat ΛCDM).
  const theta = ((wavelength / (d * 1000)) * 180) / Math.PI;
  const flux = 1 / d ** 2;
  const label = bao
    ? txt('Distância comóvel transversal (Gpc)', 'Transverse comoving distance (Gpc)')
    : txt('Distância de luminosidade relativa', 'Relative luminosity distance');
  const caption = bao
    ? txt(
        `Uma régua de 147,09 Mpc a ${n(d, lang)} Gpc ocupa cerca de ${n(theta, lang)}° no céu.`,
        `A 147.09 Mpc ruler at ${n(d, lang)} Gpc spans about ${n(theta, lang)}° on the sky.`,
      )
    : txt(
        `A ${n(d, lang)} vezes a distância, recebemos ${n(flux * 100, lang)}% do fluxo da mesma supernova.`,
        `At ${n(d, lang)} times the distance, we receive ${n(flux * 100, lang)}% of the flux from the same supernova.`,
      );
  return (
    <div className={styles['mu-instrument-control']}>
      <label htmlFor={rangeId}>
        {label}{' '}
        <output htmlFor={rangeId}>
          {n(d, lang)}
          {bao ? ' Gpc' : ' ×'}
        </output>
      </label>
      <input
        id={rangeId}
        type="range"
        min="1"
        max="3"
        step=".05"
        value={d}
        onChange={(e) => setD(Number(e.target.value))}
      />
      <Figure name={caption} caption={caption}>
        <Plot
          lang={lang}
          selected={d}
          xAxis={{ min: 1, max: 3, ticks: [1, 2, 3], unit: bao ? 'Dₘ (Gpc)' : 'Dₗ / D₀' }}
          yAxis={
            bao
              ? { min: 0, max: 9, ticks: [0, 3, 6, 9], unit: 'θ (°)' }
              : { min: 0, max: 1, ticks: [0, 0.5, 1], unit: 'F / F₀' }
          }
          fn={bao ? (x) => ((wavelength / (x * 1000)) * 180) / Math.PI : (x) => 1 / x ** 2}
        />
      </Figure>
    </div>
  );
}

export function Instrument({ id, lang, value: v }: Props) {
  const txt = (pt: string, en: string) => (lang ? en : pt);
  const fig = (caption: string, drawing: ReactNode) => (
    <Figure name={caption} caption={caption}>
      {drawing}
    </Figure>
  );
  const plot = (caption: string, xAxis: Axis, yAxis: Axis, fn: (x: number) => number, selected = v) =>
    fig(caption, <Plot xAxis={xAxis} yAxis={yAxis} fn={fn} selected={selected} lang={lang} />);
  switch (id) {
    case 'medidas':
      return <Measuring tab={v} lang={lang} />;
    case 'luz': {
      const progress = Math.min(1, distanciaLuzKm(v) / LUA_DISTANCIA_KM);
      return fig(
        txt(
          'O ponto segue um pulso de luz da Terra à Lua. A distância cresce na proporção do tempo.',
          'The dot follows a light pulse from Earth to the Moon. Distance increases in proportion to travel time.',
        ),
        <>
          <path d="M29 73H332" stroke={guide} strokeDasharray="4 5" />
          <circle cx="29" cy="73" r="14" fill="#608e9c" />
          <circle cx="332" cy="73" r="7" fill="#bac5c1" />
          <line x1="29" x2={29 + 303 * progress} y1="73" y2="73" stroke={mint} strokeWidth="2" />
          <Point x={29 + 303 * progress} y={73} />
          <Note x={14} y={112} anchor="start">
            {txt('Terra', 'Earth')}
          </Note>
          <Note x={345} y={112} anchor="end">
            {txt('Lua', 'Moon')}
          </Note>
          <Note x={180} y={39}>
            d = c t
          </Note>
        </>,
      );
    }
    case 'saturno': {
      const b = 51 * razaoAneis(v);
      return fig(
        txt(
          'O diâmetro horizontal permanece fixo. O eixo menor cresce com o seno do ângulo de abertura B.',
          'The horizontal diameter stays fixed. The minor axis grows with the sine of the opening angle B.',
        ),
        <>
          <ellipse cx="180" cy="63" rx="51" ry={Math.max(0.35, b)} fill="none" stroke={mint} strokeWidth="2.5" />
          <ellipse cx="180" cy="63" rx="40" ry={Math.max(0.3, (b * 40) / 51)} fill="none" stroke={mint} />
          <path d="M129 63H231" stroke={guide} strokeDasharray="3 4" />
          <path d={`M180 ${63 - b}V${63 + b}`} stroke={gold} strokeWidth="3" />
          <Note x={180} y={135}>
            {'b/a = sin B'}
          </Note>
        </>,
      );
    }
    case 'estrelas': {
      const peak = picoWienNm(v);
      const relativeRadiance = (w: number) => {
        const q = peak / w;
        return (q ** 5 * Math.expm1(4.965114)) / Math.expm1(4.965114 * q);
      };
      return plot(
        txt(
          'Espectro de corpo negro, normalizado pelo pico de cada temperatura. Estrelas mais quentes atingem o pico em ondas mais curtas.',
          'Blackbody spectrum, normalized to the peak at each temperature. Hotter stars peak at shorter wavelengths.',
        ),
        { min: 30, max: 3000, log: true, ticks: [30, 100, 300, 1000, 3000], unit: 'λ (nm, log)' },
        { min: 0, max: 1, ticks: [0, 0.5, 1], unit: 'Bλ / Bλ,max' },
        relativeRadiance,
        peak,
      );
    }
    case 'buraco-negro':
      return plot(
        txt(
          'Para um buraco negro sem rotação, dobrar a massa dobra o raio do horizonte. Os dois eixos usam escala logarítmica.',
          'For a non-rotating black hole, doubling the mass doubles the horizon radius. Both axes are logarithmic.',
        ),
        { min: 1, max: 1e10, log: true, ticks: [1, 1e5, 1e10], unit: 'M / M☉ (log)' },
        { min: 1, max: 1e11, log: true, ticks: [1, 1e5, 1e10], unit: 'rₛ (km, log)' },
        raioSchwarzschildKm,
        10 ** v,
      );
    case 'sistema-solar':
      return plot(
        txt(
          'Duplique o semieixo da órbita. Pela lei de Kepler, o ano passa a durar cerca de 2,83 vezes mais. Os dois eixos usam escala logarítmica.',
          'Double the orbital semimajor axis. Kepler’s law makes the year about 2.83 times as long. Both axes are logarithmic.',
        ),
        { min: 0.3, max: 40, log: true, ticks: [0.3, 1, 10, 40], unit: 'a (au, log)' },
        { min: 0.1, max: 300, log: true, ticks: [0.1, 1, 10, 100], unit: txt('T (anos, log)', 'T (yr, log)') },
        periodoAnos,
      );
    case 'galaxias': {
      const r = (50 * v) / 25;
      return fig(
        txt(
          'A velocidade circular está fixada em 220 km/s. Para sustentá-la mais longe do centro, o modelo esférico precisa de mais massa dentro da órbita.',
          'Circular speed is fixed at 220 km/s. To sustain that speed farther out, the spherical model needs more mass inside the orbit.',
        ),
        <>
          {[10, 25, 50].map((radius) => (
            <circle key={radius} cx="122" cy="67" r={radius} fill="none" stroke={guide} strokeDasharray="3 4" />
          ))}
          <circle cx="122" cy="67" r={r} fill={mint} fillOpacity=".09" stroke={mint} strokeWidth="2" />
          <path d={`M122 67h${r}`} stroke={gold} />
          <Point x={122 + r} y={67} />
          <circle cx="122" cy="67" r="2.5" fill={mint} />
          <Note x={252} y={65}>
            M(&lt;r) = v²r/G
          </Note>
          <Note x={252} y={91}>
            {n(v, lang)} kpc
          </Note>
        </>,
      );
    }
    case 'teia-cosmica': {
      const px = (285 * v) / 124;
      return fig(
        txt(
          'A barra cobre a fração escolhida dos 124 Mpc de diâmetro do modelo. Um megaparsec equivale a 3,26 milhões de anos-luz.',
          'The bar covers the selected fraction of the model’s 124 Mpc diameter. One megaparsec is 3.26 million light-years.',
        ),
        <>
          <rect x="42" y="57" width="285" height="18" rx="3" fill={guide} />
          <rect x="42" y="57" width={px} height="18" rx="2" fill={mint} />
          {[0, 31, 62, 93, 124].map((m) => (
            <g key={m}>
              <line x1={42 + (285 * m) / 124} x2={42 + (285 * m) / 124} y1="80" y2="85" stroke={ink} />
              <Note x={42 + (285 * m) / 124} y={103}>
                {m}
              </Note>
            </g>
          ))}
          <Note x={327} y={131} anchor="end">
            Mpc
          </Note>
        </>,
      );
    }
    case 'expansao': {
      const wave = (y: number, period: number) =>
        Array.from(
          { length: 151 },
          (_, i) =>
            `${i ? 'L' : 'M'}${35 + 2 * i},${(y - 11 * Math.sin((2 * Math.PI * 2 * i) / period)).toFixed(2)}`,
        ).join(' ');
      return fig(
        txt(
          'A luz emitida percorre o Universo enquanto o espaço se expande. Compare um mesmo número de cristas: ao chegar, a onda ocupa 1/a vezes o comprimento original.',
          'Light travels while space expands. Compare the spacing of successive crests: at arrival the wavelength is 1/a times its original length.',
        ),
        <>
          <Note x={35} y={20} anchor="start">
            {txt('Na emissão', 'At emission')}
          </Note>
          <path d={wave(43, 46)} fill="none" stroke={mint} strokeWidth="2" />
          <Note x={35} y={86} anchor="start">
            {txt('Na chegada', 'At arrival')}
          </Note>
          <path d={wave(112, 46 / v)} fill="none" stroke={gold} strokeWidth="2" />
        </>,
      );
    }
    case 'luz-fossil':
      return plot(
        txt(
          'A expansão esfria a radiação. Observe como a temperatura cresce ao voltar para épocas de maior desvio para o vermelho.',
          'Expansion cools the radiation. Notice how the temperature increases as you look back to epochs of larger redshift.',
        ),
        { min: 0, max: 1100, ticks: [0, 550, 1100], unit: 'z' },
        { min: 0, max: 3100, ticks: [0, 1000, 2000, 3000], unit: 'T (K)' },
        temperaturaCmb,
      );
    default:
      return null;
  }
}
