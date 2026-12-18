// Unidades normalizadas. Órbita circular com raio, rapidez e GM unitários.
// Integração velocity Verlet em intervalos iguais, até o impacto ou o fim do voo.
export function launch(speed) {
  const trajectory = [];
  let x = 0,
    y = -1,
    vx = speed,
    vy = 0,
    r = 1;
  const dt = (2 * Math.PI) / 600;
  for (let i = 0; i <= 600; i++) {
    trajectory.push([x, y]);
    if (r <= 130 / 209) break;
    const a = (0.5 * dt) / (r * r * r);
    vx -= a * x;
    vy -= a * y;
    x += vx * dt;
    y += vy * dt;
    r = Math.hypot(x, y);
    const b = (0.5 * dt) / (r * r * r);
    vx -= b * x;
    vy -= b * y;
  }
  return trajectory;
}
// Interseção aparente de discos, com brilho uniforme e raio estelar unitário.
export function covered(d, k) {
  if (d >= 1 + k) return 0;
  if (d <= 1 - k) return k * k;
  const x = (d * d + 1 - k * k) / (2 * d);
  return (Math.acos(x) + k * k * Math.acos((d - x) / k) - d * Math.sqrt(Math.max(0, 1 - x * x))) / Math.PI;
}
let stars;
function cloud() {
  if (stars) return stars;
  let seed = 14573;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const normal = () => rand() + rand() + rand() - 1.5;
  const points = [];
  for (let i = 0; i < 18900; i++) {
    const bulge = i < 3900;
    const r = bulge ? Math.pow(rand(), 1.4) * 77 : 28 + rand() ** 1.3 * 325;
    const a = bulge
      ? rand() * 6.283
      : Math.log(r / 62) * 2.86 + ((i % 4) * Math.PI) / 2 + normal() * (i % 5 ? 0.52 : 3);
    const h = normal() * (bulge ? 62 : 17);
    const size = 0.5 + 2.7 * rand() ** 9;
    points.push([
      r * Math.cos(a),
      r * Math.sin(a),
      h,
      size,
      bulge ? 0 : i % 4 === 0 ? 1 : i % 9 === 0 ? 2 : 3,
    ]);
  }
  return (stars = points.sort((a, b) => a[4] - b[4]));
}
// Projeção perspectiva de um disco com espessura e bojo. O Sol é o corpo em órbita.
export function spiral(ctx, t, profile) {
  const angle = profile ? 1.49 : 0.9,
    co = Math.cos(angle),
    si = Math.sin(angle);
  function point(x, y, z) {
    const depth = 950 / (950 + y * si + z * co);
    return [480 + depth * x, 291 + (y * co - z * si) * depth, depth];
  }
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  let last = -1;
  const colors = ['#ffcb8e5b', '#97b7ff72', '#ffaa787a', '#d4e2ff61'];
  for (const [x, y, z, r, col] of cloud()) {
    const [u, v, k] = point(x, y, z);
    if (last !== col) {
      ctx.fillStyle = colors[col];
      last = col;
    }
    ctx.fillRect(u, v, k * r, k * r);
  }
  ctx.beginPath();
  for (let i = 0; i <= 160; i++) {
    const [u, v] = point(208 * Math.cos((i * Math.PI) / 80), 208 * Math.sin((i * Math.PI) / 80), 0);
    ctx.lineTo(u, v);
  }
  ctx.strokeStyle = '#ffbb68ad';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i <= 96; i++) {
    const a = (t - i / 800) * Math.PI * 2;
    const [x, y] = point(208 * Math.cos(a), 208 * Math.sin(a), 0);
    ctx.lineTo(x, y);
  }
  ctx.strokeStyle = '#ffbd59';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();
  return point(208 * Math.cos(t * 2 * Math.PI), 208 * Math.sin(t * 2 * Math.PI), 0);
}
