import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync as read, existsSync as exists } from 'node:fs';
import { directory } from '../src/journey/thread.ts';
import { createHash } from 'node:crypto';
const rows = read('src/observatorio/roteiro.txt', 'utf8')
  .trim()
  .split('\n')
  .map((r) => r.split('|'));
test('Ordem, cinco campos editoriais exclusivos e mídia independente', () => {
  assert.equal(rows.length, 118);
  for (let k = 0; k < 5; k++) assert.equal(new Set(rows.map((r) => r[k])).size, 118);
  const hashes = new Set();
  for (const [i, row] of rows.entries()) {
    const n = i + 1;
    assert.equal(directory[i].number, n);
    assert.equal(row.length, 5);
    assert(
      row.every((x) => x.length > 16),
      String(n),
    );
    assert.doesNotMatch(row.join(' '), /[0-9=]|\\frac|\$|[∑∫√]/);
    const file = n === 50 ? 'public/viagem/buraco-negro-1200.webp' : 'public/observatorio/' + n + '.webp';
    hashes.add(createHash('sha256').update(read(file)).digest('hex'));
    if ([11, 26, 32, 47, 53].includes(n)) assert(exists('public/observatorio/' + n + '.mp4'));
  }
  assert.equal(hashes.size, 118);
});
