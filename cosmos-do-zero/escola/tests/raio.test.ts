import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import {
  byId,
  clockAt,
  clockText,
  forks,
  opening,
  recordings,
  scenes,
  span,
  type Option,
  type Scene,
} from '../src/raio/roteiro.ts';

const cues: Record<string, number[]> = JSON.parse(readFileSync('src/observatorio/gravacoes.json', 'utf8'));
// Percorre o filme com uma escolha em cada cruzamento.
function walk(choices: string[]) {
  const seen: Scene[] = [];
  let id: string | undefined = opening;
  while (id) {
    const scene: Scene = byId.get(id)!;
    assert.ok(scene, id);
    assert.ok(!seen.includes(scene), 'O filme não pode andar em círculo: ' + id);
    seen.push(scene);
    const options: Option[] = scene.beats.flatMap((b) => b.options ?? []);
    id = options.length ? options.find((o) => choices.includes(o.to))!.to : scene.next;
  }
  return seen;
}
const routes = ['lua', 'saturno'].flatMap((a) => ['mansa', 'gigante'].map((b) => [a, b]));

test('Todo caminho começa na janela, termina na aurora e passa por todas as cenas possíveis', () => {
  const reached = new Set(routes.flatMap((r) => walk(r).map((s) => s.id)));
  for (const r of routes) assert.equal(walk(r).at(-1)!.id, 'aurora');
  assert.deepEqual([...reached].sort(), scenes.map((s) => s.id).sort());
  assert.deepEqual(forks.map((f) => f.options.length), [2, 2]);
});
test('A legenda é o que a voz diz', () => {
  const lines = JSON.parse(
    execFileSync(process.execPath, ['--experimental-strip-types', 'scripts/locucoes.mjs'], { encoding: 'utf8' }),
  );
  for (const s of scenes)
    for (const b of s.beats) {
      if (!b.say) continue;
      const [id, i] = b.say;
      assert.equal(b.text, lines[id][i], s.id + '/' + b.key);
      assert.ok(cues[id][i] > (cues[id][i - 1] ?? 0));
    }
  assert.ok(recordings.length > 8);
});
test('O relógio só anda para trás e chega a zero quando a Terra escurece', () => {
  for (const r of routes) {
    let before = 499;
    for (const s of walk(r)) {
      if (!s.clock) continue;
      s.beats.forEach((_, i) => {
        const now = clockAt(s, i, 0.5)!;
        assert.ok(now <= before, s.id);
        before = now;
      });
    }
    assert.equal(before, 0);
  }
  assert.equal(clockText(499), '8:19');
  assert.equal(clockText(0), '0:00');
});
test('Cada espera pede um gesto, e o filme cabe em uma sessão curta', () => {
  for (const s of scenes)
    for (const b of s.beats) {
      if (b.gate) assert.ok(b.prompt, s.id);
      else assert.ok(b.ms || b.say, s.id);
      if (b.gate === 'choose') assert.equal(b, s.beats.at(-1));
    }
  for (const r of routes) {
    const total = walk(r)
      .flatMap((s) => s.beats)
      .reduce((t, b) => t + (b.gate ? 4000 : span(b, b.say && cues[b.say[0]])), 0);
    assert.ok(total > 3 * 60e3 && total < 7 * 60e3, String(total / 60e3));
    console.log(r.join(' + '), (total / 60e3).toFixed(1) + ' min');
  }
});
