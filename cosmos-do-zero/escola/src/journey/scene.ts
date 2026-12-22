import { lunarDisk } from './lunar-disk';
import type { Id } from './book';
import { corCorpoNegro, periodoAnos, picoWienNm } from '../components/viagem/fisica';
import { PLANETAS_REFERENCIA } from '../lib/astro-reference';
import * as P from './physics';
import { filters, lineSet, sizes, span, scenarios, visibility, num } from './instruments';
const { clamp, tau, salt } = P,
  { sin, cos, sqrt, abs, atan2, PI, hypot } = Math;
const ice = '#badefc',
  white = '#f6f7ff',
  blue = '#7fbef5',
  gold = '#f2cf91',
  red = '#f1937e',
  violet = '#b8a7ec',
  faint = '#537699',
  ink = '#07101f';
type Field = { id: Id; v: number[]; t: number; zoom: number; x: number; y: number };
const texture = () => {
  const cv = document.createElement('canvas');
  cv.width = 900;
  cv.height = 550;
  return cv.getContext('2d', { willReadFrequently: true })!;
};
export function buildScene(canvas: HTMLCanvasElement, redraw: () => void, film = false) {
  // Particle fields consist of many tiny, overlapping glyphs. Prefer raster surfaces
  // for the instrument and its layers, including browsers with a software GPU.
  const main = canvas.getContext('2d', { alpha: film, willReadFrequently: true })!,
    sky = texture(),
    pictures = new Map<string, HTMLImageElement>();
  let c = sky,
    lensLayer: CanvasRenderingContext2D | null = null,
    cache = '',
    bodies: P.XY[][] = [],
    trail: P.XY[] = [],
    disposed = false;
  let photoReady = true;
  let moon: ReturnType<typeof lunarDisk> | undefined;
  function image(url: string) {
    let img = pictures.get(url);
    if (!img) {
      img = new Image();
      img.onload = () => {
        if (!disposed) redraw();
      };
      img.src = url;
      pictures.set(url, img);
    }
    return img;
  }
  function photo(url: string, x: number, y: number, w: number, h: number, opacity = 1) {
    const img = image(url);
    if (!img.naturalWidth) {
      photoReady = false;
      return;
    }
    c.save();
    c.globalAlpha *= clamp(opacity);
    c.drawImage(img, x - w / 2, y - h / 2, w, h);
    c.restore();
  }
  function circle(x: number, y: number, r: number, color: string | CanvasGradient, ratio = 1, angle = 0) {
    c.fillStyle = color;
    if (r < 1.75 && !angle) {
      const side = r * 1.77;
      c.fillRect(x - side / 2, y - (side * ratio) / 2, side, side * ratio);
      return;
    }
    c.beginPath();
    c.ellipse(x, y, r, r * ratio, angle, 0, tau);
    c.fill();
  }
  function ring(x: number, y: number, r: number, color = faint, w = 1, ratio = 1, angle = 0) {
    c.beginPath();
    c.ellipse(x, y, r, r * ratio, angle, 0, tau);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function line(x: number, y: number, u: number, v: number, color = faint, w = 1.4) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function arrow(x: number, y: number, u: number, v: number, color = gold, w = 3) {
    line(x, y, u, v, color, w);
    const theta = atan2(v - y, u - x),
      head = Math.min(10, hypot(v - y, u - x) * 0.55);
    for (const s of [-1, 1])
      line(u, v, u - head * cos(theta + s * 0.55), v - head * sin(theta + s * 0.55), color, w);
  }
  function curve(fn: (f: number) => P.XY, col = ice, w = 2.5, n = 150) {
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const [x, y] = fn(i / n);
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
    c.lineWidth = w;
    c.strokeStyle = col;
    c.stroke();
  }
  function label(s: string, x: number, y: number, color = ice, size = 24, align: CanvasTextAlign = 'center') {
    c.save();
    c.textAlign = align;
    c.font = `500 ${size}px "Figtree Variable",sans-serif`;
    c.fillStyle = color;
    c.shadowColor = '#030917';
    c.shadowBlur = 6;
    c.fillText(s, x, y);
    c.restore();
  }
  function glow(x: number, y: number, r: number, col = gold, a = 0.5, aspect = 1) {
    c.save();
    c.globalAlpha *= clamp(a);
    c.translate(x, y);
    c.scale(1, aspect);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, col);
    g.addColorStop(0.27, col + '72');
    g.addColorStop(1, col + '00');
    circle(0, 0, r, g);
    c.restore();
  }
  function sphere(x: number, y: number, r: number, col = ice, star = false) {
    glow(x, y, r * (star ? 2.25 : 1.26), col, star ? 0.64 : 0.36);
    const g = c.createRadialGradient(x - r * 0.44, y - r * 0.48, r * 0.02, x, y, r);
    g.addColorStop(0, star ? '#fff7d9' : '#eef7ff');
    g.addColorStop(0.58, col);
    g.addColorStop(0.95, star ? col : '#0d203b');
    g.addColorStop(1, star ? '#f69e62' : col);
    circle(x, y, r, g);
    if (star && r > 25) {
      c.save();
      c.globalAlpha *= 0.15;
      for (let i = 0; i < 600; i++) {
        const f = tau * salt(i),
          d = sqrt(salt(i + 90)) * 0.97 * r;
        circle(x + d * cos(f), y + d * sin(f), r * 0.018 * salt(i + 4), i % 2 ? white : red);
      }
      c.restore();
    }
  }
  function dot(x: number, y: number, r: number, col = ice) {
    glow(x, y, r * 4, col, 0.6);
    circle(x, y, r, col);
    circle(x, y, r * 0.47, white);
  }
  function galaxy(x: number, y: number, r: number, t: number, flat = 0.67, ell = false, count = 1550) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.29);
    c.scale(1, flat);
    glow(0, 0, r, ell ? gold : '#629add', 0.44);
    const alpha = c.globalAlpha;
    for (let i = 0; i < count; i++) {
      const k = salt(i + 5) ** (ell ? 1.8 : 1.12),
        theta = ell
          ? tau * salt(i) + t / (0.4 + k)
          : ((i % 3) * tau) / 3 + 7 * sqrt(k) + (0.12 + salt(i + 57)) * (salt(i + 41) - 0.5) * 1.42 + t;
      const d = r * k,
        dy = ((salt(i + 23) - 0.5) * r * (ell ? 0.24 : 0.028)) / flat;
      c.globalAlpha = (0.28 + 0.71 * salt(i + 2)) * alpha;
      circle(
        d * cos(theta),
        d * sin(theta) + dy,
        Math.max(0.5, r * (i % 17 === 0 ? 0.011 : 0.005)),
        k < 0.26 || ell ? gold : i % 7 ? ice : violet,
        1 / flat,
      );
    }
    c.globalAlpha = alpha;
    glow(0, 0, r * 0.4, gold, 0.9);
    glow(0, 0, r * 0.16, white, 0.9);
    c.restore();
  }
  const nodes = Array.from({ length: 45 }, (_, i) => [60 + 780 * salt(i + 8), 50 + 440 * salt(i + 83)]);
  const points = Array.from({ length: 2100 }, (_, i) => {
    const k = i % nodes.length,
      u = nodes[k],
      v = nodes[(k + 1 + Math.floor(salt(i + 15) * 44)) % 45];
    const near = hypot(u[0] - v[0], u[1] - v[1]) < 205,
      f = near ? salt(i + 800) : 0.035 * salt(i + 800),
      spread = near ? 10 : 22;
    return [
      60 + 780 * salt(i + 1011),
      50 + 440 * salt(i + 3030),
      u[0] + (v[0] - u[0]) * f + spread * (salt(i + 202) - 0.5),
      u[1] + (v[1] - u[1]) * f + spread * (salt(i + 452) - 0.5),
    ];
  });
  function web(contrast: number, windowSize = 1) {
    const w = 820 * windowSize;
    c.save();
    c.beginPath();
    c.rect(450 - w / 2, 32, w, 475);
    c.clip();
    points.forEach(([x, y, u, v], i) =>
      circle(x + (u - x) * contrast, y + (v - y) * contrast, i % 7 ? 1.25 : 2.25, i % 13 ? '#bfdeffbd' : gold),
    );
    for (const [x, y] of nodes) glow(x, y, 42, blue, 0.33 * contrast);
    c.restore();
  }
  function wave(x: number, y: number, w: number, h: number, period: number, f: number, col: string) {
    line(x, y, x + w, y, faint);
    curve((u) => [x + w * u, y - h * sin(tau * ((u * w) / period - f))], col, 3, 350);
  }
  function mesh(d: number) {
    for (let i = -20; i <= 20; i++) {
      line(450 + i * d, 30, 450 + i * d, 520, '#44688a70', 1);
      line(30, 275 + i * d, 870, 275 + i * d, '#44688a70', 1);
    }
  }
  function earth(x: number, y: number, r: number) {
    sphere(x, y, r, '#437cb9');
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.clip();
    photo('/atlas/terra.webp', x, y, r * 2.55, r * 2.55);
    c.restore();
    const limb = c.createRadialGradient(x, y, 0.87 * r, x, y, 1.065 * r);
    limb.addColorStop(0, '#61b2ff00');
    limb.addColorStop(0.59, '#61b2ff44');
    limb.addColorStop(0.665, '#bfe6ffac');
    limb.addColorStop(0.73, '#469cf348');
    limb.addColorStop(1, '#469cf300');
    circle(x, y, r * 1.065, limb);
  }
  function spectrum(x: number, y: number, w: number, minNm = 380) {
    const g = c.createLinearGradient(x, 0, x + w, 0);
    // Approximate display colours at their wavelengths, in nm.

    for (const [nm, col] of [
      [380, '#674aab'],
      [450, '#477fff'],
      [490, '#55d9f4'],
      [535, '#80e29a'],
      [580, '#ebe17c'],
      [610, '#ff9f54'],
      [665, '#bf463b'],
      [750, '#5e1a1a'],
    ] as const)
      g.addColorStop((nm - minNm) / (750 - minNm), col);
    c.fillStyle = g;
    c.fillRect(x, y, w, 48);
  }
  function drawTrack(track: P.XY[], scale: number, f: number, x = 450, y = 275) {
    const xy = (k: number): P.XY => {
      const [u, v] = track[Math.floor(k * (track.length - 1))];
      return [x + u * scale, y + v * scale];
    };
    c.save();
    c.setLineDash([6, 7]);
    curve(xy, blue + 'a8', 1.8, 300);
    c.setLineDash([]);
    curve((k) => xy(k * f), gold, 3, 300);
    dot(...xy(f), 6, gold);
    c.restore();
  }
  glow(600, 210, 550, '#325e94', 0.26, 0.65);
  glow(180, 350, 420, '#293e66', 0.2);
  for (let i = 0; i < 1150; i++) {
    const x = salt(i + 211) * 900,
      y = salt(i * 7 + 3) * 550;
    c.globalAlpha = 0.24 + 0.68 * salt(i + 133);
    circle(x, y, 0.2 + 1.12 * salt(i) ** 5, i % 9 ? ice : gold);
    if (i % 67 === 0) glow(x, y, 6, ice, 0.4);
  }
  c.globalAlpha = 1;
  c = main;
  function draw({ id, v, t, zoom, x, y }: Field) {
    photoReady = true;
    const [a, b, d] = v,
      phi = t * tau;
    c.setTransform(canvas.width / 900, 0, 0, canvas.height / 550, 0, 0);
    if (film) c.clearRect(0, 0, 900, 550);
    else {
      c.fillStyle = '#040b16';
      c.fillRect(0, 0, 900, 550);
      c.drawImage(sky.canvas, 0, 0);
    }
    c.save();
    c.translate(450 + x, 275 + y);
    c.scale(zoom, zoom);
    c.translate(-450, -275);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    switch (id) {
      case 'endereco': {
        const z = t * 9;
        for (let i = 0; i < 10; i++) {
          if (abs(z - i) > 1) continue;
          c.save();
          c.globalAlpha = clamp(1 - abs(z - i));
          const s = 2.8 ** (i - z);
          c.translate(450, 275);
          c.scale(s, s);
          c.translate(-450, -275);
          if (i === 0) {
            glow(450, 280, 250, blue, 0.6);
            c.beginPath();
            c.moveTo(450, 60);
            c.bezierCurveTo(430, 155, 300, 245, 300, 335);
            c.bezierCurveTo(300, 530, 600, 530, 600, 335);
            c.bezierCurveTo(600, 245, 470, 155, 450, 60);
            c.fillStyle = '#346491';
            c.fill();
            c.strokeStyle = ice;
            c.lineWidth = 3;
            c.stroke();
            glow(398, 279, 58, white, 0.85);
            glow(482, 409, 92, ice, 0.7);
          } else if (i === 1) {
            line(172, 462, 728, 462, ice);
            // One silhouette, so the dissolve from the drop has no overlapping limbs.
            const silhouette = new Path2D(
              'M 438 145 Q 422 135 425 111 C 425 78 475 78 475 111 Q 477 135 462 145 L 464 155 Q 500 160 502 179 L 511 226 L 525 290 Q 519 298 509 292 L 484 215 L 481 264 L 487 309 L 494 442 L 508 452 L 506 462 L 467 462 L 451 309 L 433 462 L 394 462 L 392 452 L 406 442 L 413 309 L 419 264 L 416 215 L 391 292 Q 381 298 375 290 L 389 226 L 398 179 Q 400 160 436 155 Z',
            );
            const body = c.createLinearGradient(391, 170, 502, 201);
            body.addColorStop(0, '#d1eeff');
            body.addColorStop(0.32, '#7fadd2');
            body.addColorStop(1, '#305884');
            c.fillStyle = body;
            c.fill(silhouette);
          } else if (i === 2) {
            for (let j = 0; j < 95; j++) {
              const w = 10 + salt(j + 42) * 60,
                h = 40 + salt(j) * 275,
                X = 75 + salt(j + 19) * 700;
              c.fillStyle = j % 2 ? '#11223c' : '#1f3655';
              c.fillRect(X, 443 - h, w, h);
              for (let l = 0; l < h / 13; l++)
                if (salt(l + j) > 0.42)
                  line(X + 4, 448 - h + l * 12, X + w - 6, 448 - h + l * 12, gold + '9a', 2);
            }
          } else if (i === 3) {
            if (z < 3) earth(450, 275, 183);
          } else if (i === 4) {
            ring(450, 275, 325, faint, 1.4, 0.6);
            if (z > 4) earth(450, 275, (325 * 6371) / 384400);
            sphere(775, 275, (325 * 1737.4) / 384400, ice);
          } else if (i === 5) {
            sphere(450, 275, 22, gold, true);
            PLANETAS_REFERENCIA.forEach((q, j) => {
              const r = 42 + 45 * j,
                f = j * 2.42 + t / periodoAnos(q.a);
              ring(450, 275, r, faint, 1, 0.62);
              sphere(450 + r * cos(f), 275 + r * sin(f) * 0.62, j < 4 ? 5 : 11, j === 2 ? blue : gold);
            });
          } else if (i === 6) {
            galaxy(450, 275, 310, t);
            // Schematic position at ~26 kly from the centre of a ~100 kly stellar disk.
            const d = 310 * 0.52;
            const u = 450 + d * cos(-0.29),
              w = 275 + d * sin(-0.29);
            ring(u, w, 12, gold, 2);
            line(u + 8, w - 9, 673, 136, gold);
            label('Posição do Sol', 685, 120, gold, 22);
          } else if (i === 7) {
            galaxy(262, 347, 115, 0);
            galaxy(610, 186, 139, 0.4, 0.47);
            galaxy(683, 345, 55, 2, 0.81);
            for (let j = 0; j < 21; j++) glow(164 + 580 * salt(j * 3), 90 + 360 * salt(j), 11, ice, 0.9);
          } else if (i === 8) web(0.97);
          else {
            c.save();
            c.beginPath();
            c.arc(450, 275, 217, 0, tau);
            c.clip();
            web(0.9);
            glow(450, 275, 210, blue, 0.3);
            c.restore();
            ring(450, 275, 217, ice, 2);
            ring(450, 275, 224, faint);
          }
          c.restore();
        }
        // A single Earth shrinks continuously until both orbital scales agree.
        if (z >= 3 && z <= 4) earth(450, 275, 183 * ((325 * 6371) / 384400 / 183) ** (z - 3));
        break;
      }
      case 'lua': {
        const u = 257 + 179 * cos(phi),
          w = 265 - 179 * sin(phi);
        for (let i = 0; i < 5; i++) arrow(500, 114 + 75 * i, 451, 114 + 75 * i, gold, 2);
        ring(257, 265, 179, ice, 1.5);
        // The same parallel sunlight illuminates both bodies from the right.
        circle(257, 265, 57, '#102643');
        c.beginPath();
        c.arc(257, 265, 57, -PI / 2, PI / 2);
        c.fillStyle = '#538ac5';
        c.fill();
        ring(257, 265, 57, ice);
        label('Terra', 257, 272, white, 21);
        circle(u, w, 24, '#30425a');
        c.fillStyle = white;
        c.beginPath();
        c.arc(u, w, 24, -PI / 2, PI / 2);
        c.fill();
        glow(678, 265, 164, ice, 0.18);
        circle(678, 265, 117, '#172338');
        if (!moon) {
          const albedo = image('/filme/lua.webp'),
            relief = image('/filme/relevo.webp');
          if (albedo.naturalWidth && relief.naturalWidth) moon = lunarDisk(albedo, relief);
        }
        if (moon) {
          c.drawImage(moon(phi), 561, 148, 234, 234);
        } else {
          photoReady = false;
          const sign = t > 0.5 ? -1 : 1;
          for (let j = -116; j <= 116; j++) {
            const r = sign * sqrt(117 ** 2 - j * j);
            if (P.lunar(t) > 0.00001) line(678 + cos(phi) * r, 265 + j, 678 + r, 265 + j, white, 1.7);
          }
        }
        ring(678, 265, 117, ice);
        label('Vista de cima', 257, 507);
        label('Vista da Terra', 678, 507);
        break;
      }
      case 'mares': {
        // Tidal tensor in Earth's freely falling frame, first order in R/d.
        // Viewing scale, displacements and arrows are amplified separately.
        const q = P.tidal(a),
          angle = 0.44 * sin(phi),
          r = 116,
          distance = 298 + 110 * (a - 0.6);
        c.save();
        c.translate(374, 270);
        c.rotate(angle);
        const stretch = 14 * Math.sqrt(q);
        glow(0, 0, r * 1.7, blue, 0.6);
        circle(0, 0, r + stretch, '#528bc78a', (r - stretch * 0.42) / (r + stretch));
        ring(0, 0, r + stretch, ice, 2, (r - stretch * 0.42) / (r + stretch));
        earth(0, 0, r - 23);
        c.setLineDash([4, 6]);
        ring(0, 0, r, ice + '8a');
        c.setLineDash([]);
        const length = 20 * q;
        for (const side of [-1, 1]) {
          arrow(side * (r + stretch + 4), 0, side * (r + stretch + 4 + length), 0, gold, 4);
          arrow(0, side * (r - stretch * 0.42 + length / 2), 0, side * (r - stretch * 0.42), ice, 4);
        }
        sphere(distance, 0, 31, '#c4c4c5');
        label('Lua', distance, -55, ice);
        c.restore();
        label('Atração em relação ao centro da Terra', 450, 503, ice);
        break;
      }
      case 'tamanhos': {
        const r = Math.min(167, 309 / (1 + sizes[a])),
          r2 = Math.min(167, r * sizes[a]),
          r1 = r2 / sizes[a];
        earth(180, 256, r1);
        if (a === 1) earth(626, 256, r2);
        else sphere(626, 256, r2, [ice, blue, '#c79472', gold][a], a === 3);
        if (a === 2) {
          c.save();
          c.beginPath();
          c.arc(626, 256, r2, 0, tau);
          c.clip();
          photo('/atlas/jupiter.webp', 626, 256, r2 * 2.55, r2 * 2.55);
          c.restore();
        }
        line(626 - r2, 468, 626 + r2, 468);
        for (let i = 0; i <= sizes[a]; i++) {
          const u = 626 - r2 + i * r1 * 2;
          line(u, 468, u, 468 - (i % 10 ? 12 : 25), ice);
        }
        line(626 - r2, 468, 626 - r2 + 2 * r2 * t, 468, gold, 4);
        if (a === 2) {
          // Lay equal-width Earth discs across the mean diameter of Jupiter.
          // Partial coverage at the last tick preserves the non-integer ratio.
          const left = 626 - r2;
          c.save();
          c.beginPath();
          c.rect(left, 256 - r1 - 2, 2 * r2 * t, 2 * r1 + 4);
          c.clip();
          for (let i = 0; i < sizes[a]; i++) {
            const x = left + r1 * (1 + 2 * i);
            earth(x, 256, r1);
            ring(x, 256, r1, white, 1.1);
          }
          c.restore();
          line(left, 256 + r1 + 8, left + 2 * r2 * t, 256 + r1 + 8, gold, 3);
          dot(left + 2 * r2 * t, 468, 7, gold);
        }
        label('Terra', 180, 62);
        label(['Lua', 'Terra', 'Júpiter', 'Sol'][a], 626, 62, gold);
        break;
      }
      case 'pulso': {
        const progress = b ? 1 - abs(1 - t * 2) : t,
          u = 126 + 648 * progress;
        earth(126, 275, 67);
        sphere(774, 275, [34, 85, 50, 77][a], a === 0 ? ice : a === 3 ? blue : gold, a > 0);
        line(126, 275, 774, 275, ice + '66');
        line(t > 0.5 && b ? 774 : 126, 275, u, 275, gold, 3);
        dot(u, 275, 9, gold);
        ring(u, 275, 19, gold);
        glow(u, 275, 65, white, 0.7);
        label('Terra', 126, 399);
        label(['Lua', 'Sol', 'Próxima', 'Sírius'][a], 774, 399);
        break;
      }
      case 'cor': {
        const col =
          '#' +
          corCorpoNegro(a)
            .map((x) =>
              Math.round(x * 255)
                .toString(16)
                .padStart(2, '0'),
            )
            .join('');
        sphere(229, 250, 129, col, true);
        wave(409, 250, 419, 65, 580000 / a, t * 6, col);
        spectrum(115, 426, 670);
        const pos = (picoWienNm(a) - 380) / 370;
        if (pos >= 0 && pos <= 1) arrow(115 + 670 * pos, 388, 115 + 670 * pos, 421, white);
        else if (pos < 0) {
          arrow(115, 450, 52, 450, white);
          label('UV', 56, 423, white, 20);
        } else {
          arrow(785, 450, 848, 450, white);
          label('IV', 844, 423, white, 20);
        }
        label('Violeta', 115, 512);
        label('Vermelho', 785, 512);
        break;
      }
      case 'assinatura': {
        const lx = (nm: number) => 90 + (nm - 350) * 1.8;
        label('Luz da estrela', 450, 116);
        label(a ? 'Hidrogênio' : 'Sódio', 450, 335, gold);
        for (const y of [153, 369]) {
          spectrum(90, y, 720, 350);
          for (const nm of lineSet[y === 153 ? 1 : a]) {
            const x = lx(nm + (y === 153 ? 0 : b));
            line(x, y, x, y + 48, ink, 6);
            line(x, y + 55, x, y + 68, ice, 2);
          }
        }
        line(90 + 720 * t, 148, 90 + 720 * t, 427, white + 'aa', 2);
        if (!a) {
          label('Dupla ampliada', 690, 292, ice, 19);
          line(668, 312, 668, 352, gold, 3);
          line(711, 312, 711, 352, gold, 3);
        }
        break;
      }
      case 'desvio': {
        const factor = P.shift(b / 100, !!a);
        const received = a ? span(factor, t) : factor;
        if (a) mesh(48 * span(factor, t));
        const X = 127 - (a ? 0 : b * 1.38) * t;
        sphere(X, 272, 31, gold, true);
        wave(232, 154, 560, 44, 82, 3 * t, gold);
        wave(
          232,
          371,
          560,
          44,
          82 * received,
          (3 * t) / received,
          received === 1 ? gold : received > 1 ? red : blue,
        );
        label('Na emissão', 480, 70, gold);
        label(a ? 'Em viagem' : 'Na chegada', 480, 487);
        if (!a && b) arrow(127, 335, 127 - b * 1.38, 335, ice);
        break;
      }
      case 'janelas':
        photo('/caranguejo/' + filters[a] + '.jpg', 450, 275, 550, 550);
        break;
      case 'orbita':
      case 'abismo':
      case 'curvatura': {
        const bh = id === 'abismo',
          orbit = id === 'orbita',
          sig = [id, a, orbit || bh ? 0 : b].join();
        if (cache !== sig) {
          cache = sig;
          trail = P.path(bh ? 'raio' : orbit ? 'orbita' : 'malha', orbit || bh ? a : b, a);
        }
        if (orbit) {
          const scale = 121;
          earth(443, 291, (scale * 6371) / P.R);
          c.setLineDash([4, 8]);
          line(443, 291 - scale, 869, 291 - scale, faint);
          c.setLineDash([]);
          ring(443, 291, scale, '#54728c75');
          drawTrack(trail, scale, t, 443, 291);
        } else if (bh) {
          const r = 35;
          glow(450, 275, 312, '#fa823c', 0.69, 0.4);
          for (let i = 0; i < 56; i++) {
            const angle = phi + i ** 2,
              radius = 3 * r + 190 * salt(i);
            ring(450, 275, radius, i % 3 ? '#fcaf5740' : '#fff4ad44', 1.8, 0.34);
            dot(450 + radius * cos(angle), 275 + radius * 0.34 * sin(angle), 1.4, gold);
          }
          glow(450, 275, 92, gold, 0.8);
          circle(450, 275, r, '#00020a');
          c.setLineDash([4, 5]);
          ring(450, 275, P.photonOrbit * r, white, 2);
          c.setLineDash([]);
          drawTrack(trail, r, t);
          line(450, 275, 450 + b * r, 275, ice, 1);
          dot(450 + b * r, 275, 5, ice);
          label('Relógio local', 657, 466);
          ring(657, 405, 30, ice, 1.5);
          line(657, 405, 657 + 25 * sin(phi * P.tick(b)), 405 - 25 * cos(phi * P.tick(b)), gold, 3);
        } else {
          const pos = (u: number, v: number): P.XY => [
            450 + u * 37 + v * 9,
            242 + v * 21 + (a * 110) / Math.sqrt(1 + (u * u + v * v) * 0.4),
          ];
          for (let i = -10; i <= 10; i++) {
            curve((f) => pos(i, f * 20 - 10), faint, 1);
            curve((f) => pos(f * 20 - 10, i), faint, 1);
          }
          if (a) sphere(...pos(0, 0), 12 + 14 * a, gold);
          const xy = (f: number) => pos(...trail[Math.floor((trail.length - 1) * f)]);
          curve((f) => xy(f * t), gold, 3);
          dot(...xy(t), 8, white);
          c.setLineDash([5, 9]);
          curve((f) => pos(20 * f - 10, -b), ice, 1.6);
          c.setLineDash([]);
        }
        break;
      }
      case 'lente': {
        const s = P.lensOffset(a),
          einstein = P.einsteinRadius(b);
        const key = a + '/' + b;
        if (!lensLayer || cache !== key) {
          cache = key;
          lensLayer ??= texture();
          c = lensLayer;
          c.clearRect(0, 0, 900, 550);
          if (b) galaxy(450, 275, 74 * sqrt(b), 0, 0.91, true, 390);
          // Trace image rays backwards, so magnification changes solid angle,
          // not the brightness of a source element. Smooth the limb by 1 px.
          const reach = Math.ceil((abs(s) + P.lensRadius + hypot(abs(s) + P.lensRadius, 2 * einstein)) / 2) + 2;
          const side = 2 * reach;
          const img = c.getImageData(450 - reach, 275 - reach, side, side);
          const extent = P.lensRadius ** 2;
          for (let j = 0; j < side; j++)
            for (let i = 0; i < side; i++) {
              const d2 = P.sourceDistanceSq(i - reach + 0.5, j - reach + 0.5, s, einstein ** 2);
              if (d2 > extent) continue;
              const k = 4 * (i + j * side);
              const f = 1 - d2 / extent;
              img.data[k] = 55 + 184 * f * f;
              img.data[k + 1] = 150 + 97 * f;
              img.data[k + 2] = 255;
              img.data[k + 3] = 255 * clamp(f * 10);
            }
          c.putImageData(img, 450 - reach, 275 - reach);
          c = main;
        }
        c.drawImage(lensLayer.canvas, 0, 0);
        line(439 + s, 275, 461 + s, 275, gold, 2);
        line(450 + s, 264, 450 + s, 286, gold, 2);
        ring(450 + s, 275, P.lensRadius, gold + (t < 0.5 ? '90' : 'be'));
        break;
      }
      case 'fusao': {
        const r = 152;
        glow(450, 275, 2 * r, '#e77142', 0.8);
        circle(450, 275, r, '#ff944023');
        ring(450, 275, r, gold);
        for (let i = 0; i < 120; i++) {
          const f = i + phi * (a / 12) * (0.2 + 0.55 * salt(i)),
            q = r * sqrt(salt(i + 70)) * 0.93;
          const x = 450 + q * cos(f),
            y = 275 + q * sin(f);
          circle(x, y, 3 + salt(i + 4) * 3, i % 3 ? gold : white);
          if (salt(i + 120) < 0.16 * (a / 15) ** 3 && sin(f * 5) > 0.8) glow(x, y, 34, white, 0.92);
        }
        for (let i = 0; i < 8; i++) {
          const f = (i * PI) / 4,
            at = (s: number): P.XY => [450 + s * cos(f), 275 + s * sin(f)];
          arrow(...at(r + 69), ...at(r + 12), ice);
          arrow(...at(r - 92), ...at(r - 92 + (57 * a) / 15), gold);
        }
        label('Pressão', 126, 241, gold, 26);
        label('para fora', 126, 275, gold);
        arrow(161, 304, 91, 304, gold);
        label('Gravidade', 774, 241, ice, 26);
        label('para dentro', 774, 275, ice);
        arrow(809, 304, 739, 304, ice);
        break;
      }
      case 'estrela': {
        const giant = t >= 0.65,
          late = t >= 0.83,
          heavy = P.collapseExample(a);
        if (t < 0.12 || late) {
          for (let i = 0; i < 330; i++) {
            const f = tau * salt(i * 3),
              dist = (20 + salt(i + 8) * 290) * (late ? 0.3 + 4 * (t - 0.83) : 1 - 6 * t);
            glow(
              450 + dist * cos(f),
              275 + dist * sin(f) * 0.78,
              26 + 38 * salt(i + 5),
              i % 3 ? blue : red,
              0.16,
            );
          }
        }
        if (!late)
          sphere(
            450,
            275,
            t < 0.12 ? 15 + 380 * t : giant ? 135 + (t - 0.65) * 276 : 61 + sqrt(a) * 12,
            giant ? '#f87942' : heavy ? '#a6d9ff' : gold,
            true,
          );
        else if (t < 0.91) {
          glow(450, 275, 222, heavy ? gold : ice, 0.6);
          sphere(450, 275, heavy ? 55 : 21, white, true);
          ring(450, 275, 88 + 1230 * (t - 0.83), ice, 2);
        } else if (!P.darkRemnantExample(a)) {
          sphere(450, 275, heavy ? 8 : 17, ice, true);
          if (heavy)
            for (const s of [-1, 1])
              line(450, 275, 450 + s * 180 * cos(3 * phi), 275 + s * 180 * sin(3 * phi), ice, 3);
        } else {
          glow(450, 275, 172, '#ff9755', 1, 0.51);
          ring(450, 275, 43, gold, 4);
          circle(450, 275, 42, '#000205');
        }
        break;
      }
      case 'galaxias':
        galaxy(
          450,
          275,
          276,
          phi * 0.25,
          a ? 0.7 + 0.22 * cos((b * PI) / 180) : Math.max(0.06, cos((b * PI) / 180)),
          !!a,
          3450,
        );
        break;
      case 'encontro': {
        if (cache !== String(a)) {
          cache = String(a);
          bodies = P.encounter(a);
        }
        const j = Math.round(240 * t);
        bodies.forEach((r, i) => {
          const [u, v] = r[j];
          circle(450 + u * 70, 275 + v * 70, 2.2, i < 220 ? ice : gold);
        });
        for (const sign of [-1, 1])
          glow(450 + sign * (t * 8 - 4) * 70, 275 + sign * a * 70, 72, sign === 1 ? ice : gold, 0.85);
        label(
          P.displaced(bodies, a, j) + ' de ' + bodies.length + ' além de 2 unidades do núcleo de origem',
          450,
          521,
          white,
          21,
        );
        break;
      }
      case 'rede':
        web(0.99, a / 100);
        for (const sign of [-1, 1]) line(450 + sign * 4.1 * a, 38, 450 + sign * 4.1 * a, 510, gold, 1.5);
        line(450 + (2 * t - 1) * 4.1 * a, 38, 450 + (2 * t - 1) * 4.1 * a, 510, ice, 1.6);
        break;
      case 'calendario': {
        const s = P.dateAt(t, a),
          clock = tau * t - PI / 2;
        ring(450, 272, 185, faint);
        ring(450, 272, 143, faint);
        for (let i = 0; i < 120; i++) {
          const f = (tau * i) / 120 - PI / 2;
          line(
            450 + 166 * cos(f),
            272 + 166 * sin(f),
            450 + (i % 10 ? 172 : 183) * cos(f),
            272 + (i % 10 ? 172 : 183) * sin(f),
            i < t * 120 ? gold : faint,
            i % 10 ? 1.4 : 3,
          );
          if (i % 10 === 0) {
            const h = f + (a ? 0 : tau / 24);
            label(
              a === 0
                ? ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'][i / 10]
                : String(Math.round(([0, 31, 24, 60, 15, 60][a] * i) / 120)),
              450 + 216 * cos(h),
              281 + 216 * sin(h),
              ice,
              20,
            );
          }
        }
        curve((f) => [450 + 151 * sin(tau * t * f), 272 - 151 * cos(tau * t * f)], gold, 4);
        dot(450 + 151 * cos(clock), 272 + 151 * sin(clock), 6, gold);
        const [date, time] = P.dateText(s).split(/, | · /);
        label(date, 450, 263, white, 27);
        label(time || '', 450, 305, gold, 28);
        P.calendarEvents.forEach((_, i) => {
          const f = (P.atEvent(i) - P.dateAt(0, a)) / (P.year - P.dateAt(0, a));
          if (f >= 0) circle(450 + 186 * sin(f * tau), 272 - 186 * cos(f * tau), 5, ice);
        });
        break;
      }
      case 'expansao': {
        const f = span(d, t),
          g = 64 * f;
        if (!a) {
          const dough = c.createRadialGradient(415, 180, 21, 450, 275, g * 2.8);
          dough.addColorStop(0, '#f7dbab');
          dough.addColorStop(0.72, '#ce945a');
          dough.addColorStop(1, '#6f391e');
          circle(450, 275, g * 2.35, dough, 0.93);
          for (let j = 0; j < 430; j++) {
            const r = g * 2.1 * sqrt(salt(j)),
              h = tau * salt(j + 11);
            circle(
              450 + r * cos(h),
              275 + r * 0.94 * sin(h),
              g * (0.008 + 0.032 * salt(j + 55)),
              '#75401e42',
              0.78,
            );
          }
        } else mesh(g);
        const uv = (i: number): P.XY => [450 + ((i % 3) - 1) * g, 275 + (Math.floor(i / 3) - 1) * g];
        const near = b % 3 === 2 ? b - 1 : b + 1,
          far = b === 4 ? 0 : 8 - b;
        for (const i of [near, far]) {
          const [u, v] = uv(b),
            [x, y] = uv(i);
          line(u, v, x, y, a ? gold : '#523012', 3);
          label(num(Math.hypot(u - x, v - y) / 64, 1), u + (x - u) * 0.68, v + (y - v) * 0.68 - 14, white, 20);
        }
        for (let i = 0; i < 9; i++) {
          const [x, y] = uv(i);
          if (a) galaxy(x, y, 22, 0.4, 0.63, false, 80);
          else {
            circle(x, y, 18, '#5a2e23', 0.8, i);
            circle(x - 3, y - 4, 8, '#87442e', 0.56, i);
          }
          if (b === i) ring(x, y, 27, a ? gold : '#38241a', 3);
          label(String.fromCharCode(65 + i), x, y + 7, white, 18);
        }
        break;
      }
      case 'plasma': {
        // Count 64 nucleons after confinement. Four alpha particles contain
        // 16 of them (roughly one quarter by mass), leaving 48 protons.
        if (t >= 0.32) {
          const bound = t >= 0.68;
          for (let i = 0; i < P.nucleons; i++) {
            const alpha = bound && i >= P.freeHydrogen;
            const j = alpha ? P.freeHydrogen + Math.floor((i - P.freeHydrogen) / 4) : i;
            const angle = phi + (i * PI) / 2;
            const x = 80 + 740 * salt(j + 8) + 12 * sin(phi + j);
            const y = 85 + 343 * salt(j + 174) + 8 * cos(phi + j);
            if (alpha && i % 4 === 0) ring(x, y, 24, gold, 2);
            circle(
              x + (alpha ? 10 * cos(angle) : 0),
              y + (alpha ? 10 * sin(angle) : 0),
              7,
              i >= P.freeHydrogen && i % 2 ? ice : red,
            );
          }
          label(
            bound
              ? P.freeHydrogen + ' núcleos de hidrogênio e ' + P.helium + ' de hélio'
              : 'Prótons e nêutrons',
            450,
            510,
            white,
          );
          circle(285, 39, 7, red);
          label('Próton', 346, 46, white, 21);
          circle(487, 39, 7, ice);
          label('Nêutron', 557, 46, white, 21);
        } else {
          for (let i = 0; i < 3 * P.nucleons; i++) {
            const x = 82 + 732 * salt(i + 123) + 24 * sin(i + phi);
            const y = 54 + 364 * salt(i + 43) + 12 * cos(i + phi);
            circle(x, y, 4, [red, ice, gold][i % 3]);
          }
          label('Quarks e glúons · esquema', 450, 509, white);
        }
        if (a) for (let i = 0; i < 5; i++) wave(65, 90 + 85 * i, 770, 9, 24 + 101 * t, phi, gold + '80');
        break;
      }
      case 'nevoa': {
        const f = visibility(t);
        photo(
          '/museu/fotografias/planck-cmb-mapa.webp',
          450,
          275,
          804,
          (804 * 432) / 900,
          Math.max(0, f - 0.04),
        );
        for (let i = 0; i < Math.round(200 * P.opacity(t, a)); i++) {
          const x = 55 + 790 * salt(i) + 10 * sin(phi + i),
            y = 45 + 454 * salt(i + 35);
          glow(x, y, 63, '#bcd7ee', 0.27);
          circle(x, y, 3, white);
        }
        const h = Math.round(34 * P.opacity(t, a));
        curve(
          (u) => [61 + u * 770, 275 + 130 * (1 - f) * sin(Math.floor(u * (h + 1) + 0.1) * 27)],
          gold,
          2.7,
          h + 1,
        );
        dot(831, 275, 7, gold);
        break;
      }
      case 'foton': {
        const f = P.photon(t);
        const stretch =
          f.expansion <= 2 ? f.expansion : 2 + (6 * Math.log(f.expansion / 2)) / Math.log(1090 / 2);
        mesh(24 * stretch);
        glow(82, 275, 210, '#ff9755', 0.7);
        wave(88, 275, 720, 65, 24 * stretch, (720 * t) / (24 * stretch), gold);
        dot(88 + t * 720, 275, 7, white);
        earth(816, 275, 25);
        label(a ? num(f.temp) + ' K' : num(f.wave) + ' µm', 450, 139, white, 33);
        label('Último espalhamento', 190, 458);
        label('Hoje', 789, 458);
        break;
      }
      case 'halo': {
        for (let j = 0; j < 2; j++) {
          const x = 232 + 436 * j,
            y = 169,
            h = (j * b) / 100,
            col = j ? ice : gold;
          if (h) glow(x, y, 195, blue, 0.25 * h);
          galaxy(x, y, 142, 0.2, 0.81, false, 1060);
          const f = (phi * P.speedAt(a, h)) / (a * 54);
          ring(x, y, a * 14, col, 1.6, 0.81, -0.29);
          c.save();
          c.translate(x, y);
          c.rotate(-0.29);
          dot(a * 14 * cos(f), 0.81 * a * 14 * sin(f), 6, col);
          c.restore();
          label(j ? (h ? 'Com halo' : 'Sem halo') : 'Matéria luminosa', x, 340, col);
          line(x - 155, 485, x + 165, 485);
          line(x - 155, 485, x - 155, 366);
          curve((u) => [x - 155 + 320 * u, 485 - P.speedAt(10 * u, h) * 0.43], col, 3);
          dot(x - 155 + 32 * a, 485 - P.speedAt(a, h) * 0.43, 5, col);
          label(num(P.speedAt(a, h), 0) + ' km/s', x + 70, 521, col, 21);
        }
        break;
      }
      case 'aceleracao':
      case 'destinos': {
        for (let i = 0; i < 3; i++) {
          const col = [blue, white, gold][i],
            y = 122 + 151 * i,
            pos = (f: number) => 238 + 208 * scenarios(id, i, f);
          c.globalAlpha = a === i ? 1 : 0.75;
          line(238, y, 840, y, faint);
          label(
            (id === 'destinos'
              ? ['Persistente', 'Enfraquece', 'Reversão']
              : ['Desacelera', 'Constante', 'Acelera'])[i],
            55,
            y + 7,
            col,
            23,
            'left',
          );
          for (let j = 0; j <= 10; j++) ring(pos(0.1 * j), y, 4.5, col, 1.5);
          dot(238, y, 7, white);
          dot(pos(t), y, 11, col);
        }
        break;
      }
      case 'universo': {
        const f = P.growth(v, t);
        mesh(38 * f.a);
        web(clamp(1 - Math.exp(-f.d * 16)));
        break;
      }
      case 'telescopio': {
        const r = 48 * a;
        glow(450, 270, r * 1.5, blue, 0.56);
        circle(450, 270, r, '#1d3956');
        ring(450, 270, r, ice, 3);
        ring(450, 270, 48, gold, 1.6);
        for (let i = 0; i < Math.floor(540 * t * b); i++) {
          const dx = (salt(i + 3) - 0.5) * 808,
            dy = (salt(i + 210) - 0.5) * 456;
          if (hypot(dx, dy) < r) circle(450 + dx, 270 + dy, 1.8, white);
          else if (i % 9 === 0) circle(450 + dx, 270 + dy, 1, faint);
        }
        label('Referência de 1 m', 450, 516, gold);
        break;
      }
      case 'paralaxe': {
        const X = b ? 558 : 342,
          objectY = 435 - 371 / (1 + 2.6 / d),
          top = 64,
          sight = 450 + ((450 - X) * (objectY - top)) / (435 - objectY);
        for (let j = 0; j < 15; j++) dot(47 + j * 58, top, 3, ice);
        for (const x of [342, 558]) {
          const u = 450 + ((450 - x) * (objectY - top)) / (435 - objectY);
          line(x, 435, u, top, x === X ? gold : faint, x === X ? 3 : 1.6);
          if (a) earth(x, 435, x === X ? 23 : 15);
          else {
            circle(x, 435, 27, white, 0.53);
            circle(x, 435, 12, x === X ? blue : faint);
            circle(x, 435, 6, ink);
          }
        }
        if (a) {
          ring(450, 435, 108, faint, 1, 0.5);
          sphere(450, 435, 19, gold, true);
          dot(450, objectY, 11, white);
        } else {
          line(450, objectY + 64, 450, objectY, red, 31);
          line(450, objectY + 5, 450, objectY + 17, '#ffc4a5', 20);
        }
        ring(sight, top, 13, gold, 3);
        dot(X + (sight - X) * t, 435 + (top - 435) * t, 5, white);
        label(a ? (b ? 'Julho' : 'Janeiro') : b ? 'Olho direito' : 'Olho esquerdo', X, 515);
        break;
      }
      case 'velas': {
        for (const i of [0, 1]) {
          const x = 239 + 422 * i,
            l = i ? P.luminosity(b, a) : 1,
            w = 95 * Math.sqrt(l);
          for (let j = 1; j < 4; j++) ring(x, 242, 32 + 53 * ((t * 3 + j) % 3), faint + '80');
          glow(x, 242, 1.25 * w, gold, 0.75);
          sphere(x, 242, w * 0.31, gold, true);
          label(i ? 'Segunda luz' : 'Referência', x, 457);
        }
        break;
      }
      case 'eco': {
        const wave = P.echoScale(t),
          r = (172 * wave) / a;
        glow(265, 263, 238, blue, 0.3);
        glow(265, 263, 46, gold, 0.9);
        for (let i = 0; i < 1200; i++) {
          const f = i * 2.4,
            l = sqrt(salt(i)) * 209,
            dist = i % 7 ? l : r + 16 * (salt(i + 3) - 0.5);
          circle(265 + dist * cos(f), 263 + dist * sin(f), 1.6, i % 7 ? ice + '91' : gold);
        }
        ring(265, 263, r, gold, 3);
        line(265, 263, 265 + r, 263, gold);
        line(524, 396, 840, 396);
        line(524, 396, 524, 118);
        label('Excesso de pares', 642, 93);
        label('Separação comóvel', 681, 448);
        label('Tamanho angular', 265, 509, gold, 22);
        curve(
          (f) => [
            525 + 307 * f,
            376 - 152 * Math.exp(-4 * f) - 100 * wave * Math.exp(-((f - 0.71 * wave) ** 2) / 0.003),
          ],
          ice,
          3,
        );
        line(525 + 307 * 0.71 * wave, 398, 525 + 307 * 0.71 * wave, 236, gold);
        break;
      }
      case 'evidencia':
      case 'hubble': {
        const hub = id === 'hubble';
        const n = P.fractionAt(t, a);
        const mark = (x: number) => (hub ? 121 + (x - 59) * 33 : 440 + (x - 2) * 22);
        line(65, 444, 845, 444);
        for (let i = hub ? 60 : -14; i <= (hub ? 80 : 20); i += 2) {
          line(mark(i), 444, mark(i), 454);
          label(String(i), mark(i), 485, ice, 20);
        }
        for (const i of [0, 1]) {
          const y = 163 + 168 * i,
            col = i ? gold : ice;
          const name = hub
            ? i
              ? 'Escala local' + (a ? ' · hipótese' : '')
              : 'Planck · modelo padrão'
            : i
              ? 'Instrumento B'
              : 'Instrumento A';
          label(name, 94, y - 81, col, 24, 'left');
          const sample = hub ? null : P.sample(i, n, i * b);
          const q = hub ? (i ? P.hLocal(a) : P.planck.h) : sample?.mean;
          const e = hub ? (i ? P.shoes.sigma / (1 + a / 100) : P.planck.sigma) : sample?.error;
          if (q == null || e == null) continue;
          sample?.values.forEach((x, j) => circle(mark(x), y - 25 - 20 * salt(j + 14), 3, col + '99'));
          line(mark(q - e), y, mark(q + e), y, col, 5);
          for (const u of [-1, 1]) line(mark(q + u * e), y - 13, mark(q + u * e), y + 13, col, 3);
          dot(mark(q), y, 9, col);
          label(num(q) + ' ± ' + num(e), clamp(mark(q), 130, 760), y + 46, col);
          if (hub) ring(mark(q), y, 11 + 15 * t, col + 'af');
        }
        label(hub ? 'km/s por megaparsec' : 'Leitura em unidades do instrumento', 450, 526, ice, 20);
        break;
      }
      case 'escuro': {
        const m = Math.max(0, 2 * t - 1);
        for (const sign of [-1, 1]) {
          const x = 450 + sign * (2 * t - 1) * 256,
            y = 275 + sign * 24;
          for (let i = 1; i <= 86; i++) {
            const f = i * 2.4,
              r = 102 * sqrt(salt(i));
            circle(x + r * cos(f), y + r * sin(f), 1.5 + (i % 3), white, 0.5, f);
          }
          if (a !== 1) glow(x - sign * m * 202, y, 168, '#ff718e', 0.85);
          if (a !== 0) {
            const X = x - (sign * m * 202 * b) / 100;
            glow(X, y, 204, blue, 0.88);
            ring(X, y, 75, ice, 1.5, 0.86);
            ring(X, y, 112, ice + '90', 1, 0.94);
          }
        }
        break;
      }
      case 'sementes': {
        const mass = (f: number) => P.seedMass(a + 2, b / 100, f),
          Y = (f: number) => 456 - 32 * Math.log10(mass(f));
        galaxy(225, 267, 163, phi * 0.23, 0.62);
        glow(225, 267, 46 + Math.log10(mass(t)) * 9, gold, 0.95, 0.38);
        circle(225, 267, Math.log10(mass(t)) * 2.4, ink);
        line(440, 456, 832, 456);
        line(440, 456, 440, 68);
        line(440, 168, 832, 168, gold);
        label('Um bilhão', 696, 147, gold);
        // Hold the duty cycle fixed; only the initial mass changes between the two guides.
        const guide = (log: number, f: number) => 456 - 32 * Math.log10(P.seedMass(log, b / 100, f));
        for (const log of [2, 5]) {
          const col = log === 2 ? '#9eafca' : '#c1adfc';
          curve((f) => [440 + 392 * f, guide(log, f)], col, 2);
          label(log === 2 ? '100 sóis' : '100 mil sóis', 420, guide(log, 0) + 6, col, 21, 'right');
        }
        curve((f) => [440 + 392 * f * t, Y(f * t)], ice, 3);
        dot(440 + 392 * t, Y(t), 7);
        label('Tempo de crescimento', 630, 504);
        label('Massa · escala logarítmica', 630, 48);
        break;
      }
      case 'vida': {
        const r = a / 100,
          bright = (f: number) => 380 + P.occultation(r, b, (f - 0.5) * 3.4) * 1690;
        circle(450, 180, 118, gold);
        circle(450 + 118 * (t - 0.5) * 3.4, 180 - 118 * b, 118 * r, ink);
        label('Brilho', 89, 387, ice, 23);
        line(150, 380, 815, 380, faint);
        curve((f) => [150 + 665 * f, bright(f)], ice, 3);
        dot(150 + 665 * t, bright(t), 6, gold);
        label('Tempo', 475, 525);
        break;
      }
      default: {
        const missing: never = id;
        throw new Error('Estação sem desenho ' + missing);
      }
    }
    c.restore();
    return photoReady;
  }
  return {
    draw,
    dispose() {
      disposed = true;
      pictures.forEach((img) => (img.onload = null));
      pictures.clear();
      moon = undefined;
      sky.canvas.width = 0;
      if (lensLayer) lensLayer.canvas.width = 0;
      bodies = [];
      trail = [];
    },
  };
}
