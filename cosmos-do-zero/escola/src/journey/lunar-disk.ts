// Orthographic view from Earth. Cache the projection of the LROC albedo
// and tangent-space normal maps. Only the solar incidence changes with phase.
export function lunarDisk(albedo: HTMLImageElement, relief: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('2d', { willReadFrequently: true })!;
  canvas.width = 1024;
  canvas.height = 512;
  function pixels(img: HTMLImageElement) {
    g.drawImage(img, 0, 0, 1024, 512);
    return g.getImageData(0, 0, 1024, 512).data;
  }
  const color = pixels(albedo),
    normals = pixels(relief);
  const side = 352;
  canvas.width = canvas.height = side;
  const frame = g.createImageData(side, side);
  const table = new Float32Array(side * side * 5);
  for (let k = 0; k < side * side; k++) {
    const x = (((k % side) + 0.5) * 2) / side - 1;
    const y = 1 - ((Math.floor(k / side) + 0.5) * 2) / side;
    if (x * x + y * y >= 1) continue;
    const z = Math.sqrt(1 - x * x - y * y),
      cosLat = Math.sqrt(1 - y * y);
    const u = Math.floor(512 + (Math.atan2(x, z) * 512) / Math.PI);
    const v = Math.floor(256 - (Math.asin(y) * 512) / Math.PI);
    const j = (v * 1024 + u) * 4;
    const tx = normals[j] / 127.5 - 1,
      ty = normals[j + 1] / 127.5 - 1,
      nz = normals[j + 2] / 127.5 - 1;
    const i = 5 * k;
    table[i] = x;
    table[i + 1] = z;
    table[i + 2] = x * nz + (z * tx - x * y * ty) / cosLat;
    table[i + 3] = z * nz - (x * tx + y * z * ty) / cosLat;
    table[i + 4] = color[j + 1];
    frame.data[k * 4 + 3] = 255;
  }
  return (phase: number) => {
    const sx = Math.sin(phase),
      sz = -Math.cos(phase);
    const pixels = frame.data;
    for (let i = 0, j = 0; i < table.length; i += 5, j += 4) {
      const z = table[i + 1];
      if (!z) continue;
      const sun = Math.max(0, sx * table[i] + sz * z);
      const lit = Math.max(0, sx * table[i + 2] + sz * table[i + 3]);
      const L =
        table[i + 4] *
        (0.105 + Math.min(1, sun * 75) * (0.65 * Math.sqrt(lit) + (0.96 * sun) / (sun + z + 0.01)));
      pixels[j] = L;
      pixels[j + 1] = L + 2;
      pixels[j + 2] = L + 7;
    }
    g.putImageData(frame, 0, 0);
    return canvas;
  };
}
