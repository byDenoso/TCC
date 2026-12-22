// Render physical comparisons above an audit trail of the actual sampled values.
// Draw one physical model for the trajectory, marker and numerical readout.
import { readSeries, curveFor, lateralDistance } from './series';
import { ease, type Cut } from './cut';
import { compact } from '../lib/school';
import { salt } from '../journey/physics';
import { corCorpoNegro } from '../components/viagem/fisica';

type C = CanvasRenderingContext2D;
type Photo = (file: string, x: number, y: number, w: number, h: number, opacity?: number) => void;
const { cos, sin, sqrt, abs, PI } = Math,
  tau = 2 * PI;
const reading = new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 6 });
const ice = '#aad9ff',
  light = '#f3f8ff',
  gold = '#f6d59b',
  grey = '#6888a7',
  space = '#071221';
function pen(c: C) {
  const line = (x: number, y: number, u: number, v: number, col = grey, w = 1.7) => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
  };
  const disk = (x: number, y: number, r: number, col: string | CanvasGradient, q = 1) => {
    c.beginPath();
    c.ellipse(x, y, r, r * q, 0, 0, tau);
    c.fillStyle = col;
    c.fill();
  };
  const orbit = (x: number, y: number, r: number, q = 1, col = grey, w = 1.4) => {
    c.beginPath();
    c.ellipse(x, y, r, r * q, 0, 0, tau);
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  };
  const halo = (x: number, y: number, r: number, col = ice, q = 1) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col + 'ad');
    g.addColorStop(0.22, col + '4e');
    g.addColorStop(1, col + '00');
    c.save();
    c.translate(x, y);
    c.scale(1, q);
    disk(0, 0, r, g);
    c.restore();
  };
  const star = (x: number, y: number, r: number, col = gold) => {
    halo(x, y, 3 * r, col);
    disk(x, y, r, col);
    halo(x, y, r, '#fffce6');
  };
  const ball = (x: number, y: number, r: number, base = ice) => {
    const g = c.createRadialGradient(x - r * 0.42, y - r * 0.48, 0, x, y, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.34, base);
    g.addColorStop(0.89, '#172439');
    g.addColorStop(1, '#527697');
    disk(x, y, r, g);
  };
  const txt = (
    s: string,
    x: number,
    y: number,
    color = light,
    size = 25,
    align: CanvasTextAlign = 'center',
    cap = 700,
  ) => {
    c.fillStyle = color;
    c.font = '500 ' + size + 'px "Figtree Variable",sans-serif';
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillText(s, x, y, cap);
  };
  const arrow = (x: number, y: number, u: number, v: number, col = gold) => {
    const a = Math.atan2(v - y, u - x);
    line(x, y, u, v, col, 3);
    for (const s of [-1, 1]) line(u, v, u - 13 * cos(a + s * 0.51), v - 13 * sin(a + s * 0.51), col, 3);
  };
  const wave = (cycles: number, amp: number, baseline: number, phase: number, col: string) => {
    c.beginPath();
    for (let j = 0; j <= 640; j++) c.lineTo(130 + j, baseline - amp * sin((tau * cycles * j) / 640 + phase));
    c.strokeStyle = col;
    c.lineWidth = 3;
    c.stroke();
  };
  return { line, disk, orbit, halo, star, ball, txt, arrow, wave };
}
export function graph(c: C, clip: Cut, u: number, photo: Photo) {
  const { points, from, to, discrete } = clip.series!;
  const labels = clip.n === 31 ? ['Raio consultado (ua)', clip.series!.labels[1]] : clip.series!.labels;
  const n = clip.n;
  const { point: [x, y], progress: t } = readSeries(clip, u);
  const [a] = points[from], [d] = points[to];
  let legend = '';
  const arg = x,
    val = y;
  const { line, disk, orbit, halo, star, ball, txt, arrow, wave } = pen(c);
  c.setTransform(c.canvas.width / 900, 0, 0, c.canvas.height / 550, 0, 0);
  c.clearRect(0, 0, 900, 550);
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  function cart(px: number, py: number, clr = gold) {
    const body = c.createLinearGradient(px, py - 47, px, py);
    body.addColorStop(0, clr);
    body.addColorStop(1, '#23364c');
    c.beginPath();
    c.roundRect(px - 49, py - 54, 98, 37, 9);
    c.fillStyle = body;
    c.fill();
    for (const v of [-30, 30]) {
      disk(px + v, py - 13, 14, space);
      orbit(px + v, py - 13, 13, 1, ice, 2);
      ball(px + v, py - 13, 6);
    }
  }
  const planet = (px: number, py: number, r: number) => {
    halo(px, py, r * 1.25, ice);
    ball(px, py, r);
    c.save();
    c.beginPath();
    c.arc(px, py, r, 0, tau);
    c.clip();
    photo('/atlas/terra.webp', px, py, r * 2.55, r * 2.55);
    c.restore();
    orbit(px, py, r, 1, ice);
  };
  const galaxy = (px: number, py: number, r: number) => {
    halo(px, py, 1.4 * r, '#709de0', 0.52);
    for (let j = 0; j < 680; j++) {
      const rr = r * sqrt(salt(j + 17)),
        ang = (5 * rr) / r + ((j % 3) * tau) / 3 + 1.64 * (salt(j + 746) - 0.5);
      disk(px + rr * cos(ang), py + rr * sin(ang) * 0.49, 0.44 + 1.3 * salt(j + 3), j % 7 ? '#cce5ffbd' : gold);
    }
    star(px, py, 0.16 * r);
  };
  const baseline = 194;
  if (n <= 4 || [41, 42, 43, 57].includes(n)) {
    line(80, baseline, 820, baseline, ice, 2);
    for (let i = 0; i <= 18; i++) line(90 + i * 40, 201, 84 + i * 40, 212, grey);
    if (n === 2) {
      const tx = 142 + 350 * t;
      c.fillStyle = '#172d43';
      c.beginPath();
      c.roundRect(75, 148, 755, 40, 20);
      c.fill();
      for (let j = 0; j < 14; j++) {
        const rx = 105 + ((j * 49 + 525 * t) % 696);
        orbit(rx, 168, 11, 1, grey, 2);
        line(rx, 168, rx + 9 * cos(12 * t), 168 + 9 * sin(12 * t), ice);
      }
      cart(tx, 147, ice);
      line(tx, 98, tx, 73, ice, 4);
      disk(tx, 72, 10, gold);
      arrow(tx, 57, tx - 62, 57, ice);
      arrow(570, 99, 756, 99);
      txt('Robô', tx, 26);
      txt('Esteira', 666, 65, gold);
      line(139 + 525 * t, 149, 139 + 525 * t, 190, gold, 5);
    } else if (n === 42 || n === 41) {
      c.fillStyle = '#25405b';
      c.fillRect(380, 84, 140, 108);
      c.strokeStyle = ice;
      c.strokeRect(380, 84, 140, 108);
      line(380, 84, 520, 191);
      line(520, 84, 380, 191);
      if (n === 42) {
        arrow(526, 135, 526 + 29 * arg, 135);
        arrow(374, 135, 374 - 29 * arg, 135, ice);
        txt('Atrito', 243, 83, ice);
        txt('Puxão', 654, 83, gold);
      } else if (abs(arg) > 0.05) arrow(450, 55, 450 + arg * 31, 55);
      else txt('Forças em equilíbrio', 450, 45);
    } else if (n === 57) {
      cart(124, 193, ice);
      cart(436, 193);
      cart(604, 193, ice);
      cart(702, 193);
      line(519, 33, 519, 206, grey);
      arrow(124, 109, 202, 109, ice);
      if (arg < -0.2) arrow(436, 109, 436 + 26 * arg, 109);
      if (val > 0.1) arrow(693, 109, 693 + 26 * val, 109);
      txt('Pesado', 131, 45, ice);
      txt('Leve', 433, 45, gold);
      txt(val > 0.1 ? 'Após o choque' : 'Em repouso', 676, 45, light);
    } else {
      const m = n === 3 ? 675 - 450 * t : n === 4 ? 148 + 596 * (2 * t - t * t) : 370 + 227 * t;
      if (n === 3) {
        line(450, 107, 450, 205, '#e1eafa66', 2);
        txt('0 m', 450, 70, light);
      }
      cart(m, 193);
      const delta = n === 3 ? -100 : n === 4 ? 135 * (1 - t) : 127;
      if (abs(delta) > 3) arrow(m, 101, m + delta, 101);
      if (n === 4) txt('Frenagem', 225, 40, ice);
      if (n === 43) txt('Mesma força', 430, 42, gold);
    }
  } else if (n === 6) {
    line(261, 216, 695, 216);
    disk(389, 215, 7, ice);
    for (const [i, h] of [a, arg].entries()) {
      const rise = 202 * Math.tan((h * PI) / 180),
        clr = i ? gold : ice;
      line(389, 216, 591, 216 - rise, clr, 2);
      line(591, 216, 591, 216 - rise, clr, 7);
      disk(591, 216 - rise, 6, clr);
    }
    txt('Linha de visão', 305, 73, ice);
    txt(compact(arg) + '°', 500, 189, gold);
  } else if (n === 8) {
    const end = 110 + 310 * arg;
    for (let i = -3; i <= 3; i++) line(110, 116, 790, 116 + i * 34, '#fcc77870');
    star(110, 116, 41);
    c.fillStyle = '#2f547d';
    c.fillRect(end - 19, 56, 38, 120);
    for (let i = 0; i <= 5; i++) line(end - 19, 56 + 24 * i, end + 19, 56 + 24 * i, ice, 1);
    line(end, 56, end, 176, ice, 1);
    line(110, 205, end, 205, gold, 2);
    for (const px of [110, end]) line(px, 198, px, 212, gold, 2);
    txt(reading.format(arg) + ' ua', 0.5 * (110 + end), 179, gold);
  } else if (n === 10 || n === 11) {
    // The pulse goes one way. Distance is proportional to time, not an oscillating offset.
    const end = 136 + 290 * arg;
    planet(136, 114, 51);
    line(188, 114, 778, 114, grey, 2);
    arrow(188, 114, end, 114);
    for (const r of [19, 33, 47]) {
      c.beginPath();
      c.arc(end, 114, r, -0.82, 0.82);
      c.strokeStyle = ice;
      c.lineWidth = 2;
      c.stroke();
    }
    legend = 'Pulso de rádio · só ida';
    txt(legend, 450, 42, ice);
    if (n === 11) txt('Ida e volta: ' + reading.format(2 * val) + ' min', 450, 192, gold);
  } else if (n === 20) {
    // Collinear velocities (in units of c). The endpoint alone represents a photon.
    const photon = arg === 1;
    legend = photon ? 'Luz no vácuo: c nos dois referenciais' : 'Sonda · nave a 0,6 c';
    txt(legend, 450, 30, photon ? gold : light, 28);
    for (const [i, speed] of [arg, val].entries()) {
      const base = 90 + 76 * i, col = i ? gold : ice;
      txt(i ? 'Laboratório' : 'A bordo', 252, base, col, 25, 'right');
      line(287, base, 737, base, grey, 2);
      line(287, base - 10, 287, base + 10, grey, 2);
      line(737, base - 10, 737, base + 10, light, 2);
      if (speed > 0.04) arrow(287, base, 287 + 450 * speed, base, col);
      else disk(287 + 450 * speed, base, 5, col);
      txt('c', 767, base, light);
    }
    txt('0', 287, 204, grey, 22);
  } else if (n === 107 || n === 108) {
    const end = 426 + 316 * t;
    galaxy(111, 120, 86);
    line(179, 120, end - 55, 120, grey, 2);
    galaxy(end, 120, 86);
  } else if ([13, 14, 48, 49].includes(n)) {
    const r = n === 49 ? 77 * val : n === 48 ? 64 * arg ** 0.55 : 77;
    const temp = n === 13 ? arg : n === 14 ? arg * 5772 : 5800;
    const rgb = corCorpoNegro(temp);
    const shade =
      '#' +
      rgb
        .map((d) =>
          Math.round(255 * d)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('');
    star(450, 119, r, n === 48 || n === 49 ? ice : shade);
    if (n === 48) orbit(450, 119, 64, 1, gold);
    if (n === 49) orbit(450, 119, 77, 1, grey);
    if (n === 13 || n === 14) {
      for (const sign of [-1, 1]) {
        c.beginPath();
        for (let j = 0; j <= 217; j++)
          c.lineTo(450 + sign * (108 + j), 119 - 18 * sin(j * 0.071 * (n === 13 ? arg / 3000 : arg)));
        c.strokeStyle = shade;
        c.lineWidth = 3;
        c.stroke();
      }
    }
  } else if ([16, 17, 18, 59, 67, 77].includes(n)) {
    line(125, 118, 778, 118);
    if (n === 16) {
      wave(4, 34, 118, 0, '#a1c8ec88');
      wave(4, 34, 118, (arg * PI) / 180, '#ffa89499');
      wave(4, 68 * cos((arg * PI) / 360), 118, (arg * PI) / 360, gold);
    } else if (n === 17) {
      for (let i = -32; i <= 32; i++) {
        const offset = (i * 21) / arg;
        if (abs(offset) > 326) continue;
        const g = c.createLinearGradient(0, 30, 0, 215);
        g.addColorStop(0, '#bcdeff00');
        g.addColorStop(0.5, ice);
        g.addColorStop(1, '#bcdeff00');
        c.fillStyle = g;
        c.fillRect(445 + offset, 30, 10, 185);
      }
    } else if (n === 18) {
      line(130, 30, 130, 205, ice, 4);
      line(770, 30, 770, 205, ice, 4);
      wave(x / 2, 76, 118, 0, gold);
    } else {
      const freq = n === 59 ? (3 * arg) / 0.1 : n === 67 ? 6 / (1 + arg) : 6 * (1 + arg);
      wave(freq, 55, 118, n === 77 ? 0 : tau * t, n === 67 ? '#ffac97' : ice);
      if (n === 77) {
        legend = 'Na época indicada · frequência típica';
        txt(legend, 450, 30, ice);
      }
    }
  } else if (n === 27 || n === 28) {
    line(103, 20, 791, 20);
    line(103, 219, 791, 219);
    for (const [i, rel] of [0.25, 1].entries()) {
      const px = i ? 615 : 276,
        f = n === 27 ? Math.min(1, (t * 1.17) / sqrt(rel)) : t / sqrt(rel);
      const angle = 0.25 * cos(tau * f),
        xx = px + (n === 28 ? sin(angle) * rel * 174 : 0);
      const yy = n === 27 ? 200 - 175 * rel * (1 - f * f) : 22 + cos(angle) * 174 * rel;
      if (n === 28) line(px, 20, xx, yy, light, 2);
      else {
        c.setLineDash([4, 6]);
        line(px, 200 - 175 * rel, px, 200);
        c.setLineDash([]);
      }
      ball(xx, yy, 17, i ? gold : ice);
    }
  } else if ([29, 30, 31, 32, 34, 51, 52, 116, 25].includes(n)) {
    if (n === 51 || n === 52 || n === 116) {
      const radius = n === 116 ? 4.9 * arg : n === 52 ? arg * 4.3 : 34;
      halo(450, 118, radius * 1.8, '#ff9748');
      disk(450, 118, radius, '#01040a');
      orbit(450, 118, radius, 1, '#ffbb78', 2);
      if (n === 51) {
        star(450 + arg * radius, 118, 7, ice);
        for (let j = 0; j < 5; j++) line(650 + (j * 26) / val, 86, 650 + (j * 26) / val, 150, ice, 2);
      }
      if (n === 52) orbit(450, 118, radius * 3, 1, ice, 2);
    } else if (n === 25) {
      orbit(450, 118, 100, 1, grey);
      const r = 10 / arg;
      orbit(450, 118, r, 1, ice, 2);
      star(450 + r * cos(t * tau), 118 + r * sin(t * tau), 6);
    } else if (n === 31) {
      // Same clock, two fixed semimajor axes. Never change the orbit during one revolution.
      for (const [i, r] of [1, 2].entries()) {
        const px = i ? 641 : 232, rr = 83 * r, phi = (tau * t) / r ** 1.5, col = i ? gold : ice;
        orbit(px, 115, rr, 0.39);
        c.beginPath();
        c.ellipse(px, 115, rr, rr * 0.39, 0, 0, phi);
        c.strokeStyle = col;
        c.lineWidth = 3;
        c.stroke();
        star(px, 115, 17);
        ball(px + rr * cos(phi), 115 + rr * 0.39 * sin(phi), 10, col);
        txt(r + ' ua', px, 214, col);
      }
      legend = 'Órbitas fixas · tempo decorrido (anos): ' + compact(t);
      txt(legend, 450, 21, light, 24);
    } else if (n === 32) {
      const radius = 222, q = sqrt(1 - arg * arg) * 0.41;
      orbit(450, 116, radius, q);
      star(450 + radius * arg, 116, 23);
      for (const sign of [-1, 1]) {
        const px = 450 + sign * radius, col = sign > 0 ? gold : ice;
        ball(px, 116, 10, col);
        arrow(px, 116, px, 116 - sign * 46 / (1 - sign * arg), col);
        txt(sign > 0 ? 'Periastro' : 'Apoastro', px + 82 * sign, 115, col);
      }
      legend = 'Setas: rapidez nos extremos da mesma órbita';
    } else if (n === 34) {
      // Show a pair at fixed separation; magnify the tidal difference, never the common free fall.
      planet(161, 110, 62);
      const near = 161 + 210 * arg, far = near + 143;
      for (const [i, x] of [near, far].entries()) {
        const color = i ? ice : gold;
        ball(x, 109, 14, color);
        arrow(x - 17, 109, x - 17 - (55 / arg ** 2 + (i ? 0 : 52 * val)), 109, color);
        txt(i ? 'Longe' : 'Perto', x, 63, color);
      }
      line(near, 143, far, 143, grey, 2);
      for (const px of [near, far]) line(px, 138, px, 148, grey, 2);
      legend = 'Maré · separação e diferença ampliadas';
      txt(legend, 450, 203, light);
    } else {
      const dist = 74 * arg;
      planet(250, 118, 74);
      line(250, 118, 250 + dist, 118, ice);
      ball(250 + dist, 118, 9, gold);
      if (n === 30) arrow(250 + dist, 85, 250 + dist + 126 / sqrt(arg), 85);
      else arrow(250 + dist, 83, 250 + dist - 103 / arg ** 2, 83);
    }
  } else if ([44, 45, 46, 70, 71, 72, 73, 23, 24].includes(n)) {
    if (n === 70) {
      for (let j = 0; j < 3; j++) {
        const px = 333 + j * 117;
        ball(px, 118, 49, j < x ? gold : ice);
        txt(j < x ? 'u' : 'd', px, 115, space, 34);
      }
    } else if (n === 24) {
      for (let i = 0; i < 5; i++) arrow(231, 35 + i * 41, 682, 35 + i * 41, '#587da5');
      ball(450, 117, 27);
      if (arg) arrow(450, 64, 450 + arg * 148, 64);
    } else if (n === 71) {
      const split = 124 + (642 * arg) / (arg + val);
      line(124, 128, split, 128, gold, 34);
      line(split, 128, 766, 128, ice, 34);
      line(split, 91, split, 167, space, 4);
      txt('Elétron', 231, 54, gold);
      txt('Antineutrino', 641, 54, ice);
      txt('Energia disponível', 450, 199);
    } else if (n === 73) {
      wave(5, 13, 48, tau * t, gold);
      wave(5 * val, 13, 156, tau * t, ice);
      txt('Luz', 451, 95, gold);
      txt('Neutrinos', 451, 211, ice);
    } else if (n === 46) {
      for (let k = 0; k < 6; k++) {
        const ang = (k * tau) / 6;
        ball(190 + 35 * cos(ang), 122 + 35 * sin(ang), 19, k % 2 ? gold : ice);
        ball(709 + 81 * cos(ang), 122 + 81 * sin(ang), 19, k % 2 ? gold : ice);
      }
      arrow(292, 122, 292 + (122 * arg) / a, 122);
      legend = 'Energia para separar';
      txt(legend, 430, 67, gold, 26);
    } else if (n === 72) {
      for (let j = 0; j < 64; j++) {
        const px = 130 + (j % 16) * 42,
          py = 43 + Math.floor(j / 16) * 48;
        if ((j * 37) % 64 < 64 * 2 ** -arg) ball(px, py, 11);
        else orbit(px, py, 8, 1, '#54738a');
      }
    } else if (n === 44 || n === 45) {
      const end = n === 45 ? 456 + 249 * t : 713;
      c.fillStyle = '#152b42';
      c.fillRect(174, 31, end - 174, 168);
      c.strokeStyle = ice;
      c.strokeRect(174, 31, end - 174, 168);
      for (let j = 0; j < 65; j++) {
        const px = 190 + ((end - 204) * (1 + sin(275 * j + 5 * t))) / 2,
          py = 44 + (142 * (1 + cos(j * 34 + t * 7))) / 2;
        ball(px, py, 5, j % 2 ? gold : ice);
      }
      if (n === 45) {
        line(end, 32, end, 199, gold, 9);
        line(end, 118, end + 84, 118, gold, 6);
      }
    } else if (n === 23) {
      // Each setting is a different photon, not the history of one electron.
      line(170, 171, 725, 171, grey, 10);
      for (let j = 0; j < 6; j++) {
        if (j !== 2) ball(241 + 82 * j, 155, 12, ice);
      }
      star(248, 47, 9);
      arrow(265, 60, 385, 143, gold);
      txt('Fóton', 159, 47, gold, 24);
      const speed = sqrt(val / (points[to][1] || 1));
      ball(405, 155, 12, ice);
      if (val > 0) arrow(405, 155, 405 + 144 * speed, 155 - 115 * speed, ice);
      legend = val === 0 ? 'Limiar de 2 eV · velocidade nula' : 'Seta: velocidade máxima do elétron';
      txt(legend, 450, 209, light, 24);
      txt('Elétron', 666, 74, ice, 25);
    }
  } else if (n === 111) {
    for (let j = 0; j < 2; j++) {
      const mid = 260 + j * 392,
        count = j ? Math.round((49 * arg) / a) : 49;
      for (let i = 0; i < count; i++)
        disk(mid - 126 + 252 * salt(i + 22), 44 + 140 * salt(i * 5), 2.7, j ? gold : ice);
      c.strokeStyle = j ? gold : ice;
      c.lineWidth = 2;
      c.strokeRect(mid - 136, 32, 272, 164);
    }
  } else if ([54, 55, 80].includes(n)) {
    galaxy(450, 120, 212);
    const r = n === 54 ? (arg / 3) * 120 : (arg / d) * 208;
    orbit(450, 120, r, 0.49, gold, 2);
    ball(450 + r * cos(t * tau), 120 + r * 0.49 * sin(t * tau), 7, gold);
  } else if ([90, 92, 93, 95, 97, 98, 75].includes(n)) {
    if (n === 90) {
      for (const [i, r] of [48, (48 * arg) / 10].entries()) {
        const x = i ? 591 : 305;
        halo(x, 117, r, ice);
        orbit(x, 117, r, 1, ice, 3);
        orbit(x, 117, r * 0.9, 1, grey);
        c.save();
        c.beginPath();
        c.arc(x, 117, r * 0.98, 0, tau);
        c.clip();
        for (let j = 0; j < 120; j++) disk(x - 105 + 210 * salt(j * 3), 12 + 210 * salt(j), 2.3, ice);
        c.restore();
      }
    } else if (n === 97) {
      for (let j = 0; j < 3; j++)
        orbit(450, 118, ((101 * arg) / d) * (1 - j * 0.13), 1, j ? grey : gold, j ? 1 : 3);
      star(450, 118, 6);
    } else {
      // Draw angles in a common projection. For a qualitative diagram label the exaggeration.
      const angle = n === 75 ? (val * PI) / 180 : val;
      const span = n === 95 ? 74 / val : 174 * Math.tan(angle / 2);
      const dist = n === 92 || n === 93 ? (396 / arg) * a : 399;
      const p = 207 + dist;
      if (n === 92 || n === 93) {
        legend = 'Paralaxe ampliada · sem escala';
        txt(legend, 595, 22, light, 23);
        orbit(207, 119, 86, 0.93);
        star(207, 119, 14);
        star(p, 119, 14, ice);
        for (const s of [-1, 1]) {
          const m = 119 + 80 * s;
          ball(207, m, 10);
          line(207, m, p, 119, ice);
          line(p, 119, Math.min(785, p + dist * 1.33), 119 - 80 * s * Math.min(1.33, (785 - p) / dist), gold);
        }
      } else {
        star(450, 207, 9);
        for (const f of [-1, 1]) line(450, 207, 450 + span * f, 33, ice);
        line(450 - span, 33, 450 + span, 33, gold, 4);
        legend = n === 95 ? 'Ângulo ampliado · sem escala' : 'θ ≈ ' + reading.format(val) + (n === 75 ? '°' : ' rad');
        txt(legend, n === 95 ? 450 : 645, n === 95 ? 15 : 99, gold, 25);
      }
    }
  } else if ([100, 101, 102, 103, 104, 105, 118, 21].includes(n)) {
    if (n === 118) {
      // A schematic of expected counts, not a simulated measurement or noise realization.
      const source = Math.round(3 * arg), sky = Math.round(6 * arg);
      for (let i = 0; i < sky; i++) disk(155 + salt(i + 365) * 590, 14 + salt(i + 400) * 143, 3, ice);
      for (let i = 0; i < source; i++) {
        const r = 50 * sqrt(salt(i + 32)), phi = i * 2.4;
        disk(450 + r * cos(phi), 84 + r * sin(phi), 3, gold);
      }
      legend = 'Contagens médias arredondadas · fonte ' + source + ' · fundo ' + sky;
      txt('Fonte ≈ ' + source + ' e⁻', 274, 200, gold);
      txt('Fundo ≈ ' + sky + ' e⁻', 626, 200, ice);
    } else if (n === 100) {
      for (let i = 0; i < x; i++) {
        const z = i * 2.4, r = 95 * sqrt(salt(i + 200));
        star(450 + cos(z) * r * 2, 112 + sin(z) * r, 9, i % 3 ? ice : gold);
      }
    } else if (n === 21 || n === 101 || n === 102) {
      for (let i = 0; i < 2; i++) {
        const px = 290 + i * 317;
        orbit(px, 120, 86, 1, grey, 2);
        for (let m = 0; m < 30; m++) {
          const phi = (m * tau) / 30;
          line(px + 75 * cos(phi), 120 + 75 * sin(phi), px + 82 * cos(phi), 120 + 82 * sin(phi), ice);
        }
        const rot =
          n === 21 ? (i ? 1 / sqrt(1 - arg * arg) : 1) * tau - 0.5 * PI : -2.65 + (i ? 1.8 * t + 0.4 : 0.4);
        arrow(px, 120, px + 61 * cos(rot), 120 + 61 * sin(rot), i ? gold : ice);
        ball(px, 120, 6);
      }
    } else {
      const width = n === 104 ? val * 35 : n === 105 ? 182 * sqrt(1 - arg) : 131;
      for (let j = 1; j < 640; j++) {
        const a = (j - 321) / width;
        line(130 + j, 199, 130 + j, 199 - 161 * Math.exp(-a * a), '#628cb95c', 1);
      }
      const px = n === 103 ? 318 + 264 * t : 450;
      line(px, 39, px, 198, gold, 3);
    }
  } else {
    // A spatial cue, never a second numerical scale. The axis below carries the measured relation.
    if (n === 38) {
      ball(450, 117, 103);
      orbit(450, 117, 103, 1, ice, 2);
      for (const h of [-0.57, 0.57]) {
        c.beginPath();
        for (let j = 0; j <= 100; j++) {
          const phi = (j * PI) / 100;
          c.lineTo(450 + 103 * sin(h) * sin(phi), 117 - 103 * cos(phi));
        }
        c.strokeStyle = ice;
        c.lineWidth = 2;
        c.stroke();
      }
      const spread = 103 * sin(0.57) * sin(arg),
        y = 117 - 103 * cos(arg);
      line(450 - spread, y, 450 + spread, y, gold, 5);
      ball(450 + spread, y, 6, gold);
      ball(450 - spread, y, 6, gold);
    } else if (n === 39) {
      const mag = 30;
      legend = 'Diferença ampliada ' + mag + '×';
      txt(legend, 272, 40, light, 24);
      for (const s of [-1, 1]) {
        line(161, 118, 161 + 550 * arg, 118 + s * 76 * arg, grey, 3);
        c.beginPath();
        for (let j = 0; j <= 90; j++) {
          const r = (arg * j) / 90;
          c.lineTo(161 + 550 * r, 118 + s * 76 * lateralDistance(r, mag));
        }
        c.strokeStyle = gold;
        c.lineWidth = 3;
        c.stroke();
      }
      line(161 + 550 * arg, 118 - 76 * lateralDistance(arg, mag), 161 + 550 * arg, 118 + 76 * lateralDistance(arg, mag), gold, 2);
    } else if (n === 36) {
      for (let j = -6; j <= 6; j++) {
        c.strokeStyle = j === 0 ? gold : grey;
        c.beginPath();
        for (let i = 0; i <= 80; i++) {
          const xx = i / 40 - 1;
          c.lineTo(450 + xx * 272, 118 + j * 13 - 56 * t * Math.exp(-3.4 * xx * xx - j * j * 0.045));
        }
        c.stroke();
        line(450 + j * 44, 35, 450 + j * 44, 194, '#55708b77');
      }
    } else if (n === 78) {
      // The marked comoving cell has no physical walls: V ∝ a³, hν ∝ 1/a.
      const side = 144 * arg, shift = 45 * arg;
      const corner = (i: number) => [
        260 + ((i & 1) - 0.5) * side + ((i >> 2) - 0.5) * shift,
        115 + (((i >> 1) & 1) - 0.5) * side - ((i >> 2) - 0.5) * shift,
      ] as const;
      for (let i = 0; i < 8; i++) {
        for (const bit of [1, 2, 4]) if (!(i & bit)) line(...corner(i), ...corner(i | bit), i === 4 ? grey : ice, 2);
        disk(...corner(i), 4, gold);
      }
      legend = 'Em relação ao início: volume × ' + compact((arg / a) ** 3) + ', energia por fóton × ' + compact(a / arg);
      txt('Desde o início da cena', 586, 47, light);
      txt('Volume × ' + compact((arg / a) ** 3), 586, 112, ice, 29);
      txt('Energia por fóton × ' + compact(a / arg), 586, 171, gold);
    } else {
      const expansion =
        n === 63
          ? val / 4
          : n === 64 || n === 87 || n === 88 || n === 114
            ? arg
            : n === 66 || n === 86
              ? arg / d
              : n === 82 || n === 84 || n === 113
                ? 1 / (1 + arg)
                : n === 69
                  ? 1 / arg
                  : 1;
      if (n === 60 || n === 61) {
        for (let i = 0; i < 190; i++) {
          const phase = 4 * PI * (n === 60 ? arg / a : 2);
          const offset = 324 * cos(i * 3.1),
            height = 47 * sin(i * 0.13);
          disk(450 + offset, 115 + height + 44 * sin((phase * offset) / 324), 2.8, ice);
        }
        if (n === 61) orbit(450, 115, 35 * arg, 1, gold, 3);
      } else if (n === 83) {
        for (let i = 0; i < 10; i++) ball(158 + 65 * i, 85, 23, i < Math.round(10 * arg) ? gold : ice);
        txt('Matéria', 300, 169, gold);
        txt('Energia escura', 630, 169, ice);
      } else if (n === 109) {
        for (const [i, s] of [1, val].entries()) {
          const x = i ? 635 : 265;
          orbit(x, 115, 94 * s, 1, i ? gold : ice, 2.5);
          disk(x, 115, 6, light);
          arrow(x, 115, x + 91 * s, 115, i ? gold : ice);
        }
      } else if (n === 86 || n === 87 || n === 88) {
        // The lesson follows a contrast with the mean, not the location of real galaxies.
        for (let j = 0; j < 5; j++)
          for (let i = 0; i < 19; i++) {
            const z = (i - 9) / 9,
              contrast = n === 87 ? val / 8 : n === 86 ? val / 0.04 : val;
            disk(450 + 324 * (z - 0.42 * contrast * z * (1 - z * z)), 30 + j * 42, 4, gold);
          }
      } else if (n === 66) {
        const dx = 70 * expansion;
        for (let j = -6; j <= 6; j++) line(450 + dx * j, 27, 450 + dx * j, 206, grey);
        for (let j = -3; j <= 3; j++)
          if (Math.abs(dx * j) < 100) line(450 - 6 * dx, 117 + dx * j, 450 + 6 * dx, 117 + dx * j, grey);
        galaxy(450 - 3 * dx, 117, 57);
        galaxy(450 + 3 * dx, 117, 57);
        line(450 - 3 * dx, 170, 450 + 3 * dx, 170, gold, 3);
      } else {
        for (let i = 0; i < 62; i++) {
          const px = (salt(i * 23) - 0.5) * 710,
            py = (salt(926 + i) - 0.5) * 195;
          if (i % 7) disk(450 + px * expansion, 115 + py * expansion, 1.5 + salt(i) * 3, ice);
          else star(450 + px * expansion, 115 + py * expansion, 4 + salt(i) * 3, i % 3 ? ice : gold);
        }
        orbit(450, 115, 245 * expansion, 0.4, gold);
      }
    }
  }
  c.restore();
  c.save();
  const X = (x: number) => 90 + (710 * (x - points[0][0])) / (points.at(-1)![0] - points[0][0]);
  const values = points.map((p) => p[1]),
    low = Math.min(...values),
    high = Math.max(...values);
  const Y = (y: number) => 434 - (134 * (y - low)) / (high - low || 1);
  for (const j of [0, 1, 2]) line(90, 300 + 67 * j, 800, 300 + 67 * j, '#8497ae40', 1);
  if (n === 84) {
    c.setLineDash([8, 6]);
    line(90, Y(1), 800, Y(1), gold, 1.6);
    c.setLineDash([]);
    txt('1', 66, Y(1), gold, 25);
    txt('densidades iguais', 790, Y(1) - 21, gold, 24, 'right');
  }
  if (low < 0 && high > 0) line(90, Y(0), 800, Y(0), grey, 1.5);
  const pos = (i: number) => [X(points[i][0]), Y(points[i][1])] as const;
  if (discrete) {
    for (let i = 0; i < points.length; i++) disk(...pos(i), 4, ice);
  } else {
    c.beginPath();
    for (const [cx, cy] of curveFor(clip)) c.lineTo(X(cx), Y(cy));
    c.strokeStyle = ice;
    c.lineWidth = 3;
    c.stroke();
  }
  if (!discrete) for (let i = 0; i < points.length; i++) disk(...pos(i), 3.5, ice);
  const [fx, fy] = pos(from);
  orbit(fx, fy, 9, 1, light, 2);
  const px = X(x),
    py = Y(y);
  c.setLineDash([4, 6]);
  line(px, py, px, 447, gold, 1);
  c.setLineDash([]);
  star(px, py, 8);
  txt(labels[1], 88, 257, ice, 26, 'left', 492);
  txt(reading.format(y), 799, 257, gold, 30, 'right', 210);
  txt(labels[0], 88, 498, ice, 26, 'left', 498);
  txt(reading.format(x), 799, 498, gold, 30, 'right', 210);
  c.restore();
  return [legend, labels[0] + ': ' + reading.format(x), labels[1] + ': ' + reading.format(y)].filter(Boolean).join(' · ');
}
