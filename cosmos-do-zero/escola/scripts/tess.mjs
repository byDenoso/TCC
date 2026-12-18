// Recortes de uma observação pública conhecida, selecionados pela efeméride publicada.
// node scripts/tess.mjs [arquivo.fits]
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const file = 'tess2018234235059-s0002-0000000100100827-0121-s_lc.fits';
const url = 'https://stpubdata.s3.amazonaws.com/tess/public/tid/s0002/0000/0001/0010/0827/' + file;
const fits = process.argv[2]
  ? fs.readFileSync(process.argv[2])
  : Buffer.from(await (await fetch(url)).arrayBuffer());
const sha = createHash('sha256').update(fits).digest('hex');
assert.equal(sha, '9e83d10406a7ee0274409cd19f39857abbadfbe907e0a1f033d18c00136b0c7b');
// BINTABLE com TIME, PDCSAP_FLUX e QUALITY. Os offsets só valem para este produto.
const data = [];
for (let j = 0; j < 19737; j++) {
  const off = 20160 + 100 * j;
  const t = fits.readDoubleBE(off),
    f = fits.readFloatBE(off + 32);
  if (!fits.readInt32BE(off + 40) && Number.isFinite(t) && Number.isFinite(f)) data.push([t, f]);
}
assert.equal(data.length, 18299);
function median(a) {
  a.sort((x, y) => x - y);
  return (a[Math.floor((a.length - 1) / 2)] + a[Math.floor(a.length / 2)]) / 2;
}
const runs = [
  [-21, 2],
  [-20, 1],
  [-19, 3],
].map(([epoch, center]) => {
  const at = 1375.169883 + epoch * 0.9414526;
  const windows = Array.from({ length: 5 }, (_, i) => {
    const time = at + (i - center) * 0.082;
    const values = data.filter(([t]) => Math.abs(t - time) < 0.013).map(([, f]) => f);
    assert(values.length >= 13);
    return { time, n: values.length, flux: median(values) };
  });
  const base = median(windows.filter((_, i) => i !== center).map((x) => x.flux));
  const light = windows.map(({ flux }) => flux / base);
  assert.equal(light.indexOf(Math.min(...light)), center);
  return { epoch, windows, light, center };
});
console.log(runs.map((r) => r.light.map((l) => l.toFixed(5))));
fs.writeFileSync(
  'src/observatorio/tess.json',
  JSON.stringify({ url, sha, ephemeris: 'https://arxiv.org/abs/1811.06020', runs }, null, 2) + '\n',
);
