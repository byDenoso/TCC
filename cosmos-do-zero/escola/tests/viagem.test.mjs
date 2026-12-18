import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { launch, covered } from '../src/observatorio/fisica.js';
import { mode, layout } from '../src/observatorio/modos.ts';
test('Lançamento radial, circular e de escape', () => {
  const orbit = launch(1);
  const radial = launch(0.32);
  assert(Math.abs(orbit.at(-1)[0]) < 0.001);
  assert(Math.max(...orbit.map(([x, y]) => Math.abs(Math.hypot(x, y) - 1))) < 0.0001);
  assert(radial.length < 100 && Math.hypot(...radial.at(-1)) < 130 / 209);
  assert(Math.hypot(...launch(1.44).at(-1)) > 4);
});
test('Trânsito com discos de brilho uniforme', () => {
  for (const k of [39 / 175, 79 / 175]) {
    assert.equal(covered(1 + k, k), 0);
    assert.equal(covered(0, k), k * k);
    let previous = 1;
    for (let j = 0; j <= 2000; j++) {
      const v = covered(j / 1000, k);
      assert(v >= 0 && v <= previous + 1e-12);
      previous = v;
    }
  }
});
test('Os três recortes de WASP-18 b mostram o mínimo no instante calculado', () => {
  const { runs } = JSON.parse(readFileSync('src/observatorio/tess.json'));
  for (const row of runs) {
    assert(row.windows.every((e) => e.n >= 13));
    assert.equal(row.light.indexOf(Math.min(...row.light)), row.center);
    assert(Math.abs(row.windows[row.center].time - (1375.169883 + row.epoch * 0.9414526)) < 1e-6);
    assert(row.light[row.center] < 0.995);
  }
});
test('Direção e controles cobrem todo o percurso', () => {
  const rows = Array.from({ length: 118 }, (_, i) => i + 1);
  assert(rows.every((n) => layout(n).includes('mode-')));
  assert.equal(new Set(rows.map(mode)).size, 7);
});
