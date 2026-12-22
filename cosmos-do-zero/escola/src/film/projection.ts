import { buildScene } from '../journey/scene';
import { reading, timeLabel } from '../journey/instruments';
import { salt } from '../journey/physics';
import { bound, ease, frame, type Cut } from './cut';
import { graph } from './graph';
import { worlds, type World } from './world';

type Plate = { world?: World; image: string; credit: string; scale?: number };
export const plates: Plate[] = [
  { world: 'terra', image: '/atlas/terra.webp', credit: 'Terra · modelo com mapa NASA Blue Marble' },
  { world: 'jupiter', image: '/atlas/jupiter.webp', credit: 'Júpiter · modelo com mapa da sonda Cassini' },
  { world: 'sol', image: '/museu/fotografias/estrelas.webp', credit: 'Sol · ilustração em cores atribuídas' },
  {
    world: 'terra',
    image: '/atlas/terra.webp',
    credit: 'Horizonte da Terra · modelo NASA Blue Marble',
    scale: 1.55,
  },
  { image: '/atlas/orion-infravermelho.webp', credit: 'Órion em infravermelho · ESO/J. Emerson/VISTA. Agradecimento: Cambridge Astronomical Survey Unit' },
  { image: '/museu/fotografias/galaxias.webp', credit: 'NGC 1300 · Legacy Surveys / D. Lang (Perimeter Institute)' },
  {
    image: '/museu/fotografias/planck-cmb-mapa.webp',
    credit: 'Céu em micro-ondas · ESA / Planck Collaboration',
  },
  { image: '/imagens/m51.webp', credit: 'Galáxia do Redemoinho · SDSS' },
  { image: '/atlas/virgo.webp', credit: 'Aglomerado de Virgem · SDSS' },
  { image: '/atlas/m31.webp', credit: 'Andrômeda · T.A. Rector e B.A. Wolpa/NOIRLab/NSF/AURA' },
];
const moon: Plate = {
  world: 'lua',
  image: '/viagem/luz-1200.webp',
  credit: 'Lua · vista de referência com relevo LROC',
};
const hole: Plate = {
  image: '/viagem/buraco-negro-1200.webp',
  credit: 'Disco de acreção · modelo de Schwarzschild',
};
const chapterPlate = (x: Cut): Plate =>
  x.group === 'lua' ? moon : ['abismo', 'sementes'].includes(x.group) ? hole : plates[x.ch - 1];
type Scene = ReturnType<typeof buildScene>;
// Seeded particles move in perspective. Positions depend on scroll distance, never frame count.
function sky(cv: HTMLCanvasElement) {
  const g = cv.getContext('2d')!;
  const w = cv.width,
    h = cv.height;
  g.clearRect(0, 0, w, h);
  for (let i = 0; i < Math.min(3500, w * h * 0.002); i++) {
    const x = salt(i * 37 + 8) * w,
      y = salt(i * 43 + 17) * h;
    const size = 0.35 + Math.pow(salt(i + 1), 10) * 1.56;
    g.fillStyle = i % 9 ? '#ceedff' : '#ffdfb1';
    g.globalAlpha = 0.13 + 0.86 * salt(i * 47 + 21);
    if (size > 1.6) {
      const s = g.createRadialGradient(x, y, 0, x, y, 11);
      s.addColorStop(0, '#cee8ffca');
      s.addColorStop(0.16, '#a2d5ff44');
      s.addColorStop(1, '#6295ff00');
      g.fillStyle = s;
      g.fillRect(x - 11, y - 11, 22, 22);
      g.fillStyle = '#fafcff';
    }
    g.beginPath();
    g.arc(x, y, size * 0.69, 0, Math.PI * 2);
    g.fill();
  }
}
export function camera(screen: HTMLElement, repaint: () => void) {
  const get = <T extends HTMLElement>(sel: string) => screen.querySelector<T>(sel)!;
  const field = get<HTMLCanvasElement>('.film-sky'),
    surface = get<HTMLCanvasElement>('.film-scene'),
    globe = get<HTMLCanvasElement>('.film-earth');
  const sight = get<HTMLElement>('.film-sight'),
    photoArea = get<HTMLElement>('.film-plate'),
    desc = get<HTMLElement>('.film-credit'),
    output = get<HTMLElement>('.film-measure');
  const images = new Map<string, HTMLImageElement>();
  const graphSurface = get<HTMLCanvasElement>('.film-graph'),
    g = graphSurface.getContext('2d', { alpha: true })!;
  const renderer = worlds(globe, repaint);
  let scene: Scene | null = null;
  let last = -1,
    prev = -1,
    activeImg = '',
    still = false,
    small = false,
    begun = false;
  function request(url: string) {
    if (!images.has(url)) {
      const pic = new Image();
      pic.decoding = 'async';
      pic.onload = repaint;
      pic.src = url;
      images.set(url, pic);
      if (images.size > 6) {
        const key = images.keys().next().value!;
        images.get(key)!.onload = null;
        images.delete(key);
      }
    }
    return images.get(url)!;
  }
  function photo(file: string, x: number, y: number, w: number, h: number, opacity = 1) {
    const pic = request(file);
    if (!pic.naturalWidth) return;
    g.save();
    g.globalAlpha *= opacity;
    g.drawImage(pic, x - w / 2, y - h / 2, w, h);
    g.restore();
  }
  // Sample consecutive frames only. Pauses for reading do not count as slow frames.
  let nativeSize = 0,
    rollingSize = 0,
    lastDraw = 0,
    slow = 0,
    sharpen = 0,
    idle = false;
  function resolution() {
    const now = performance.now(),
      elapsed = now - lastDraw;
    lastDraw = now;
    if (elapsed > 180) slow = 0;
    else slow = elapsed > 36 ? slow + 1 : Math.max(0, slow - 1);
    if (slow >= 5 && rollingSize > 360) {
      rollingSize = Math.max(360, Math.round(rollingSize * 0.68));
      slow = 0;
    }
    const size = idle ? nativeSize : rollingSize;
    if (globe.width !== size) globe.width = globe.height = size;
    clearTimeout(sharpen);
    if (!idle && size < nativeSize)
      sharpen = window.setTimeout(() => {
        idle = true;
        repaint();
      }, 240);
    idle = false;
  }
  function resize() {
    const { width: w, height: h } = screen.getBoundingClientRect();
    small = w <= 760;
    field.width = Math.min(2048, w * 1.25);
    field.height = Math.min(1400, h * 1.25);
    sky(field);
    const dpr = Math.min(window.devicePixelRatio || 1, navigator.hardwareConcurrency < 5 ? 1.35 : 2);
    const span = Math.min(navigator.hardwareConcurrency < 5 ? 980 : 1560, Math.round(sight.clientWidth * dpr));
    for (const cv of [surface, graphSurface]) {
      cv.width = Math.max(1, span);
      cv.height = Math.max(1, Math.round((span * 550) / 900));
    }
    nativeSize =
      rollingSize =
      globe.width =
      globe.height =
        Math.min(
          navigator.hardwareConcurrency < 5 ? 720 : 1270,
          Math.round((small ? w * 0.99 : w * 0.68) * dpr),
        );
    last = -1;
  }
  function prepare(x: Cut) {
    const a = chapterPlate(x);
    if (!x.n || x.group === 'lua' || a === hole) {
      if (a.world) renderer.prepare(a.world);
      if (!a.world || !renderer.ready()) request(a.image);
    }
    if (x.series && [10, 11, 29, 30, 34].includes(x.n)) request('/atlas/terra.webp');
  }
  function paint(x: Cut, next: Cut | undefined, i: number, q: number, reduced: boolean, manual?: number) {
    const a = chapterPlate(x);
    const opening = x.n === 0;
    const withWorld = opening || x.id === 'viagem-lua' || a === hole;
    const p = reduced || manual !== undefined ? 0.5 : q;
    const smooth = ease(i === 0 ? -0.75 : 0, 1, p);
    const u = manual ?? (reduced ? Number(q >= 0.48) : ease(0.19, 0.72, p));
    const fade = reduced ? 1 : ease(i === 0 ? -0.91 : 0, i === 0 ? -0.12 : 0.058, p) * (1 - ease(0.947, 1, p));
    if (last !== i) {
      last = i;
      prev = -1;
      still = false;
      screen.dataset.scene = x.id;
      screen.dataset.shot = opening ? 'chapter' : x.series ? 'graph' : 'station';
      surface.hidden = opening || !!x.series;
      graphSurface.hidden = opening || !x.series;
      desc.textContent = opening ? a.credit : x.kind;
      output.textContent = '';
      sight.setAttribute('aria-hidden', String(opening));
      if (!opening) sight.setAttribute('aria-label', x.title);
      if (withWorld) prepare(x);
      begun = false;
    }
    if (p > 0.42 && next && !begun) {
      begun = true;
      prepare(next);
    }
    // Set CSS transforms on the composited surfaces, not on 118 narrative blocks.
    const path = i + p;
    field.style.transform =
      'translate3d(' +
      (-2.3 + 1.8 * Math.cos(0.83 * path)) +
      '%,' +
      (-2.4 + 1.9 * Math.sin(0.72 * path)) +
      '%,0) scale(' +
      (1.04 + 0.037 * Math.sin(path * 0.56)) +
      ')';
    const lead = withWorld && !opening ? 1 - ease(0.085, 0.137, p) : 0;
    const art = opening ? fade : lead * fade;
    sight.style.opacity = opening ? '0' : String((1 - lead) * fade);
    const label = lead > 0.55 || opening ? a.credit : x.kind;
    if (desc.textContent !== label) desc.textContent = label;
    sight.style.transform =
      'translate3d(0,' + (1 - fade) * (p < 0.5 ? 3 : -3) + '%,0) scale(' + (1 - (1 - fade) * 0.08) + ')';
    desc.style.opacity = String(fade);
    if (art > 0.001) {
      if (a.world && renderer.ready()) resolution();
      const gl =
        a.world &&
        renderer.show(
          a.world,
          a.world === 'terra' ? -1.23 + 0.51 * smooth : a.world === 'jupiter' ? 0.6 * smooth : 0,
          a.world === 'lua' ? 1.66 - smooth * 0.9 : -1.3 + smooth * 0.57,
        );
      const size = (a.scale ?? 1) * (1.11 - 0.24 * smooth + 0.48 * Math.max(0, -p));
      globe.style.opacity = gl ? String(art) : '0';
      globe.style.transform = 'scale(' + size + ') translate3d(' + (0.5 - smooth) * 6 + '%,0,0)';
      if (!gl) {
        if (a.world === 'sol') desc.textContent = 'Sol em luz visível · Solar Orbiter / PHI';
        if (a.world === 'lua') desc.textContent = 'Sistema Terra e Lua · modelo em 3D';
        const img = request(a.image);
        if (activeImg !== a.image) {
          activeImg = a.image;
          photoArea.replaceChildren(img);
          photoArea.dataset.frame = a.world ? 'planet' : x.ch === 7 ? 'map' : a === hole ? 'disc' : 'deep';
        }
        photoArea.style.opacity = String(art);
        photoArea.style.transform =
          'scale(' + (a.scale ?? 1) * (x.ch === 7 ? 0.941 - 0.048 * smooth : 1.1 - 0.1 * smooth) + ')';
      } else photoArea.style.opacity = '0';
    } else {
      globe.style.opacity = '0';
      photoArea.style.opacity = '0';
    }
    if (opening || (u === prev && still)) return;
    prev = u;
    if (x.series) {
      const text = graph(g, x, u, photo);
      sight.setAttribute('aria-label', x.title + ' ' + text);
      output.textContent = '';
      still = true;
    } else {
      scene ??= buildScene(
        surface,
        () => {
          still = false;
          repaint();
        },
        true,
      );
      const { v, t } = frame(x.group, u);
      const [value, info] = reading(x.group, v, t);
      const time = timeLabel(x.group, v, t);
      const note =
        x.group === 'janelas'
          ? info
          : x.group === 'endereco' || x.group === 'lua' || x.group === 'calendario'
            ? time
            : '';
      const text = value + (note && note !== value ? ' · ' + note : '');
      if (text !== output.textContent) {
        output.textContent = text;
        sight.setAttribute('aria-label', x.title + ' ' + text);
      }
      still = scene.draw({ id: x.group, v, t, x: 0, y: 0, zoom: 1 });
    }
  }
  resize();
  function suspend() {
    clearTimeout(sharpen);
    renderer.suspend();
    scene?.dispose();
    scene = null;
    images.forEach((a) => (a.onload = null));
    images.clear();
    photoArea.replaceChildren();
    activeImg = '';
    for (const s of [field, surface, globe, graphSurface]) s.width = 1;
  }
  return {
    resize,
    paint,
    prepare,
    suspend,
    invalidate() {
      still = false;
    },
    dispose() {
      suspend();
      renderer.dispose();
    },
  };
}
