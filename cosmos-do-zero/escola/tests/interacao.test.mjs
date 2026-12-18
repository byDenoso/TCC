import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync as read, existsSync } from 'node:fs';
import { targets } from '../src/observatorio/missoes.ts';
import { directory } from '../src/journey/thread.ts';
const rows = read('src/observatorio/gestos.txt', 'utf8')
  .trim()
  .split('\n')
  .map((row) => row.split('|'));
const scene = read('src/observatorio/cenas.js', 'utf8');
test('Cada aula tem ação, dois extremos e uma pista exclusiva', () => {
  assert.equal(rows.length, directory.length);
  for (const r of rows) {
    assert.equal(r.length, 4);
    assert(r.every((v) => !!v.trim()));
    assert.notEqual(r[1], r[2]);
    assert.doesNotMatch(r.join(''), /[0-9=∫∑]/);
  }
  assert.equal(new Set(rows.map((r) => r[3])).size, 118);
});
test('Cada gesto corresponde a uma composição ou ao traçador do disco', () => {
  const ids = Array.from(scene.matchAll(/case\s+(\d+):/g), (m) => Number(m[1]));
  assert.deepEqual(
    ids.concat(50).sort((a, b) => a - b),
    directory.map((l) => l.number),
  );
  assert(existsSync('public/viagem/buraco-negro-m.glb'));
});
test('Desafios têm posição alcançável e uma interpretação própria', () => {
  assert.equal(Object.keys(targets).length, 21);
  for (const [id, t] of Object.entries(targets)) {
    assert(rows[+id - 1]);
    assert(t.from <= t.to && t.from >= 0 && t.to <= 100);
    assert(t.ask.length >= 20 && t.answer.length >= 20);
  }
  assert.equal(new Set(Object.values(targets).map((g) => g.answer)).size, 21);
});
