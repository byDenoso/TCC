import { C_KM_S, KM_POR_UA, T_CMB } from '../components/viagem/fisica.ts';
import { LUA_DISTANCIA_KM, IDADE_UNIVERSO_BILHOES_ANOS } from '../lib/astro-reference.ts';
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const tau = 2 * Math.PI;
export const distances = [LUA_DISTANCIA_KM, KM_POR_UA, 4.2465 * 31557600 * C_KM_S, 8.6 * 31557600 * C_KM_S];
export const lightTime = (i: number, echo = false) => (distances[i] / C_KM_S) * (echo ? 2 : 1);
export const shift = (x: number, expanding: boolean) => (expanding ? 1 + x : Math.sqrt((1 + x) / (1 - x)));
export const luminosity = (power: number, d: number) => power / (d * d);
export const lunar = (t: number) => (1 - Math.cos(t * tau)) / 2;
export const tidal = (d: number) => 1 / (d * d * d);
// Distances are expressed in horizon radii. The critical impact parameter
// for a ray arriving from afar differs from the photon sphere radius (1.5).
export const criticalImpact = (3 * Math.sqrt(3)) / 2;
export const photonOrbit = 1.5;
export const tick = (r: number) => Math.sqrt(1 - 1 / r);
export const lensImages = (b: number, m: number) => [
  (b + Math.sqrt(b * b + 4 * m)) / 2,
  (b - Math.sqrt(b * b + 4 * m)) / 2,
];
// Ekström et al. (2012), Table 2. Non-rotating tracks at Z=0.014.
// Initial mass (solar units), duration of core H burning (Myr).
const geneva = [
  [1, 8540.32],
  [1.1, 5464.714],
  [1.25, 4352.893],
  [1.35, 3221.584],
  [1.5, 2241.796],
  [1.7, 1633.828],
  [2, 1008.831],
  [2.5, 537.935],
  [3, 320.585],
  [4, 152.082],
  [5, 88.193],
  [7, 41.721],
  [9, 26.261],
  [12, 15.33],
  [15, 11.015],
  [20, 7.74],
  [25, 6.31],
  [32, 5.207],
  [40, 4.439],
];
export function birthAge(m: number) {
  if (m < 1 || m > 40) throw new RangeError('Massa fora da grade estelar');
  const i = geneva.findIndex(([x]) => x >= m);
  const [hi, y1] = geneva[i];
  if (m === hi) return y1 / 1000;
  const [lo, y0] = geneva[i - 1];
  return (y0 / 1000) * (y1 / y0) ** (Math.log(m / lo) / Math.log(hi / lo));
}
// The path illustrates one possible history. These branches are not a
// classifier for compact remnants. See Sukhbold et al. (2016).
export const collapseExample = (m: number) => m >= 8;
export const darkRemnantExample = (m: number) => m >= 23;
export const stage = (m: number, t: number) =>
  t < 0.12
    ? 'Nuvem em contração'
    : t < 0.65
      ? 'Fusão no núcleo'
      : t < 0.83
        ? collapseExample(m)
          ? 'Estrela evoluída'
          : 'Gigante vermelha'
        : t < 0.91
          ? collapseExample(m)
            ? 'Possível supernova'
            : 'Ejeção das camadas'
          : !collapseExample(m)
            ? 'Anã branca possível'
            : !darkRemnantExample(m)
              ? 'Estrela de nêutrons possível'
              : 'Buraco negro possível';
export const speedAt = (r: number, h: number) =>
  Math.sqrt((50000 * r * r) / Math.pow(1 + r * r, 1.5) + (h * 32400 * r * r) / (4 + r * r));
export const historySize = (i: number, t: number) => 1 + t + 0.4 * (i - 1) * t * t;
export const future = (i: number, t: number) => [Math.exp(t), 1 + t - 0.36 * t * t, 1 + t - 1.83 * t * t][i];
export const photon = (t: number) => {
  const expansion = 1090 ** t;
  const scale = 1090 / expansion;
  return { scale, expansion, wave: 1.06 * expansion, temp: T_CMB * scale };
};
export const salt = (x: number) => {
  const y = Math.sin(x * 127.1 + 23.2) * 43758.5453;
  return y - Math.floor(y);
};
export const age = IDADE_UNIVERSO_BILHOES_ANOS * 1e9;
export const year = 365 * 86400;
export const calendarEvents: [number, string][] = [
  [0, 'Universo quente'],
  [380000, 'Último espalhamento da luz de fundo'],
  [200e6, 'Primeiras estrelas · época estimada'],
  [400e6, 'Galáxias jovens'],
  [age - 4.567e9, 'Sistema Solar'],
  [age - 4.54e9, 'Terra'],
  [age - 3.5e9, 'Vida microbiana já presente'],
  [age - 540e6, 'Vida marinha diversificada'],
  [age - 66e6, 'Fim dos dinossauros não avianos'],
  [age - 300000, 'Homo sapiens'],
  [age - 5200, 'Primeiros registros escritos'],
  [age, 'Hoje'],
];
export const dateAt = (t: number, window: number) =>
  year - [year, 31 * 86400, 86400, 3600, 900, 60][window] * (1 - t);
export const atEvent = (i: number) => (year * calendarEvents[i][0]) / age;
export const dateText = (s: number) =>
  s >= year
    ? 'Hoje · fim do ano'
    : new Date(Date.UTC(2025, 0, 1) + Math.floor(s) * 1000).toLocaleString('pt-BR', {
        timeZone: 'UTC',
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
export const planck = { h: 67.4, sigma: 0.5 };
export const shoes = { h: 73.04, sigma: 1.04 };
export const hLocal = (cal: number) => shoes.h / (1 + cal / 100);
// Two independent fixed synthetic noise streams, with mean 0 and
// standard deviation 5 in the parent distribution (sum of uniforms).
export function sample(row: number, n: number, offset: number) {
  const values = Array.from({ length: n }, (_, j) => {
    const k = 4 * j + 2 * row;
    return offset + 5 * Math.sqrt(6) * (salt(k) + salt(k + 1) - 1);
  });
  return {
    values,
    mean: n ? values.reduce((x, y) => x + y, 0) / n : null,
    error: n ? 5 / Math.sqrt(n) : null,
  };
}
export const fractionAt = (t: number, n: number) => Math.min(n, Math.floor(n * t));
// Rounded primordial abundance by mass. Trace species omitted.
export const nucleons = 64,
  helium = 4,
  freeHydrogen = nucleons - 4 * helium;
export const phaseIndex = (t: number) => Math.round(8 * t) % 8;
export const gasScreen = (t: number) => 1 / (1 + Math.exp(-24 * (t - 180 / 330)));
export const opacity = (t: number, density: number) => ((1 - gasScreen(t)) * density) / 100;
export const echoScale = (t: number) => clamp(t / 0.55);
export const lensRadius = 19;
export const lensOffset = (v: number) => 1.32 * v;
export const einsteinRadius = (v: number) => 133 * Math.sqrt(v);
// Map each image-plane pixel back to the source plane (point mass, thin lens).
// Intensity is sampled there, conserving surface brightness.
export function sourceDistanceSq(x: number, y: number, offset: number, thetaSq: number) {
  const r2 = x * x + y * y;
  if (!r2 && thetaSq) return Infinity;
  const k = thetaSq ? 1 - thetaSq / r2 : 1;
  return (x * k - offset) ** 2 + (y * k) ** 2;
}
export const seedMass = (logSeed: number, duty: number, t: number) =>
  10 ** logSeed * Math.exp((600 * t * duty) / 45);
export const parallax = (d: number) => 2 / d;
// Área de interseção de dois discos. Estrela uniforme de raio 1.
export function occultation(r: number, b: number, x: number) {
  const d = Math.hypot(b, x);
  if (d >= 1 + r) return 0;
  if (d <= 1 - r) return r * r;
  const a = Math.acos(clamp((d * d + 1 - r * r) / (2 * d), -1, 1)),
    c = Math.acos(clamp((d * d + r * r - 1) / (2 * d * r), -1, 1));
  return (a + r * r * c - d * Math.sin(a)) / Math.PI;
}
export const R = 7971,
  mu = 398600.4418,
  circular = Math.sqrt(mu / R),
  escape = circular * Math.SQRT2;
export function fate(v: number) {
  if (v >= escape) return 'Escape';
  const e = Math.abs((v * v) / circular ** 2 - 1);
  if (v < circular && (R * (1 - e)) / (1 + e) <= 6371) return 'Impacto';
  return Math.abs(v - circular) < 0.004 ? 'Órbita quase circular' : 'Órbita elíptica';
}
export type XY = [number, number];
// Leapfrog integrado até a superfície ou até sair do quadro. r em unidades do raio de lançamento ou do horizonte, tempo em sqrt(R³/GM).
export function path(type: 'orbita' | 'raio' | 'malha', a: number, b = 1) {
  const orbit = type === 'orbita',
    bh = type === 'raio';
  let x = orbit ? 0 : -10,
    y = orbit ? -1 : -a,
    vx = orbit ? a / circular : 1,
    vy = 0;
  // Normalize the null geodesic's radial energy at the finite starting radius.
  if (bh) {
    const r = Math.hypot(x, y),
      delta = -Math.sqrt(1 - (a * a * (1 - 1 / r)) / (r * r)) - x / r;
    vx += (delta * x) / r;
    vy += (delta * y) / r;
  }
  const out: XY[] = [];
  const accel = () => {
    const r = Math.hypot(x, y);
    return bh ? (-1.5 * a * a) / r ** 5 : orbit ? -1 / r ** 3 : -b / (r * r + 1) ** 1.5;
  };
  let g = accel();
  for (let i = 0; i <= 3000; i++) {
    out.push([x, y]);
    const r = Math.hypot(x, y);
    if (
      (orbit && (r <= 6371 / R || r > 6)) ||
      (bh && (r < 1 || (r > 11 && x * vx + y * vy > 0))) ||
      (!bh && !orbit && r > 12)
    )
      break;
    const h = orbit ? 0.006 : bh ? 0.0035 * r : 0.019;
    vx += 0.5 * h * g * x;
    vy += 0.5 * h * g * y;
    x += vx * h;
    y += vy * h;
    g = accel();
    vx += 0.5 * h * g * x;
    vy += 0.5 * h * g * y;
  }
  return out;
}
// Crescimento linear de perturbações de matéria em tempo adimensional.
// a(t) é prescrito e a gravidade atua apenas nas perturbações.
export function growth([matter, gravity, rate, dark, seed]: number[], t: number) {
  let d = seed / 100,
    v = 0;
  const scale = (u: number) => (1 + rate * u) * Math.exp(0.3 * dark * u * u);
  const force = (u: number, delta: number, speed: number) => {
    const h = rate / (1 + rate * u) + 0.6 * dark * u;
    return (12 * gravity * matter * delta) / scale(u) ** 3 - 2 * h * speed;
  };
  // Fourth-order integration. Keep the same background for every time sample.
  const dt = t / 48;
  for (let i = 0; i < 48; i++) {
    const u = i * dt,
      mid = u + dt / 2;
    const a1 = force(u, d, v);
    const v2 = v + (a1 * dt) / 2,
      a2 = force(mid, d + (v * dt) / 2, v2);
    const v3 = v + (a2 * dt) / 2,
      a3 = force(mid, d + (v2 * dt) / 2, v3);
    const v4 = v + a3 * dt,
      a4 = force(u + dt, d + v3 * dt, v4);
    d += (dt * (v + 2 * v2 + 2 * v3 + v4)) / 6;
    v += (dt * (a1 + 2 * a2 + 2 * a3 + a4)) / 6;
  }
  return { d, a: scale(t) };
}
// Encontro restrito. Centros em passagem retilínea, partículas-teste em potenciais de Plummer.
export function displaced(bodies: XY[][], offset: number, frame: number) {
  let count = 0;
  for (let i = 0; i < bodies.length; i++) {
    const sign = i < bodies.length / 2 ? 1 : -1;
    const [x, y] = bodies[i][frame];
    if (Math.hypot(x - sign * (frame / 30 - 4), y - sign * offset) > 2) count++;
  }
  return count;
}
export function encounter(offset: number) {
  const tracks: XY[][] = [];
  const n = 220;
  for (let j = 0; j < 2; j++)
    for (let k = 0; k < n; k++) {
      const s = j ? -1 : 1,
        r = 0.18 + 1.35 * salt(k + 30 * j) ** 1.6,
        phi = tau * salt(k * 4 + 3);
      let x = -4 * s + r * Math.cos(phi),
        y = offset * s + r * Math.sin(phi);
      const w = Math.sqrt(3 / (r * r + 0.14) ** 1.5);
      let vx = s - w * r * Math.sin(phi),
        vy = w * r * Math.cos(phi);
      const track: XY[] = [];
      for (let i = 0; i <= 240; i++) {
        track.push([x, y]);
        for (const sign of [-1, 1]) {
          const dx = x - sign * (i / 30 - 4),
            dy = y - sign * offset;
          // Leapfrog: velocity at half steps, centres at the time of each kick.
          const g = -(i === 0 ? 0.05 : 0.1) / (dx * dx + dy * dy + 0.14) ** 1.5;
          vx += g * dx;
          vy += g * dy;
        }
        x += vx / 30;
        y += vy / 30;
      }
      tracks.push(track);
    }
  return tracks;
}
