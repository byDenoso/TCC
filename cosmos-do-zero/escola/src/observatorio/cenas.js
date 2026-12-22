import { lightStage, volume, prop, shadow, train, surface } from './estudio';
import { launch, covered, spiral } from './fisica';
import { locations } from './Bancada';
import { photo, globe, einstein } from './optica';
const { PI, sin, cos, max, min, sqrt, abs, exp } = Math,
  T = 2 * PI;
const ice = '#79ceff',
  gold = '#ffae50',
  white = '#fff8e7',
  ink = '#050a15',
  dim = '#7291b7',
  red = '#ff6347';
const clamp = (x) => max(0, min(x, 1));
const once = new Map();
const backdrop = () => {
  if (once.has('sky')) return once.get('sky');
  const cv = document.createElement('canvas');
  cv.width = 1200;
  cv.height = 675;
  const g = cv.getContext('2d');
  const grad = g.createRadialGradient(750, 198, 0, 560, 275, 760);
  grad.addColorStop(0, '#102038');
  grad.addColorStop(0.7, '#040b18');
  grad.addColorStop(1, '#01040b');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1200, 675);
  let seed = 111;
  const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2350; i++) {
    const x = rng() * 1200,
      y = rng() * 675,
      r = 0.4 + rng() ** 8 * 1.55;
    g.fillStyle = i % 3 === 0 ? ice : i % 9 === 1 ? gold : white;
    g.globalAlpha = rng() * 0.65 + 0.1;
    if (i % 103 === 0) {
      g.shadowBlur = 7;
      g.shadowColor = 'white';
    }
    g.fillRect(x, y, r, r);
    g.shadowBlur = 0;
  }
  once.set('sky', cv);
  return cv;
};
function speck(col) {
  if (once.has(col)) return once.get(col);
  const cv = document.createElement('canvas');
  cv.width = cv.height = 48;
  const g = cv.getContext('2d'),
    glow = g.createRadialGradient(22, 21, 0, 24, 24, 24);
  glow.addColorStop(0, '#fff');
  glow.addColorStop(0.18, col);
  glow.addColorStop(0.3, col + 'bd');
  glow.addColorStop(0.5, col + '32');
  glow.addColorStop(1, col + '00');
  g.fillStyle = glow;
  g.fillRect(0, 0, 48, 48);
  once.set(col, cv);
  return cv;
}
export function paint(cv, n, t) {
  const take = Number(cv.dataset.take ?? -1),
    pin = Number(cv.dataset.pinX),
    py = Number(cv.dataset.pinY);
  const opening = cv.dataset.opening === 'yes';
  const second = cv.dataset.variant === 'yes';
  const movie = cv.dataset.movie === 'yes';
  const c = cv.getContext('2d', { alpha: false });
  c.setTransform(cv.width / 960, 0, 0, cv.height / 540, 0, 0);
  if (n !== 2) c.drawImage(backdrop(), 0, 0, 960, 540);
  let ready = lightStage(c, n),
    seed = 6553 + n;
  volume(c, n, t);
  const obj = (name, x, y, w, h) => {
    if (!prop(c, name, x, y, w, h)) ready = false;
  };
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const many = (m, fn) => {
    for (let i = 0; i < m; i++) fn(i);
  };
  const group = (x, y, ang, fn) => {
    c.save();
    c.translate(x, y);
    c.rotate(ang);
    fn();
    c.restore();
  };
  const alpha = (a, fn) => {
    c.save();
    c.globalAlpha *= clamp(a);
    fn();
    c.restore();
  };
  const path = (points, col = ice, w = 2, fill) => {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    if (w) {
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke();
    }
  };
  const line = (x, y, u, v, col = ice, w = 2) =>
    path(
      [
        [x, y],
        [u, v],
      ],
      col,
      w,
    );
  const arrow = (x, y, u, v, col = gold) => {
    line(x, y, u, v, col, 5);
    group(u, v, Math.atan2(v - y, u - x), () =>
      path(
        [
          [-16, -10],
          [0, 0],
          [-16, 10],
        ],
        col,
        4,
      ),
    );
  };
  const box = (x, y, w, h, col, r = 0) => {
    c.fillStyle = col;
    if (r) {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
    } else c.fillRect(x, y, w, h);
  };
  const metal = (x, y, w, h, bronze = false) => {
    const g = c.createLinearGradient(x, y, x + (h > w ? w : 0), y + (h > w ? 0 : h));
    const palette = bronze
      ? ['#552406', '#e59a3a', '#ffe0a2', '#ae5f22', '#864123', '#fbc879', '#643016']
      : ['#0c172a', '#708091', '#f2f5f4', '#7f99a8', '#26303c', '#bfcee3', '#1d2b44'];
    palette.forEach((v, i) => g.addColorStop(i / 6, v));
    box(x, y, w, h, g, Math.min(6, w / 4, h / 4));
  };
  const dot = (x, y, r, col = white) => {
    if (
      r >= 3 &&
      r <= 8 &&
      [44, 45, 59, 68, 69, 74, 84, 86, 87, 88, 97, 113].includes(n) &&
      (col === gold || col === ice || col === white)
    ) {
      const tex = speck(col);
      c.drawImage(tex, x - r * 2.7, y - r * 2.7, r * 5.4, r * 5.4);
      return;
    }
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, T);
    c.fill();
  };
  const ring = (x, y, a, b = a, col = dim, w = 2, start = 0, end = T) => {
    c.beginPath();
    c.ellipse(x, y, a, b, 0, start, end);
    c.lineWidth = w;
    c.strokeStyle = col;
    c.stroke();
  };
  const halo = (x, y, r, col = gold, k = 0.5) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col + '00');
    alpha(k, () => dot(x, y, r, g));
  };
  const flash = (x, y, r, col = gold) => {
    halo(x, y, 5 * r, col, 0.28);
    halo(x, y, 2.2 * r, col, 0.7);
    dot(x, y, r, col);
    halo(x, y, r, white, 0.95);
  };
  const star = (x, y, r, col = white) => {
    flash(x, y, r, col);
    alpha(0.5, () => {
      line(x - 4 * r, y, x + 4 * r, y, col, 1.5);
      line(x, y - 5 * r, x, y + 5 * r, col, 1.5);
    });
  };
  const ball = (x, y, r, col = ice) => {
    if (r >= 12 && [23, 25, 28, 34, 40, 46, 70, 71, 73].includes(n)) {
      if (n !== 28 && n !== 34) halo(x, y, 2 * r, col, 0.31);
      obj(col === gold ? 'cobre' : col === ice ? 'vidro' : 'aco', x, y, r * 2, r * 2);
      return;
    }
    let g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, 0, x, y, r);
    g.addColorStop(0, white);
    g.addColorStop(0.36, col);
    g.addColorStop(1, '#091329');
    dot(x, y, r, g);
  };
  const image = (name, x = 480, y = 270, w = 960, h = 540, mode = 'source-over') => {
    const a = photo(name);
    if (!a.complete || !a.naturalWidth) {
      ready = false;
      return;
    }
    c.save();
    c.globalCompositeOperation = mode;
    let z = Math.max(w / a.naturalWidth, h / a.naturalHeight);
    c.beginPath();
    c.rect(x - w / 2, y - h / 2, w, h);
    c.clip();
    c.drawImage(
      a,
      x - (a.naturalWidth * z) / 2,
      y - (a.naturalHeight * z) / 2,
      a.naturalWidth * z,
      a.naturalHeight * z,
    );
    c.restore();
  };
  const clip = (x, y, w, h, fn) => {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    fn();
    c.restore();
  };
  const label = (s, x, y, col = white, size = 27) => {
    if (cv.dataset.split === 'yes') return;
    c.save();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    size = Math.max(39, size);
    c.font = '550 ' + size + 'px "Figtree Variable",Arial';
    c.shadowColor = '#010513';
    c.shadowBlur = 6;
    c.fillStyle = col;
    const margin = c.measureText(s).width / 2 + 20;
    c.fillText(s, max(margin, min(960 - margin, x)), max(34, min(506, y)));
    c.restore();
  };
  const planet = (name, x, y, r, rot = -0.15, light = -0.72) => {
    if (name === 'terra') halo(x, y, r * 1.15, '#247de0', 0.84);
    if (name === 'sol') halo(x, y, r * 1.6, gold, 0.7);
    if (!globe(c, name, x, y, r, rot, light)) {
      ready = false;
      ball(x, y, r);
    }
    if (name === 'terra') {
      ring(x, y, r, r, '#9adcff80', 1.4, 2.6, 5.12);
    }
  };
  const field = (x, y, rx, ry, m, col = white, s = 2) => {
    many(m, () => {
      let a = T * rand(),
        b = sqrt(rand());
      dot(x + rx * b * cos(a), y + ry * b * sin(a), s * (0.35 + rand()), col);
    });
  };
  const wave = (x, y, w, h, freq, col = ice, phase = 0) =>
    path(
      Array.from({ length: 321 }, (_, i) => [x + (i * w) / 320, y + h * sin(phase + (i * PI * freq) / 320)]),
      col,
      4,
    );
  const track = (x, y, a = 0, r = 36) => {
    obj('relogio', x, y, 2.19 * r, 2.19 * r);
    line(x, y, x + 0.68 * r * sin(a), y - 0.68 * r * cos(a), gold, 6);
    dot(x, y, 5);
  };
  const clock = (x, y, r, a) => {
    dot(x, y, r, ink);
    track(x, y, a, r);
  };
  const sat = (x, y, k = 0.85) => group(x, y, -0.33, () => obj('sonda', 0, 0, 237 * k));
  const disk = (x, y, r, ang = 0) =>
    group(x, y, ang, () => {
      image('espiral', 0, 0, 2 * r, 2 * r, 'screen');
    });
  const stripe = (y, shift = 0) => {
    let g = c.createLinearGradient(84, 0, 876, 0);
    ['#5c47ea', '#36aaff', '#35d7bd', '#afe765', '#ffba37', '#ff462c'].forEach((v, i) =>
      g.addColorStop(i / 5, v),
    );
    box(84, y - 49, 792, 98, g, 8);
    [184, 268, 406, 423, 592, 647, 744].forEach((x) =>
      box((n === 67 ? x - 39 + (shift * (x + 200)) / 1100 : x + shift) - 4, y - 49, 8, 98, ink),
    );
  };
  const car = (x, y, col = gold) => {
    const w = n === 3 ? 110 : n === 4 ? 178 : n === 57 ? 108 : n === 43 ? 120 : 114;
    const h = 0.343 * w;
    shadow(c, x, y + 11, w * 0.61, 10);
    obj(col === gold ? 'laranja' : 'azul', x, y + 12 - h / 2, w, h);
    halo(x + w * 0.46, y + 10 - h * 0.45, 18, '#ffe7ae', 0.69);
  };
  const road = (y) => {
    if ([41, 42, 43].includes(n)) return;
    const g = c.createLinearGradient(0, y - 31, 0, y + 65);
    g.addColorStop(0, '#070f1d00');
    g.addColorStop(0.35, '#060c1ccb');
    g.addColorStop(1, '#0a121e00');
    box(0, y - 31, 960, 96, g);
    line(0, y, 960, y, '#d3dded80', 1.5);
    many(16, (i) => line(12 + i * 60, y + 22, 42 + i * 60, y + 22, '#ffd7a09a', 3));
  };
  const gas = (x, y, w, h, m, col = ice) => {
    box(x - w / 2, y - h / 2, w, h, '#31487077', 9);
    field(x, y, w * 0.46, h * 0.47, m, col, 4);
  };
  const jet = (x, y, r) => {
    const im = photo('queda');
    if (!im.naturalWidth) {
      ready = false;
      return;
    }
    const k = r / 134;
    c.save();
    c.globalCompositeOperation = 'screen';
    c.drawImage(im, x - 480 * k, y - 270 * k, 960 * k, 540 * k);
    c.restore();
  };
  const ghost = (fn) => {
    c.save();
    c.setLineDash([10, 12]);
    fn();
    c.restore();
  };
  const grip = (x, y) => {
    box(x - 42, y - 24, 84, 48, '#092039', 24);
    many(3, (i) => line(x - 14 + i * 14, y - 10, x - 14 + i * 14, y + 10, white, 5));
  };
  const person = (x, y, col, height = 142) => {
    shadow(c, x, y, 42, 7);
    group(x, y, 0, () => {
      if (x > 480) c.scale(-1, 1);
      obj('pessoa', 0, -height / 2, 0.27 * height, height);
    });
  };
  const hand = (px, py, dir) =>
    group(px, py, 0, () => {
      c.scale(dir, 1);
      obj('mao', -103, 0, 210);
    });
  const dial = (x, y, turn) => {
    obj('relogio', x, y, 133, 133);
    line(x, y, x + 40 * sin(turn), y - 40 * cos(turn), gold, 7);
    dot(x, y, 6);
  };
  let x, y, a, b, r, h, k, u, v;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.save();
  function band(text, y = 493, col = white) {
    if (cv.dataset.split === 'yes') return;
    c.save();
    c.font = '550 39px "Figtree Variable",Arial';
    const w = min(944, c.measureText(text).width + 48);
    box(480 - w / 2, y - 31, w, 62, '#02091be0', 19);
    label(text, 480, y, col);
    c.restore();
  }
  const airplane = (x, y) =>
    group(x, y, 0, () => {
      path(
        [
          [-26, -6],
          [-6, -6],
          [-18, -27],
          [-8, -27],
          [9, -6],
          [28, -3],
          [28, 3],
          [9, 6],
          [-8, 27],
          [-18, 27],
          [-6, 6],
          [-26, 6],
        ],
        gold,
        2,
        white,
      );
    });
  switch (n) {
    case 1:
      planet('terra', 480, 282, 243, -0.76 + t, -0.79);
      x = 2 * PI * (-0.12 - (-0.76 + t));
      if (cos(x) > 0.05) {
        u = 480 + 228 * sin(x);
        v = 370;
        ring(u, v, 13, 13, gold, 3);
        dot(u, v, 4);
        line(u + 9, v - 9, 775, 198, white);
        label('Brasil', 817, 185);
      }
      break;
    case 2:
      if (cv.dataset.split === 'yes') {
        // Cada metade enquadra uma trajetória completa no mesmo instante da queda.
        c.save();
        c.translate(t === 0 ? -330 : 46, -65);
        c.scale(1.24, 1.24);
        ready = train(c, t, 0.9, label);
        c.restore();
      } else ready = train(c, t, Number(cv.dataset.drop ?? 1), label);
      break;
    case 3:
    case 4:
      [0, 1].forEach((j) => {
        y = 182 + j * 212;
        road(y + 15);
        if (n === 3)
          many(5, (i) =>
            alpha(0.32 + i * 0.16, () => car(107 + i * (j ? 62 + 115 * t : 121), y, j ? gold : ice)),
          );
        else {
          let d = 161 * (j ? (1 + t) ** 2 : 1);
          line(111, y - 4, 111 + d, y - 4, dim, 9);
          line(111, y - 23, 111 + d, y - 23, dim, 9);
          car(111 + d, y, j ? gold : ice);
          line(110, y - 69, 110, y + 10, white, 3);
        }
      });
      if (n === 3) {
        const beat = min(4, Math.floor(t * 5));
        many(beat + 1, (i) => {
          [182, 394].forEach((y, j) => {
            let x = 107 + i * (j ? 62 + 115 * t : 121);
            flash(x, y + 31, i === beat ? 11 : 6, j ? gold : ice);
          });
        });
      } else if (pin) {
        line(pin, 300, pin, 426, white, 6);
        label('Palpite', pin, 265);
      }
      x = n === 3 ? 591 : 272;
      ghost(() => line(x, 80, x, 452, white, 4));
      if (n === 3 && abs(t - 0.513) < 0.025) {
        flash(x, 182, 20);
        flash(x, 394, 20);
        label('Juntos', 480, 485, gold);
      }
      break;
    case 5:
      if (take === 0) {
        a = T * t;
        ring(428, 270, 204, 204, dim, 4);
        planet('terra', 428, 270, 89);
        planet('lua', 428 + 204 * cos(a), 270 + 204 * sin(a), 32, -0.01, -1.45);
        arrow(187, 270, 48, 270);
        planet('lua', 811, 270, 83, -0.01, PI - a);
        label('Quintal', 811, 408);
        break;
      }
      a = T * t;
      planet('lua', 480, 250, 184, -0.01, PI - a);
      label(
        t < 0.04 || t > 0.96 ? 'Lua nova' : t < 0.46 ? 'Crescente' : t < 0.54 ? 'Lua cheia' : 'Minguante',
        480,
        478,
      );
      ring(153, 258, 94, 94, dim, 3);
      planet('terra', 153, 258, 38);
      planet('lua', 153 + 94 * cos(a), 258 + 94 * sin(a), 24, -0.01, -1.45);
      label('De cima', 153, 413);
      arrow(235, 106, 76, 106);
      break;
    case 6:
      x = t >= 0.33 && t <= 0.36 ? 456 : 644 - t * 545;
      obj('torre', 784, 241, 133, 401);
      flash(784, 44, 6, red);
      if (abs(t - 0.345) < 0.016) {
        box(x, 44, 784 - x, 328, '#ffd18649');
        path(
          [
            [x, 372],
            [x, 44],
            [784, 44],
            [784, 372],
          ],
          white,
          3,
        );
      } else {
        c.setLineDash([8, 8]);
        path(
          [
            [x, 372],
            [x, 44],
            [x + 328, 44],
            [x + 328, 372],
          ],
          '#ffffff75',
          2,
        );
        c.setLineDash([]);
      }
      line(x, 372, 784, 372, white);
      line(x, 372, 784, 44, gold, 5);
      ring(x, 372, 85, 85, gold, 4, -Math.atan2(328, 784 - x), 0);
      person(x, 440, white, 77);
      label('Seu olhar', x, 486);
      if (x === 456) {
        flash(x, 372, 16);
        line(x, 372, 784, 44, white, 7);
      }
      break;
    case 7:
      planet('jupiter', 480, 270, 224, 0.12, -0.19);
      clip(256, 226, 448, 88, () =>
        many(1 + Math.round(t * 10), (i) => planet('terra', 277 + i * 42, 270, 21)),
      );
      if (t < 0.95) ghost(() => ring(277 + 42 * (1 + Math.round(t * 10)), 270, 21, 21, white, 3));
      line(704, 207, 704, 333, gold, 4);
      band(
        1 + Math.round(t * 10) + (t < 0.05 ? ' Terra' : ' Terras') + (t === 1 ? ' · aproximadamente' : ''),
        454,
      );
      break;
    case 8:
      if ((movie && t < 0.5) || (!movie && take !== 1)) {
        x = 245 + 550 * clamp(movie ? (t - 0.245) * 4 : t);
        r = 37 + (x - 245) * 0.3;
        box(56, 134, 113, 272, '#95b3c9', 27);
        box(62, 140, 101, 260, '#101d2c', 24);
        path(
          [
            [158, 236],
            [x, 270 - r],
            [x, 270 + r],
            [158, 304],
          ],
          '#ffe9b755',
          2,
          '#ffd7932e',
        );
        flash(158, 270, 13);
        if (x > 385) {
          ghost(() => line(245, 233, 245, 307, white, 13));
          label('Antes', 245, 177, white);
        }
        metal(x - 9, 39, 18, 462);
        halo(x, 270, r, gold, 1 - 0.56 * t);
        line(x, 270 - r, x, 270 + r, '#ffe0aa', 13);
        band('Lanterna do celular', 475);
        break;
      }
      planet('sol', 56, 270, 91);
      x = 360 + 474 * t;
      many(19, (i) => {
        let d = (i - 9) * 0.041;
        line(147, 270 + d * 91, x, 270 + d * (x - 56), '#f0ba6766', 2);
        if (abs(d * (x - 56)) < 75) flash(x - 7, 270 + d * (x - 56), 4);
      });
      metal(x, 188, 27, 164);
      halo(x, 270, 135, gold, 0.8 - 0.61 * t);
      grip(x, 368);
      break;
    case 9:
    case 10:
    case 11:
      a = n === 9 ? t : 1 - abs(2 * t - 1);
      if (n === 9) alpha(0.14, () => planet('sol', -78, 268, 245));
      else planet('terra', -55, 270, 218, -0.15 + t * 0.074);
      if (n === 11) {
        group(818, 267, 0.18 * sin(t * T), () => sat(0, 0, 0.96));
        halo(813, 269, 112, ice, 0.095);
      } else planet(n === 9 ? 'terra' : 'lua', 831, 270, n === 9 ? 92 : 56);
      y = n !== 9 && t > 0.5 ? 291 : 249;
      u = 166 + (n === 10 ? 609 : 565) * a;
      line(167, y, n === 10 ? 775 : 731, y, '#acdfff55');
      line(y === 291 ? (n === 10 ? 775 : 731) : 167, y, u, y, y === 291 ? ice : gold, 4);
      star(u, y, 11, y === 291 ? ice : gold);
      if (n === 10) {
        clock(243, 400, 68, T * t);
        label(t <= 0.5 ? 'Ida · até 1,28 s' : 'Volta · total ≈ 2,56 s', 566, 410, t <= 0.5 ? gold : ice);
      }
      ring(u, y, 29, 29, white, 1);
      label(
        n === 9 ? (t < 1 ? 'Luz a caminho' : 'Chegou o último raio') : t <= 0.5 ? 'Ida' : 'Volta',
        480,
        162,
      );
      if (n === 9) {
        if (t < 1) {
          line(230, 460, 670, 460, dim, 3);
          line(399, 456, 617, 456, '#050812', 12);
          line(399, 456, 617, 456, '#374b6e', 5);
          person(399, 457, white, 103);
          line(230, 344, 399, 457, '#ffe49985', 3);
        }
        ghost(() => line(731, 249, 795, 362, ice, 3));
        dot(795, 424, 62, '#091726');
        ring(795, 424, 62, 62, ice, 3);
        if (t < 1) planet('sol', 795, 424, 32);
        else dot(831, 270, 94, '#000b');
        label('Da Terra', 796, 510);
      } else if (t > 0.5) ghost(() => line(167, 249, n === 10 ? 775 : 731, 249, gold, 5));
      break;
    case 12: {
      // Ressalto de luz sobre as voltas de um fio helicoidal.
      const heat = 0.19 + 0.81 * t ** 1.8;
      const spectrum = c.createLinearGradient(262, 0, 698, 0);
      spectrum.addColorStop(0, '#aa170a');
      spectrum.addColorStop(0.51, '#ff982b');
      spectrum.addColorStop(1, white);
      box(262, 411, 436, 12, spectrum, 6);
      line(262 + 436 * t, 393, 262 + 436 * t, 442, white, 6);
      halo(482, 245, 430, '#ff8932', heat * 0.65);
      const coil = (a) => [292 + 376 * a + 6 * sin(T * 19 * a), 245 + 46 * sin(T * 19 * a), cos(T * 19 * a)];
      for (let i = 0; i < 456; i++) {
        const [x, y, z] = coil(i / 456),
          [u, v] = coil((i + 1) / 456);
        const col = 'hsl(' + (10 + t * 35) + ' 96% ' + (19 + 10 * z + heat * 68) + '%)';
        line(x, y, u, v, col, 3.4 + z * 1.2);
        if (i % 12 === 0) halo(x, y, 19 + heat * 50, '#ffb344', 0.64 * heat);
      }
      break;
    }
    case 13:
    case 14:
    case 48:
      a = n === 13 ? 1 - t : n === 48 ? t : 0;
      if (n === 48) {
        image('azul', 255, 248, 278, 278, 'screen');
        image('gigante', 695, 248, 169, 169, 'screen');
        [0, 1].forEach((i) => {
          let x = 129 + i * 487;
          label(i ? 'Consome devagar' : 'Consome rápido', x + 110, 71, i ? gold : ice);
          box(x - 29, 465, 293, 16, dim, 7);
          box(x - 29, 465, max(0.1, i ? 137 - 46 * t : 293 - 416 * t), 16, i ? gold : ice, 7);
          dot(x + 110, 371, 78, ink);
          ring(x + 110, 371, 78, 78, white, 3);
          field(
            x + 110,
            371,
            71,
            71,
            Math.round(i ? 100 - 34 * t : max(0, 211 - 300 * t)),
            i ? gold : ice,
            5,
          );
        });
      } else if (n === 13) {
        image('azul', 285, 263, 410, 410, 'screen');
        alpha(a, () => image('gigante', 285, 263, 410, 410));
        halo(285, 263, 246, a > 0.5 ? gold : ice, 0.15);
        image('sol', 715, 263, 408, 408, 'screen');
        label('Referência', 715, 490);
      } else {
        image('sol', 246, 268, 147, 147, 'screen');
        r = 147 + 287 * t;
        image('sol', 677, 268, r, r, 'screen');
      }
      if (n === 14) {
        c.save();
        c.beginPath();
        c.arc(677, 268, r / 2, 0, T);
        c.clip();
        for (let j = -1; j <= 1; j++)
          for (let k = -1; k <= 1; k++) ring(677 + j * 147, 268 + k * 147, 73, 73, '#fff9', 3);
        c.restore();
        band('Mesma cor · mais superfície', 494);
      }
      if (n === 14) ghost(() => ring(677, 268, 73, 73, white, 4));
      break;
    case 15:
    case 67:
      if (n === 15 && t > 0.95) t = 1;
      stripe(159, 0);
      if (n === 67) stripe(378, t * 144);
      else {
        [184, 268, 406, 423, 592, 647, 744].slice(2, 4).forEach((p) => {
          box(p - 4 - (1 - t) * 207, 328, 8, 91, gold);
          if (t > 0.96) line(p, 220, p, 313, white, 2);
        });
        if (t > 0.96) {
          box(0, 98, 369, 131, '#000b');
          box(461, 98, 499, 131, '#000b');
          band('Você encontrou sódio na luz do Sol', 471, gold);
        } else label('Sódio', 480, 463, gold);
      }
      if (n === 67) {
        for (const p of [406, 423])
          line(p - 39, 208, p - 39 + ((p + 200) * 144 * t) / 1100, 329, t < 0.03 ? gold : white, 4);
        if (t < 0.03) flash(375, 268, 12, gold);
      } else {
        line(432, 156, 643, 270, white, 3);
        dot(732, 271, 98, ink);
        ring(732, 271, 98, 98, white, 5);
        box(666, 208, 132, 126, gold, 9);
        [702, 754].forEach((p) => {
          box(p - 10, 208, 20, 80, ink);
          box(p - 10 - 69 * (1 - t), 297, 20, 36, white);
        });
      }
      break;
    case 16:
      wave(110, 154, 740, 68, 8, ice);
      wave(110, 154, 740, 68, 8, gold, t * PI);
      wave(110, 369, 740, 94 * cos((t * PI) / 2), 8, white, (t * PI) / 2);
      [ice, gold].forEach((col, i) => {
        obj('som', 62, 110 + i * 100, 88);
        halo(62, 110 + i * 100, 60, col, 0.32);
      });
      obj('microfone', 887, 368, 77);
      ring(887, 368, 54, 54, gold, 4);
      if (t > 0.95) label('Silêncio', 480, 451, gold);
      break;
    case 17:
      x = 477 + t * 328;
      many(2, (i) => {
        let y = 243 + i * 54;
        if (second && i === 1) {
          metal(127, y - 12, 48, 26);
          return;
        }
        flash(151, y, 5);
        many(18, (j) => {
          if (35 + 44 * j < x - 151) ring(151, y, 35 + 44 * j, 35 + 44 * j, '#74d5ff99', 1.9, -1.24, 1.24);
        });
      });
      box(x - 6, 40, 121, 460, '#142e47');
      many(460, (i) => {
        let g = second ? 0.25 : (1 + cos(((i - 230) * T) / (39 + 48 * t))) / 2;
        alpha(g, () => box(x - 6, i + 40, 121, 1.1, ice));
      });
      if (cv.dataset.aperture === 'yes') {
        ring(x + 55, 270 + (39 + 48 * t) / 2, 14, 14, gold, 4);
        break;
      }
      ghost(() => line(466, 309, 907, 309, white, 3));
      flash(x + 57, 309 + 48 * t, 12, gold);
      line(x + 57, 309, x + 57, 309 + 48 * t, gold, 4);
      break;
    case 18:
      k = 1 + Math.round(t * 5);
      many(13, (i) =>
        alpha(i === 12 ? 1 : 0.15, () =>
          wave(96, 270, 768, 140 * cos((i / 12) * PI), k, i === 12 ? gold : ice),
        ),
      );
      many(k + 1, (i) => flash(96 + (768 * i) / k, 270, 7));
      [96, 864].forEach((x) => {
        metal(x - 14, 213, 28, 114);
        flash(x, 270, 10);
      });
      band('Pontos fixos em dourado', 473);
      break;
    case 19:
      x = take === 0 ? 165 + 630 * t : 473 + 221 * t;
      shadow(c, x, 376, 154, 23);
      obj('ambulancia', x - 5, 319, 228);
      halo(x, 270, 72, '#ff3b18', 0.75);
      many(7, (i) => ring(x - 37 * i * t, 270, 24 + i * 58, 24 + i * 58, i % 2 ? ice : dim, 2));
      flash(x, 270, 15);
      if (take === 0) {
        person(480, 513, white, 92);
        break;
      }
      if (t > 0.05) arrow(473 + 221 * t, 193, 473 + 296 * t, 193);
      [78, 882].forEach((x) => {
        person(x, 373, white, 124);
        many(7, (i) => {
          if (abs(abs(x - (473 + 221 * t - 37 * i * t)) - 24 - i * 58) < 17) ring(x, 270, 38, 38, gold, 6);
        });
      });
      break;
    case 20:
      if (movie) {
        [0, 1].forEach((i) => {
          let y = 166 + 181 * i,
            x = 173 + 599 * t;
          sat(115 + 257 * t * (1 - i), y, 0.49);
          line(173, y, x, y, gold, 5);
          flash(x, y, 16);
          label(i ? 'Nave' : 'Solo', 819, y - 58);
        });
        band(opening ? 'Duas medidas no vácuo' : 'A luz tem a mesma velocidade', 470, gold);
        break;
      }
      x = 162 + 511 * t;
      sat(x, 270, 0.8);
      line(x + 76, 270, 845, 270, gold, 4);
      star(845, 270, 11);
      ring(150, 270, 695, 695, ice, 2);
      if (second) {
        box(0, 0, 960, 540, ink);
        sat(480, 270, 0.85);
        ring(480, 270, 206, 206, ice, 4);
        [274, 686].forEach((x) => star(x, 270, 14));
        label('Da nave', 480, 503);
      }
      break;
    case 21:
    case 51:
      if (n === 51 && second) {
        // Duas posições ilustrativas para o mesmo ponto no mapa.
        if (!surface(c, 0, 0, -210, 960, 960)) ready = false;
        box(0, 0, 960, 540, '#03112665');
        const px = 310 + t * 376,
          py = 360 - t * 179;
        line(310, 360, px, py, gold, 3);
        ring(px, py, 56, 56, gold, 3);
        halo(px, py, 55, gold, 0.42);
        dot(px, py, 12, gold);
        dot(310, 360, 14, ice);
        ring(310, 360, 25, 25, white, 3);
        label('Você', 310, 425);
        if (t > 0.1) ghost(() => ring(310, 360, 45, 45, ice, 3));
        label(t < 0.02 ? 'Posição corrigida' : 'Posição calculada', min(px, 579), py - 82, gold);
        break;
      }
      if (n === 51) {
        planet('terra', -70, 594, 450);
        sat(490 + 270 * t, 306 - 199 * t, 0.69);
      } else {
        sat(476, 139, 0.8);
        ring(480, 238, 393, 133, dim, 2);
      }
      a = n === 21 ? 0.6 : 1 + t * 0.2;
      if (n === 21) {
        if (t < 0.08 || t > 0.92) ghost(() => line(480, 167, 480, 413, gold, 4));
        const gap = 104 + 149 * sin(PI * t);
        clock(480 - gap, 299, 89, 4.8 * t);
        clock(480 + gap, 299, 89, 4.8 * t * a);
        label('Solo', 480 - gap, 436);
        label('Nave', 480 + gap, 436);
        if (t > 0.97) ring(480 + gap, 299, 96, 96, gold, 6);
        break;
      }
      clock(251, 299, 89, 4.8);
      clock(712, 299, 89, 4.8 * a);
      label('Solo', 251, 436);
      label(n === 21 ? 'Nave' : 'Satélite', 712, 436);
      break;
    case 22:
      x = t * 960;
      image('/atlas/orion-visivel');
      clip(0, 0, x, 540, () => image('/atlas/orion-infravermelho'));
      if (cv.dataset.split === 'yes') break;
      line(x, 0, x, 540, white, 3);
      dot(x, 270, 24, white);
      label('↔', x, 268, ink, 29);
      if (x > 300) label('Infravermelho', x / 2, 52);
      if (x < 700) label('Luz visível', x + (960 - x) / 2, 52);

      break;
    case 23:
      metal(74, 384, 812, 97);
      if (take === 1) {
        halo(233, 174, 195, t > 0.64 ? '#b981ff' : red, 0.69);
        many(4, (i) => line(332, 119 + i * 31, 478, 380, '#ffd7aa99', 5));
      }
      wave(101, 174, 240, 27, 6 + t * 13, 'hsl(' + (355 - t * 95) + ' 93% 68%)');
      line(357, 187, 478, 380, '#ffc06e', 3);
      flash(478, 380, 12);
      if (t > 0.64) {
        x = 490 + 270 * clamp((t - 0.64) / 0.23);
        y = 370 - 229 * clamp((t - 0.64) / 0.23);
        line(478, 380, x, y, ice);
        halo(x, y, 65, ice);
        ball(x, y, 30);
      }
      break;
    case 24:
      metal(101, 61, 32, 417, true);
      metal(826, 61, 32, 417);
      halo(121, 270, 220, gold, 0.22);
      halo(819, 270, 220, ice, 0.18);
      many(6, (i) => arrow(174, 103 + i * 66, 783, 103 + i * 66, '#90b1cc'));
      band('A carga é empurrada para a direita', 482);
      x = 184 + 537 * t;
      flash(x, 267, 25);
      label('+', x, 266, ink, 30);
      arrow(x + 39, 268, x + 176, 268);
      grip(x, 325);
      break;
    case 25:
      many(65, (i) => {
        x = 232 + (i % 13) * 53;
        y = 105 + Math.floor(i / 13) * 83;
        ring(x, y, 6, 6, dim, 1);
        dot(x, y, 2, dim);
      });
      r = 158 / (0.001 + t);
      a = 1.78 * (0.001 + t);
      c.save();
      c.translate(0, -132);
      if (take !== 0) ghost(() => ring(195, 402 + r, r, r, ice, 4, -PI / 2, -PI / 2 + a));
      if (take === 0) {
        c.translate(0, 804);
        c.scale(1, -1);
      }
      line(0, 402, 195, 402, gold, 4);
      ring(195, 402 - r, r, r, gold, 5, PI / 2 - a, PI / 2);
      ball(195 + r * sin(a), 402 - r + r * cos(a), 15);
      ghost(() => line(195, 402, 790, 402, dim, 5));
      c.restore();
      if (take === 0) {
        ghost(() => ring(195, 270 - r, r, r, ice, 4, PI / 2 - a, PI / 2));
        band('Polos invertidos');
      }
      break;
    case 26:
    case 30: {
      const speed = n === 26 ? (take === 2 ? 1.46 : 0.32 + 0.68 * t) : 1.04 + 0.45 * t;
      const orbit = launch(speed);
      const trajectory = orbit.map(([u, v]) => [441 + u * 209, 270 + v * 209]);
      const end = Math.min(trajectory.length - 1, Math.round(600 * Number(cv.dataset.fly ?? 1)));
      const clipEnd = trajectory.findIndex(([u, v]) => u > 895 || u < 65 || v < 49 || v > 490);
      const pos = clipEnd < 0 ? end : Math.min(end, clipEnd);
      planet('terra', 441, 270, 130, -0.15 + Number(cv.dataset.fly ?? 1) * 0.06);
      c.setLineDash([4, 9]);
      path(trajectory, '#9bd0ff9c', 2);
      c.setLineDash([]);
      path(trajectory.slice(0, end + 1), gold, 3);
      flash(441, 61, 8, ice);
      if (n === 26 && take !== 2) ghost(() => line(441, 61, 868, 61, white, 4));
      if (n === 30 && end < 12) flash(421, 61, 21, gold);
      if (n === 26) {
        if (take === 2) label('Escape', 750, 431);
        if (cv.dataset.sketch) ghost(() => line(441, 61, +cv.dataset.sketch, 61, gold, 6));
        if (!movie) arrow(441, 61, 516 + 155 * t, 61, white);
      } else {
        let j = clipEnd < 0 ? Math.floor(trajectory.length / 2) : clipEnd;
        let [X, Y] = trajectory[j];
        ring(X, Y, 23, 23, gold, 4);
        label(speed >= Math.SQRT2 ? 'Escape' : 'Órbita ligada', 717, 449);
      }
      [x, y] = trajectory[pos];
      if (clipEnd >= 0 && end >= clipEnd) arrow(x - 60, y, x, y, gold);
      else group(x, y, Math.atan2(y - 270, x - 441) + PI / 2, () => sat(0, 0, movie ? 0.59 : 0.47));
      if (end === trajectory.length - 1 && end < 600) flash(x, y, 13, gold);
      break;
    }
    case 27:
      road(481);
      car(782, 465);
      if (t < 0.5) {
        clock(174, 140, 81, 4.3);
        label('Duração', 447, 135);
      } else {
        line(104, 170, 800, 170, white, 6);
        many(16, (i) => line(104 + i * 46, 170, 104 + i * 46, 148, white, 4));
        label('Percurso', 460, 88);
      }
      many(4, (i) => alpha(0.35, () => car(454 - i * (38 + t * 64), 465, ice)));
      break;
    case 28:
      [0, 1].forEach((j) => {
        x = 245 + j * 460;
        h = j ? 340 : 228;
        a = 0.51 * cos(T * t * sqrt(340 / h));
        metal(x - 112, 66, 224, 22);
        obj('aco', x, 88, 32);
        ring(x, 88, h, h, dim, 2, PI / 2 - 0.51, PI / 2 + 0.51);
        line(x, 88, x + h * sin(a), 88 + h * cos(a), white);
        if (abs(a - 0.51) < 0.03 && t > 0.5) flash(x, 88, 22);
        ball(x + h * sin(a), 88 + h * cos(a), 31, j ? gold : ice);
      });
      break;
    case 29:
      planet('terra', 480, 1005, 610);
      x = 480;
      y = 398 - t * 200;
      metal(x - 88, y, 176, 23);
      person(x, y - 6, ice);
      dial(733, 261, 1.3 - 2.1 * t);
      grip(x + 119, y);
      ghost(() => line(390, 398, 570, 398, dim, 4));
      band('Mesma pessoa · mesma massa', 68);
      break;
    case 31:
      planet('sol', 480, 270, 49);
      line(535, 270, 747, 270, white, 3);
      [106, 209].forEach((r, i) => {
        a = t * T * (209 / r) ** 1.5;
        ring(480, 270, r, r, dim);
        if (cv.dataset.expect === (i ? 'outer' : 'inner')) ring(480, 270, r, r, gold, 3);
        if (cos(a) > 0.98) flash(480 + r, 270, 32, gold);
        const laps = Math.floor(a / T + 1e-6);
        label(i ? 'Terra' : 'Interno', 826, 134 + 194 * i, i ? ice : gold);
        many(laps, (j) => flash(791 + j * 60, 192 + 194 * i, 11, i ? ice : gold));
        planet(i ? 'terra' : 'lua', 480 + r * cos(a), 270 + r * sin(a), i ? 23 : 16);
      });

      break;
    case 32:
      many(32, (i) => {
        const mean = PI + (i * T) / 32;
        let eccentric = mean;
        for (let j = 0; j < 32; j++) eccentric = mean + 0.8 * sin(eccentric);
        dot(480 + 340 * cos(eccentric), 270 + 204 * sin(eccentric), 4, i / 32 <= t ? gold : dim);
      });
      a = PI + t * T;
      many(20, () => (a = PI + t * T + 0.8 * sin(a)));
      x = 480 + 340 * cos(a);
      y = 270 + 204 * sin(a);
      ring(480, 270, 340, 204, dim);

      if (abs(t - 0.5) < 0.14) {
        dot(194, 276, 108, ink);
        ring(194, 276, 108, 108, gold, 4);
        clip(106, 215, 176, 121, () => {
          planet('sol', 152, 279, 51);
          flash(152 + (x - 752) * 1.2, 279 + (y - 270) * 0.41, 10);
        });
      }
      planet('sol', 752, 270, 42, 0.28 * t);
      halo(752, 270, 145, gold, 0.32);
      group(x, y, Math.atan2(y - 270, x - 752), () => {
        const length = 105 + 170 / (1 + Math.hypot(x - 752, y - 270) / 216);
        const tail = c.createLinearGradient(0, 0, length, 0);
        tail.addColorStop(0, '#e5f6ffb0');
        tail.addColorStop(0.17, '#75ceff52');
        tail.addColorStop(1, '#70ddff00');
        path(
          [
            [0, -4],
            [length, -29],
            [length, 29],
            [0, 4],
          ],
          ice,
          0,
          tail,
        );
        many(215, () => {
          const depth = rand(),
            d = rand() ** 2 * length;
          const drift = (rand() - 0.5) * d * 0.26;
          dot(d, drift, 0.65 + depth * 1.4, '#bde5ff84');
        });
        halo(0, 0, 30, ice);
        star(0, 0, 9);
      });
      many(18, (i) => {
        let q = PI + (i * T) / 18,
          e = q;
        many(28, () => (e = q + 0.8 * sin(e)));
        dot(480 + 340 * cos(e), 270 + 204 * sin(e), 7, i / 18 <= t ? gold : dim);
      });
      break;
    case 33:
      group(394, 270, -0.55 + 1.1 * t, () => {
        c.save();
        c.scale(1.55, 0.98);
        const g = c.createRadialGradient(0, 0, 68, 0, 0, 156);
        g.addColorStop(0, '#6fdaff20');
        g.addColorStop(0.73, '#105cdf86');
        g.addColorStop(0.96, '#149ff8b7');
        g.addColorStop(1, '#aff7ff');
        dot(0, 0, 156, g);
        c.restore();
        planet('terra', 0, 0, 145);
        planet('lua', 419, 0, 46);
        arrow(-202, 0, -296, 0);
        arrow(202, 0, 296, 0);
      });
      if (take >= 0) {
        const sign = take === 0 ? 1 : -1;
        group(394, 270, -0.55 + 1.1 * t, () => flash(150 * sign, 0, 19));
        band(take === 0 ? 'Lado voltado para a Lua' : 'Costa oposta', 492);
      }
      group(394, 270, t * T, () => {
        box(130, -16, 30, 32, white);
        dot(158, 0, 9, gold);
        box(-160, -16, 30, 32, white);
        dot(-158, 0, 9, ice);
        if (abs(cos(t * T + 0.55 - 1.1 * t)) > 0.94) flash(154, 0, 20);
      });
      break;
    case 34:
      line(480, 270, 763, 180 - 121 * t, gold, 3);
      flash(763, 180 - 121 * t, 16);
      band('Desvio ampliado', 478);
      line(480, 0, 480, 270, white);
      group(480, 270, 0.12 + 0.43 * t * t, () => {
        line(-220, 0, 220, 0, white, 7);
        ball(-220, 0, 26);
        ball(220, 0, 26);
      });
      ball(92 + t * 172, 83, 70, gold);
      ball(868 - t * 172, 457, 70, gold);
      ghost(() => line(260, 270, 700, 270, dim, 4));
      dot(756, 132, 92, ink);
      ring(756, 132, 92, 92, dim, 4);
      line(684, 132, 828, 132, dim, 4);
      ghost(() => group(756, 132, 0.12, () => line(-76, 0, 76, 0, white, 4)));
      group(756, 132, 0.12 + 0.43 * t * t, () => line(-76, 0, 76, 0, gold, 8));
      break;
    case 35:
      planet('terra', 244, 270, 207, -0.177, 0.24);
      image('mapa-terra', 703, 270, 434, 280);
      box(486, 130, 434, 280, '#02081766');
      [0, 1].forEach((i) => {
        const at = (q) =>
          i
            ? [523 + 359 * q, 297 - 87 * sin(PI * q)]
            : [244 + 340 * (q - 0.5), 270 - 96 * sqrt(1 - ((340 * (q - 0.5)) / 207) ** 2)];
        path(
          Array.from({ length: 81 }, (_, k) => at(k / 80)),
          gold,
          5,
        );
        airplane(...at(t));
      });
      band('Globo                 Mapa');
      break;
    case 38:
    case 39:
      if (n === 38) {
        image('mapa-terra', 131, 269, 234, 197);
        [ice, gold].forEach((col, i) => line(92 + i * 81, 172, 92 + i * 81, 367, col, 6));
      }
      if (n === 39 && t > 0.61) {
        const d = (t - 0.61) / 0.39;
        alpha(d, () => {
          image('earth', 480, 540, 1410, 1060);
          box(0, 0, 960, 540, '#05091899');
          [ice, gold].forEach((color, i) =>
            line(480 + (i ? 1 : -1) * 390, 540, 480 + (i ? 1 : -1) * 80 * (1 - d), 181, color, 9),
          );
          person(480, 477, white, 190);
          band('Ao nível do chão', 85);
        });
        if (t > 0.8) break;
      }
      group(480, 270, 0, () => {
        planet('terra', 0, 0, 211, -0.177, 0.24);
        for (let j = -3; j <= 3; j++) {
          let f = sin(j * 0.42);
          path(
            Array.from({ length: 81 }, (_, i) => [
              211 * cos(PI * (i / 80 - 0.5)) * f,
              211 * sin(PI * (i / 80 - 0.5)),
            ]),
            abs(j) === 2 ? (j > 0 ? gold : ice) : '#ffffff75',
            abs(j) === 2 ? 3 : 1,
          );
        }
        {
          a = (t * PI) / 2;
          x = 211 * cos(a) * sin(0.84);
          y = -211 * sin(a);
          if (n === 38) line(-x, y, x, y, gold, 6);
          if (n === 38) {
            [0, 1.12].forEach((q) => {
              let u = 211 * cos(q) * sin(0.84),
                v = -211 * sin(q);
              line(-u, v, u, v, ice, 4);
              [-1, 1].forEach((d) => {
                box(d * u - 7, v - 11, 14, 22, white, 7);
                dot(d * u, v - 17, 5);
              });
            });
          } else
            [-1, 1].forEach((d) =>
              path(
                Array.from({ length: 41 }, (_, i) => [
                  d * 211 * cos((a * i) / 40) * sin(0.84),
                  -211 * sin((a * i) / 40),
                ]),
                d > 0 ? gold : ice,
                7,
              ),
            );
          flash(-x, y, 17, ice);
          flash(x, y, 17, gold);
        }
      });
      break;
    case 36:
      metal(108, 82, 744, 376);
      box(126, 100, 708, 340, '#041124e5', 10);
      [98, 442].forEach((y) => {
        line(120, y, 840, y, white, 9);
        many(41, (i) =>
          line(123 + i * 17, y + Math.sign(y - 270) * 10, 131 + i * 17, y + Math.sign(y - 270) * 19, dim, 3),
        );
      });
      path(
        [
          [122, 266],
          [212, 100],
          [390, 440],
          [568, 100],
          [746, 440],
          [836, 270],
        ],
        gold,
        3 + t * 10,
      );
      [212, 390, 568, 746].forEach((x, i) => {
        halo(x, i % 2 ? 440 : 100, 62 + t * 97, gold);
        star(x, i % 2 ? 440 : 100, 6 + 10 * t);
      });
      halo(480, 270, 326, gold, t * 0.34);
      break;
    case 37:
      alpha(0.42, () => image('ferradura-cosmica'));
      box(0, 0, 960, 540, '#0006');
      disk(480, 270, 121, 0.39);
      if (!einstein(c, t)) ready = false;
      if (t > 0.95 && (!movie || t >= 1) && cv.dataset.blind !== 'yes') {
        dot(149, 269, 103, ink);
        disk(149, 269, 65);
        ring(149, 269, 103, 103, gold, 4);
        label('Fonte', 149, 419);
      }
      break;
    case 40:
      image('star', 480, 270, 830, 546, 'screen');
      if (t > 0.001) {
        c.save();
        c.beginPath();
        c.moveTo(480, 270);
        c.arc(480, 270, 199, -PI / 2, -PI / 2 + PI * t);
        c.closePath();
        c.clip();
        ['#b4340b', '#ed611b', '#ffa837', '#fff1b2'].forEach((v, i) => {
          r = [203, 165, 114, 55][i];
          dot(480, 270, r, v);
          field(480, 270, r, r, 660, '#ffffff55', 1.9);
        });
        halo(480, 270, 114, white);
        c.restore();
        if (t > 0.1) {
          const depth = 136 + 10 * sin(t * T * 2);
          ring(480, 270, depth, depth, '#ffe7a9a6', 3);
          arrow(480 - depth - 65, 270, 480 - depth - 8, 270, ice);
          arrow(480 - depth + 65, 270, 480 - depth + 8, 270, white);
        }
        if (t > 0.48) {
          line(511, 270, 685, 171, white, 3);
          dot(777, 172, 115, '#360f1b');
          ring(777, 172, 115, 115, gold, 5);
          let f = clamp((t - 0.48) * 2);
          [-1, 1].forEach((d) => ball(777 + d * (68 - 51 * f), 172, 28, d > 0 ? ice : gold));
          if (f > 0.84) flash(777, 172, 23);
        }
      }
      break;
    case 41:
    case 42:
    case 43:
      if (n === 43) {
        road(342);
        x = 203 + t * 463;
        car(x, 322);
        hand(min(388, x - 54), 304, 1);
        line(140, 349, min(388, x - 54), 349, gold, 9);
        many(9, (i) => line(80, 369 + i * 4, x, 369 + i * 4, '#89ccff33'));
        break;
      }
      x = 480 + (n === 42 ? max(0, t - 0.57) * 439 : 0);
      road(352);
      if (n === 42) {
        x -= 76;
        if (t >= 0.57) {
          line(194, 342, 194, 390, gold, 6);
          label('Deslizou', 197, 431, gold);
        }
        shadow(c, x, 352, 268, 38);
        obj('sofa', x, 253, 430);
        hand(x - 205, 259, 1);
        if (t > 0.01) {
          arrow(x - 180 - 177 * t, 140, x - 180, 140);
          arrow(x + 170 + 180 * min(t, t > 0.57 ? 0.39 : 0.57), 338, x + 170, 338, ice);
        }
        break;
      }
      x += 120 * (0.743 - t);
      line(480, 347, 480, 394, gold, 6);
      hand(x - 94, 238, 1);
      hand(x + 94, 238, -1);
      shadow(c, x, 345, 141, 24);
      obj('caixa', x, 262, 198);
      if (n === 41) {
        if (abs(t - 0.74) < 0.03) {
          many(4, (i) => alpha(0.32 + 0.2 * i, () => obj('caixa', 203 + i * 172, 438, 98)));
          arrow(234, 438, 735, 438, gold);
          band('Velocidade constante', 59);
        }
        arrow(x - 333, 145, x - 110, 145);
        if (t > 0.01) arrow(x + 110 + (t >= 0.73 && t <= 0.75 ? 223 : 300 * t), 145, x + 110, 145, ice);
      }
      break;
    case 44:
    case 45:
    case 78:
      if (n === 45) {
        y = 174 + 170 * t;
        obj('roda', 748, 348, 286);
        path(
          [
            [375, 429],
            [461, 462],
            [551, 485],
            [601, 464],
            [634, 410],
          ],
          ice,
          11,
        );
        shadow(c, 325, 462, 157, 19);
        metal(211, 444, 226, 27);
        metal(247, 157, 151, 291);
        box(260, y, 125, 443 - y, '#091424');
        obj('pistao', 323, y - 86, 139, 180);
        metal(218, y - 164, 211, 28);
        halo(326, 374, 175, red, (second ? 0.13 : 0.89) * t);
        label(second ? 'Devagar' : 'Depressa', 744, 109);
        field(324, (y + 440) / 2, 59, (425 - y) / 2, 81, !second && t > 0.5 ? gold : ice, 4);
        hand(253, 367, 1);
        break;
      }
      a = n === 78 ? 1 - t : t;
      h = 285 - 169 * a;
      y = 448 - h;
      box(274, y, 412, h, '#87ceff20');
      many(104, (i) => {
        let X = 290 + 376 * ((rand() + t * 0.26) % 1),
          Y = y + 11 + (h - 25) * rand(),
          col = n === 44 ? ice : 'hsl(' + (204 - 186 * a) + ' 94% 72%)';
        if (n === 44 && i === 0) {
          ring(X, Y, 17, 17, gold, 4);
          halo(X, Y, 20, gold, 0.85);
        }
        dot(X, Y, 4, col);
        line(X, Y, X + cos(4 * i) * (6 + 13 * a), Y + sin(4 * i) * (6 + 13 * a), col, 1.7);
      });
      path(
        [
          [264, 112],
          [264, 458],
          [696, 458],
          [696, 112],
        ],
        ice,
        5,
      );
      metal(255, 112, 19, 352);
      metal(686, 112, 19, 352);
      metal(255, 450, 450, 19);
      metal(268, y - 17, 424, 26);
      metal(455, 0, 50, y - 15);
      if (n === 78) obj('peso', 480, y - 87, 106);
      if (n === 44) {
        box(438, 459, 84, 31, dim, 9);
        box(469, 480, 22, 43, ice);
        line(456, 523, 504, 523, gold, 9);
        label('Fechada', 647, 501);
        line(208, 112, 750, 112, ice, 13);
        obj('pistao', 480, y - 96, 115, 162);
        many(2 + Math.round(6 * t), (i) => flash(i % 2 ? 270 : 690, y + rand() * h, 7));
      } else {
        arrow(762, 326, 762, 135, white);
        dial(480, y - 70, 0.7 - 1.39 * t);
      }
      break;
    case 46:
      if (t > 0.08)
        ghost(() => {
          ring(175, 270, 61, 61, ice, 4);
          ring(785, 270, 61, 61, gold, 4);
        });
      x = max(0.0, 1 - t * 1.8);
      ball(441 - 266 * x, 270, 61);
      ball(519 + 266 * x, 270, 61, gold);
      if (t > 0.54) {
        u = (t - 0.54) * 2.17;
        halo(480, 270, 210, white, 1 - u);
        wave(508 + 286 * u, 185, 112, 22, 7, gold);
      }
      band(t > 0.54 ? 'Pesamos apenas o núcleo' : 'Pesamos as duas peças', 58);
      dial(480, 435, 1.1 - clamp((t - 0.54) * 2.17));
      ghost(() => line(480, 435, 516, 417, white, 4));
      break;
    case 47:
      [0, 1].forEach((i) => {
        const x = 249 + 462 * i,
          colour = i ? ice : gold;
        const collapse = clamp(t / 0.24),
          after = clamp((t - 0.615) / 0.385),
          massive = !!i;
        if (!movie) label(i ? 'Massiva' : 'Como o Sol', x, 62, colour);
        // Casca de gás em três dimensões, com raios de ejeção distintos.
        c.save();
        c.globalCompositeOperation = 'lighter';
        const radius = after ? 28 + (massive ? 178 : 125) * Math.sqrt(after) : 184 - 160 * collapse;
        const opacity = after ? 0.86 - 0.56 * after : 1 - collapse;
        if (opacity > 0)
          many(1550, (j) => {
            const z = rand() * 2 - 1,
              angle = rand() * T,
              depth = 800 / (800 + z * radius);
            const arc = Math.sqrt(1 - z * z);
            const k = radius * arc * depth * (0.48 + rand() * 0.52) * (0.88 + 0.12 * sin(6 * angle));
            const dx = x + k * cos(angle),
              dy = 266 + (massive ? 0.87 : 0.67) * k * sin(angle);
            c.globalAlpha = opacity * (0.35 + rand() * 0.59);
            const size = (0.83 + rand() ** 4 * 3.6) * depth;
            c.drawImage(
              speck(j % 7 ? colour : white),
              dx - size * 2.7,
              dy - size * 2.7,
              size * 5.4,
              size * 5.4,
            );
          });
        c.restore();
        halo(x, 266, 210, colour, 0.19 + 0.18 * collapse);
        if (!after) {
          const r = 12 + (i ? 78 : 51) * collapse + 59 * clamp((t - 0.35) / 0.26);
          halo(x, 266, r * 1.4, i && t < 0.42 ? ice : gold, 0.54);
          image(i && t < 0.42 ? 'azul' : t > 0.43 ? 'gigante' : 'sol', x, 266, r * 2, r * 2, 'screen');
        } else {
          const surge = (1 - after) ** 10;
          halo(x, 266, 130 + surge * 167, white, 0.47 + surge * 0.5);
          if (i) star(x, 266, 13 + surge * 109, white);
          else flash(x, 266, 15 + surge * 46, ice);
        }
        if (!movie) label(i ? 'Pode explodir' : 'Deixa uma anã branca', x, 467);
      });
      break;
    case 49:
      image('azul', 480, 270, 426 - t * 240, 426 - t * 240, 'screen');
      many(7, (i) => group(480, 270, (T * i) / 7, () => arrow(0, -223, 0, -204 + t * 99)));
      ghost(() => ring(480, 270, 210, 210, white, 4));
      break;
    case 52:
      halo(480, 270, 400, '#ff9933', 0.19);
      r = 311 - 168 * t;
      path(
        Array.from({ length: 221 }, (_, i) => {
          let u = (i / 220) * T * 1.6,
            w = r - 93 * clamp((t - 0.63) / 0.37) * (i / 220) ** 3;
          return [480 + w * cos(u), 270 + w * 0.59 * sin(u)];
        }),
        ice,
        3,
      );
      jet(480, 270, 81);
      ghost(() => ring(480, 270, r + 22, (r + 22) * 0.59, gold, 4));
      if (t > 0.63)
        flash(
          480 + (r - 93 * clamp((t - 0.63) / 0.37)) * cos(T * 1.6),
          270 + (r - 93 * clamp((t - 0.63) / 0.37)) * 0.59 * sin(T * 1.6),
          12,
        );
      break;
    case 53:
    case 54:
    case 55:
      if (n === 53) {
        [x, y] = spiral(c, t, second);
        halo(480, 291, 155, '#ffa259', 0.38);
        halo(x, y, 84, gold, 0.92);
        star(x, y, 15, gold);
        ring(x, y, 24, 24, gold, 3);
        label('Sol', x, y - 47, white, 30);
        ghost(() => line(480, 291, x, y, white, 4));
      }
      if (n === 54) {
        disk(480, 270, 245);
        ghost(() => ring(480, 270, 47, 47, white, 5));
        [0, t].forEach((q, i) =>
          many(5 + 19 * q, (j) => dot(137 + i * 684, 140 + j * 12, 5, i ? gold : white)),
        );
        ring(480, 270, 47 + t * 177, 47 + t * 177, '#ffc36b90', 29);
      }
      if (n === 55) {
        image('/imagens/m51');
        halo(480, 270, 429, '#1b87ff', 0.35 * t);
        ring(480, 270, 344, 212, white, 1.8);
        a = 0.6 + t * 1.84;
        flash(480 + 344 * cos(a), 270 + 212 * sin(a), 10, white);
        flash(480 + 344 * cos(0.6), 270 + 212 * sin(0.6), 13, gold);
        if (movie || take === 1) flash(480 + 344 * cos(2.44), 270 + 212 * sin(2.44), 13, ice);
        label('Só luz', 803, 451, gold);
        if (movie || take === 1) label('Observada', 181, 471, ice);
        if (pin) ring(pin, py, 29, 29, white, 5);
      }
      break;
    case 56:
      if (take !== 1) {
        disk(146 + 668 * t, 201, 248, t * 1.5);
        disk(814 - 668 * t, 332, 230, -t * 1.93);
      }
      if (take !== 1) {
        const sx = 146 + 668 * t;
        star(sx, 194, 9, ice);
        ring(sx, 194, 21, 21, ice, 3);
      }
      if (take !== 0)
        alpha(clamp((t - 0.2) * 4) * clamp((1.27 - t) * 1.5), () => {
          halo(480, 270, 180, red, 0.9);
          field(480, 270, 54, 132, 857, '#ffcd92c9', 2);
        });
      if (take !== 1)
        [146 + 668 * t, 814 - 668 * t].forEach((x, i) => {
          halo(x, 201 + 131 * i, 158, ice, 0.45);
          field(x, 201 + 131 * i, 158, 84, 124, ice, 3);
        });
      break;
    case 57:
      many(Math.floor(10 * t) + 1, (i) =>
        dot(i < 5 ? 106 + i * 59.2 : 402 + (i - 5) * 29.6, 405, 6, i < 5 ? gold : ice),
      );
      line(453, 196, 453, 403, white, 4);
      arrow(453, 151, 647, 151, ice);
      road(338);
      x = t < 0.5 ? 106 + t * 592 : 402 + (t - 0.5) * 296;
      car(x, 320);
      car(max(504, x + 102), 320, ice);
      if (abs(t - 0.5) < 0.1) halo(x + 51, 301, 92, gold, 1 - abs(t - 0.5) * 10);
      line(106, 377, min(x, 402), 377, gold, 6);
      if (t >= 0.5) {
        line(402, 377, x, 377, ice, 6);
        box(x + 39, 303, 24, 16, white);
        flash(x + 51, 309, 6);
      }
      break;
    case 58: {
      const zoom = 1 + 1.8 * t;
      image('/atlas/desi', 480, 270, 1396 * zoom, 540 * zoom);
      if (Number.isFinite(pin) && Number.isFinite(py))
        ring(480 + pin * zoom, 270 + py * zoom, 26, 26, gold, 5);
      ring(480, 270, 67 + 121 * t, 67 + 121 * t, white, 3);
      if (t > 0.7) {
        disk(480, 270, 23);
        band('Uma galáxia no vazio · ilustração', 487);
      }
      break;
    }
    case 59:
      if (movie && t < 0.53) {
        many(t < 0.24 ? 1 : 12, (i) => person(133 + i * 61, 354, ice, 111));
        person(480, 432, gold, 151);
        band(t < 0.24 ? 'Você chegou primeiro' : 'Sala cheia');
        break;
      }
      field(480, 270, 437, 247, 40 + t * 2592, '#a3d3ffc9', 3);
      field(480, 270, 89, 87, 87, gold, 3);
      ring(480, 270, 99, 99, '#ffffffa6', 2);
      ring(738, 270, 99, 99, ice, 4);
      break;
    case 60:
      image('cosmic-web');
      x = 480;
      c.save();
      c.beginPath();
      c.arc(x, 270, 147, 0, T);
      c.clip();
      c.filter = 'blur(' + t * 8 + 'px)';
      image('cosmic-web');
      c.restore();
      ring(x, 270, 147, 147, white, 5);
      break;
    case 61:
      image('cosmic-web');
      x = 100 + 760 * t;
      c.filter = 'blur(7px)';
      clip(x, 0, 960 - x, 540, () => image('cosmic-web'));
      c.filter = 'none';
      line(x, 0, x, 540, white, 4);
      grip(x, 415);
      ring(pin || 481, py || 224, 69, 69, gold, 4);
      break;
    case 62: {
      let name =
        t < 0.015
          ? 'Universo quente'
          : t < 0.11
            ? 'Primeiras estrelas'
            : t < 0.67
              ? 'Galáxias'
              : t < 0.999
                ? 'Terra'
                : 'Humanidade';
      image(
        t < 0.015
          ? 'ancient-light'
          : t < 0.11
            ? 'first-stars-880'
            : t < 0.67
              ? 'galaxies'
              : t < 0.999
                ? 'earth'
                : 'iss-sunrise',
      );
      box(0, 0, 960, 540, '#0005');
      ring(480, 261, 217, 217, '#ffffff99', 2);
      ring(480, 261, 217, 217, gold, 7, -PI / 2, -PI / 2 + t * T);
      many(12, (i) => group(480, 261, (i * T) / 12, () => line(0, -215, 0, -196, white, 3)));
      label(name, 480, 261, white, 43);
      label(
        ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'][
          min(11, Math.floor(t * 12))
        ],
        480,
        323,
        gold,
      );
      if (t > 0.9) {
        line(473, 49, 724, 127, gold, 4);
        dot(804, 145, 103, ink);
        ring(804, 145, 103, 103, white, 4);
        ring(804, 145, 83, 83, gold, 9, -1.57, -1.57 + T * clamp((t - 0.9) * 10));
        if (t >= 0.99) band(t === 1 ? 'Últimos minutos' : '31 de dezembro', 431);
        if (t === 1) person(804, 201, white);
      }
      break;
    }
    case 63:
    case 83:
      many(7, (i) => {
        a = i / 6;
        u = n === 63 ? a ** (1 - 0.62 * t) : a + (2 * t - 1) * 0.79 * (a * a - a);
        x = 97 + 766 * u;
        flash(x, 279, 9, i === 6 ? gold : ice);
        if (n === 63) {
          disk(x, 279, 28);
          if (i === Math.round(t * 6)) ring(x, 279, 37, 37, gold, 5);
        } else if (i === 5) {
          line(x, 345, 863, 345, gold, 8);
          [x, 863].forEach((X) => line(X, 321, X, 371, gold, 5));
        }
      });
      clock(480, 128, 66, 5 * t);
      const scale = (z) => (n === 63 ? z ** (1 - 0.62 * t) : z + (2 * t - 1) * 0.79 * (z * z - z));
      many(3, (i) => {
        let d = scale((i + 1) / 3) - scale(i / 3);
        box(74 + 287 * i, 410, 370 * d, 17, i === 2 ? gold : ice, 7);
      });
      if (t > 0.9) band(n === 63 ? 'O último passo foi menor' : 'O último passo foi maior', 490, gold);
      break;
    case 64:
      road(473);
      car(818, 452);
      track(480, 163, 5.3 - 3.8 * t, 101);
      many(6, (i) => alpha(0.44, () => car(90 + 691 * (i / 6) ** (1.65 - t * 1.27), 452, ice)));
      road(352);
      many(7, (i) => alpha(0.23 + i * 0.11, () => car(90 + 728 * (i / 6), 332, gold)));
      [332, 452].forEach((y) => arrow(782, y - 64, 886, y - 64, white));
      break;
    case 65: {
      const home = Number(cv.dataset.home || 0);
      const points = locations(t, home);
      const pan = Number(cv.dataset.pan ?? 1);
      if (pan < 1) {
        const origin = points[Number(cv.dataset.previous)];
        const dx = (480 - origin.x) * (1 - pan),
          dy = (270 - origin.y) * (1 - pan);
        for (const item of points) {
          item.x += dx;
          item.y += dy;
        }
      }
      for (const item of points) {
        const { x, y, i } = item;
        if (i !== home) {
          const scale = t * 0.38;
          line(x - (x - 480) * scale, y - (y - 270) * scale, x, y, '#ffb57577', 2);
        }
        group(x, y, 0.53 * i, () => {
          c.scale(1, 0.36 + 0.54 * (0.5 + 0.5 * sin(12 * i)));
          disk(0, 0, 37 + 8 * sin(i));
        });
        if (i === 1 || i === 3) ring(x, y, 47, 47, i === 1 ? ice : '#ffa4ca', 6);
        if (cv.dataset.previous === String(i) && i !== home) ring(x, y, 56, 56, white, 4);
        if (i === home) {
          ring(x, y, 46, 46, gold, 3);
          label('Você', x, y - 70, white, 28);
        }
      }
      break;
    }
    case 66: {
      const s = 1 + t * 0.91;
      alpha(1 - 2 * t, () => {
        const r = 137 * s;
        c.beginPath();
        c.arc(480, 270, r, 0, T);
        c.clip();
        if (!surface(c, 1, 480 - r, 270 - r, 2 * r, 2 * r)) ready = false;
      });
      many(5, (i) => {
        line(480 + (i - 2) * 65 * s, 270 - 130 * s, 480 + (i - 2) * 65 * s, 270 + 130 * s, '#94ccff66');
        line(480 - 130 * s, 270 + (i - 2) * 65 * s, 480 + 130 * s, 270 + (i - 2) * 65 * s, '#94ccff66');
      });
      many(19, (i) => {
        let a = i * 2.4,
          r = 24 * sqrt(i) * s;
        x = 480 + cos(a) * r;
        y = 270 + sin(a) * r;
        if (i === 3) grip(x, y + 54);
        if (t < 0.49) {
          shadow(c, x, y + 4, 17, 11);
          ball(x, y, 10, '#71381b');
        } else disk(x, y, 16);
        if (i === 3 || i === 6) {
          ring(x, y, 25, 25, i === 3 ? gold : ice, 3);
          label(i === 3 ? 'A' : 'B', x, y + (i === 3 ? 52 : -52));
        }
      });
      break;
    }
    case 68:
    case 74:
      alpha(n === 68 ? 0.31 : 0.32 * (1 - t), () => image('primordial-880'));
      if (n === 74) {
        c.save();
        c.beginPath();
        c.arc(480, 270, 560 * t, 0, T);
        c.clip();
        image('aglomerado-coma');
        c.restore();
        ring(480, 270, 560 * t, 560 * t, white, 3);
      }
      a = n === 74 ? 1 - t : 1;
      seed = 6621;
      many(280 * a, () => dot(960 * rand(), 540 * rand(), 2 + rand() * 4, ice));
      seed = 1705;
      x = 47;
      y = 249;
      many(n === 68 ? Math.floor(t * 13) : 13, (i) => {
        u = x + 65;
        v = 267 + (rand() - 0.5) * 325 * a;
        alpha(0.25 + 0.75 * clamp(1 - ((n === 68 ? Math.floor(t * 13) : 13) - i - 1) / 4), () =>
          line(x, y, u, v, gold, 6),
        );
        if (a > 0.23) flash(u, v, 9, ice);
        x = u;
        y = v;
      });
      flash(x, y, 10);
      if (n === 68) band(take === 0 ? '← Voltando no tempo' : 'Tempo →', 62);
      break;
    case 69:
    case 73:
    case 76:
    case 95:
      if (n === 69) {
        r = 405 - 214 * t;
        gas(480, 160, 2 * r, 205 - 98 * t, 97);
        many(3, (i) => wave(480 - r, 382 + (i - 1) * 62, 2 * r, 18, 18, gold));
      }
      if (n === 73) {
        wave(90, 172, 780, 28, 12, ice);
        ball(85, 172, 18, ice);
        flash(85, 399, 16, gold);
        label('Neutrinos', 480, 86);
        wave(90, 399, 780, 28, 12 + t * 8, gold);
        label('Luz', 480, 315);
        [0, 1].forEach((j) => {
          let y = 214 + j * 226;
          box(201, y, 551, 14, dim, 6);
          box(201, y, 230 + (j ? 268 : 0) * clamp((t - 0.45) * 2), 14, j ? gold : ice, 6);
        });
      }
      if (n === 76) {
        alpha(0.54, () => stripe(270));
        box(122, 66, 42, 42, gold, 10);
        line(164, 87, 164 + 602 * t, 87, white, 4);
        box(164 + 602 * t, 66, 42, 42, 'hsl(' + (49 - t * 42) + ' 100% 67%)', 10);
        label('Emissão', 151, 149);
        wave(50, 270, 860, 89, 27 / (1 + t * 5), 'hsl(' + (49 - t * 42) + ' 100% 67%)');
        many(18, (i) => {
          x = 50 + (860 * (0.5 + 2 * i) * (1 + t * 5)) / 27;
          dot(x, 359, 7);
        });
      }
      if (n === 95) {
        obj('camera', 875, 270, 168);
        many(5, (i) => star(767 - i * (87 + 70 * clamp(2 * t - 1)), 270, 22 - 14 * clamp(2 * t), gold));
        label('Energia por pulso', 480, 91);
        line(767, 374, 680 - 70 * clamp(2 * t - 1), 374, ice, 6);
        label('Intervalo', 704, 435, ice);
      }
      break;
    case 70:
      x = 328 - 243 * t;
      ball(480, 262 - x * 0.46, 87, gold);
      label('+⅔', 480, 262 - x * 0.46, ink, 50);
      [-1, 1].forEach((j) => {
        ball(480 + j * x, 285 + x * 0.32, 65);
        label('−⅓', 480 + j * x, 285 + x * 0.32, ink, 42);
      });
      ring(480, 270, 194, 194, '#ffffff80');
      alpha(1 - t, () => many(14, (i) => group(480, 270, (i * T) / 14, () => line(220, 0, 253, 0, gold, 4))));
      grip(480, 262 - x * 0.46 + 54);
      if (t > 0.85) label('Carga total nula', 480, 501, ice);
      break;
    case 71:
      ball(473, 271, 57, dim);
      x = 160 + 224 * t;
      y = 613 + 224 * t;
      arrow(401, 270, x, 167, ice);
      ball(x, 167, 18);
      ball(114, 75, 15, ice);
      label('Elétron', 227, 75, ice);
      if (movie ? t <= 0.301 : take !== 1) {
        band('Falta energia. Para onde foi?');
        break;
      }
      arrow(547, 270, y, 371);

      star(y, 371, 10, gold);

      star(536, 463, 12, gold);
      label('Antineutrino', 719, 463, gold);
      break;
    case 72:
      image('iss-sunrise', 480, 420, 1170, 794);
      box(0, 0, 960, 540, '#0005');
      y = 123 + 301 * t;
      x = 311 + y * 0.83;
      if (take === 1) {
        x = 480;
        y = 270;
        image('iss-sunrise', 480, 664 - 290 * t, 1160, 735);
        box(0, 0, 960, 540, '#0007');
      } else line(361, 60, x, y, ice, 4);
      clock(173, 167, 67, 5.7);
      label('Chão', 173, 71);
      label('Múon', 761, 71);
      flash(x, y, 11);
      clock(761, 167, 67, 5.7 * (1 - 0.86 * t));
      box(554, 425, 222, 44, dim, 9);
      many(7, (i) => box(562 + 30 * i, 429, 23, 20, t > 0.96 ? gold : ink, 4));
      if (t > 0.96) flash(662, 421, 24);
      break;
    case 75: {
      if (second) {
        planet('sol', 143, 270, 110);
        planet('terra', 805, 270, 81);
        planet('lua', 613, 116 + 154 * t, 26);
        line(245, 216, 806, 270, gold, 4);
        line(245, 324, 806, 270, gold, 4);
        break;
      }
      if (t > 0.975) t = 1;
      const total = clamp((t - 0.84) / 0.16);
      alpha(total * 0.84, () => image('hero-eclipse', 490, 301, 1272, 848));
      // Disco solar e borda lunar com raios aparentes quase iguais.
      c.save();
      c.beginPath();
      c.arc(480, 270, 198, 0, T);
      c.clip();
      planet('sol', 480, 270, 199, 0.05, 0);
      c.restore();
      x = 74 + 406 * t;
      dot(x, 270, 202, '#010309');
      if (t > 0.87 && t < 0.991) {
        const shine = 1 - Math.abs(t - 0.976) * 9;
        if (shine > 0)
          alpha(shine, () => {
            halo(677, 268, 157, '#ffaa67', 0.95);
            star(679, 268, 18, white);
          });
      }
      if (t >= 0.99) {
        ring(480, 270, 203, 203, '#fff5deab', 2);
        many(200, (i) => {
          a = rand() * T;
          let k = 209 + rand() ** 3 * 98;
          line(480 + 203 * cos(a), 270 + 203 * sin(a), 480 + k * cos(a), 270 + k * sin(a), '#ffe8c626', 1.4);
        });
      }
      break;
    }
    case 77:
      image('/museu/fotografias/planck-cmb-mapa', 480, 270, 895, 458);
      alpha(0.995 - 0.99 * t, () => {
        c.beginPath();
        c.ellipse(480, 270, 453, 229, 0, 0, T);
        c.fillStyle = '#91c4c4';
        c.fill();
      });
      if (t > 0.12) {
        ring(pin || 408, py || 197, 33, 33, white, 5);
        band('Cores realçadas', 467);
      }
      break;
    case 79:
      alpha(0.3 + t * 0.68, () => image('dark-matter'));
      halo(480, 270, 400, ice, 0.37 * t);
      disk(480, 270, 197, 0.3);
      alpha(t, () => field(480, 270, 385, 225, 2127, '#98c7ff88', 1.9));
      ghost(() => ring(480, 270, 287, 220, ice, 4));
      star(767, 270, 16, gold);
      ring(667, 104, 23, 23, white, 4);
      band('Movimento observado', 57, ice);
      if (t > 0.18) band('Halo ilustrativo · massa inferida', 495);
      break;
    case 80:
      alpha(0.6, () => disk(480, 270, 278));
      r = 44 + 183 * t;
      many(1909, () => {
        let a = rand() * T,
          w = 241 * sqrt(rand());
        dot(480 + w * cos(a), 270 + w * sin(a), 2, w <= r ? gold : '#7087a677');
      });
      ring(480, 270, r, r, white, 2);
      band('Modelo com simetria esférica', 47);
      flash(480 + cos(0.6) * r, 270 + sin(0.6) * r, 10);
      many(6, (i) => {
        let q = 42 + i * 39;
        ring(480, 270, q, q, abs(q - r) < 18 ? gold : q > r ? dim : '#ffd37075', abs(q - r) < 18 ? 6 : 2);
      });
      break;
    case 81:
      [0, 1].forEach((i) => {
        let x = 240 + i * 480;
        clip(i * 480, 0, 480, 540, () => image('/atlas/virgo', x, 270));
        const reveal = i && take === 1;
        star(x, 246, reveal ? 6 : 39 / (1 + 12 * t * i), white);
        if (reveal) ring(x, 246, 39 / (1 + (12 * Number(cv.dataset.expect || 0)) / 100), undefined, gold, 3);
        ring(x, 246, 68, 68, gold, 4);
        label(i ? (take === 1 ? 'Observada' : movie ? 'Em viagem' : 'Previsão') : 'Referência', x, 452);
      });
      line(480, 0, 480, 540, white, 4);
      break;
    case 82:
      line(171, 498, 789, 498, dim, 5);
      flash(171 + 618 * t, 498, 12);
      ['primordial-880', 'galaxies', 'dark-matter'].forEach((s, i) => {
        x = 171 + i * 309;
        u = clamp(1 - abs(2 * t - i));
        alpha(0.27 + u * 0.73, () => {
          dot(x, 247, 94 + u * 35, ink);
          c.save();
          c.beginPath();
          c.arc(x, 247, 94 + u * 35, 0, T);
          c.clip();
          if (i !== 2) image(s, x, 247, 406, 271);
          else {
            dot(x, 247, 153, '#28549a');
            field(x, 247, 140, 140, 650, ice, 1.2);
          }
          c.restore();
        });
        if (i === 0) wave(x - 52, 66, 104, 13, 4, gold);
        if (i === 1) ball(x, 66, 18, white);
        if (i === 2) ring(x, 66, 25, 25, ice, 6);
        label(['Radiação', 'Matéria', 'Energia escura'][i], x, 428, i === Math.round(2 * t) ? gold : white);
      });
      break;
    case 84:
      [0, 1].forEach((i) => {
        let x = 257 + 446 * i,
          m = i ? 76 : Math.round(213 / (1 + 5 * t));
        if (!surface(c, 2, x - 172, 86, 344, 350)) ready = false;
        if (i === 0 ? m >= 76 : Math.round(213 / (1 + 5 * t)) <= 76)
          ring(x, 262, 214, 214, i ? ice : gold, 5);
        path(
          [
            [x - 133, 129],
            [x + 133, 129],
            [x + 133, 395],
            [x - 133, 395],
            [x - 133, 129],
          ],
          white,
          4,
        );
        seed = 3267;
        many(m, () => dot(x + rand() * 266 - 133, 129 + 266 * rand(), 6, i ? ice : gold));
        label(i ? 'Vácuo' : 'Matéria', x, 492, i ? ice : gold);
      });
      break;
    case 85: {
      const cx = pin ? max(92, min(868, pin)) : 480,
        cy = py ? max(92, min(448, py)) : 270;
      field(480, 270, 465, 264, 515, '#89bff999', 2);
      halo(cx, cy, 268, gold, t * 0.61);
      many(108, (i) => {
        let a = i * 2.4,
          q = sqrt(rand()),
          f = 1 - 0.92 * t ** 1.6,
          u = q * 414 * cos(a),
          v = q * 230 * sin(a);
        if (i % 7 === 0) line(cx + u, cy + v, cx + u * f, cy + v * f, '#ffd59a77', 4);
        star(cx + u * f, cy + v * f, i % 7 ? 3 : 9, i % 7 ? white : gold);
      });
      ring(cx, cy, 105 - 59 * t, 105 - 59 * t, gold, 4);
      break;
    }
    case 86:
      [0, 1].forEach((i) => {
        x = 251 + 458 * i;
        if (!surface(c, 2, x - 214, 29, 428, 419)) ready = false;
        clip(x - 174, 63, 348, 348, () =>
          many(180, () => {
            let k = 345 * (1 + t * (i ? 2.8 : 0.39));
            dot(x + k * (rand() - 0.5), 237 + k * (rand() - 0.5), 5, i ? ice : gold);
          }),
        );
        label(i ? 'Vizinhança' : 'Centro', x, 472);
      });
      break;
    case 87:
      [0, 1].forEach((i) => {
        seed = 428;
        x = 250 + 460 * i;
        let r = 131 + (i ? 86 : -91) * t;
        ghost(() => ring(x, 261, 131, 131, dim, 3));
        field(x, 261, r, r, 217, i ? ice : gold, 5);
        halo(x, 261, r, gold, i ? 0.12 : 0.24 + t * 0.31);
        if (t < 0.21)
          many(5, (j) => {
            let a = (j * T) / 5;
            arrow(
              x + 89 * cos(a),
              261 + 89 * sin(a),
              x + (i ? 155 : 32) * cos(a),
              261 + (i ? 155 : 32) * sin(a),
              white,
            );
          });
        label(i ? 'Se dispersa' : 'Se concentra', x, 497);
      });
      break;
    case 88:
      [0, 1].forEach((i) => {
        x = 245 + i * 470;
        seed = 428;
        let size = i ? 198 : 140;
        if (!surface(c, 2, x - 1.16 * size, 243 - 1.16 * size, size * 2.32, size * 2.32)) ready = false;
        const radius = size * (0.77 - i * 0.63 * t);
        field(x, 243, radius, radius, 217, gold, 5);
        field(x, 243, size, size, 156, ice, 3);
        ghost(() => ring(x, 243, size * 0.69, size * 0.69, white, 3));
        label(i ? 'Depois' : 'Antes', x, 492);
      });
      break;
    case 89:
      r = 90 + 225 * t;
      path(
        Array.from({ length: 151 }, (_, i) => {
          let u = (i / 75 - 1) * r;
          return [480 + u, 445 - (u * u) / 1120];
        }),
        white,
        11,
      );
      many(19, (i) => {
        x = 480 + (i - 9) * 37;
        let d = x - 480;
        if (abs(d) < r) {
          y = 445 - (d * d) / 1120;
          path(
            [
              [x, 16],
              [x, y],
              [480, 165],
            ],
            i === 9 ? gold : i === 7 ? ice : i === 11 ? '#ff94c5' : '#ffdd99b0',
            [7, 9, 11].includes(i) ? 5 : 2,
          );
        } else line(x, 16, x, 491, '#97bce639');
      });
      flash(480, 165, 6 + t * 11);
      [-1, 1].forEach((d) => {
        line(480 + d * (r + 23), 45, 480 + d * (r + 23), 460, dim, 19);
        line(480 + d * (r + 38), 45, 480 + d * r, 45, white, 10);
      });
      halo(480, 165, 144, gold, t);
      break;
    case 90:
      r = 111 * (1 + t);
      obj('espelho', 480, 270, 2 * r, 2 * r);
      field(480, 270, r, r, 72 * (1 + t) ** 2, white, 3);
      if (t > 0.95) {
        many(4, (i) => {
          c.save();
          c.beginPath();
          c.moveTo(480, 270);
          c.arc(480, 270, r, (i * PI) / 2, ((i + 1) * PI) / 2);
          c.closePath();
          c.fillStyle = ['#ffaf5266', '#aaf4ff66', '#ffc49666', '#acf6ff66'][i];
          c.fill();
          c.strokeStyle = white;
          c.lineWidth = 3;
          c.stroke();
          c.restore();
          label(String(i + 1), 480 + 127 * cos((i * PI) / 2 + 0.785), 270 + 127 * sin((i * PI) / 2 + 0.785));
        });
      } else ring(480, 270, 111, 111, gold, 3);
      ring(480, 270, r, r, white, 2);
      many(4, (i) => {
        x = 146;
        y = 103 + 109 * i;
        if (i < (1 + t) ** 2) obj('espelho', x, y, 92);
        else dot(x, y, 46, ink);
        ring(x, y, 46, 46, gold, 4);
      });
      break;
    case 91:
      obj('torre', 480, 270, 136, 451);
      [67, 878].forEach((x) => metal(x, 0, 16, 540));
      [42, 472].forEach((y) => metal(65, y, 829, 16));
      x = 352 + 243 * t;
      obj('dedo', x, 349, 154, 445);
      break;
    case 92:
    case 93:
      y = n === 92 ? 185 : 314 - t * 143;
      ring(480, 422, 297, 58, dim);
      planet('sol', 480, 422, 44);
      star(480, y, 12);
      if (n === 92) {
        x = 480 - 297 * cos(PI * t);
        u = 422 - 58 * sin(PI * t);
        planet('terra', x, u, 31);
        line(x, u, 480, y, gold, 3);
        line(183, 422, 480, y, white);
      } else {
        [183, 777].forEach((x) => {
          planet('terra', x, 422, 32);
          line(x, 422, 480, y, ice, 3);
        });
      }
      box(45, 24, 871, 109, '#10253a', 18);
      many(68, () => dot(57 + 845 * rand(), 32 + 84 * rand(), 3, white));
      star(462 + (n === 92 ? 2 * t - 1 : 1) * (139 - (n === 93 ? 109 * t : 0)), 78, 14, gold);
      star(276, 76, 10, ice);
      if (n === 93) {
        star(300, 284, 12, ice);
        [183, 777].forEach((x) => ghost(() => line(x, 422, 300, 284, ice, 3)));
        ghost(() => ring(601, 78, 21, 21, gold, 4));
        ghost(() => ring(323 + 109 * t, 78, 14, 14, gold, 4));
        ghost(() => ring(136, 76, 10, 10, ice, 4));
        line(136, 76, 276, 76, ice, 3);
        line(323 + 109 * t, 78, 601 - 109 * t, 78, gold, 3);
        label('Duas estrelas', 203, 192, ice);
      }
      break;
    case 94:
      x = 498 + 238 * t;
      k = 1 / (1 + 4 * t);
      y = 426 - 318 * k;
      obj('farol', 196, 252, 344, 386);
      obj('farol', x, 445 - 193 * k, 344 * k, 386 * k);
      flash(x, y, 25 * k * (take === 0 ? 5 : 1));
      halo(x, y, 198 * k * (take === 0 ? 5 : 1), gold, 0.75);
      flash(196, 108, 25);
      halo(196, 108, 198, gold, 0.75);
      break;
    case 96:
    case 97:
      r = n === 96 ? (take === 0 ? 175 * clamp(t * 2) : 175) : 15 + clamp(t * 1.3) * 202;
      if (n === 96) field(480, 270, 462, 263, 64 + 2531 * t, white, 1.3);
      many(n === 96 ? 13 + t * 587 : 700, () => {
        a = rand() * T;
        u = r + rand() * 34 - 17;
        dot(480 + u * cos(a), 270 + u * sin(a), 1 + rand() * 1.8, ice);
      });
      if (n === 97) {
        ring(480, 270, r, r, t > 0.77 ? gold : ice);
        if (t > 0.77) line(480, 270, 697, 270, gold, 5);
        ring(480, 270, 217, 217, '#ffffff4f');
      }
      star(480, 270, 9, gold);
      if (n === 96) {
        many(3, (i) => {
          let a = i * 2.17;
          line(480, 270, 480 + r * cos(a), 270 + r * sin(a), gold, 4);
          star(480 + r * cos(a), 270 + r * sin(a), 10, gold);
        });
      } else {
        if (t > 0.77) many(9, (i) => disk(480 + r * cos((i * T) / 9), 270 + r * sin((i * T) / 9), 22));
        label(t > 0.77 ? 'Marca nos pares' : 'Onda no plasma', 480, 270 + 78);
      }
      break;
    case 98:
      a = (PI * t) / 2;
      x = 286 + 405 * cos(a);
      y = 98 + 274 * sin(a);
      planet('terra', 480, 504, 57);
      line(480, 457, 286, 98, dim);
      line(480, 457, x, y, dim);
      disk(286, 98, 49);
      disk(x, y, 49);
      line(286, 98, x, y, gold, 6);
      ring(286, 98, 54, 54, ice, 4);
      ring(x, y, 54, 54, gold, 4);
      label(t < 0.5 ? 'De lado' : 'Em profundidade', 682, 278);
      break;
    case 99:
      metal(94, 211, 782, 95, true);
      many(30, (i) => line(161 + 24 * i, 212, 161 + 24 * i, i % 5 ? 236 : 268, ink, 4));
      line(94, 146, 758, 146, ice, 9);
      line(94, 126, 94, 328, white, 5);
      if (take === 1 || (movie && t > 0.78)) {
        line(161, 206, 161, 332, red, 6);
        label('Zero deslocado', 244, 389, gold);
      }
      many(1 + t * 57, (i) => dot(758 + 83 * (rand() - 0.5), 213 + rand() * 87, 5, ink));
      ghost(() => line(758, 127, 758, 352, white, 5));
      break;
    case 100:
      obj('alvo', 480, 270, 428, 428);
      line(480, 47, 480, 493, ice);
      line(260, 270, 700, 270, ice);
      ghost(() => ring(592, 181, 44, 44, red, 5));
      const marks = seed;
      field(592, 181, 32, 32, 21, '#ff6043', 5);
      seed = marks;
      field(480 + 112 * (1 - t), 270 - 89 * (1 - t), 32, 32, 21, ink, 5);
      break;
    case 101:
    case 102:
      obj('sensor', 480, 279, 1160, 660);
      box(81, 92, 798, 379, '#03182ce8', 8);
      if (n === 101) halo(480, 61, 314, gold, t);
      many(43 * 20, (i) => {
        x = i % 43;
        y = Math.floor(i / 43);
        let k =
          n === 101
            ? 0.07 * rand() +
              t *
                (0.13 +
                  1.48 * exp(-((x - 14) ** 2 + (y - 8) ** 2) / 14) +
                  1.01 * exp(-((x - 30) ** 2 + (y - 8) ** 2) / 14))
            : take === 1
              ? 0.64 + 0.1 * rand()
              : (x < 43 * t ? 0 : 0.64) + 0.1 * rand() + 0.97 * exp(-((x - 23) ** 2 + (y - 8) ** 2) / 6);
        alpha(0.065 + 0.925 * clamp(k), () =>
          box(95 + x * 18, 108 + y * 18, 15, 15, n === 101 && k >= 1 ? white : ice, 2),
        );
      });
      if (n === 101) {
        star(480, 57, 10 + 20 * t, gold);
        label('Leitura ' + Math.round(min(1, t * 1.61) * 100) + '%', 220, 50);
        if (t * 1.61 >= 1) label('Pixels saturados', 480, 502, gold);
      } else if (take === 1) {
        band('Fundo');
      } else {
        line(95 + 770 * t, 95, 95 + 770 * t, 474, white, 4);
        grip(95 + 770 * t, 461);
      }
      break;
    case 103:
      image('aglomerado-coma');
      // A imagem não muda. O contorno mostra qual interpretação ficou mais provável.
      ring(476, 230, 68, 68, abs(t - 0.5) < 0.1 ? white : t < 0.5 ? ice : gold, 5);
      star(476, 230, 10);
      box(0, 402, 960, 138, '#010712de');
      if (cv.dataset.split === 'yes') {
        c.fillStyle = t < 0.5 ? ice : gold;
        c.font = '600 39px "Figtree Variable",Arial';
        c.textAlign = 'center';
        c.fillText(t < 0.5 ? 'Estrela' : 'Explosão', t < 0.5 ? 208 : 752, 476);
        break;
      }
      label(
        abs(t - 0.5) < 0.1
          ? 'Hipóteses parecidas'
          : t < 0.5
            ? 'Estrela mais provável'
            : 'Explosão mais provável',
        480,
        470,
        abs(t - 0.5) < 0.1 ? white : t < 0.5 ? ice : gold,
      );
      break;
    case 104:
      [0, 1].forEach((i) => {
        y = 148 + 244 * i;
        star(137, y, 32 / (1 + i * t), gold);
        dial(441, y, -0.45 + i * 1.4 * t);
        arrow(559, y, 709, y);
        obj('sensor', 792, y, 164, 142);
        dot(792, y, 29, white);
      });
      ['Brilho', 'Ganho', 'Leitura'].forEach((s, i) => label(s, [137, 441, 792][i], 270));
      break;
    case 105:
      if (second) {
        obj('balanca', 480, 238, 330, 343);
        obj('livro', 480, 40, 210, 64);
        group(480, 255, 0, () => {
          c.scale(1.78, 1.78);
          dial(0, 0, -0.47 + Math.round(t * 2) * 0.73);
        });
        label('Livro · ' + (1 + Math.round(t * 2)) + ' kg', 480, 446);
        break;
      }
      [0, 1].forEach((i) => {
        x = 244 + i * 472;
        if (i && !movie && take === 0) return;
        shadow(c, x, 397, 244, 20);
        obj('balanca', x, 238, 330, 343);
        if (i) obj('livro', x, 40, 210, 64);
        group(x, 255, 0, () => {
          c.scale(1.78, 1.78);
          dial(0, 0, -1.2 + t * 1.44 + i * 0.73);
          ring(0, 0, 48, 48, ice, 3, -PI / 2 - 1.2 + t * 1.44, -PI / 2 - 0.47 + t * 1.44);
        });
        label((i ? 'Com livro · ' : 'Mala · ') + (7 + i + Math.round(t * 2)) + ' kg', x, 446);
      });
      break;
    case 106:
      image('/museu/fotografias/planck-cmb-mapa');
      clip(0, 0, 960 * t, 540, () => {
        image('/imagens/m51');
        star(357, 173, 21);
      });
      line(960 * t, 0, 960 * t, 540, white, 3);
      if (take === 2) {
        band('Expansão hoje · duas estimativas', 65);
        band('Mais rápida      Mais lenta', 475);
        break;
      }
      box(0, 414, 960, 126, '#010712de');
      label(t > 0.5 ? 'Estrelas que calibram distâncias' : 'Padrão de luz do Universo jovem', 480, 477);
      break;
    case 107:
      star(480, 270, 7);
      many(17, (i) =>
        group(480, 270, (T * i) / 17, () => {
          r = 58 + (i % 3) * 51;
          star(r, 0, 4);
          arrow(r + 15, 0, r + 36 + r * t * 0.34, 0, ice);
        }),
      );
      [119, 273].forEach((r, i) => {
        let u = 480 + r,
          v = u + r * 0.58 * t;
        disk(u, 270, 33);
        ring(u, 270, 39, 39, gold, 4);
        arrow(u, 222, v + 8, 222, gold);
        many(4, (j) => line(u + ((v - u) * j) / 4, 212, u + ((v - u) * j) / 4, 232, white, 3));
      });
      break;
    case 108:
      if (t < 0.48) {
        image('cosmic-web', 480, 270, 960 + 3100 * t, 540 + 1744 * t);
        ring(480, 270, 51 + 205 * t, 51 + 205 * t, gold, 3);
        band('Expansão em grande escala');
        break;
      }

      image('/atlas/m31', 480, 202, 960 + 90 * t, 397 + t * 43);
      box(0, 401, 960, 139, ink);
      stripe(465, 32 - 120 * t);
      ghost(() => line(438, 380, 438, 534, white, 5));
      arrow(438, 393, 438 - 120 * t, 393, gold);
      band('Grupo Local · Andrômeda', 59);
      break;
    case 109:
      x = 824 - 424 * t;
      y = take === 1 ? (732 - (424 * Number(cv.dataset.expect || 0)) / 100) * 0.28 : (x - 92) * 0.28;
      if (take === 1 && abs(y - (x - 92) * 0.28) < 5) band('Mesmo ângulo', 64);
      path(
        [
          [824, 65],
          [92, 270],
          [824, 475],
        ],
        ice,
        3,
        '#154d8555',
      );
      line(x, 270 - y, x, 270 + y, gold, 11);
      dot(92, 270, 11);
      ghost(() => line(824, 65, 824, 475, white, 6));
      [270 - y, 270 + y].forEach((y) => flash(x, y, 10));
      break;
    case 110:
      alpha(0.43, () => image('aglomerado-coma'));
      [-1, 1].forEach((j) => {
        x = 480 + j * 339 * (2 * t - 1);
        u = 480 + j * 339 * (2 * t - 1) * (t < 0.5 ? 1 : 0.19);
        halo(x, 270, 177, ice, 0.86);
        field(x, 270, 128, 172, 465, '#75caffbb', 1.7);
        halo(u, 270, 163, red, 0.9);
        field(u, 270, 76, 163, 669, '#ff956fa6', 1.8);
      });
      band('◇ Massa inferida por lentes', 54, ice);
      path(
        [
          [x, 148],
          [x + 16, 164],
          [x, 180],
          [x - 16, 164],
          [x, 148],
        ],
        white,
        4,
      );
      band('○ Gás observado em raios X', 484, '#ffae78');
      ring(u, 380, 17, 17, white, 4);
      line(x, 88, x, 155, ice, 4);
      line(u, 459, u, 382, gold, 4);
      break;
    case 111:
      if (t > 0.02) alpha(0.48, () => image('ferradura-cosmica'));
      if (take === 1 || (movie && !cv.dataset.blind && t > 0.7)) {
        halo(480, 270, 280, ice, t * 0.54);
        ghost(() => ring(479, 247, 91, 91, ice, 5));
        flash(479, 247, 8);
      }
      if (pin) ring(pin, py, 26, 26, white, 4);
      ring(479, 247, 106, 106, gold, 10, 2.35 - 1.03 * t, 2.46 + 1.06 * t);
      label(t < 0.03 ? 'Fonte sem desvio' : 'Arco simulado', 480, 482);
      break;
    case 112:
      [0, 1].forEach((i) => {
        let x = 243 + i * 474;
        disk(x, 262, 53);
        many(9, (j) =>
          group(x, 262, (j * T) / 9, () => {
            let q = 83 + 83 * t + (i ? 1 : -1) * 43 * t * t;
            line(83, 0, q, 0, dim, 4);
            flash(q, 0, 10, i ? gold : ice);
          }),
        );
        label(t < 0.01 ? 'Hoje' : i ? 'Cenário · acelera' : 'Cenário · freia', x, 502);
      });
      break;
    case 114:
      [0, 1].forEach((i) => {
        let y = 248 + 191 * i;
        road(y + 16);
        let start = i ? 282 : 93;
        line(start, y - 67, start, y + 15, white, 5);
        many(8, (j) => {
          let x = 807 - 75 * j - (i ? 0 : 4.5) * j * (j - 1);
          alpha((1 - 0.52 * abs(i - t)) * (1 - 0.09 * j), () => car(x, y, i ? gold : ice));
        });
        let j = (1 - t) * 7;
        car(807 - 75 * j - (i ? 0 : 4.5 * j * (j - 1)), y, i ? gold : ice);
        arrow(730, y - 83, 820, y - 83, white);
      });
      ghost(() => line(810, 130, 810, 465, white, 4));
      break;
    case 113:
      [0, 1].forEach((i) => {
        r = 91 + 88 * i;
        x = 243 + i * 470;
        dot(x, 270, r, '#152b49');
        ring(x, 270, r, r, dim);
        field(x, 270, r, r, i && t > 0.74 ? 344 : 89, ice, 3);
      });
      ring(713, 270, 179, 179, gold, 6);
      ghost(() => ring(713, 270, 91, 91, white, 3));
      label(
        t > 0.74
          ? 'Vácuo · densidade constante'
          : t > 0.27
            ? 'A luz perde energia'
            : 'A mesma matéria em mais espaço',
        480,
        488,
      );
      if (t > 0.27 && t < 0.74) wave(590, 270, 245, 18, 4, gold);
      break;
    case 115:
      [0, 1].forEach((i) => {
        let y = 162 + 243 * i;
        if (take >= 0 && take !== i) return;
        many(4, (j) => {
          let r = (i ? 24 : 9) * (52 / (i ? 24 : 9)) ** (j / 3);
          alpha(1 - 0.61 * abs(i - t), () => jet((i ? 214 : 98) + j * (i ? 178 : 217), y, r));
        });
        label(i ? 'Cresce rápido' : 'Começa antes', 270, y - 91, i === Math.round(t) ? gold : white);
      });
      ghost(() => line(831, 93, 831, 489, gold, 4));
      label('Limite observado', 723, 493, gold);
      break;
    case 116:
      alpha(0.6, () => image('cosmic-web'));
      r = 10 + 319 * t;
      dot(480, 270, r, '#2775e74d');
      ring(480, 270, r, r, ice);
      star(480, 270, 14, gold);
      [107, 179, 303, 403].forEach((d, i) =>
        star(480 + d * (i % 2 ? 1 : -1), 236 + i * 14, 7, d <= r ? white : dim),
      );
      ring(883, 278, 41, 41, gold, 4);
      label('Fora do alcance', 770, 391);
      flash(480 + r, 270, 10);
      break;
    case 117: {
      const transit = cv.dataset.transition === 'transit';
      const rad = second ? 79 : 39;
      const d = 175;
      x = 127 + t * 706;
      halo(480, 229, 238, '#ff7223', 0.56);
      planet('sol', 480, 229, d, 0.25, 0);
      dot(x, 229, rad, '#030610');
      ring(x, 229, rad, rad, '#4488c077', 2);
      if (cv.dataset.prediction != null && !movie && !opening) {
        const px = 127 + 706 * Number(cv.dataset.prediction);
        ghost(() => ring(px, 229, rad, rad, gold, 5));
      } else if (cv.dataset.prediction != null) {
        let m = 127 + 706 * Number(cv.dataset.prediction);
        line(m, 65, m, 389, gold, 4);
        ring(m, 229, rad, rad, gold, 4);
        if (opening) band('Seu palpite', 42, gold);
        else if (t > 0.45)
          band(
            abs(m - 480) <= d - rad ? 'Disco todo à frente da estrela' : 'Compare com a passagem central',
            42,
            gold,
          );
      }
      if (transit) {
        band('Do eclipse ao trânsito', 475, white);
        break;
      }
      const fraction = covered(abs(x - 480) / d, rad / d);
      label('Luz recebida', 245, 471);
      box(410, 461, 337, 21, '#25354c', 10);
      box(410, 461, 337 * (1 - fraction), 21, gold, 10);
      break;
    }
    case 118:
      x = second ? 682 : 514;
      y = second ? 345 : 223;
      if (!once.has('sensor')) {
        const layer = document.createElement('canvas');
        layer.width = 960;
        layer.height = 540;
        const ctx = layer.getContext('2d');
        ctx.fillStyle = '#bbc6e9';
        many(5200, () => {
          ctx.globalAlpha = 0.21 + 0.79 * rand();
          ctx.beginPath();
          ctx.arc(rand() * 960, rand() * 540, rand() * 2.05 + 0.3, 0, T);
          ctx.fill();
        });
        once.set('sensor', layer);
      }
      alpha(1 - 0.75 * t, () => c.drawImage(once.get('sensor'), 0, 0));
      seed = 6913;
      alpha(0.18 + 0.8 * t, () => {
        field(x, y, 21, 20, 22 + 96 * t, white, 1.5);
        halo(x, y, 26, white, t);
      });
      ring(x, y, 73, 73, gold, 5);
      dot(282, 285, 10, '#ff97b8');
      group(282, 285, PI / 4, () => {
        c.lineWidth = 5;
        c.strokeStyle = '#ff97b8';
        c.strokeRect(-45, -45, 90, 90);
      });
      if (second) ghost(() => ring(514, 223, 73, 73, white, 4));
      [
        [140, 107],
        [331, 163],
        [596, 83],
        [658, 318],
      ].forEach(([u, v]) => star(u + (second ? 168 : 0), v + (second ? 122 : 0), 7, white));
      break;
    default:
      throw Error('Cena ausente: ' + n);
  }
  if (
    cv.dataset.town &&
    (n === 116 || (n === 51 && second) || n === 9 || (n === 1 && abs(t - 0.64) < 0.045))
  ) {
    box(245, 8, 470, 53, '#041126dd', 18);
    label(cv.dataset.town.slice(0, 22) + ' · ilustração', 480, 35, white, 26);
  }
  c.restore();
  return ready;
}
