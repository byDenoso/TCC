import { useMemo, useState } from 'react';
import { useFrame, useInView, type Lang } from '../shared';

// Expansão uniforme: todas as distâncias crescem pelo mesmo fator `a`. As galáxias em si não crescem.
// A onda de luz entre a casa e uma galáxia distante estica junto e muda do azul para o vermelho.
const W = 1000;
const H = 560;
const A_MAX = 2;

type G = { x: number; y: number; r: number; tilt: number };

function galaxies(): G[] {
  let s = 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const out: G[] = [];
  while (out.length < 34) {
    const g = { x: 80 + rnd() * 840, y: 60 + rnd() * 440, r: 5 + rnd() * 6, tilt: rnd() * 180 };
    if (out.every((o) => Math.hypot(o.x - g.x, o.y - g.y) > 70)) out.push(g);
  }
  return out;
}

function waveColor(a: number) {
  // azul → verde → amarelo → vermelho conforme a luz estica
  const t = Math.min(1, (a - 1) / (A_MAX - 1));
  const stops = [
    [110, 170, 255],
    [120, 230, 170],
    [255, 220, 110],
    [255, 110, 80],
  ];
  const p = t * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(p));
  const f = p - i;
  const c = stops[i].map((v, k) => Math.round(v + (stops[i + 1][k] - v) * f));
  return `rgb(${c.join(',')})`;
}

export default function Expansao({ lang }: { lang: Lang }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const list = useMemo(galaxies, []);
  // começa pela galáxia mais perto do centro do quadro
  const [home, setHome] = useState(() => {
    const g = galaxies();
    let best = 0;
    g.forEach((o, i) => {
      if (Math.hypot(o.x - W / 2, o.y - H / 2) < Math.hypot(g[best].x - W / 2, g[best].y - H / 2)) best = i;
    });
    return best;
  });
  const [a, setA] = useState(1);
  const [playing, setPlaying] = useState(false);
  useFrame(inView && playing, (dt) =>
    setA((v) => {
      const next = v + dt / 6;
      if (next >= A_MAX) {
        setPlaying(false);
        return A_MAX;
      }
      return next;
    }),
  );
  const h = list[home];
  // a casa fica parada; o resto se afasta dela
  const pos = list.map((g) => ({ x: h.x + (g.x - h.x) * a, y: h.y + (g.y - h.y) * a }));
  // a onda vem da galáxia mais distante que continua no quadro quando as distâncias dobram
  const far = useMemo(() => {
    let best = -1;
    let dist = 0;
    list.forEach((g, i) => {
      const d = Math.hypot(g.x - h.x, g.y - h.y);
      const ex = h.x + (g.x - h.x) * A_MAX;
      const ey = h.y + (g.y - h.y) * A_MAX;
      const stays = ex > 30 && ex < W - 30 && ey > 30 && ey < H - 30;
      if (i !== home && stays && d > dist) {
        best = i;
        dist = d;
      }
    });
    return best < 0 ? (home + 1) % list.length : best;
  }, [list, h, home]);
  const f = pos[far];
  const len = Math.hypot(f.x - h.x, f.y - h.y);
  const ang = (Math.atan2(f.y - h.y, f.x - h.x) * 180) / Math.PI;
  const lambda = 26 * a;
  const wave = Array.from({ length: 120 }, (_, i) => {
    const x = (i / 119) * len;
    return `${x.toFixed(1)},${(Math.sin((x / lambda) * 2 * Math.PI) * 9).toFixed(1)}`;
  }).join(' ');
  const status =
    a <= 1.001
      ? lang ? 'Tap any galaxy to make it your home. Then let time run.' : 'Toque numa galáxia para ela ser a sua casa. Depois deixe o tempo passar.'
      : a < A_MAX
        ? lang ? 'Everything moves away from your home, and the farthest move fastest. The light wave is stretching.' : 'Tudo se afasta da sua casa, e as mais distantes andam mais depressa. A onda de luz está esticando.'
        : lang ? 'Every distance doubled. The galaxies kept their size; only the space between them grew. Now pick another home and try again.' : 'Todas as distâncias dobraram. As galáxias ficaram do mesmo tamanho: só o espaço entre elas cresceu. Agora escolha outra casa e repita.';
  return (
    <div className="gx-toy gx-expansao" ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={status}>
        <defs>
          <radialGradient id="gx-gal">
            <stop offset="0" stopColor="#fff4dc" />
            <stop offset=".4" stopColor="#e9d1a3" stopOpacity=".8" />
            <stop offset="1" stopColor="#e9d1a3" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="gx-trails">
          {list.map((g, i) =>
            i === home ? null : <line key={i} x1={g.x} y1={g.y} x2={pos[i].x} y2={pos[i].y} />,
          )}
        </g>
        <g transform={`translate(${h.x} ${h.y}) rotate(${ang})`}>
          <polyline points={wave} fill="none" stroke={waveColor(a)} strokeWidth="2.4" className="gx-wave" />
        </g>
        {list.map((g, i) => (
          <g
            key={i}
            transform={`translate(${pos[i].x} ${pos[i].y}) rotate(${g.tilt})`}
            className="gx-galaxy"
            data-home={i === home}
            role="button"
            tabIndex={pos[i].x > -20 && pos[i].x < W + 20 && pos[i].y > -20 && pos[i].y < H + 20 ? 0 : -1}
            aria-label={(lang ? 'Make this galaxy home' : 'Escolher esta galáxia como casa') + ` (${i + 1})`}
            onClick={() => {
              setHome(i);
              setA(1);
              setPlaying(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setHome(i);
                setA(1);
                setPlaying(false);
              }
            }}
          >
            <circle r={34} fill="transparent" />
            <ellipse rx={g.r * 2.2} ry={g.r} fill="url(#gx-gal)" />
            <circle r={g.r * 0.35} fill="#fffaf0" />
            {i === home && <circle r={g.r * 2.9} className="gx-home-ring" />}
          </g>
        ))}
        <text x={h.x} y={h.y - 30} textAnchor="middle" className="gx-svg-label">{lang ? 'home' : 'casa'}</text>
      </svg>
      <label className="gx-range">
        <span>{lang ? 'Time' : 'Tempo'}</span>
        <input
          type="range"
          min={1000}
          max={A_MAX * 1000}
          value={Math.round(a * 1000)}
          aria-valuetext={status}
          onChange={(e) => {
            setPlaying(false);
            setA(Number(e.target.value) / 1000);
          }}
        />
      </label>
      <div className="gx-actions">
        <button
          type="button"
          className="gx-btn"
          onClick={() => {
            if (a >= A_MAX) setA(1);
            setPlaying(!playing);
          }}
        >
          {playing ? (lang ? 'Pause' : 'Pausar') : a >= A_MAX ? (lang ? 'Start over' : 'Recomeçar') : lang ? 'Let time run' : 'Deixar o tempo passar'}
        </button>
        <span className="gx-hint gx-wave-key">
          <i style={{ background: waveColor(a) }} />
          {lang ? 'light travelling to you' : 'luz viajando até você'}
        </span>
      </div>
      <p className="gx-status" aria-live="polite">{status}</p>
    </div>
  );
}
