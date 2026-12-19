import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { divide, caption, pauses } from '../src/observatorio/direcao.ts';
import { terms, score } from '../src/observatorio/busca.ts';
const cues = JSON.parse(
  execFileSync(process.execPath, ['--experimental-strip-types', 'scripts/locucoes.mjs'], {
    encoding: 'utf8',
  }),
);
test('Legendas curtas conservam todas as palavras na ordem', () => {
  for (let n = 1; n <= 118; n++)
    for (const text of cues[n]) {
      const parts = divide(text);
      assert.equal(parts.join(' '), text);
      assert(parts.every((part) => part.length <= 80));
      assert.equal(caption([text], 1), parts.at(-1));
    }
});
test('As pausas entram na cena correta e deixam uma saída por toque', () => {
  for (const [n, [at, prompt, action]] of Object.entries(pauses)) {
    assert.ok(cues[n] && at >= 0 && at < 1 && prompt && action);
  }
  assert.equal(pauses[47][2], 'Como o Sol');
  assert.ok(pauses[117][0] * 0.41 < (480 - 175 - 79 - 127) / 706);
});
test('A busca entende perguntas antes do vocabulário técnico', () => {
  for (const [text, id] of [
    ['como tudo começou', 62],
    ['o tempo passa diferente', 21],
    ['o universo tem fim', 112],
    ['onde estou', 1],
    ['viajar no tempo', 21],
  ]) {
    const ranks = Array.from({ length: 118 }, (_, i) => score(i + 1, cues[i + 1], terms(text)));
    assert.equal(ranks.indexOf(Math.max(...ranks)) + 1, id, text);
  }
});
