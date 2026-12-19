import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { secondsAt, positionAt } from '../src/observatorio/narrado.ts';
import { recordingId } from '../src/observatorio/falas.ts';
const tracks = JSON.parse(readFileSync('src/observatorio/gravacoes.json', 'utf8'));
test('O modo Narrado cobre as 118 aulas, as variações, a abertura, o encerramento e o museu', () => {
  const lines = JSON.parse(
    execFileSync(process.execPath, ['--experimental-strip-types', 'scripts/locucoes.mjs'], {
      encoding: 'utf8',
    }),
  );
  const ids = Object.keys(lines).sort();
  assert.equal(ids.length, 163);
  assert.deepEqual(Object.keys(tracks).sort(), ids);
  assert.deepEqual(
    readdirSync('public/narrado')
      .filter((name) => name.endsWith('.mp3'))
      .sort(),
    ids.map((id) => id + '.mp3').sort(),
  );
  for (let n = 1; n <= 118; n++)
    for (const variant of [false, true]) assert.ok(tracks[recordingId(n, variant)]);
  for (const id of ids) {
    assert.equal(tracks[id].length, lines[id].length, id);
    assert.ok(
      readFileSync('public/narrado/' + id + '.mp3')
        .subarray(0, 160)
        .includes('Narrado'),
      id,
    );
  }
});
test('O tempo e a posição visual correspondem nos cortes e nos saltos', () => {
  for (const [id, cues] of Object.entries(tracks)) {
    cues.forEach((t, index) => {
      assert.ok(t > (cues[index - 1] ?? 0), id);
      assert.equal(positionAt(cues, t), (index + 1) / cues.length, id);
    });
    for (let i = 0; i <= 100; i++) {
      const pos = i / 100;
      assert.ok(Math.abs(positionAt(cues, secondsAt(cues, pos)) - pos) < 1e-8, id);
    }
  }
});
test('A narração não recorre à voz do navegador', () => {
  for (const f of ['observatorio/Cinema.tsx', 'components/museu/AudioControls.tsx'])
    assert.doesNotMatch(readFileSync('src/' + f, 'utf8'), /speechSynthesis/i);
});
