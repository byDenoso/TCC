import { useState } from 'react';
import type { Lang } from '../shared';

// Tudo em escala real. Diâmetros em km; a Lua está no apogeu (≈ 405 500 km entre os centros).
const EARTH = 12742;
const MOON = 3474;
const GAP = 405500 - EARTH / 2 - MOON / 2;
const SPAN = EARTH + GAP + MOON;
const U = 1000 / SPAN; // unidades do viewBox por km

type Planet = { id: string; name: [string, string]; d: number; img: string; disc: number; ringed?: boolean };
// `disc` é a fração da largura da imagem ocupada pelo disco do planeta.
const planets: Planet[] = [
  { id: 'mercurio', name: ['Mercúrio', 'Mercury'], d: 4879, img: '/atlas/mercurio.webp', disc: 0.785 },
  { id: 'venus', name: ['Vênus', 'Venus'], d: 12104, img: '/atlas/venus.webp', disc: 0.785 },
  { id: 'marte', name: ['Marte', 'Mars'], d: 6779, img: '/atlas/marte.webp', disc: 0.785 },
  { id: 'jupiter', name: ['Júpiter', 'Jupiter'], d: 139820, img: '/atlas/jupiter.webp', disc: 0.783 },
  { id: 'saturno', name: ['Saturno', 'Saturn'], d: 116460, img: '/atlas/saturno.webp', disc: 0.386, ringed: true },
  { id: 'urano', name: ['Urano', 'Uranus'], d: 50724, img: '/atlas/urano.webp', disc: 0.785 },
  { id: 'netuno', name: ['Netuno', 'Neptune'], d: 49244, img: '/atlas/netuno.webp', disc: 0.785 },
];
const used = planets.reduce((s, p) => s + p.d, 0);
const spare = (GAP - used) / (planets.length + 1);
const H = 400;
const CY = 200;

function Body({ cx, d, img, disc, ringed, id }: { cx: number; d: number; img: string; disc: number; ringed?: boolean; id: string }) {
  const size = (d * U) / disc;
  const x = cx - size / 2;
  const y = CY - size / 2;
  if (ringed) {
    // Saturno entra sem os anéis: recorta só o corpo do planeta.
    const r = (d * U) / 2;
    return (
      <>
        <clipPath id={'clip-' + id}>
          <ellipse cx={cx} cy={CY} rx={r} ry={r * 0.91} />
        </clipPath>
        <image href={img} x={x} y={y - size * 0.002} width={size} height={size} clipPath={`url(#clip-${id})`} />
      </>
    );
  }
  return <image href={img} x={x} y={y} width={size} height={size} />;
}

export default function TerraLua({ lang }: { lang: Lang }) {
  const [filled, setFilled] = useState(false);
  let cursor = EARTH + spare;
  const placed = planets.map((p) => {
    const cx = (cursor + p.d / 2) * U;
    cursor += p.d + spare;
    return { ...p, cx };
  });
  const earthR = (EARTH * U) / 2;
  const moonCx = (EARTH + GAP + MOON / 2) * U;
  return (
    <div className="gx-toy gx-terralua" data-filled={filled}>
      <svg viewBox={`-6 0 1012 ${H}`} role="img" aria-label={
        lang
          ? filled
            ? 'Earth on the left and the Moon on the right, with all seven planets lined up in the gap between them.'
            : 'Earth on the left and the Moon on the right, drawn to scale with a wide empty gap between them.'
          : filled
            ? 'A Terra à esquerda e a Lua à direita, com os sete planetas enfileirados no vão entre elas.'
            : 'A Terra à esquerda e a Lua à direita, em escala, com um grande vão vazio entre elas.'
      }>
        <line x1={earthR * 2 + 4} x2={moonCx - 8} y1={CY} y2={CY} className="gx-gapline" />
        <Body cx={earthR} d={EARTH} img="/atlas/terra.webp" disc={0.785} id="terra" />
        <circle cx={moonCx} cy={CY} r={(MOON * U) / 2} fill="#c9c6bf" />
        <text x={earthR} y={CY - 40} textAnchor="start" className="gx-svg-label">{lang ? 'Earth' : 'Terra'}</text>
        <text x={moonCx} y={CY - 40} textAnchor="end" className="gx-svg-label">{lang ? 'Moon' : 'Lua'}</text>
        {placed.map((p, i) => (
          <g
            key={p.id}
            className="gx-planet"
            style={{ transitionDelay: filled ? i * 140 + 'ms' : '0ms' }}
          >
            <Body cx={p.cx} d={p.d} img={p.img} disc={p.disc} ringed={p.ringed} id={p.id} />
          </g>
        ))}
      </svg>
      <ol className="gx-legend" aria-hidden={!filled}>
        {placed.map((p, i) => (
          <li key={p.id} style={{ transitionDelay: filled ? i * 140 + 'ms' : '0ms' }}>
            {p.name[lang]}
          </li>
        ))}
      </ol>
      <div className="gx-actions">
        <button type="button" className="gx-btn" aria-pressed={filled} onClick={() => setFilled(!filled)}>
          {filled ? (lang ? 'Empty the gap' : 'Esvaziar o vão') : lang ? 'Fit the planets in' : 'Encaixar os planetas'}
        </button>
        <span className="gx-hint">
          {lang ? 'Saturn goes in without its rings.' : 'Saturno entra sem os anéis.'}
        </span>
      </div>
    </div>
  );
}
