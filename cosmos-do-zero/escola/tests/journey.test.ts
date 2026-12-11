import test from 'node:test';
import assert from 'node:assert/strict';
import { book, chapters, sources, lab } from '../src/journey/book.ts';
import { tools, reading, start, diameter, visibility, knobs, span } from '../src/journey/instruments.ts';
import * as p from '../src/journey/physics.ts';
import { summarize } from '../src/lib/records.ts';
import { labs } from '../src/lib/model.ts';

test('cada estação tem controles, fonte, previsão e os oito passos', () => {
  assert.equal(book.length, 36);
  assert.equal(new Set(book.map((x) => x.id)).size, 36);
  assert.equal(new Set(book.map((s) => s.ch)).size, chapters.length);
  for (const s of book) {
    for (const k of [
      s.q,
      s.observe,
      s.predict,
      s.yes,
      s.no,
      s.tryIt,
      s.reason,
      s.like,
      s.limit,
      s.evidence,
      s.key,
    ])
      assert(k.trim());
    assert(sources[s.source][1].startsWith('https://'));
    if (lab[s.id]) assert(labs.some((l) => l.id === lab[s.id]));
    for (const edge of ['init', 'min', 'max'] as const) {
      const v = tools[s.id].map((x) => x[edge]);
      assert(knobs(s.id, v).length > 0);
      for (const t of [0, 0.5, 1, start(s.id)])
        assert(!/undefined|NaN|Infinity/.test(reading(s.id, v, t).join(' ')), s.id);
    }
  }
});
test('a luz cruza uma unidade astronômica em 499 segundos', () => {
  assert(Math.abs(p.lightTime(1) - 499.0048) < 0.001);
  assert(Math.abs(p.lightTime(0, true) - 2.5644) < 0.001);
  assert.equal(p.shift(1, true), 2);
  assert(Math.abs(p.shift(0.2, false) * p.shift(-0.2, false) - 1) < 1e-12);
  assert.equal(p.lunar(0), 0);
  assert.equal(p.lunar(0.5), 1);
});
test('energia e integração orbital concordam com impacto, permanência e escape', () => {
  assert.equal(p.fate(0), 'Impacto');
  assert.equal(p.fate(p.escape), 'Escape');
  assert.equal(p.fate(7.07), 'Órbita quase circular');
  for (const v of [0, 2, 5, 6.5, 6.8, p.circular, 9, 11]) {
    const path = p.path('orbita', v),
      rs = path.map(([x, y]) => Math.hypot(x, y));
    if (v === p.circular) assert(Math.max(...rs) - Math.min(...rs) < 0.00005);
    assert.equal(Math.min(...rs) <= 6371 / 7971, p.fate(v) === 'Impacto');
    if (v > p.escape) assert(rs.at(-1)! > 5);
  }
});
test('trajetos nulos respeitam a seção de captura de Schwarzschild', () => {
  for (const b of [0, 1, 2, 2.598, 2.599, 3, 5, 6]) {
    const path = p.path('raio', b);
    assert(path.length > 60);
    const r = Math.hypot(...path.at(-1)!);
    assert(b < 1.5 * Math.sqrt(3) ? r <= 1 : r >= 11, String(b));
  }
  assert(p.tick(2) < p.tick(3));
  assert.equal(p.tick(1), 0);
});
test('duas soluções da lente fina e coincidência de Einstein', () => {
  for (const y of [0, 0.1, 0.45, 5])
    for (const x of p.lensImages(y, 4)) assert(Math.abs(x - 4 / x - y) < 1e-11);
  assert.deepEqual(p.lensImages(0, 4), [2, -2]);
});
test('as analogias mantêm os fatores físicos', () => {
  assert.equal(p.luminosity(1, 2), 0.25);
  assert.equal(p.parallax(2), p.parallax(1) / 2);
  assert.equal(p.tidal(0.5), 8);
  assert.equal(p.occultation(0.2, 0, 0) / p.occultation(0.1, 0, 0), 4);
  assert.equal(p.occultation(0.1, 1.2, 0), 0);
  assert(p.birthAge(15) < p.birthAge(1));
  assert(p.speedAt(10, 1) > p.speedAt(10, 0));
  assert(p.speedAt(10, 0) < p.speedAt(4, 0));
});
test('tempo cósmico, transparência e luz antiga', () => {
  assert.equal(p.dateAt(0, 0), 0);
  assert.equal(p.dateAt(1, 5), 31536000);
  assert.equal(p.atEvent(p.calendarEvents.length - 1), p.year);
  assert(Math.abs(p.year - p.atEvent(10) - 11.88) < 0.1);
  assert(visibility(0.2) < 0.01 && visibility(0.86) > 0.99);
  assert(Math.abs(p.photon(1).wave / p.photon(0).wave - 1090) < 1e-7);
  assert(p.photon(0).temp > 2900 && p.photon(1).temp < 2.73);
  for (let j = 1; j <= 900; j++) assert(diameter(j / 900) > diameter((j - 1) / 900));
});
test('o observador não altera a razão de expansão e o crescimento respeita os controles', () => {
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 9; j++)
      if (i !== j) {
        const d = Math.hypot((i % 3) - (j % 3), Math.floor(i / 3) - Math.floor(j / 3));
        assert(Math.abs((d * span(2, 0.5)) / d - 1.5) < 1e-12);
      }
  const f = (g = 1, m = 1, h = 1, e = 1, s = 1) => p.growth([m, g, h, e, s], 1).d;
  assert(f(2) > f() && f(1, 2) > f() && f(1, 1, 2) < f() && f(1, 1, 1, 2) < f() && f(1, 1, 1, 1, 2) > f());
  assert.equal(f(0), 0.01);
  assert(p.hLocal(10) < p.hLocal(0));
});
test('descobertas não somam créditos de avaliação', () => {
  const stats = summarize([
    { id: '1', at: 1, lesson: 'a', kind: 'attempt', value: '12', correct: true },
    { id: '2', at: 2, lesson: 'viagem-vida', kind: 'discovery', value: '' },
  ]);
  assert.deepEqual([...stats.done], ['a']);
  assert.deepEqual([...stats.discoveries], ['viagem-vida']);
});
