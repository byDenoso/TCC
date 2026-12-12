// Reuse the licensed, embedded WebP maps byte for byte. No transcoding or remote requests.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('public/filme', { recursive: true });
const models = {
  luz: { 'earth-bmng-200407': 'terra', lua: 'lua', 'lua-normal': 'relevo' },
  'sistema-solar': { 'jupiter-hubble-opal-2015.tif-polos': 'jupiter', sol: 'sol' },
  saturno: { 'aneis-4k': 'aneis', 'saturno-4k': 'saturno' },
};
for (const [file, maps] of Object.entries(models)) {
  const data = readFileSync('public/viagem/' + file + '.glb');
  const end = 20 + data.readUInt32LE(12);
  const model = JSON.parse(data.subarray(20, end).toString());
  for (const [name, out] of Object.entries(maps)) {
    const img = model.images.find((i) => i.name === name);
    const view = model.bufferViews[img.bufferView];
    const offset = end + 8 + (view.byteOffset || 0);
    const bytes = data.subarray(offset, offset + view.byteLength);
    if (img.mimeType !== 'image/webp' || bytes.toString('ascii', 8, 12) !== 'WEBP')
      throw Error('Mapa ausente ' + name);
    writeFileSync('public/filme/' + out + '.webp', bytes);
  }
}
