import { prop, lightStage, volume } from './estudio';
import { paint } from './cenas';
import { asset } from './assets';
import { globe, photo } from './optica';

const tau = 2 * Math.PI;
const clamp = (v) => Math.min(1, Math.max(0, v));
const smooth = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const pics = new Map();
const textures = new Map();
let orbitBackdrop;
function sphere(body, lon = 0) {
  const key = body + lon;
  if (!textures.has(key)) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 552;
    if (!globe(cv.getContext('2d'), body, 276, 276, 269, lon / 360, body === 'terra' ? -0.78 : 0.5)) return;
    if (textures.size > 5) textures.delete(textures.keys().next().value);
    textures.set(key, cv);
  }
  return textures.get(key);
}
const bands = ['radio', 'ir', 'optical', 'uv', 'xray'];
const stars = Array.from({ length: 680 }, (_, i) => [
  Math.PI * ((i * 0.763932) % 1),
  tau * ((i * 0.37719) % 1),
  0.55 + 1.8 * ((i * 0.217) % 1),
]);
const scales = ['horizonte', 'terra', 'lua', 'solar-system', 'milky-way', 'galaxies', 'rede'];
const time = ['rede', 'milky-way', 'first-stars-880', 'primordial-880'];
// Um disco de estrelas com barra e braços, projetado uma vez e reutilizado nas mudanças de escala.
function stellarDisk() {
  if (textures.has('disco')) return textures.get('disco');
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1024;
  const ctx = cv.getContext('2d');
  let seed = 1971;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 69000; i++) {
    const bulge = i < 13900;
    const u = rand(),
      r = bulge ? u * 128 : 49 + 432 * u;
    const arm = i % 4;
    const a = bulge
      ? rand() * tau
      : (arm * tau) / 4 +
        Math.log(1 + r / 40) * 3.4 +
        (rand() + rand() + rand() - 1.5) * (0.43 + rand() * 0.6);
    const size = rand() ** 5 * 2.7 + 0.75;
    const x = 512 + r * Math.cos(a),
      y = 512 + r * Math.sin(a) * (bulge ? 0.42 : 1);
    ctx.fillStyle = bulge || u < 0.22 ? '#ffb77637' : i % 4 === 0 ? '#ffbb833d' : '#87b8ff61';
    ctx.fillRect(x, y, size, size);
  }
  textures.set('disco', cv);
  return cv;
}
// Coordenadas lógicas da projeção, independentes da densidade de pixels do telefone.
export function project(cv, n, t, mode, coords) {
  if (n === 2) {
    // A locução explica primeiro o vagão e depois a plataforma.
    const onboard = t < 0.75;
    // Antes de soltar a chave o trem já se move. A terceira fala inicia a queda.
    cv.dataset.drop = String(onboard ? (t - 0.5) / 0.235 : clamp((t - 0.75) / 0.223));
    return paint(cv, n, onboard ? 1 : 0);
  }
  if (n === 20 && t < 0.5) return paint(cv, n, clamp((t - 0.247) / 0.21));
  if (n === 21 && t < 0.67) return paint(cv, n, clamp(t * 3.1));
  if (n === 21) return paint(cv, n, 1);
  const mobile = innerWidth < 760;
  if (
    n === 37 ||
    n === 117 ||
    n === 118 ||
    (n > 0 && n < 119 && ![9, 20, 22, 26, 47, 50, 68, 79].includes(n))
  ) {
    const variant = (n === 51 && t < 0.5) || mode || (n === 118 && t > 0.44) ? 'yes' : 'no';
    if (cv.dataset.variant !== variant) cv.dataset.variant = variant;
    if (n === 37 && t > 0.96 && t < 1) t = 0.999;
    if (n === 117) t = t < 0.333 ? 0.41 * t : 0.13653 + (0.86347 * (t - 0.333)) / 0.667;
    if (n === 51 && t < 0.5) return paint(cv, n, t * 2);
    return paint(cv, n, t);
  }
  const c = cv.getContext('2d', { alpha: false });
  c.setTransform(cv.width / 960, 0, 0, cv.height / 540, 0, 0);
  c.globalAlpha = 1;
  const cachedOrbit =
    n === 79 &&
    orbitBackdrop?.width === cv.width &&
    orbitBackdrop.height === cv.height &&
    orbitBackdrop.mode === Boolean(mode);
  let ready = true;
  if (cachedOrbit) {
    c.drawImage(orbitBackdrop, 0, 0, 960, 540);
  } else {
    c.fillStyle = '#020713';
    c.fillRect(0, 0, 960, 540);
    ready = lightStage(c, n);
    volume(c, n, t);
  }
  function picture(file, zoom = 1, opacity = 1, x = 480, y = 270) {
    if (file === 'milky-way' || file === 'galaxies') {
      c.save();
      c.globalAlpha *= opacity;
      if (n !== 79) {
        c.fillStyle = '#020713';
        c.fillRect(0, 0, 960, 540);
        field();
      }
      const disk = (x, y, scale, angle, tilt) => {
        c.save();
        c.translate(x, y);
        c.rotate(angle);
        c.scale(scale, scale * tilt);
        c.drawImage(stellarDisk(), -512, -512);
        c.restore();
      };
      if (file === 'milky-way') {
        disk(480, 270, 0.77 * zoom, -0.23, 0.58);
        if (n === 0 || n === 119) {
          const x = 480 + 174 * zoom,
            y = 270 - 41 * zoom;
          c.fillStyle = '#fff';
          c.shadowBlur = 19;
          c.shadowColor = '#ffc974';
          c.beginPath();
          c.arc(x, y, 7, 0, tau);
          c.fill();
          label('Sol', x + 42, y - 13, '#ffda96');
        }
      } else {
        disk(234, 323, 0.21 * zoom, -0.1, 0.55);
        disk(737, 156, 0.255 * zoom, 0.6, 0.33);
        disk(759, 379, 0.085 * zoom, -0.2, 0.65);
        label('Via Láctea', 236, 445);
        label('Andrômeda', 720, 66);
        label('Triângulo', 761, 468);
      }
      c.restore();
      return;
    }
    if (opacity <= 0) return;
    const light = mobile && ['rede', 'horizonte', 'mundo', 'queda'].includes(file);
    const path = file.startsWith('/') ? file : '/luz/' + file + (light ? '-m' : '') + '.webp';
    if (!pics.has(path)) {
      const photo = new Image();
      photo.src = asset(path);
      if (pics.size > 12) pics.delete(pics.keys().next().value);
      pics.set(path, photo);
    }
    const im = pics.get(path);
    if (!im.naturalWidth) {
      ready = false;
      return;
    }
    const r = zoom * Math.min(960 / im.width, 540 / im.height);
    const scale = file === 'horizonte' ? (zoom * 960) / im.width : r;
    c.save();
    c.globalAlpha *= opacity;
    c.drawImage(
      im,
      x - (im.width * scale) / 2,
      y - (im.height * scale) / 2,
      im.width * scale,
      im.height * scale,
    );
    c.restore();
  }
  const disk = (x, y, r, color, glow = 0) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    if (n === 79 && color === '#ffce86') {
      c.moveTo(x + 21, y);
      c.arc(x, y, 21, 0, tau);
      c.lineWidth = 2;
      c.strokeStyle = color;
      c.stroke();
      c.beginPath();
      c.arc(x, y, r, 0, tau);
    }
    if (glow) {
      c.shadowBlur = glow;
      c.shadowColor = color;
    }
    c.fill();
    c.shadowBlur = 0;
  };
  const planet = (name, x, y, r, lon = 0) => {
    const im = sphere(name, lon);
    if (!im) {
      ready = false;
      return;
    }
    c.drawImage(im, x - r, y - r, r * 2, r * 2);
  };
  const label = (text, x, y, color = '#fff') => {
    c.font = '600 28px "Figtree Variable",Arial';
    c.fillStyle = color;
    c.textAlign = 'center';
    c.shadowColor = '#000';
    c.shadowBlur = 12;
    c.fillText(text, x, y);
    c.shadowBlur = 0;
  };
  function field() {
    if (!textures.has('sky')) {
      const bg = document.createElement('canvas');
      bg.width = 960;
      bg.height = 540;
      const ctx = bg.getContext('2d');
      ctx.fillStyle = '#adcfff9c';
      for (const [a, b, r] of stars) ctx.fillRect(a * 306, b * 86, r, r);
      textures.set('sky', bg);
    }
    c.drawImage(textures.get('sky'), 0, 0);
  }
  function cross(sequence, index, draw) {
    const i = Math.min(sequence.length - 1, Math.floor(index)),
      x = index - i;
    const alpha = smooth((x - 0.28) / 0.72);
    draw(sequence[i], x, 1);
    if (alpha && i + 1 < sequence.length) draw(sequence[i + 1], x - 1, alpha);
  }
  if (!cachedOrbit) field();
  if (n === 0 || n === 119) {
    const u = (n === 119 ? 1 - t : t) * 7;
    cross(scales, u, (id, x, alpha) => {
      c.save();
      c.globalAlpha = alpha;
      const z = 1.02 * Math.exp(-0.46 * x);
      if (id === 'terra' || id === 'lua') {
        c.fillStyle = '#020713';
        c.fillRect(0, 0, 960, 540);
        field();
        const [lat, lon] = coords || [-15, -48];
        const r = id === 'terra' ? 235 * z : 118 * z;
        const cx = id === 'terra' ? 480 : 268;
        planet('terra', cx, 262, r, lon);
        if (coords) {
          const y = 262 - Math.sin((lat * Math.PI) / 180) * r * 0.973;
          disk(cx, y, 8, '#ffd382', 25);
          c.beginPath();
          c.arc(cx, y, 13 + 9 * x, 0, tau);
          c.strokeStyle = '#ffe5a4';
          c.lineWidth = 2;
          c.stroke();
        }
        if (id === 'lua') planet('lua', 753, 300, r * 0.273);
      } else picture(id, z, 1, 480, id === 'horizonte' ? 161 : 270);
      if (id === 'horizonte') {
        const town = photo('estacao');
        if (town.naturalWidth) {
          c.save();
          c.globalAlpha *= 1 - smooth((x - 0.04) / 0.73);
          c.drawImage(town, -180 + 180 * x, -80 + 80 * x, 1320 - 360 * x, 742 - 202 * x);
          c.restore();
        } else ready = false;
      }
      if (id === 'rede') {
        disk(480, 270, 6, '#fff', 18);
        c.beginPath();
        c.arc(480, 270, 22, 0, tau);
        c.strokeStyle = '#fff3bc';
        c.lineWidth = 2;
        c.stroke();
      }
      c.restore();
    });
    if (n === 119 && t > 0.83) {
      const list = (cv.dataset.found || '').split(',').filter(Boolean).map(Number);
      const f = smooth((t - 0.83) / 0.16);
      c.save();
      c.globalAlpha = f;
      c.fillStyle = '#02081499';
      c.fillRect(0, 0, 960, 540);
      c.beginPath();
      c.strokeStyle = '#b9dfff88';
      c.lineWidth = 2;
      const dots = list.map((i) => [93 + ((i * 137) % 767), 75 + ((i * i * 79) % 292)]);
      for (const [x, y] of dots) c.lineTo(x, y);
      c.stroke();
      for (const [i, [x, y]] of dots.entries()) if (i <= dots.length * f) disk(x, y, 5, '#ffdd94', 16);
      label(
        cv.dataset.town
          ? 'De volta a ' + cv.dataset.town.slice(0, 24)
          : list.length
            ? 'Sua constelação de descobertas'
            : 'Sua próxima descoberta começa aqui',
        480,
        462,
        '#ffebba',
      );
      c.restore();
    }
  } else if (n === 9) {
    // O pulso já emitido continua viajando depois que a fonte apaga.
    const q = clamp((t - 0.16) / 0.72);
    if (t < 0.16) planet('sol', 110, 270, 96);
    else disk(110, 270, 92, '#090e1a');
    planet('terra', 844, 270, 66, -44);
    if (t >= 0.88) disk(844, 270, 67, '#01030cec');
    if (t < 0.88) {
      const x = 205 + q * 575;
      const g = c.createLinearGradient(x, 0, 787, 0);
      g.addColorStop(0, '#ffea98aa');
      g.addColorStop(1, '#ffcf4411');
      c.fillStyle = g;
      c.fillRect(x, 233, 785 - x, 74);
      c.strokeStyle = '#fffad5';
      c.lineWidth = 5;
      c.beginPath();
      c.arc(x - 175, 270, 175, -0.35, 0.35);
      c.stroke();
    }
    label('Sol', 110, 432);
    label('Terra', 844, 432);
    label(t < 0.16 ? 'Agora' : t < 0.88 ? 'A última luz' : 'Oito minutos depois', 480, 142, '#ffdd9b');
  } else if (n === 26) {
    const cutoff = 0.47,
      off = !mode && t > cutoff;
    planet('terra', 389, 270, 90, -43);
    const a = -Math.PI / 2 + 5 * ((off ? cutoff : t) - cutoff);
    c.strokeStyle = '#acd4ff80';
    c.lineWidth = 2;
    c.setLineDash([7, 8]);
    c.beginPath();
    c.arc(389, 270, 181, 0, tau);
    c.stroke();
    c.setLineDash([]);
    const x = 389 + 181 * Math.cos(a) + (off ? 905 * (t - cutoff) : 0),
      y = 270 + 181 * Math.sin(a);
    if (off) {
      c.strokeStyle = '#ffe6ac';
      c.beginPath();
      c.moveTo(389, 89);
      c.lineTo(x, y);
      c.stroke();
    }
    c.save();
    c.translate(x, y);
    c.rotate(a + Math.PI / 2);
    if (!prop(c, 'sonda', 0, 0, 116)) ready = false;
    c.restore();
    label(off ? 'Em linha reta' : 'Em órbita', 758, 388);
  } else if (n === 20 || n === 50) {
    if (n === 20) t = clamp((t - 0.5) * 2);
    const beta = 0.984 * t;
    if (n === 20) {
      const cockpit = photo('planos');
      if (!cockpit.naturalWidth) ready = false;
      else
        c.drawImage(
          cockpit,
          cockpit.width / 2 + 4,
          cockpit.height * 0.56,
          cockpit.width / 2 - 8,
          cockpit.height * 0.36,
          0,
          0,
          960,
          540,
        );
    }
    if (n === 50) picture('queda', 1 + 0.53 * t * t, 1);
    for (const [a, b, r] of stars) {
      const mu = Math.cos(a);
      // Aberração relativística para uma fonte na direção a.
      const theta = n === 20 ? Math.acos(clamp(((mu + beta) / (1 + beta * mu)) * 0.5 + 0.5) * 2 - 1) : 0;
      const shift = n === 20 ? (1 + beta * mu) / Math.sqrt(1 - beta * beta) : 1;
      const radius = n === 20 ? theta * 206 : Math.hypot(205 * a, 119 + 440 * t * t);
      if (n === 50 && radius < 134 * (1 + 0.53 * t * t)) continue;
      const x = 480 + radius * Math.cos(b),
        y = 270 + radius * Math.sin(b);
      if (x < 0 || y < 0 || x > 960 || y > 540) continue;
      disk(
        x,
        y,
        r * (n === 50 ? 0.46 : 1.22),
        n === 50 ? '#cde4ff95' : shift > 1.3 ? '#92cdff' : shift < 0.8 ? '#ff986f' : '#fff',
      );
    }
    if (n === 20) label(t > 0.62 ? 'Na direção da viagem' : 'Olhe para a frente', 480, 495);
  } else if (n === 22) {
    const band = Math.min(4, Math.floor(t * 5));
    const zoom = 1 + 0.05 * (t * 5 - band);
    picture('/caranguejo/' + bands[band] + '.jpg', zoom);
    if (band < 4 && t * 5 - band > 0.8)
      picture('/caranguejo/' + bands[band + 1] + '.jpg', 1, smooth((t * 5 - band - 0.8) * 5));

    label(['Rádio', 'Infravermelho', 'Visível', 'Ultravioleta', 'Raios X'][band], 480, 507);
  } else if (n === 47) {
    const core = mode ? 'gigante' : 'azul';
    if (t < 0.7) picture(core, 0.31 + t * 0.8, 1);
    else {
      const q = (t - 0.7) / 0.3;
      for (const [a, b, r] of stars) {
        const z = Math.cos(a),
          rad = Math.sqrt(1 - z * z);
        const d = ((99 + 27 * Math.sin(43 * b)) * q * rad * (mode ? 1.1 : 2.6)) / (1 - 0.33 * z * q);
        disk(480 + d * Math.cos(b), 270 + d * Math.sin(b), r * 1.45, mode ? '#edaa6ecc' : '#b0dfffcc');
      }
      disk(480, 270, (mode ? 16 : 9) + (1 - q) ** 5 * 140, '#fff9df', 40);
    }
    label(
      t < 0.7 ? (mode ? 'Como o Sol' : 'Muito mais massiva') : mode ? 'Anã branca' : 'Uma possível supernova',
      480,
      490,
    );
  } else if (n === 68) {
    cross(time, t * 3.98, (id, x, a) => picture(id, 1.03 + 0.18 * x, a));
  } else if (n === 79) {
    // Só as duas trajetórias variam. Guardar uma única cópia, já no tamanho da tela.
    if (!cachedOrbit) {
      picture('milky-way', 1.25, 0.65);
      label('Movimento observado', 480, 57, '#9eeaff');
      if (!mode) label('Só a matéria visível', 480, 506, '#ffce86');
      if (ready) {
        orbitBackdrop ||= document.createElement('canvas');
        orbitBackdrop.width = cv.width;
        orbitBackdrop.height = cv.height;
        orbitBackdrop.mode = Boolean(mode);
        orbitBackdrop.getContext('2d', { alpha: false }).drawImage(cv, 0, 0);
      }
    }
    const orbit = (speed, color) => {
      const a = t * 5.45 * speed;
      c.beginPath();
      if (color === '#ffce86') c.setLineDash([10, 9]);
      c.ellipse(480, 270, 311, 178, 0, 0, a);
      c.strokeStyle = color;
      c.lineWidth = 3;
      c.stroke();
      c.setLineDash([]);
      disk(480 + 311 * Math.cos(a), 270 + 178 * Math.sin(a), 12, color, 16);
    };
    orbit(1, '#9eeaff');
    if (!mode) orbit(0.54, '#ffce86');
  }
  return ready;
}
