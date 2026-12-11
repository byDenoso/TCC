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
export const horizon = (3 * Math.sqrt(3)) / 2;
export const tick = (r: number) => Math.sqrt(1 - 1 / r);
export const lensImages = (b: number, m: number) => [
  (b + Math.sqrt(b * b + 4 * m)) / 2,
  (b - Math.sqrt(b * b + 4 * m)) / 2,
];
export const birthAge = (m: number) => Math.max(0.003, 10 * m ** -2.5);
export const stage = (m: number, t: number) =>
  t < 0.12
    ? 'Nuvem em contração'
    : t < 0.65
      ? 'Fusão no núcleo'
      : t < 0.83
        ? m >= 8
          ? 'Supergigante'
          : 'Gigante vermelha'
        : t < 0.91
          ? m >= 8
            ? 'Possível supernova'
            : 'Ejeção das camadas'
          : m < 8
            ? 'Anã branca'
            : m < 23
              ? 'Estrela de nêutrons possível'
              : 'Buraco negro possível';
export const speedAt = (r: number, h: number) =>
  Math.sqrt((50000 * r * r) / Math.pow(1 + r * r, 1.5) + (h * 32400 * r * r) / (4 + r * r));
export const historySize = (i: number, t: number) => 1 + t + 0.4 * (i - 1) * t * t;
export const future = (i: number, t: number) =>
  [Math.exp(t), 1 + t - 0.36 * t * t, 1 + t - 1.83 * t * t][i];
export const photon = (t: number) => {
  const scale = 1090 ** (1 - t);
  return { scale, wave: (1.06 * 1090) / scale, temp: T_CMB * scale };
};
export const salt = (x: number) => {
  const y = Math.sin(x * 127.1 + 23.2) * 43758.5453;
  return y - Math.floor(y);
};
export const age = IDADE_UNIVERSO_BILHOES_ANOS * 1e9;
export const year = 365 * 86400;
export const calendarEvents: [number, string][] = [
  [0, 'Universo quente'],
  [380000, 'Luz livre'],
  [200e6, 'Primeiras estrelas'],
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
export const hLocal = (cal: number) => 73.04 / (1 + cal / 100);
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
// Leapfrog integrado até a superfície ou até sair do quadro. r em alturas orbitais, tempo em sqrt(R³/GM).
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
    const h = orbit ? 0.006 : bh ? 0.004 * r : 0.019;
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
    v = 0,
    a = 1;
  const dt = t / 120;
  for (let i = 0; i < 120; i++) {
    const u = i * dt,
      h = rate / (1 + rate * u) + dark * u * 0.6;
    a = (1 + rate * u) * Math.exp(0.3 * dark * u * u);
    v += dt * ((12 * gravity * matter * d) / a ** 3 - 2 * h * v);
    d += v * dt;
  }
  return { d, a: (1 + rate * t) * Math.exp(0.3 * dark * t * t) };
}
// Encontro restrito. Centros em passagem retilínea, partículas-teste em potenciais de Plummer.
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
          const g = -0.1 / (dx * dx + dy * dy + 0.14) ** 1.5;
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
