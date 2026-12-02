'use client';

import { useId, useState, type ReactNode } from 'react';
import { stops } from './catalog';
import styles from './Instrument.module.css';

type Lang = 0 | 1;
type Words = readonly [string, string];
type Control = { min: number; max: number; step: number; start: number; label: Words };
const meters = (id: string) => stops.find((stop) => stop.id === id)!.meters;
const lightYear = 9460730472580800;
const cellMicrons = meters('celula') * 1e6;
const proximaYears = meters('proxima-centauri') / lightYear;
const discYears = meters('via-lactea') / lightYear;
const mint = '#adf1d8', amber = '#ffc786', muted = '#728a87';
const controls: Record<string, Control> = {
  cidade: { min: 2, max: 10, step: .5, start: 5, label: ['Velocidade da caminhada (km/h)', 'Walking speed (km/h)'] },
  terra: { min: 15, max: 180, step: 15, start: 90, label: ['Ângulo percorrido sobre o globo (°)', 'Angle travelled around the globe (°)'] },
  'ano-luz': { min: 1, max: 12, step: 1, start: 12, label: ['Meses de viagem da luz', 'Months of light travel'] },
  humano: { min: 50, max: 230, step: 1, start: Math.round(100 * meters('humano')), label: ['Altura da pessoa (cm)', 'Person’s height (cm)'] },
  celula: { min: 1, max: 15, step: 1, start: 5, label: ['Hemácias lado a lado', 'Red blood cells side by side'] },
  proton: { min: 1, max: 10, step: 1, start: 1, label: ['Comprimento (fm)', 'Length (fm)'] },
  atomo: { min: 0, max: 5, step: .1, start: 1, label: ['Distância ao núcleo (raios de Bohr)', 'Distance from nucleus (Bohr radii)'] },
  'proxima-centauri': { min: 1, max: 99, step: 1, start: 10, label: ['Velocidade (% da velocidade da luz)', 'Speed (% of the speed of light)'] },
  'via-lactea': { min: 5, max: 100, step: 5, start: 100, label: ['Fração do diâmetro do disco (%)', 'Fraction of the disc diameter (%)'] },
};

const density = (r: number) => r * r * Math.exp(2 * (1 - r));
const curve = Array.from({ length: 101 }, (_, i) =>
  (i === 0 ? 'M' : 'L') + (26 + i * 3.04).toFixed(2) + ' ' + (96 - 77 * density(i / 20)).toFixed(2),
).join(' ');

function Tick({ x, label }: { x: number; label: string }) {
  return <g><path d={`M ${x} 93 v 7`} stroke={muted} /><text x={x} y="118" textAnchor="middle">{label}</text></g>;
}

function Model({ id, lang, value, inputId }: { id: string; lang: Lang; value: number; inputId: string }) {
  const pt = lang === 0;
  const n = (x: number, digits = 3) => x.toLocaleString(pt ? 'pt-BR' : 'en-US', { maximumSignificantDigits: digits });
  let figure: ReactNode, result: string, caption: string;
  switch (id) {
    case 'cidade': {
      const km = meters('cidade') / 1000;
      const minutes = km * 60 / value;
      result = `${n(minutes)} min`;
      caption = pt ? 'Tempo para cruzar dez quilômetros em linha reta, mantendo a velocidade escolhida. Cada quadrado representa um quilômetro de lado.' : 'Time to cross ten kilometres in a straight line at the chosen speed. Each square is one kilometre wide.';
      figure = <>{Array.from({length: 10}, (_, i) => <rect key={i} x={28 + i * 30} y="49" width="30" height="30" fill="none" stroke={muted}/>)}
        <path d="M28 64h300" stroke={mint} strokeWidth="2"/><circle cx="28" cy="64" r="4" fill={amber}/><circle cx="328" cy="64" r="4" fill={amber}/>
        <text x="28" y="102">0 km</text><text x="328" y="102" textAnchor="end">10 km</text></>;
      break;
    }
    case 'terra': {
      const angle = value * Math.PI / 180;
      const radiusKm = meters('terra') / 2000;
      const endX = 178 + 44 * Math.cos(angle);
      const endY = 65 - 44 * Math.sin(angle);
      result = `≈ ${n(radiusKm * angle)} km`;
      caption = pt ? 'A curva mede um arco na superfície de uma Terra esférica com raio de 6.371 km. A 180°, percorremos meia volta.' : 'The arc measures distance along a spherical Earth with radius 6,371 km. At 180°, you have travelled halfway around.';
      figure = <><circle cx="178" cy="65" r="44" fill="#253946" stroke={muted}/>
        <path d={`M222 65 A44 44 0 0 0 ${endX} ${endY}`} stroke={mint} strokeWidth="4" fill="none"/>
        <path d={`M222 65 H178 L${endX} ${endY}`} stroke={amber} fill="none"/>
        <text x="250" y="73">{value}°</text></>;
      break;
    }
    case 'ano-luz': {
      const km = meters('ano-luz') * value / 12000;
      const x = 34 + 24 * value;
      result = `≈ ${n(km / 1e9)} ${pt ? 'bilhões de km' : 'billion km'}`;
      caption = pt ? 'Cada marca representa um doze avos do ano juliano de 365,25 dias. A luz avança a 299.792,458 km/s no vácuo.' : 'Each mark represents one twelfth of a 365.25-day Julian year. Light travels at 299,792.458 km/s in a vacuum.';
      figure = <><path d="M34 68h288" stroke={muted}/>{Array.from({length: 13}, (_, i) => <path key={i} d={`M${34+i*24} 62v12`} stroke={muted}/>)}
        <path d={`M34 68H${x}`} stroke={mint} strokeWidth="3"/><path d={`M${x-3} 49 q8 19 0 38`} stroke={amber} strokeWidth="3" fill="none"/>
        <text x="34" y="104">0</text><text x="322" y="104" textAnchor="end">{pt ? '1 ano-luz' : '1 light-year'}</text></>;
      break;
    }
    case 'humano': {
      const height = 90 * value / 230;
      result = pt ? `≈ ${n(value * 10000 / cellMicrons)} diâmetros de hemácia` : `≈ ${n(value * 10000 / cellMicrons)} red blood cell diameters`;
      caption = pt ? 'Cada hemácia da comparação tem cerca de 7,2 micrômetros de diâmetro. Imagine a fila dos pés até o alto da cabeça.' : 'Each red blood cell in this comparison is about 7.2 micrometres across. Imagine a row stretching from your feet to the top of your head.';
      figure = <><path d="M82 102h192M116 12v90" fill="none" stroke={muted} />
        {[0, 100, 200].map(cm => <g key={cm}><path d={`M110 ${102 - 90 * cm / 230}h12`} stroke={muted}/><text x="102" y={106 - 90 * cm / 230} textAnchor="end">{cm} cm</text></g>)}
        <g transform={`translate(195 102) scale(${height / 100})`} fill="none" stroke={mint} strokeWidth="6" strokeLinecap="round">
          <circle cy="-92" r="7" strokeWidth="2" fill={mint}/><path d="M0 -78v41m-17 -26 17 -15 17 15M0 -37 -12 -2m12 -35 12 35" />
        </g></>;
      break;
    }
    case 'celula': {
      result = `≈ ${n(value * cellMicrons)} µm`;
      caption = pt ? 'Os discos se tocam pelas bordas. O comprimento da fila é o número de células multiplicado pelo diâmetro de uma hemácia.' : 'The discs touch edge to edge. Multiply the number of cells by one cell’s diameter to get the row length.';
      figure = <>{Array.from({ length: value }, (_, i) => <g key={i} transform={`translate(${28 + 20 * i} 59)`}>
        <circle r="10" fill="#ad645e" stroke="#f2b4a8" strokeWidth=".8"/><ellipse rx="5" ry="3.7" fill="#e7a197"/>
      </g>)}<path d={`M18 77v7h${20 * value}v-7`} stroke={mint} fill="none"/><text x={18 + 10 * value} y="106" textAnchor="middle">{n(value * cellMicrons)} µm</text></>;
      break;
    }
    case 'proton': {
      result = `${n(value)} × 10⁻¹⁵ m`;
      caption = pt ? 'Cada intervalo vale um femtômetro. Esta régua compara comprimentos na escala nuclear.' : 'Each interval is one femtometre. This ruler compares lengths at the nuclear scale.';
      figure = <><path d="M26 68h304" stroke={muted}/><path d={`M26 51v6h${30.4 * value}v-6`} stroke={mint} strokeWidth="2" fill="none"/>
        {Array.from({ length: 11 }, (_, i) => <g key={i}><path d={`M${26 + i * 30.4} 65v${i % 5 === 0 ? 15 : 8}`} stroke={muted}/>
          {i % 5 === 0 && <text x={26 + i * 30.4} y="101" textAnchor="middle">{i} fm</text>}</g>)}</>;
      break;
    }
    case 'atomo': {
      const y = 96 - 77 * density(value), x = 26 + 304 * value / 5;
      result = pt ? `${n(100 * density(value))}% do pico da densidade radial` : `${n(100 * density(value))}% of the peak radial density`;
      caption = pt ? 'Compare cascas de espessura igual no hidrogênio 1s. A mais provável está a um raio de Bohr, cerca de 52,9 pm.' : 'Compare equally thin shells in 1s hydrogen. The most likely shell lies one Bohr radius away, about 52.9 pm.';
      figure = <><path d="M26 16v80h304" fill="none" stroke={muted}/><path d={curve} stroke={mint} strokeWidth="2.5" fill="none"/>
        <path d={`M${x} 96V${y}`} stroke={amber} strokeDasharray="3 3"/><circle cx={x} cy={y} r="4" fill={amber}/>
        <Tick x={26} label="0"/><Tick x={86.8} label="a₀"/><Tick x={330} label="5 a₀"/></>;
      break;
    }
    case 'proxima-centauri': {
      result = `≈ ${n(proximaYears * 100 / value)} ${pt ? 'anos na Terra' : 'years on Earth'}`;
      caption = pt ? 'O sinal de luz chega após cerca de 4,25 anos. O ponto verde mostra onde o viajante estaria no mesmo instante, mantendo a velocidade escolhida desde a partida.' : 'Light arrives after about 4.25 years. The green dot shows where the traveller would be at that instant, moving at the selected constant speed since departure.';
      figure = <><path d="M30 64h296" stroke={muted}/><circle cx="30" cy="64" r="9" fill={amber}/><circle cx="326" cy="64" r="6" fill="#e78b74"/>
        <circle cx={30 + 296 * value / 100} cy="64" r="4.6" stroke="#152120" fill={mint}/><text x="27" y="96">{pt ? 'Sol' : 'Sun'}</text><text x="331" y="96" textAnchor="end">Proxima</text></>;
      break;
    }
    default: {
      const fraction = value / 100;
      result = `≈ ${n(discYears * fraction)} ${pt ? 'anos à velocidade da luz' : 'years at light speed'}`;
      caption = pt ? 'O segmento marca a parte escolhida do diâmetro do disco estelar. A luz percorre um ano-luz por ano.' : 'The segment marks the selected fraction of the stellar disc’s diameter. Light travels one light-year per year.';
      figure = <><ellipse cx="178" cy="62" rx="147" ry="28" stroke={muted} fill="#192b2b"/><ellipse cx="178" cy="62" rx="33" ry="12" fill="#6a5842"/>
        <path d="M31 62h294" stroke={muted} strokeDasharray="3 4"/><path d={`M31 62h${294 * fraction}`} stroke={mint} strokeWidth="3"/><circle cx={31 + 294 * fraction} cy="62" r="4.5" fill={mint}/>
        <text x="178" y="112" textAnchor="middle">{n(discYears)} {pt ? 'anos-luz' : 'light-years'}</text></>;
    }
  }
  return <><p><output htmlFor={inputId}>{result}</output></p><figure className={styles['mu-instrument']}>
    <svg viewBox="0 0 356 128" aria-hidden="true">{figure}</svg>
    <figcaption>{caption}{id === 'atomo' && <> <a href="https://openstax.org/books/university-physics-volume-3/pages/8-1-the-hydrogen-atom">OpenStax · 8.1</a></>}</figcaption>
  </figure></>;
}

function ControlPanel({ id, lang, control }: { id: string; lang: Lang; control: Control }) {
  const [value, change] = useState(control.start);
  const inputId = useId();
  const display = value.toLocaleString(lang ? 'en-US' : 'pt-BR');
  return <div className="mu-experiment">
    <label htmlFor={inputId}>{control.label[lang]} <strong>{display}</strong></label>
    <input type="range" id={inputId} min={control.min} max={control.max} step={control.step} value={value}
      onChange={event => change(event.currentTarget.valueAsNumber)}/>
    <Model id={id} lang={lang} value={value} inputId={inputId}/>
  </div>;
}

export default function ScaleExperiment({ id, lang }: { id: string; lang: Lang }) {
  const control = controls[id];
  return control ? <ControlPanel key={id} control={control} id={id} lang={lang}/> : null;
}
