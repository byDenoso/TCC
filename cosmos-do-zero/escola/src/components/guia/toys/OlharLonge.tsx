import { useEffect, useRef, useState } from 'react';
import { useInView, type Lang } from '../shared';

// Cada camada é um "anel" mais distante, e portanto mais antigo. O texto diz quando a luz saiu, sem números.
const layers = [
  {
    id: 'estrelas',
    name: ['Estrelas vizinhas', 'Nearby stars'],
    when: ['A luz delas saiu há poucos anos.', 'Their light left them a few years ago.'],
  },
  {
    id: 'galaxia',
    name: ['Uma galáxia próxima', 'A nearby galaxy'],
    when: ['A luz desta galáxia saiu dela na época em que os dinossauros desapareceram.', 'This galaxy’s light left it around the time the dinosaurs disappeared.'],
  },
  {
    id: 'distantes',
    name: ['Galáxias distantes', 'Distant galaxies'],
    when: ['Esta luz saiu antes de a Terra e o Sol existirem.', 'This light set off before Earth and the Sun existed.'],
  },
  {
    id: 'primeiras',
    name: ['As primeiras galáxias', 'The first galaxies'],
    when: ['O Universo era criança: galáxias pequenas, bagunçadas e cheias de estrelas novas.', 'The Universe was a child: small, messy galaxies full of new stars.'],
  },
  {
    id: 'escuro',
    name: ['Antes das estrelas', 'Before the stars'],
    when: ['Ainda não havia nenhuma estrela. Só gás escuro, esperando.', 'There were no stars yet. Only dark gas, waiting.'],
  },
  {
    id: 'fossil',
    name: ['Luz fóssil', 'Fossil light'],
    when: [
      'O Universo inteiro era um gás quente e brilhante. Essa luz chega até hoje de todas as direções, muito esticada e fria. Um telescópio de micro-ondas a vê assim.',
      'The whole Universe was a hot, glowing gas. That light still arrives from every direction, stretched and cold. A microwave telescope sees it like this.',
    ],
  },
] as const;

function drawGalaxies(canvas: HTMLCanvasElement, count: number, size: number, hue: 'warm' | 'young', seed: number) {
  const w = (canvas.width = 640);
  const h = (canvas.height = 360);
  const ctx = canvas.getContext('2d')!;
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  ctx.fillStyle = '#050506';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < count; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = size * (0.4 + rnd() * rnd() * 2.2);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rnd() * Math.PI);
    if (hue === 'young') {
      // aglomerados irregulares
      for (let k = 0; k < 4; k++) {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, 'rgba(200,220,255,.9)');
        g.addColorStop(1, 'rgba(120,140,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc((rnd() - 0.5) * r * 2, (rnd() - 0.5) * r * 2, r * (0.4 + rnd() * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.scale(1, 0.35 + rnd() * 0.65);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      const warm = rnd();
      g.addColorStop(0, 'rgba(255,245,225,.95)');
      g.addColorStop(0.35, warm > 0.5 ? 'rgba(255,190,140,.55)' : 'rgba(220,210,255,.5)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export default function OlharLonge({ lang }: { lang: Lang }) {
  const [ref, inView] = useInView<HTMLDivElement>('400px');
  const far = useRef<HTMLCanvasElement>(null);
  const first = useRef<HTMLCanvasElement>(null);
  const [depth, setDepth] = useState(0);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    if (!inView || drawn) return;
    if (far.current) drawGalaxies(far.current, 160, 5, 'warm', 5);
    if (first.current) drawGalaxies(first.current, 26, 3.2, 'young', 9);
    setDrawn(true);
  }, [inView, drawn]);
  const index = Math.round(depth);
  const layer = layers[index];
  const opacity = (i: number) => Math.max(0, 1 - Math.abs(depth - i) * 1.25);
  return (
    <div className="gx-toy gx-longe" ref={ref}>
      <div className="gx-longe-stage" role="img" aria-label={`${layer.name[lang]}. ${layer.when[lang]}`}>
        <div className="gx-longe-layer gx-stars" style={{ opacity: opacity(0) }} />
        <img
          className="gx-longe-layer"
          style={{ opacity: opacity(1) }}
          src="/museu/fotografias/galaxias-608.webp"
          srcSet="/museu/fotografias/galaxias-608.webp 608w, /museu/fotografias/galaxias.webp 1536w"
          sizes="(max-width: 800px) 92vw, 760px"
          width={1536}
          height={876}
          alt=""
          loading="lazy"
        />
        <canvas ref={far} className="gx-longe-layer" style={{ opacity: opacity(2) }} />
        <canvas ref={first} className="gx-longe-layer" style={{ opacity: opacity(3) }} />
        <div className="gx-longe-layer gx-dark" style={{ opacity: opacity(4) }} />
        <div className="gx-longe-layer gx-fog" style={{ opacity: Math.max(0, Math.min(1, (depth - 4.2) * 2.5)) }} />
        <img
          className="gx-longe-layer gx-cmb"
          style={{ opacity: Math.max(0, Math.min(1, (depth - 4.65) * 3)) }}
          src="/museu/fotografias/planck-cmb-mapa.webp"
          width={900}
          height={432}
          alt=""
          loading="lazy"
        />
        <p className="gx-longe-name">{layer.name[lang]}</p>
      </div>
      <label className="gx-range">
        <span>{lang ? 'Look further' : 'Olhar mais longe'}</span>
        <input
          type="range"
          min={0}
          max={500}
          value={Math.round(depth * 100)}
          aria-valuetext={layer.name[lang]}
          onChange={(e) => setDepth(Number(e.target.value) / 100)}
        />
      </label>
      <div className="gx-timeline" aria-hidden="true">
        <span>{lang ? 'Today, nearby' : 'Hoje, aqui perto'}</span>
        <span>{lang ? 'The beginning, far away' : 'O começo, lá longe'}</span>
      </div>
      <p className="gx-status" aria-live="polite">{layer.when[lang]}</p>
    </div>
  );
}
