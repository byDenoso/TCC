import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { filmScript } from '../src/film/script.ts';
import { toPageCut, fromPageCut, anchor, chapterStops, frame } from '../src/film/cut.ts';
import { directory } from '../src/journey/thread.ts';
import { modelCurve, lateralDistance, readSeries, curveFor, laws } from '../src/film/series.ts';
import { observations } from '../src/journey/experiments.ts';
import { tools, reading } from '../src/journey/instruments.ts';
import { firstLook } from '../src/lib/firstLook.ts';
const cards = readdirSync('content')
  .filter((s) => s.endsWith('.mdx'))
  .map((p) =>
    JSON.parse(
      readFileSync('content/' + p, 'utf8')
        .replace(/\r/g, '')
        .split('---\n')[1],
    ),
  );
const cuts = filmScript(cards);
const shots = cuts.filter((c) => c.n);
test('a rolagem preserva as 118 aulas, sua ordem, endereços e dez aberturas', () => {
  assert.equal(shots.length, 118);
  assert.equal(cuts.length, 128);
  assert.equal(new Set(cuts.map(anchor)).size, cuts.length);
  assert.deepEqual(
    shots.map((c) => [c.id, c.ch, c.href, c.n]),
    directory.map((d, i) => [d.key, d.chapter, d.href, i + 1]),
  );
  assert.deepEqual(
    cuts.filter((c) => !c.n).map((c) => c.ch),
    Array.from({ length: 10 }, (_, i) => i + 1),
  );
  for (const [i, c] of cuts.entries()) {
    if (!c.n) assert.equal(cuts[i + 1].ch, c.ch);
    else {
      assert.equal(c.options.length, 2, c.id);
      assert.ok(c.outcome && c.bridge && c.lead && c.options[c.answer] && c.options[0] !== c.options[1], c.id);
    }
  }
});
test('a projeção percorre as amostras da aula na direção da pergunta', () => {
  const graphs = shots.filter((c) => c.series);
  assert.equal(graphs.length, 82);
  for (const c of graphs) {
    const g = firstLook[c.id as keyof typeof firstLook];
    const { from, to, points } = c.series!;
    assert.equal(points[from][0], g.start, c.id);
    assert.equal(points[to][0], g.end, c.id);
    assert.notEqual(from, to, c.id);
    assert.equal(c.options[c.answer], g.answer, c.id);
    assert.ok(
      points.every(
        ([x, y], i) => Number.isFinite(y) && Number.isFinite(x) && (i === 0 || x > points[i - 1][0]),
      ),
      c.id,
    );
  }
});
test('os 36 trechos animados alcançam as observações das bancadas e podem ser rebobinados', () => {
  const instruments = shots.filter((c) => !c.series);
  assert.equal(instruments.length, 36);
  for (const { group: id } of instruments) {
    const path = Array.from({ length: 101 }, (_, j) => frame(id, j / 100));
    for (const [j, { v, t }] of path.entries()) {
      assert.ok(t >= 0 && t <= 1, id);
      assert.equal(v.length, tools[id].length, id);
      v.forEach((x, i) => {
        const { min, max } = tools[id][i];
        assert.ok(x >= min - 1e-7 && x <= max + 1e-7, id + ' ' + x);
      });
      assert.deepEqual(frame(id, (100 - j) / 100), path[100 - j], id);
      assert.doesNotMatch(reading(id, v, t).join(' '), /undefined|NaN|Infinity/, id);
    }
    for (const o of observations[id])
      assert.ok(
        path.some((f) => o.accepts(f.v, f.t)),
        id + ' · ' + o.label,
      );
  }
});

test('a régua usa o início real de cada capítulo sem alterar o roteiro', () => {
  const before = cuts.map(anchor);
  const markers = chapterStops(cuts);
  assert.equal(markers.length, 10);
  const covered: number[] = [];
  for (const marker of markers) {
    const start = cuts.findIndex((c) => c.ch === marker.ch);
    assert.equal(marker.at, (start * 100) / cuts.length);
    const span = cuts.filter((c) => c.ch === marker.ch && c.n);
    assert.equal(marker.first, span[0].n);
    assert.equal(marker.last, span.at(-1)!.n);
    for (let n = marker.first; n <= marker.last; n++) covered.push(n);
  }
  assert.deepEqual(covered, shots.map((c) => c.n));
  assert.deepEqual(cuts.map(anchor), before);
  assert.deepEqual(chapterStops([]), []);
});

test('a figura e o cursor seguem as leis físicas entre as amostras, não as cordas do gráfico', () => {
  const light = shots.find(c => c.n === 8)!;
  const star = shots.find(c => c.n === 14)!;
  assert.deepEqual(readSeries(light, .25).point, [1.25, 871.04]);
  assert.deepEqual(readSeries(star, .03).point, [1.03, 1.03 ** 4]);
  assert.equal(readSeries(star, 1).point[1], 16);
  assert.equal(readSeries(shots.find(c => c.n === 20)!, 1).point[1], 1);
});

test('os 82 modelos reproduzem as tabelas MDX e o gráfico congela os quatro casos discretos', () => {
  let count = 0, discrete = 0;
  for (const cut of shots) {
    if (!cut.series) continue;
    count++;
    const { points, from, to } = cut.series;
    const model = laws[cut.id as keyof typeof laws];
    assert.ok(model, cut.id);
    for (const [x, y] of points) {
      assert.ok(Math.abs(model(x) - y) <= 5.1e-8, cut.id + ': ' + x + ', ' + model(x) + ' ≠ ' + y);
    }
    const curve = curveFor(cut);
    assert.deepEqual(modelCurve(cut.id, points, cut.series.discrete), curve, cut.id);
    if (cut.series.discrete) {
      discrete++;
      assert.deepEqual(curve, points, cut.id);
    } else {
      assert.ok(curve.length > points.length, cut.id);
      for (const [x, y] of curve) assert.equal(y, model(x), cut.id);
    }
    assert.deepEqual(readSeries(cut, 0).point, points[from], cut.id);
    assert.deepEqual(readSeries(cut, 1).point, points[to], cut.id);
    for (let i = 0; i <= 100; i++) {
      const { point, progress } = readSeries(cut, i / 100);
      assert.ok(progress >= 0 && progress <= 1, cut.id);
      assert.ok(point.every(Number.isFinite), cut.id);
      if (cut.series.discrete) assert.ok(points.includes(point), cut.id);
      else assert.ok(Math.abs(model(point[0]) - point[1]) <= 5.1e-8, cut.id);
    }
  }
  assert.equal(count, 82);
  assert.equal(discrete, 4);
});

test('os dados da página mantêm 128 cenas completas sem repetir a rota e a legenda padrão', () => {
  const data = JSON.stringify({ cuts: cuts.map(toPageCut) });
  assert.ok(Buffer.byteLength(data) + 512 < 128_000);
  assert.deepEqual(JSON.parse(data).cuts.map(fromPageCut), cuts);
  const special = { ...shots[1], href: '/outro/', kind: 'Observação' };
  assert.deepEqual(fromPageCut(toPageCut(special)), special);
});

test('os vetores da distância transversal usam a mesma curvatura do gráfico', () => {
  assert.equal(lateralDistance(0), 0);
  for (const x of [0.25, 0.4, 0.75, 1]) {
    const increase = laws['curvatura-e-distancia-transversal'](x);
    assert.ok(Math.abs(lateralDistance(x) - x * (1 + increase / 100)) < 1e-12);
    assert.ok(Math.abs(lateralDistance(x, 30) - x * (1 + 30 * increase / 100)) < 1e-12);
  }
});
