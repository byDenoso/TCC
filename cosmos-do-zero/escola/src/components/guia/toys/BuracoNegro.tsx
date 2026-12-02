import { useEffect, useMemo, useRef, useState } from 'react';
import { fitCanvas, useFrame, useInView, type Lang } from '../shared';

// Trajetórias de luz ao redor de um buraco negro sem rotação. Unidade: raio do horizonte (rs = 1).
// A forma das órbitas segue a equação de Binet da relatividade geral, u'' + u = (3/2) u².
// Raios com parâmetro de impacto menor que 3√3/2 ≈ 2,6 caem; perto desse valor, dão voltas.
const VIEW = { w: 24, h: 13.5 };
const TORCH_X = -12;
const BUNDLE = [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9];

type Path = { pts: number[]; captured: boolean; turns: number };

function trace(b: number): Path {
  let x = TORCH_X - 2;
  let y = b;
  let vx = 1;
  let vy = 0;
  const h = Math.abs(x * vy - y * vx);
  const pts = [x, y];
  let angle = 0;
  let prev = Math.atan2(y, x);
  for (let i = 0; i < 9000; i++) {
    const r = Math.hypot(x, y);
    if (r < 1) return { pts, captured: true, turns: angle / (2 * Math.PI) };
    if (r > 26 || (x > VIEW.w / 2 + 2 && vx > 0)) break;
    const dt = 0.025 * Math.min(1, Math.max(0.08, (r - 0.8) / 2.5));
    // aceleração equivalente: a = -(3/2) h² r⃗ / r⁵
    const acc = (px: number, py: number) => {
      const rr = Math.hypot(px, py);
      const f = (-1.5 * h * h) / rr ** 5;
      return [f * px, f * py];
    };
    const [ax, ay] = acc(x, y);
    vx += ax * dt * 0.5;
    vy += ay * dt * 0.5;
    x += vx * dt;
    y += vy * dt;
    const [bx, by] = acc(x, y);
    vx += bx * dt * 0.5;
    vy += by * dt * 0.5;
    const a = Math.atan2(y, x);
    let d = a - prev;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    angle += Math.abs(d);
    prev = a;
    if (i % 2 === 0) pts.push(x, y);
  }
  pts.push(x, y);
  return { pts, captured: false, turns: angle / (2 * Math.PI) };
}

export default function BuracoNegro({ lang }: { lang: Lang }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [aim, setAim] = useState(4.2);
  const [reveal, setReveal] = useState(0);
  const dragging = useRef(false);
  const paths = useMemo(() => BUNDLE.map((d) => trace(aim + d)), [aim]);
  useEffect(() => setReveal(0), [aim]);
  useFrame(inView && reveal < 1, (dt) => setReveal((r) => Math.min(1, r + dt / 1.4)));

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const { ctx, width, height } = fitCanvas(c, 16 / 9);
    const s = width / VIEW.w;
    const X = (x: number) => width / 2 + x * s;
    const Y = (y: number) => height / 2 - y * s;
    ctx.clearRect(0, 0, width, height);
    // estrelas de fundo fixas
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < 70; i++) {
      const px = ((i * 7919) % 1000) / 1000;
      const py = ((i * 104729) % 1000) / 1000;
      ctx.fillRect(px * width, py * height, 1, 1);
    }
    // esfera de fótons: onde a luz pode orbitar
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = 'rgba(255,214,150,.45)';
    ctx.beginPath();
    ctx.arc(X(0), Y(0), 1.5 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // horizonte
    const g = ctx.createRadialGradient(X(0), Y(0), s * 0.6, X(0), Y(0), s * 1.25);
    g.addColorStop(0, '#000');
    g.addColorStop(0.8, '#000');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(X(0), Y(0), s * 1.25, 0, Math.PI * 2);
    ctx.fill();
    // raios
    ctx.lineWidth = Math.max(1.4, s * 0.06);
    ctx.lineCap = 'round';
    for (const p of paths) {
      const n = p.pts.length / 2;
      const upto = Math.max(2, Math.floor(n * reveal));
      ctx.strokeStyle = p.captured ? 'rgba(255,140,90,.9)' : 'rgba(255,226,160,.92)';
      ctx.beginPath();
      ctx.moveTo(X(p.pts[0]), Y(p.pts[1]));
      for (let i = 1; i < upto; i++) ctx.lineTo(X(p.pts[2 * i]), Y(p.pts[2 * i + 1]));
      ctx.stroke();
    }
    // lanterna
    const ty = Y(aim);
    ctx.fillStyle = '#e9d1a3';
    ctx.beginPath();
    ctx.roundRect(X(TORCH_X) - 18, ty - 9, 22, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#fff3d0';
    ctx.fillRect(X(TORCH_X) + 2, ty - 6, 4, 12);
  }, [paths, reveal, aim]);

  const captured = paths.filter((p) => p.captured).length;
  const looped = paths.some((p) => !p.captured && p.turns > 0.9);
  const status = captured === paths.length
    ? lang ? 'Every ray fell in. Nothing comes back out.' : 'Todos os raios caíram. Nenhum volta.'
    : captured > 0
      ? lang ? 'Some rays fell in and will never come out. The others bent around.' : 'Alguns raios caíram e nunca mais saem. Os outros fizeram a curva.'
      : looped
        ? lang ? 'A ray wrapped around the black hole before escaping!' : 'Um raio deu a volta no buraco negro antes de escapar!'
        : Math.abs(aim) > 5.5
          ? lang ? 'Far away, light barely bends.' : 'Longe dele, a luz quase não entorta.'
          : lang ? 'The rays bent towards the black hole. Aim a little closer.' : 'Os raios entortaram em direção ao buraco negro. Mire um pouco mais perto.';

  function fromPointer(clientY: number) {
    const c = canvas.current!;
    const r = c.getBoundingClientRect();
    const y = ((r.top + r.height / 2 - clientY) / r.width) * VIEW.w;
    setAim(Math.max(-6, Math.min(6, Math.round(y * 20) / 20)));
  }
  return (
    <div className="gx-toy gx-buraco" ref={ref}>
      <canvas
        ref={canvas}
        className="gx-canvas"
        role="img"
        aria-label={status}
        onPointerDown={(e) => {
          dragging.current = true;
          (e.target as Element).setPointerCapture?.(e.pointerId);
          fromPointer(e.clientY);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e.clientY)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      />
      <label className="gx-range">
        <span>{lang ? 'Aim the torch' : 'Mirar a lanterna'}</span>
        <input
          type="range"
          min={-6}
          max={6}
          step={0.05}
          value={aim}
          aria-valuetext={Math.abs(aim) < 2.2 ? (lang ? 'straight at the black hole' : 'bem na direção do buraco negro') : Math.abs(aim) < 3.5 ? (lang ? 'just past the edge' : 'raspando na borda') : lang ? 'far from it' : 'longe dele'}
          onChange={(e) => setAim(Number(e.target.value))}
        />
      </label>
      <div className="gx-actions">
        <button type="button" className="gx-btn" onClick={() => setAim(2.62)}>
          {lang ? 'Graze the edge' : 'Raspar na borda'}
        </button>
        <span className="gx-hint">{lang ? 'The dashed circle is where light can go round and round.' : 'No círculo tracejado, a luz pode ficar dando voltas.'}</span>
      </div>
      <p className="gx-status" aria-live="polite">{status}</p>
    </div>
  );
}
