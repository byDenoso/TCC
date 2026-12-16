import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { filmScript } from '../src/film/script.ts';
import { anchor, chapterStops, frame } from '../src/film/cut.ts';
import { directory } from '../src/journey/thread.ts';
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
