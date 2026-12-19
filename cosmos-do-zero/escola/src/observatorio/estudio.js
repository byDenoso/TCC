import { photo } from './optica';
const places = new Map();
for (const [id, shots] of [
  [0, [28, 34, 44, 45, 78, 99, 104, 105]],
  [1, [3, 4, 27, 57, 64, 114]],
  [2, [21]],
  [3, [19, 91]],
  [4, [41, 42, 43]],
  [5, [94]],
  [6, [12]],
  [7, [70, 71, 90, 100]],
  [8, [8, 15, 16, 17, 18, 23, 24, 25, 36, 67, 89, 101, 102]],
  [9, [46, 68, 69, 73, 76, 84, 86, 87, 88, 95, 113]],
  [
    10,
    [
      51, 9, 10, 11, 26, 29, 30, 31, 32, 33, 40, 47, 49, 59, 63, 65, 66, 80, 83, 85, 96, 97, 98, 107, 109,
      110, 112, 115,
    ],
  ],
  [11, [5, 6, 13, 14, 48, 75, 92, 93, 117]],
])
  for (const n of shots) places.set(n, id);

// Recortes em coordenadas do original, antes da compressão móvel.
const cuts = {
  laranja: [0, 5, 148, 408, 138],
  azul: [0, 426, 148, 401, 138],
  ambulancia: [0, 842, 102, 412, 204],
  sonda: [0, 0, 470, 417, 264],
  relogio: [0, 443, 433, 367, 372],
  sofa: [0, 837, 532, 417, 192],
  pessoa: [0, 153, 834, 110, 413],
  mao: [0, 837, 933, 417, 211],
  torre: [1, 142, 0, 140, 416],
  farol: [1, 439, 0, 376, 411],
  roda: [1, 848, 26, 391, 391],
  caixa: [1, 18, 484, 392, 332],
  pistao: [1, 482, 424, 293, 406],
  dedo: [1, 968, 418, 146, 411],
  aco: [1, 25, 856, 375, 375],
  vidro: [1, 434, 853, 388, 388],
  cobre: [1, 846, 852, 383, 383],
  som: [2, 10, 12, 394, 395],
  microfone: [2, 496, 6, 226, 403],
  camera: [2, 836, 68, 418, 263],
  alvo: [2, 10, 426, 394, 396],
  sensor: [2, 423, 454, 400, 326],
  livro: [2, 842, 504, 408, 234],
  peso: [2, 65, 844, 279, 397],
  balanca: [2, 423, 839, 396, 407],
  espelho: [2, 844, 840, 405, 404],
};
export function prop(c, name, x, y, w, h) {
  const [i, a, b, u, v] = cuts[name],
    im = photo(['props', 'hardware', 'instrumentos'][i]);
  if (!im.naturalWidth) return false;
  const f = im.naturalWidth / 1254;
  h = h ?? (v * w) / u;
  c.drawImage(im, a * f, b * f, u * f, v * f, x - w / 2, y - h / 2, w, h);
  return true;
}
export function lightStage(c, n) {
  const id = places.get(n);
  if (id === undefined) return true;
  const im = photo(id < 6 ? 'set' : 'fisica');
  if (!im.naturalWidth) return false;
  const w = im.width / 2,
    h = im.height / 3;
  c.save();
  c.globalAlpha = [0.77, 0.83, 0.84, 0.83, 0.95, 0.96, 1, 0.71, 0.73, 0.53, 0.49, 0.76][id];
  c.drawImage(im, w * (id % 2) + 3, Math.floor((id % 6) / 2) * h + 3, w - 6, h - 6, 0, 0, 960, 540);
  c.restore();
  return true;
}
export function surface(c, i, x, y, w, h) {
  const im = photo('planos');
  if (!im.naturalWidth) return false;
  const size = im.width / 2;
  c.drawImage(im, (i % 2) * size + 4, Math.floor(i / 2) * size + 4, size - 8, size - 8, x, y, w, h);
  return true;
}
export function shadow(c, x, y, w, h) {
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, '#02050cf7');
  g.addColorStop(0.55, '#03050aca');
  g.addColorStop(1, '#01020700');
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

// Profundidade de campo calculada pela distância até a câmera. A mesma semente
// fixa os grãos no espaço enquanto a câmera percorre o experimento.
export function volume(c, n, t) {
  if (
    ![
      17, 23, 24, 25, 34, 36, 46, 47, 49, 59, 63, 65, 68, 69, 70, 71, 73, 74, 76, 80, 83, 84, 85, 86, 87, 88,
      95, 96, 97, 98, 107, 109, 110, 112, 113, 115,
    ].includes(n)
  )
    return;
  const turn = (t - 0.5) * 0.33,
    ct = Math.cos(turn),
    st = Math.sin(turn);
  let seed = 43 + 71 * n;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 290; i++) {
    const x = (random() - 0.5) * 1650,
      y = (random() - 0.5) * 950,
      z = (random() - 0.5) * 950;
    const distance = 1120 + z * ct - x * st - 120 * t;
    const s = 880 / distance;
    const u = 480 + (x * ct + z * st) * s,
      v = 270 + y * s;
    if (u < 0 || u > 960 || v < 0 || v > 540) continue;
    const blur = Math.max(0, s - 1.14),
      r = 0.5 + 1.4 * s + blur * 10;
    c.globalAlpha = Math.min(0.37, 0.38 * s) / (1 + blur * 10);
    c.fillStyle = i % 4 ? '#9fcbff' : '#ffbd7e';
    c.beginPath();
    c.arc(u, v, r, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

// Um único relógio de queda livre. A câmera solidária ao vagão subtrai
// v*t da coordenada horizontal, sem mudar a altura ou o instante de impacto.
export function dropAt(view, phase) {
  const drift = 268 * (1 - view);
  return { x: 480 + drift * (phase - 0.5), y: 208 + 138 * phase ** 2 };
}
export function train(c, view, phase, label) {
  const p = Math.min(1, Math.max(0, phase));
  const city = photo('estacao'),
    cab = photo('vagao'),
    key = photo('latao');
  if (!city.naturalWidth || !cab.naturalWidth || !key.naturalWidth) return false;
  const { x, y } = dropAt(view, p);
  const origin = dropAt(view, 0);
  const dx = view * (phase - 0.5) * 268;
  // A cidade e o trilho se deslocam a velocidades aparentes diferentes.
  c.drawImage(city, -162 - dx * 0.21, -101, 1284, 720);
  const rail = (x) =>
    c.drawImage(city, 0, city.height * 0.73, city.width, city.height * 0.27, x, 407, 1284, 194);
  const left = -162 - dx;
  rail(left);
  if (left > 0) {
    c.save();
    c.scale(-1, 1);
    rail(-left - 0.5);
    c.restore();
  }
  shadow(c, x, 436, 600, 31);
  c.drawImage(cab, x - 472, 125, 944, 315);
  const shade = c.createLinearGradient(0, 0, 0, 540);
  shade.addColorStop(0, '#051124c7');
  shade.addColorStop(0.3, '#05112400');
  shade.addColorStop(0.81, '#01050e00');
  shade.addColorStop(1, '#020712e8');
  c.fillStyle = shade;
  c.fillRect(0, 0, 960, 540);
  c.save();
  c.beginPath();
  for (let i = 0; i <= 42; i++) {
    const q = dropAt(view, (i * p) / 42);
    c.lineTo(q.x, q.y);
  }
  c.strokeStyle = '#050908ad';
  c.lineWidth = 8;
  c.stroke();
  c.strokeStyle = '#ffcd6a';
  c.lineWidth = 4;
  c.shadowColor = '#ff8b19';
  c.shadowBlur = 9;
  c.stroke();
  for (let i = 0; i / 8 <= p; i++) {
    const q = dropAt(view, i / 8);
    c.beginPath();
    c.arc(q.x, q.y, 4, 0, Math.PI * 2);
    c.fillStyle = '#fff2bb';
    c.fill();
  }
  c.beginPath();
  c.arc(origin.x, origin.y, 10, 0, Math.PI * 2);
  c.strokeStyle = '#fff';
  c.lineWidth = 2;
  c.stroke();
  c.restore();
  if (p > 0.91) {
    c.save();
    c.globalAlpha = (p - 0.91) / 0.09;
    c.beginPath();
    const other = view > 0.5 ? 0 : 1;
    const offset = x - dropAt(other, p).x;
    for (let k = 0; k <= 40; k++) {
      const q = dropAt(other, (p * k) / 40);
      c.lineTo(q.x + offset, q.y);
    }
    c.setLineDash([9, 7]);
    c.strokeStyle = '#85e7ff';
    c.lineWidth = 5;
    c.stroke();
    c.restore();
  }
  shadow(c, x, 357, 23 + 26 * (1 - p), 5 + 3 * (1 - p));
  const i = Math.round(p * 39),
    s = key.width / 8;
  c.save();
  c.shadowColor = '#000e';
  c.shadowBlur = 9;
  c.drawImage(key, (i % 8) * s, Math.floor(i / 8) * s, s, s, x - 34, y - 34, 68, 68);
  c.restore();
  label(view < 0.03 ? 'Da plataforma' : view > 0.97 ? 'De dentro do vagão' : 'Mudando de vista', 480, 58);
  if (phase < 0) return true;
  label(
    view < 0.03
      ? 'A chave avança enquanto cai.'
      : view > 0.97
        ? 'A chave cai em linha reta.'
        : 'A mesma queda, vista de outro lugar.',
    480,
    492,
    '#ffe4ae',
  );
  return true;
}
