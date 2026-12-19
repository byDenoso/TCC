import { asset } from './assets';
const tau = Math.PI * 2;
const maps = new Map(),
  surfaces = new Map(),
  projection = new Map();
export function photo(name) {
  if (!maps.has(name)) {
    const img = new Image();
    img.src = asset((name.startsWith('/') ? name : '/luz/' + name) + '.webp');
    if (maps.size >= 12) maps.delete(maps.keys().next().value);
    maps.set(name, img);
  }
  const image = maps.get(name);
  maps.delete(name);
  maps.set(name, image);
  return image;
}
function texture(name) {
  if (surfaces.has(name)) return surfaces.get(name);
  const img = photo(name);
  if (!img.complete || !img.naturalWidth) return null;
  const cv = document.createElement('canvas');
  cv.width = 1440;
  cv.height = 720;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, 1440, 720);
  const pix = ctx.getImageData(0, 0, 1440, 720).data;
  cv.width = 0;
  if (surfaces.size >= 5) surfaces.delete(surfaces.keys().next().value);
  surfaces.set(name, pix);
  return pix;
}
// Pré-calculamos os raios de uma câmera ortográfica. A longitude do mapa
// acompanha o gesto e o terminador resulta da normal e da direção da luz.
function sphere(size) {
  if (projection.has(size)) return projection.get(size);
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const pixels = ctx.createImageData(size, size);
  const points = new Float32Array(size * size * 7);
  let used = 0;
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = (2 * i + 1) / size - 1,
        y = (2 * j + 1) / size - 1,
        q = 1 - x * x - y * y;
      if (q < 0) continue;
      const z = Math.sqrt(q);
      points[used++] = (j * size + i) * 4;
      points[used++] = Math.round(720 + (Math.atan2(x, z) * 1440) / tau);
      points[used++] = Math.floor(360 + (Math.asin(y) * 1440) / tau) * 1440;
      points[used++] = x;
      points[used++] = y;
      points[used++] = z;
      points[used++] = (1 - z) ** 3;
    }
  const m = { cv, ctx, pixels, p: points.subarray(0, used), key: '' };
  projection.set(size, m);
  return m;
}
export function globe(c, name, x, y, r, turn, phase) {
  const img = texture('mapa-' + name),
    earth = name === 'terra',
    cloud = earth && texture('nuvens');
  if (!img || (earth && !cloud)) return false;
  const compact = c.canvas.width < 700;
  const size =
    r > 192 ? (compact ? 344 : 540) : r > 92 ? (compact ? 210 : 294) : r > 41 ? (compact ? 112 : 160) : 88;
  const model = sphere(size);
  const key = name + ':' + Math.round(turn * 1440) + ':' + phase;
  if (model.key === key) {
    c.drawImage(model.cv, x - r, y - r, 2 * r, 2 * r);
    return true;
  }
  model.key = key;
  const { cv, ctx, pixels, p } = model,
    d = pixels.data;
  const hx = Math.sin(phase * 0.5),
    hz = Math.cos(phase * 0.5),
    sx = Math.sin(phase),
    sz = Math.cos(phase),
    dx = Math.round(turn * 1440) + 14400;
  for (let i = 0; i < p.length; i += 7) {
    const pos = p[i],
      u = (p[i + 1] + dx) % 1440,
      off = (p[i + 2] + u) * 4,
      nx = p[i + 3],
      ny = p[i + 4],
      nz = p[i + 5],
      edge = p[i + 6];
    const mu = nx * sx + sz * nz - (earth ? 0.19 : 0) * ny;
    const light = name === 'sol' ? 0.72 + 0.35 * nz : 0.06 + 1.05 * Math.sqrt(Math.max(0, mu));
    const haze = earth ? (edge * 1.17 + 0.03) * Math.max(0, Math.min(1, mu * 2.8 + 0.65)) : 0;
    const mist = cloud ? cloud[off] / 255 : 0;
    const shine =
      earth && img[off + 2] > img[off + 1] ? Math.pow(Math.max(0, nx * hx + nz * hz), 75) * 90 : 0;
    d[pos] = ((1 - mist) * img[off] + mist * 247 + shine) * light + haze * 49;
    d[pos + 1] = ((1 - mist) * img[off + 1] + mist * 249 + shine) * light + haze * 145;
    d[pos + 2] = ((1 - mist) * img[off + 2] + mist * 255 + shine) * light + haze * 250 + (earth ? 6 : 0);
    d[pos + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  c.drawImage(cv, x - r, y - r, 2 * r, 2 * r);
  return true;
}
// Lente pontual em unidades angulares. Amostragem inversa da posição
// da fonte extensa em cada raio, em vez de deformar arcos pré-desenhados.
let focal;
export function einstein(c, t) {
  const src = photo('espiral');
  // As dimensões podem chegar antes dos pixels. Só guarde a fonte completa.
  if (!src.complete || !src.naturalWidth) return false;
  if (!focal) {
    const a = document.createElement('canvas');
    a.width = a.height = 512;
    const ctx = a.getContext('2d');
    ctx.drawImage(src, 0, 0, 512, 512);
    const bitmap = ctx.getImageData(0, 0, 512, 512).data;
    a.width = 800;
    a.height = 450;
    // O movimento desloca apenas a fonte. Reutilize a geometria dos raios
    // que podem atingi-la em algum ponto do gesto.
    const hits = [];
    for (let j = 0; j < 450; j++)
      for (let i = 0; i < 800; i++) {
        const x = i - 400,
          y = j - 225,
          q = 1 - 133 ** 2 / (x * x + y * y + 0.000001);
        const u = x * q * 6 + 256,
          v = Math.floor(y * q * 6 + 256);
        if (u >= 0 && u < 512 + 774 && v >= 0 && v < 512) hits.push((j * 800 + i) * 4, u, v * 512);
      }
    focal = { a, bitmap, ctx, frame: ctx.createImageData(800, 450), hits: new Float64Array(hits) };
  }
  const { ctx, a, bitmap, frame } = focal,
    d = frame.data;
  d.fill(0);
  const { hits } = focal;
  const shift = 774 * (1 - t);
  for (let i = 0; i < hits.length; i += 3) {
    const u = Math.floor(hits[i + 1] - shift);
    if (u < 0 || u >= 512) continue;
    const from = (hits[i + 2] + u) * 4,
      to = hits[i];
    d[to] = bitmap[from] * 0.94;
    d[to + 1] = bitmap[from + 1] * 1.44;
    d[to + 2] = bitmap[from + 2] * 2.38;
    d[to + 3] = bitmap[from + 3];
  }
  ctx.putImageData(frame, 0, 0);
  c.save();
  c.globalCompositeOperation = 'screen';
  c.drawImage(a, 0, 0, 960, 540);
  c.restore();
  return true;
}
