// Cobertura ilustrativa, independente da fotografia de superfície.
import sharp from 'sharp';
let s = 13;
const noise = Float32Array.from({ length: 65536 }, () => (s = (s * 16807) % 2147483647) / 2147483647);
function at(x, y) {
  const a = Math.floor(x),
    b = Math.floor(y),
    u = x - a,
    v = y - b;
  const n = (i, j) => noise[(i & 255) + ((j & 255) << 8)];
  return (1 - v) * ((1 - u) * n(a, b) + u * n(a + 1, b)) + v * ((1 - u) * n(a, b + 1) + u * n(a + 1, b + 1));
}
const width = 1536,
  height = 768,
  b = Buffer.alloc(width * height);
for (let y = 0; y < height; y++)
  for (let x = 0; x < width; x++) {
    let u = x / 47,
      v = y / 38;
    const warp = at(u * 0.43, v * 0.82) * 2 + at(u * 2, v * 2) * 0.42;
    u += Math.sin(v * 0.76 + warp) * 1.7 + warp;
    v += warp * 0.35;
    let z = 0,
      w = 0;
    for (let i = 0; i < 7; i++) {
      const a = 0.79 ** i;
      z += at(u * 1.95 ** i, v * 2.11 ** i) * a;
      w += a;
    }
    b[x + y * width] = Math.round(Math.min(1, Math.max(0, (z / w - 0.456) * 5.3)) * 232);
  }
await sharp(b, { raw: { width, height, channels: 1 } })
  .webp({ quality: 90 })
  .toFile('public/luz/nuvens.webp');
