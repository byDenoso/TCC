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
export function paint(cv, n, t) {
  const second = cv.dataset.variant === 'yes';
  const c = cv.getContext('2d', { alpha: false });
  c.setTransform(cv.width / 960, 0, 0, cv.height / 540, 0, 0);
  c.drawImage(backdrop(), 0, 0, 960, 540);
  let ready = true,
    seed = 6553 + n;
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
  const dot = (x, y, r, col = white) => {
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
    c.save();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '550 ' + size + 'px "Inter Variable",Arial';
    c.shadowColor = '#010513';
    c.shadowBlur = 6;
    c.fillStyle = col;
    c.fillText(s, x, y);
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
    ring(x, y, r, r, white, 3);
    many(12, (i) =>
      line(
        x + 0.8 * r * sin((T * i) / 12),
        y - 0.8 * r * cos((T * i) / 12),
        x + 0.89 * r * sin((T * i) / 12),
        y - 0.89 * r * cos((T * i) / 12),
        dim,
        2,
      ),
    );
    line(x, y, x + 0.68 * r * sin(a), y - 0.68 * r * cos(a), gold, 6);
    dot(x, y, 5);
  };
  const clock = (x, y, r, a) => {
    dot(x, y, r, ink);
    track(x, y, a, r);
  };
  const sat = (x, y, k = 0.85) =>
    group(x, y, -0.33, () => {
      c.scale(k, k);
      box(-109, -5, 218, 10, dim);
      [-116, 34].forEach((u) => {
        box(u, -28, 82, 56, ice);
        many(10, (i) => box(u + 2 + (i % 5) * 16, -26 + Math.floor(i / 5) * 27, 14, 24, '#164395'));
      });
      box(-26, -36, 52, 66, '#c8893c', 6);
      box(-24, -29, 41, 34, white, 4);
      path(
        [
          [-33, 48],
          [0, 18],
          [33, 48],
        ],
        white,
        2,
        dim,
      );
      line(0, 43, 0, 61, white);
      dot(0, 61, 5, gold);
    });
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
    [184, 268, 406, 423, 592, 647, 744].forEach((x) => box(x + shift - 4, y - 49, 8, 98, ink));
  };
  const car = (x, y, col = gold) =>
    group(x, y, 0, () => {
      path(
        [
          [-49, 0],
          [-46, -25],
          [-21, -31],
          [-10, -45],
          [18, -45],
          [31, -29],
          [49, -23],
          [51, 0],
        ],
        col,
        2,
        col,
      );
      box(-10, -41, 27, 12, ink);
      [-31, 31].forEach((k) => {
        dot(k, 0, 13, ink);
        dot(k, 0, 8, dim);
      });
      halo(53, -15, 28, gold);
    });
  const road = (y) => {
    line(45, y, 918, y, dim, 3);
    many(21, (i) => line(61 + i * 42, y + 20, 81 + i * 42, y + 20, '#6980a4', 2));
  };
  const skyline = (shift = 0) => {
    const g = c.createLinearGradient(0, 0, 0, 417);
    g.addColorStop(0, '#07143000');
    g.addColorStop(0.69, '#44558c');
    g.addColorStop(1, '#ff995b');
    box(0, 0, 960, 430, g);
    halo(224, 398, 245, '#ff9464');
    dot(224, 398, 43, '#ffe4ac');
    for (let d = 0; d < 3; d++) {
      many(42, (i) => {
        let h = 22 + rand() * 99 + (2 - d) * 23,
          w = 24 + rand() * 24,
          x = ((i * 36 + shift * (1 + d) + 3400) % 1480) - 130;
        box(x, 428 - h, w, h + 42, ['#363955', '#1a223d', '#080f24'][d]);
        if (d > 0)
          many(24, (j) => {
            if (rand() > 0.47) box(x + 4 + (j % 4) * 6, 435 - h + Math.floor(j / 4) * 10, 2, 3, '#ffcd82');
          });
      });
    }
    box(0, 443, 960, 99, '#081023');
    line(0, 443, 960, 443, dim, 2);
  };
  const gas = (x, y, w, h, m, col = ice) => {
    box(x - w / 2, y - h / 2, w, h, '#31487077', 9);
    field(x, y, w * 0.46, h * 0.47, m, col, 4);
  };
  const jet = (x, y, r) => {
    halo(x, y, r * 2.5, gold, 0.15);
    ring(x, y, r * 1.95, r * 0.31, gold, r * 0.15);
    dot(x, y, r, '#000');
    ring(x, y, r, r, '#ff9142', r * 0.079);
    ring(x, y, r * 1.95, r * 0.31, white, r * 0.05, 0, PI);
  };
  let x, y, a, b, r, h, k, u, v;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.save();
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
      skyline(-500 * t);
      x = 90 + 440 * (1 - t);
      box(x, 224, 333, 165, '#d8e8f5', 16);
      box(x + 3, 348, 327, 17, '#134bc9');
      many(4, (i) => box(x + 17 + i * 80, 241, 60, 77, '#172643', 9));
      line(0, 409, 960, 409, ink, 10);
      many(4, (i) => dot(x + 50 + 78 * i, 394, 14, ink));
      many(9, (i) => dot(x + 166 - 101 * (1 - t) * (1 - i / 8), 251 + (i / 8) ** 2 * 116, 5, gold));
      flash(x + 166, 367, 9);
      label('Chave', x + 161, 181);
      line(x + 161, 204, x + 161, 238, white);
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
      break;
    case 5:
      a = T * t;
      planet('lua', 480, 250, 184, -0.01, PI - a);
      label(
        t < 0.04 || t > 0.96 ? 'Lua nova' : t < 0.46 ? 'Crescente' : t < 0.54 ? 'Lua cheia' : 'Minguante',
        480,
        478,
      );
      break;
    case 6:
      skyline();
      x = t >= 0.33 && t <= 0.36 ? 456 : 644 - t * 545;
      path(
        [
          [735, 439],
          [765, 179],
          [776, 117],
          [793, 117],
          [804, 179],
          [842, 439],
        ],
        white,
        2,
        '#18233a',
      );
      many(14, (i) => {
        let w = 14 + i * 2.25;
        line(784 - w, 143 + i * 21, 784 + w, 143 + i * 21, '#e4c7a0', 2);
      });
      box(750, 107, 68, 25, '#f4ac64', 4);
      box(743, 99, 82, 9, white);
      line(784, 99, 784, 44, white, 4);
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
      dot(x, 372, 10, ink);
      box(x - 9, 382, 18, 38, ink, 7);
      line(x - 4, 407, x - 11, 440, ink, 7);
      line(x + 4, 407, x + 12, 440, ink, 7);
      label('Seu olhar', x, 486);
      break;
    case 7:
      planet('jupiter', 480, 270, 224, 0.12, -0.19);
      many(1 + Math.round(t * 10), (i) => planet('terra', 276 + i * 40.8, 270, 20));
      break;
    case 8:
      planet('sol', 56, 270, 91);
      x = 360 + 474 * t;
      many(19, (i) => {
        let d = (i - 9) * 0.041;
        line(147, 270 + d * 91, x, 270 + d * (x - 56), '#f0ba6766', 2);
        if (abs(d * (x - 56)) < 75) flash(x - 7, 270 + d * (x - 56), 4);
      });
      box(x, 188, 21, 164, ice, 6);
      break;
    case 9:
    case 10:
    case 11:
      a = n === 9 ? t : 1 - abs(2 * t - 1);
      if (n === 9) planet('sol', -78, 268, 245);
      else planet('terra', -55, 270, 218);
      if (n === 11) sat(818, 267, 0.86);
      else planet(n === 9 ? 'terra' : 'lua', 831, 270, n === 9 ? 92 : 56);
      y = n !== 9 && t > 0.5 ? 291 : 249;
      u = 166 + (n === 10 ? 609 : 565) * a;
      line(167, y, n === 10 ? 775 : 731, y, '#acdfff55');
      line(y === 291 ? (n === 10 ? 775 : 731) : 167, y, u, y, y === 291 ? ice : gold, 4);
      star(u, y, 11);
      ring(u, y, 29, 29, white, 1);
      label(n === 9 ? 'Luz a caminho' : t <= 0.5 ? 'Ida' : 'Volta', 480, 162);
      break;
    case 12:
      x = 'hsl(' + t * 45 + ' 100% ' + (23 + 74 * t) + '%)';
      c.shadowColor = x;
      c.shadowBlur = 7 + 38 * t;
      path(
        Array.from({ length: 581 }, (_, i) => [
          145 + i * 1.15 + 12 * cos(i * 0.21),
          270 + 80 * sin(i * 0.21),
        ]),
        x,
        7,
      );
      break;
    case 13:
    case 14:
    case 48:
      a = n === 13 ? 1 - t : n === 48 ? t : 0;
      if (n === 48) {
        image('azul', 255, 248, 278, 278, 'screen');
        image('gigante', 695, 248, 169, 169, 'screen');
        [0, 1].forEach((i) => {
          let x = 129 + i * 487;
          box(x, 429, 220, 13, '#1b324e', 6);
          box(x, 429, 220 * (i ? 0.42 - 0.13 * t : max(0, 1 - t * 1.42)), 13, i ? gold : ice, 6);
        });
      } else if (n === 13) {
        image('azul', 480, 263, 410, 410, 'screen');
        alpha(a, () => image('gigante', 480, 263, 410, 410));
        halo(480, 263, 246, a > 0.5 ? gold : ice, 0.15);
      } else {
        image('sol', 246, 268, 147, 147, 'screen');
        r = 147 + 287 * t;
        image('sol', 677, 268, r, r, 'screen');
      }
      break;
    case 15:
    case 67:
      stripe(159, n === 15 ? 0 : -39);
      if (n === 67) stripe(378, -39 + t * 144);
      else {
        [184, 268, 406, 423, 592, 647, 744].slice(2, 4).forEach((p) => {
          box(p - 4 - (1 - t) * 207, 328, 8, 91, gold);
          if (t > 0.96) line(p, 220, p, 313, white, 2);
        });
        label('Sódio', 480, 463, gold);
      }
      break;
    case 16:
      wave(110, 154, 740, 68, 8, ice);
      wave(110, 154, 740, 68, 8, gold, t * PI);
      wave(110, 369, 740, 94 * cos((t * PI) / 2), 8, white, (t * PI) / 2);
      break;
    case 17:
      x = 477 + t * 405;
      many(2, (i) => {
        let y = 243 + i * 54;
        flash(151, y, 5);
        many(18, (j) => {
          if (35 + 44 * j < x - 151) ring(151, y, 35 + 44 * j, 35 + 44 * j, '#74d5ff99', 1.9, -1.24, 1.24);
        });
      });
      box(x - 6, 40, 45, 460, '#142e47');
      many(460, (i) => {
        let g = (1 + cos(((i - 230) * T) / (39 + 48 * t))) / 2;
        alpha(g, () => box(x - 6, i + 40, 45, 1.1, ice));
      });
      break;
    case 18:
      k = 1 + Math.round(t * 5);
      many(13, (i) =>
        alpha(i === 12 ? 1 : 0.15, () =>
          wave(96, 270, 768, 140 * cos((i / 12) * PI), k, i === 12 ? gold : ice),
        ),
      );
      many(k + 1, (i) => flash(96 + (768 * i) / k, 270, 7));
      break;
    case 19:
      many(7, (i) => ring(473 + 221 * t - 37 * i * t, 270, 24 + i * 58, 24 + i * 58, i % 2 ? ice : dim, 2));
      flash(473 + 221 * t, 270, 15);
      if (t > 0.05) arrow(473 + 221 * t, 193, 473 + 296 * t, 193);
      break;
    case 20:
      x = 162 + 511 * t;
      sat(x, 270, 0.8);
      line(x + 76, 270, 845, 270, gold, 4);
      star(845, 270, 11);
      ring(150, 270, 695, 695, ice, 2);
      break;
    case 21:
    case 51:
      if (n === 51 && second) {
        // Um relógio adiantado perturba a distância inferida. Não é um mapa de erro em metros.
        box(0, 0, 960, 540, '#08172a');
        group(480, 270, -0.22, () => {
          many(10, (i) =>
            many(8, (j) =>
              box(i * 118 - 575, j * 98 - 374, 109, 90, (i + j) % 7 ? '#172e48' : '#193e44', 10),
            ),
          );
          path(
            [
              [-540, 60],
              [-178, 60],
              [-24, -60],
              [506, -60],
            ],
            '#5d7b9a',
            9,
          );
          path(
            [
              [-190, 453],
              [-190, -96],
              [8, -296],
            ],
            '#5d7b9a',
            9,
          );
        });
        const px = 310 + t * 376,
          py = 360 - t * 179;
        line(310, 360, px, py, gold, 3);
        ring(px, py, 56, 56, gold, 3);
        halo(px, py, 55, gold, 0.42);
        dot(px, py, 12, gold);
        dot(310, 360, 14, ice);
        ring(310, 360, 25, 25, white, 3);
        label('Você', 310, 425);
        label('Posição calculada', px, py - 82, gold);
        break;
      }
      if (n === 51) {
        planet('terra', -70, 594, 450);
        sat(490 + 270 * t, 306 - 199 * t, 0.69);
      } else {
        sat(476, 139, 0.8);
        ring(480, 238, 393, 133, dim, 2);
      }
      a = n === 21 ? sqrt(1 - 0.96 * t * t) : 1 + t * 0.2;
      clock(251, 299, 89, 4.8);
      clock(712, 299, 89, 4.8 * a);
      label('Solo', 251, 436);
      label(n === 21 ? 'Nave' : 'Satélite', 712, 436);
      break;
    case 22:
      x = t * 960;
      image('/atlas/orion-short');
      clip(0, 0, x, 540, () => image('/atlas/orion-long'));
      line(x, 0, x, 540, white, 3);
      dot(x, 270, 24, white);
      label('↔', x, 268, ink, 29);
      break;
    case 23:
      box(113, 384, 734, 79, '#a6b1bb', 10);
      box(113, 401, 734, 63, '#344563');
      wave(101, 174, 240, 27, 6 + t * 13, 'hsl(' + (355 - t * 95) + ' 93% 68%)');
      line(357, 187, 478, 380, '#ffc06e', 3);
      flash(478, 380, 12);
      if (t > 0.64) {
        x = 490 + 750 * (t - 0.64);
        y = 370 - 690 * (t - 0.64);
        line(478, 380, x, y, ice);
        ball(x, y, 16);
      }
      break;
    case 24:
      box(110, 61, 16, 417, gold);
      box(835, 61, 16, 417, ice);
      many(6, (i) => arrow(174, 103 + i * 66, 783, 103 + i * 66, '#90b1cc'));
      x = 184 + 589 * t;
      flash(x, 267, 25);
      label('+', x, 266, ink, 30);
      arrow(x + 39, 268, x + 139, 268);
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
      line(0, 402, 195, 402, gold, 4);
      ring(195, 402 - r, r, r, gold, 5, PI / 2 - a, PI / 2);
      ball(195 + r * sin(a), 402 - r + r * cos(a), 15);
      break;
    case 26:
    case 30: {
      const speed = n === 26 ? 0.32 + 0.68 * t : 1.04 + 0.45 * t;
      const orbit = launch(speed);
      const trajectory = orbit.map(([u, v]) => [441 + u * 209, 270 + v * 209]);
      const end = Math.min(trajectory.length - 1, Math.round(600 * Number(cv.dataset.fly ?? 1)));
      const clipEnd = trajectory.findIndex(([u, v]) => u > 930 || u < 30 || v < 28 || v > 512);
      const pos = clipEnd < 0 ? end : Math.min(end, clipEnd);
      planet('terra', 441, 270, 130);
      c.setLineDash([4, 9]);
      path(trajectory, '#9bd0ff9c', 2);
      c.setLineDash([]);
      path(trajectory.slice(0, end + 1), gold, 3);
      flash(441, 61, 6, ice);
      [x, y] = trajectory[pos];
      if (clipEnd >= 0 && end >= clipEnd) arrow(x - 60, y, x, y, gold);
      else sat(x, y, 0.41);
      if (end === trajectory.length - 1 && end < 600) flash(x, y, 13, gold);
      break;
    }
    case 27:
      skyline();
      road(481);
      car(782, 465);
      clock(174, 140, 81, 5.2 / (1 + 1.65 * t));
      many(4, (i) => alpha(0.35, () => car(454 - i * (38 + t * 64), 465, ice)));
      break;
    case 28:
      [0, 1].forEach((j) => {
        x = 245 + j * 460;
        h = j ? 145 + t * 217 : 228;
        a = 0.51 * cos(2.95 * sqrt(228 / h));
        line(x - 90, 88, x + 90, 88, white, 6);
        ring(x, 88, h, h, dim, 2, PI / 2 - 0.51, PI / 2 + 0.51);
        line(x, 88, x + h * sin(a), 88 + h * cos(a), white);
        ball(x + h * sin(a), 88 + h * cos(a), 31, j ? gold : ice);
      });
      break;
    case 29:
      planet('terra', 196, 270, 205);
      x = 505 + 341 * t;
      arrow(x - 34, 270, x - 34 - 85 * (309 / (x - 196)) ** 2, 270);
      ball(x, 270, 19);
      break;
    case 31:
      planet('sol', 480, 270, 49);
      [106, 209].forEach((r, i) => {
        a = t * T * (209 / r) ** 1.5;
        ring(480, 270, r, r, dim);
        planet(i ? 'terra' : 'lua', 480 + r * cos(a), 270 + r * sin(a), i ? 23 : 16);
      });
      break;
    case 32:
      a = PI + t * T;
      many(20, () => (a = PI + t * T + 0.8 * sin(a)));
      x = 480 + 340 * cos(a);
      y = 270 + 204 * sin(a);
      ring(480, 270, 340, 204, dim);
      planet('sol', 752, 270, 33);
      group(x, y, Math.atan2(y - 270, x - 752), () => {
        many(40, () => alpha(0.07, () => line(0, 0, 100 + rand() * 167, rand() * 49 - 24, ice, 4)));
        star(0, 0, 9);
      });
      break;
    case 33:
      group(394, 270, -0.55 + 1.1 * t, () => {
        ring(0, 0, 241, 141, '#38aaff', 20);
        planet('terra', 0, 0, 145);
        planet('lua', 419, 0, 46);
        arrow(-202, 0, -296, 0);
        arrow(202, 0, 296, 0);
      });
      break;
    case 34:
      line(480, 0, 480, 270, white);
      group(480, 270, 0.12 + 0.43 * t * t, () => {
        line(-220, 0, 220, 0, white, 7);
        ball(-220, 0, 26);
        ball(220, 0, 26);
      });
      ball(92 + t * 172, 83, 70, gold);
      ball(868 - t * 172, 457, 70, gold);
      break;
    case 35:
    case 38:
    case 39:
      group(480, 270, n === 35 ? t * 0.85 : 0, () => {
        planet('terra', 0, 0, 211, -0.177, 0.24);
        for (let j = -3; j <= 3; j++) {
          let f = sin(j * 0.42);
          path(
            Array.from({ length: 81 }, (_, i) => [
              211 * cos(PI * (i / 80 - 0.5)) * f,
              211 * sin(PI * (i / 80 - 0.5)),
            ]),
            abs(j) === 2 && n === 39 ? gold : '#ffffff75',
            abs(j) === 2 ? 3 : 1,
          );
        }
        if (n === 35)
          path(
            Array.from({ length: 111 }, (_, i) => [
              i * 3.4 - 187,
              -102 * sqrt(1 - ((i * 3.4 - 187) / 211) ** 2),
            ]),
            gold,
            7,
          );
        else {
          a = (t * PI) / 2;
          x = 211 * cos(a) * sin(0.84);
          y = -211 * sin(a);
          if (n === 38) line(-x, y, x, y, gold, 6);
          flash(-x, y, 9);
          flash(x, y, 9);
        }
      });
      break;
    case 36:
      many(7, (i) => ring(480, 270, 182 + i * 39, 128 + i * (9 + t * 9), '#689bcc60'));
      box(314, 148, 332, 244, '#1a375c', 9);
      many(1 + Math.floor(t * 18), () => {
        let q = rand() * 230;
        alpha(0.57, () =>
          path(
            [
              [317, 151 + q],
              [427 + rand() * 140, 151],
              [643, 375 - q * 0.82],
              [350 + rand() * 245, 389],
            ],
            gold,
            2,
          ),
        );
      });
      halo(480, 270, 251, gold, t * 0.77);
      break;
    case 37:
      alpha(0.42, () => image('hubble-lens'));
      box(0, 0, 960, 540, '#0006');
      disk(480, 270, 121, 0.39);
      if (!einstein(c, t)) ready = false;
      break;
    case 40:
      image('star', 480, 270, 830, 546, 'screen');
      if (t > 0.001) {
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
      }
      break;
    case 41:
    case 42:
    case 43:
      if (n === 43) {
        road(342);
        x = 203 + t * 463;
        car(x, 322);
        arrow(x - 77, 283, x - 20, 283);
        many(9, (i) => line(80, 369 + i * 4, x, 369 + i * 4, '#89ccff33'));
        break;
      }
      x = 480 + (n === 42 ? max(0, t - 0.57) * 439 : 0);
      road(352);
      box(x - 93, 198, 186, 145, '#925331', 8);
      many(14, (i) => box(x - 88 + i * 13, 204, 11, 132, i % 2 ? '#cd8753' : '#e59856'));
      if (n === 41) {
        arrow(x - 333, 270, x - 110, 270);
        if (t > 0.01) arrow(x + 110 + (t >= 0.73 && t <= 0.75 ? 223 : 300 * t), 270, x + 110, 270, ice);
      } else {
        if (t > 0.01) {
          arrow(x - 112 - 280 * t, 244, x - 112, 244);
          arrow(x + 108 + 280 * min(t, t > 0.57 ? 0.39 : 0.57), 325, x + 108, 325, ice);
        }
      }
      break;
    case 44:
    case 45:
    case 78:
      a = n === 78 ? 1 - t : t;
      h = 285 - 169 * a;
      y = 448 - h;
      box(274, y, 412, h, '#87ceff20');
      many(104, (i) => {
        let X = 290 + 376 * ((rand() + t * 0.26) % 1),
          Y = y + 11 + (h - 25) * rand(),
          col = n === 44 ? ice : 'hsl(' + (204 - 186 * a) + ' 94% 72%)';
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
      box(268, y - 15, 424, 21, white, 5);
      box(458, 0, 44, y - 15, dim);
      if (n === 78) box(410, y - 125, 140, 109, gold, 6);
      break;
    case 46:
      x = max(0.0, 1 - t * 1.8);
      ball(441 - 266 * x, 270, 61);
      ball(519 + 266 * x, 270, 61, gold);
      if (t > 0.54) {
        u = (t - 0.54) * 2.17;
        halo(480, 270, 210, white, 1 - u);
        wave(508 + 286 * u, 185, 112, 22, 7, gold);
      }
      break;
    case 47:
      r = t < 0.62 ? 64 + 132 * (t / 0.62) ** 2 : 196 - (174 * (t - 0.62)) / 0.38;
      alpha(clamp((t - 0.61) * 6), () => image('solar-system-880', 480, 270, 1150, 573, 'screen'));
      if (t < 0.8) planet('sol', 480, 254, r, t * 0.14);
      else flash(480, 254, r * 0.5, ice);
      label(t < 0.27 ? 'Sol atual' : t < 0.77 ? 'Gigante vermelha' : 'Núcleo exposto', 480, 481);
      break;
    case 49:
      image('azul', 480, 270, 426 - t * 240, 426 - t * 240, 'screen');
      many(7, (i) => group(480, 270, (T * i) / 7, () => arrow(0, -223, 0, -204 + t * 99)));
      break;
    case 52:
      alpha(0.8, () => image('hero-eclipse'));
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
      break;
    case 53:
    case 54:
    case 55:
      if (n === 53) {
        [x, y] = spiral(c, t, second);
        halo(480, 291, 155, '#ffa259', 0.38);
        star(x, y, 11, gold);
        ring(x, y, 24, 24, gold, 3);
        label('Sol', x, y - 47, white, 30);
      }
      if (n === 54) {
        disk(480, 270, 328);
        ring(480, 270, 47 + t * 177, 47 + t * 177, '#ffc36b90', 29);
      }
      if (n === 55) {
        image('/imagens/m51');
        halo(480, 270, 429, '#1b87ff', 0.35 * t);
        ring(480, 270, 344, 212, white, 1.8);
        a = 0.6 + t * 1.84;
        flash(480 + 344 * cos(a), 270 + 212 * sin(a), 10, white);
        arrow(800, 276, 767 - t * 139, 276, gold);
      }
      break;
    case 56:
      disk(146 + 668 * t, 201, 248, t * 1.5);
      disk(814 - 668 * t, 332, 230, -t * 1.93);
      alpha(clamp((t - 0.2) * 4) * clamp((1.27 - t) * 1.5), () => {
        halo(480, 270, 180, red, 0.9);
        field(480, 270, 54, 132, 857, '#ffcd92c9', 2);
      });
      break;
    case 57:
      road(338);
      x = t < 0.5 ? 106 + t * 592 : 402 + (t - 0.5) * 296;
      car(x, 320);
      car(max(504, x + 102), 320, ice);
      if (abs(t - 0.5) < 0.1) halo(x + 51, 301, 92, gold, 1 - abs(t - 0.5) * 10);
      break;
    case 58:
      image('cosmic-web', 480 + t * 274, 270 - t * 91, 960 + 1880 * t, 540 + 900 * t);
      break;
    case 59:
      field(480, 270, 437, 247, 40 + t * 2592, '#a3d3ffc9', 3);
      field(480, 270, 89, 87, 87, gold, 3);
      ring(480, 270, 99, 99, '#ffffffa6', 2);
      break;
    case 60:
    case 61:
      if (n === 60) {
        alpha(1 - t, () => image('cosmic-web'));
        alpha(t, () => image('ancient-light'));
      } else {
        c.filter = 'blur(' + t * 22 + 'px)';
        image('cosmic-web', 480, 270, 1066, 636);
        c.filter = 'none';
        r = 31 + 171 * t;
        ring(480, 270, r, r, white, 2);
      }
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
      break;
    }
    case 63:
    case 83:
      many(7, (i) => {
        a = i / 6;
        u = n === 63 ? a ** (1 - 0.62 * t) : a + (2 * t - 1) * 0.79 * (a * a - a);
        x = 97 + 766 * u;
        flash(x, 279, 9, i === 6 ? gold : ice);
        if (i < 6) clock(x, 187, 21, i * 0.97);
      });
      break;
    case 64:
      skyline();
      road(473);
      car(818, 452);
      track(480, 163, 5.3 - 3.8 * t, 101);
      many(6, (i) => alpha(0.44, () => car(90 + 691 * (i / 6) ** (1.65 - t * 1.27), 452, ice)));
      break;
    case 65: {
      const home = Number(cv.dataset.home || 0);
      const points = locations(t, home);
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
        if (i === home) {
          ring(x, y, 46, 46, gold, 3);
          label('Você', x, y - 70, white, 28);
        }
      }
      break;
    }
    case 66: {
      const s = 1 + t * 0.91;
      many(5, (i) => {
        line(480 + (i - 2) * 65 * s, 270 - 130 * s, 480 + (i - 2) * 65 * s, 270 + 130 * s, '#94ccff66');
        line(480 - 130 * s, 270 + (i - 2) * 65 * s, 480 + 130 * s, 270 + (i - 2) * 65 * s, '#94ccff66');
      });
      many(19, (i) => {
        let a = i * 2.4,
          r = 24 * sqrt(i) * s;
        x = 480 + cos(a) * r;
        y = 270 + sin(a) * r;
        star(x, y, 5, ice);
        if (i === 3) ring(x, y, 25, 25, gold, 3);
      });
      break;
    }
    case 68:
    case 74:
      alpha(n === 68 ? 0.31 : 0.32 * (1 - t), () => image('primordial-880'));
      if (n === 74) alpha(t, () => image('webb-deep-field'));
      a = n === 74 ? 1 - t : 1;
      many(280 * a, () => dot(960 * rand(), 540 * rand(), 2 + rand() * 4, ice));
      x = 47;
      y = 249;
      many(n === 68 ? Math.floor(t * 13) : 13, (i) => {
        u = x + 65;
        v = 267 + (rand() - 0.5) * 325 * a;
        line(x, y, u, v, gold, 4);
        if (a > 0.23) dot(u, v, 6, ice);
        x = u;
        y = v;
      });
      flash(x, y, 10);
      break;
    case 69:
    case 73:
    case 76:
    case 95:
      if (n === 69) {
        r = 405 - 214 * t;
        gas(480, 270, 2 * r, 388 - 131 * t, 97);
        many(3, (i) => wave(480 - r, 270 + (i - 1) * 62, 2 * r, 18, 18, gold));
      }
      if (n === 73) {
        wave(90, 172, 780, 28, 12, ice);
        label('Neutrinos', 480, 86);
        wave(90, 399, 780, 28, 12 + t * 8, gold);
        label('Fótons', 480, 315);
      }
      if (n === 76) {
        wave(50, 270, 860, 89, 27 / (1 + t * 5), 'hsl(' + (49 - t * 42) + ' 100% 67%)');
        many(18, (i) => {
          x = 50 + (860 * (0.5 + 2 * i) * (1 + t * 5)) / 27;
          dot(x, 359, 7);
        });
      }
      if (n === 95) many(6, (i) => star(116 + i * (78 + 67 * t), 270, 20 - 14 * t, gold));
      break;
    case 70:
      x = 328 - 243 * t;
      ball(480, 262 - x * 0.46, 87, gold);
      label('+', 480, 262 - x * 0.46, ink, 50);
      [-1, 1].forEach((j) => {
        ball(480 + j * x, 285 + x * 0.32, 65);
        label('−', 480 + j * x, 285 + x * 0.32, ink, 42);
      });
      ring(480, 270, 194, 194, '#ffffff80');
      break;
    case 71:
      ball(473, 271, 57, dim);
      x = 160 + 224 * t;
      y = 613 + 224 * t;
      arrow(401, 270, x, 167, ice);
      arrow(547, 270, y, 371);
      ball(x, 167, 18);
      star(y, 371, 10, gold);
      label('Elétron', x, 102);
      label('Antineutrino', y, 435);
      break;
    case 72:
      image('iss-sunrise', 480, 420, 1170, 794);
      box(0, 0, 960, 540, '#0005');
      y = 123 + 301 * t;
      x = 311 + y * 0.83;
      line(361, 60, x, y, ice, 4);
      flash(x, y, 11);
      clock(761, 167, 67, 5.7 * (1 - 0.86 * t));
      break;
    case 75: {
      const total = clamp((t - 0.84) / 0.16);
      alpha(total * 0.84, () => image('hero-eclipse', 480, 270, 1367, 911));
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
      break;
    case 79:
      alpha(0.3 + t * 0.68, () => image('dark-matter'));
      halo(480, 270, 400, ice, 0.37 * t);
      disk(480, 270, 197, 0.3);
      alpha(t, () => field(480, 270, 385, 225, 2127, '#98c7ff88', 1.9));
      break;
    case 80:
      r = 44 + 183 * t;
      many(1909, () => {
        let a = rand() * T,
          w = 241 * sqrt(rand());
        dot(480 + w * cos(a), 270 + w * sin(a), 2, w <= r ? gold : '#7087a677');
      });
      ring(480, 270, r, r, white, 2);
      flash(480 + cos(0.6) * r, 270 + sin(0.6) * r, 10);
      break;
    case 81:
      image('/atlas/virgo');
      star(608, 246, 43 / (1 + t * 13), white);
      break;
    case 82:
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
        label(['Radiação', 'Matéria', 'Energia escura'][i], x, 428, i === Math.round(2 * t) ? gold : white);
      });
      break;
    case 84:
      r = 98 + 137 * t;
      box(480 - r, 268 - r, 2 * r, 2 * r, '#003dab', 13);
      many(214, () => dot(480 + (rand() - 0.5) * 1.89 * r, 268 + (rand() - 0.5) * 1.89 * r, 3, white));
      break;
    case 85:
    case 86:
    case 87:
    case 88:
      a = n === 85 ? 1 - 0.94 * t : n === 86 ? 0.39 + 0.28 * t : n === 87 ? 0.21 + 0.76 * t : 0.89 - 0.81 * t;
      if (n === 86) field(480, 270, 303 + 683 * t, 193 + 491 * t, 811, white);
      else field(480, 270, 499, 296, 734, '#85baff99');
      field(480, 270, 374 * a, 207 * a, 1011, '#ffcf9bdd', 2);
      halo(480, 270, 368 * a, gold, 0.26);
      if (n === 87)
        many(6, (i) =>
          group(480, 270, (T * i) / 6, () => {
            if (abs(t - 0.5) > 0.1) arrow(0, -167, 0, -167 + (1 - 2 * t) * 78, white);
          }),
        );
      if (n === 88)
        many(9, (i) => {
          line(i * 120, 0, i * 120, 540, '#ffffff26');
          line(0, i * 120 + 30, 960, i * 120 + 30, '#ffffff26');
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
            '#ffdd99b0',
            2,
          );
        } else line(x, 16, x, 491, '#97bce639');
      });
      flash(480, 165, 6 + t * 11);
      break;
    case 90:
      r = 111 * (1 + t);
      dot(480, 270, r, '#2858ac');
      field(480, 270, r, r, 72 * (1 + t) ** 2, white, 3);
      ring(480, 270, 111, 111, gold, 3);
      ring(480, 270, r, r, white, 2);
      break;
    case 91:
      skyline(10 * t);
      alpha(0.68, () => box(0, 0, 960, 540, ink));
      many(8, (i) => box(67 + i * 117, 20, 8, 512, dim));
      x = 352 + 243 * t;
      box(x - 54, 132, 108, 470, '#ba7351', 55);
      box(x - 40, 172, 80, 93, '#e7b097', 38);
      break;
    case 92:
    case 93:
      y = n === 92 ? 87 : 314 - t * 230;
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
      break;
    case 94:
      skyline(-460 * t);
      box(0, 0, 960, 540, '#040812bf');
      x = 337 + 231 * t;
      y = 115 + 191 * t;
      line(x, y, x, 437, '#9ba6b5', 13 - 9 * t);
      flash(x, y, 38 / (1 + t * 5));
      halo(x, y, 321 / (1 + t * 5), gold, 0.71);
      break;
    case 96:
    case 97:
      r = n === 96 ? 175 : 15 + t * 202;
      if (n === 96) field(480, 270, 462, 263, 64 + 2531 * t, white, 1.3);
      many(n === 96 ? 13 + t * 587 : 700, () => {
        a = rand() * T;
        u = r + rand() * 34 - 17;
        dot(480 + u * cos(a), 270 + u * sin(a), 1 + rand() * 1.8, ice);
      });
      if (n === 97) {
        ring(480, 270, r, r, ice);
        ring(480, 270, 217, 217, '#ffffff4f');
      }
      star(480, 270, 9, gold);
      break;
    case 98:
      a = (PI / 2) * t;
      x = 224 * cos(a);
      y = 143 * sin(a);
      planet('terra', 480, 504, 57);
      [-1, 1].forEach((j) => {
        line(480, 457, 480 + j * x, 201 + j * y, dim);
        disk(480 + j * x, 201 + j * y, 49);
      });
      line(480 - x, 201 - y, 480 + x, 201 + y, gold, 6);
      break;
    case 99:
    case 100:
      many(5, (i) => dot(480, 270, 207 - i * 37, i % 2 ? '#234e84' : '#dce9f4'));
      line(480, 47, 480, 493, ice);
      line(260, 270, 700, 270, ice);
      if (n === 99) {
        let count = 1 + Math.floor(68 * t),
          mx = 0,
          my = 0;
        many(count, () => {
          x = 563 + 152 * (rand() - 0.5);
          y = 228 + 153 * (rand() - 0.5);
          dot(x, y, 6, ink);
          mx += x;
          my += y;
        });
        flash(mx / count, my / count, 11, red);
      } else field(480 + 112 * (1 - t), 270 - 89 * (1 - t), 32, 32, 21, ink, 5);
      break;
    case 101:
    case 102:
      if (n === 101) halo(480, 61, 314, gold, t);
      many(43 * 20, (i) => {
        x = i % 43;
        y = Math.floor(i / 43);
        let k =
          n === 101
            ? 0.07 * rand() + t * 1.25
            : 0.68 * (1 - t) + 0.1 * rand() + 0.97 * exp(-((x - 23) ** 2 + (y - 8) ** 2) / 6);
        alpha(0.065 + 0.925 * clamp(k), () => box(95 + x * 18, 108 + y * 18, 15, 15, ice, 2));
      });
      break;
    case 103:
      image('webb-deep-field');
      box(0, 0, 960, 540, '#01071288');
      ring(476, 230, 68, 68, white, 2);
      star(476, 230, 7);
      [0, 1].forEach((i) => {
        x = 280 + 400 * i;
        dot(x, 427, 73, ink);
        ring(x, 427, 64, 64, dim);
        ring(
          x,
          427,
          64,
          64,
          i ? gold : ice,
          8,
          -PI / 2,
          -PI / 2 + T * (i ? 0.06 + 0.88 * t : 0.94 - 0.88 * t),
        );
        label(i ? 'Explosão' : 'Estrela', x, 428, white, 23);
      });
      break;
    case 104:
      many(5, (i) => {
        r = 22 + (i - 2) * 9 * t;
        star(145 + 167 * i, 270, r, white);
      });
      break;
    case 105:
      [0, 1].forEach((i) => {
        x = 244 + i * 472;
        track(x, 245, 0.2 + t * 1.74 + 0.95 * i, 147);
        label(i ? 'Com o livro' : 'Sem o livro', x, 446);
      });
      break;
    case 106:
      image('/museu/fotografias/planck-cmb-mapa');
      clip(0, 0, 960 * t, 540, () => {
        image('/imagens/m51');
        star(357, 173, 21);
      });
      line(960 * t, 0, 960 * t, 540, white, 3);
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
      break;
    case 108:
      image('/atlas/m31', 480, 202, 960 + 90 * t, 397 + t * 43);
      box(0, 401, 960, 139, ink);
      stripe(465, 32 - 120 * t);
      break;
    case 109:
      x = 824 - 424 * t;
      y = (x - 92) * 0.28;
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
      break;
    case 110:
      alpha(0.43, () => image('webb-deep-field'));
      [-1, 1].forEach((j) => {
        x = 480 + j * 339 * (2 * t - 1);
        u = 480 + j * 339 * (2 * t - 1) * (t < 0.5 ? 1 : 0.19);
        halo(x, 270, 177, ice, 0.86);
        field(x, 270, 128, 172, 465, '#75caffbb', 1.7);
        halo(u, 270, 163, red, 0.9);
        field(u, 270, 76, 163, 669, '#ff956fa6', 1.8);
      });
      break;
    case 111:
      alpha(0.44, () => image('webb-deep-field'));
      halo(480, 270, 280, ice, t * 0.64);
      many(25, (i) =>
        group(480, 270, (T * i) / 25, () => {
          u = 129 + rand() * 114;
          ring(0, 0, u, u, white, 3, 0.3, 0.326 + t * rand() * 0.24);
        }),
      );
      break;
    case 112:
    case 114:
      if (n === 112) {
        disk(480, 270, 81);
        many(11, (i) =>
          group(480, 270, (T * i) / 11, () => {
            many(4, (j) => {
              let a = j / 3;
              r = 87 + 82 * a + 73 * (2 * t - 1) * a * a * 0.5;
              flash(r, 0, 4 + j, ice);
            });
          }),
        );
      } else {
        path(
          Array.from({ length: 121 }, (_, i) => {
            let a = i / 120;
            return [111 + 740 * a, 270 + sin(PI * a) ** 2 * 177 * (1 - 2 * t)];
          }),
          ice,
          4,
        );
        many(6, (i) => {
          a = i / 5;
          star(111 + 740 * a, 270 + sin(PI * a) ** 2 * 177 * (1 - 2 * t), 9, gold);
        });
      }
      break;
    case 113:
      [0, 1].forEach((i) => {
        r = 91 + 88 * i;
        x = 243 + i * 470;
        dot(x, 270, r, '#152b49');
        ring(x, 270, r, r, dim);
        field(x, 270, r, r, i ? 21 + 342 * t : 89, ice, 3);
      });
      break;
    case 115:
      many(4, (i) => jet(136 + 231 * i, 270, (6 + 8 * t) * 1.72 ** i));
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
      break;
    case 117: {
      const rad = second ? 79 : 39;
      const d = 175;
      x = 127 + t * 706;
      halo(480, 229, 238, '#ff7223', 0.56);
      planet('sol', 480, 229, d, 0.25, 0);
      dot(x, 229, rad, '#030610');
      ring(x, 229, rad, rad, '#4488c077', 2);
      const fraction = covered(abs(x - 480) / d, rad / d);
      label('Luz recebida', 283, 471);
      box(410, 461, 337, 21, '#25354c', 10);
      box(410, 461, 337 * (1 - fraction), 21, gold, 10);
      break;
    }
    case 118:
      x = second ? 682 : 514;
      y = second ? 345 : 223;
      many(5200, (i) => {
        const s = 0.21 + 0.79 * rand();
        alpha(s * (1 - 0.75 * t), () => dot(rand() * 960, rand() * 540, rand() * 2.05 + 0.3, '#bbc6e9'));
      });
      alpha(0.18 + 0.8 * t, () => {
        field(x, y, 21, 20, 22 + 96 * t, white, 1.5);
        halo(x, y, 26, white, t);
      });
      ring(x, y, 64, 64, gold, 2);
      dot(282, 285, 4, '#ff97b8');
      ring(282, 285, 28, 28, '#ff97b8', 2);
      if (second) {
        label('Mesmo pixel', 282, 346);
        label('Céu deslocado', 682, 450);
      }
      break;
    default:
      throw Error('Cena ausente: ' + n);
  }
  c.restore();
  return ready;
}
