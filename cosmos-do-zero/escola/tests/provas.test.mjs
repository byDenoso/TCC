import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { mysteries, slugs, routeFor, storyRoute } from '../src/observatorio/misterios.ts';
import { challenges } from '../src/observatorio/desafios.ts';
test('118 perguntas próprias com resposta, alternativa e dica', () => {
  assert.equal(challenges.length, 118);
  assert.equal(new Set(challenges.map((x) => x[0])).size, 118);
  for (const row of challenges) {
    assert.equal(row.length, 4);
    assert.ok(row.every((x) => x.trim()));
    assert.notEqual(row[1], row[2]);
  }
});
test('cada cartaz e cada cena têm um endereço próprio', () => {
  assert.equal(new Set(slugs).size, 5);
  for (const [i, story] of mysteries.entries()) {
    assert.deepEqual(storyRoute(routeFor(i)), { i, scene: -1 });
    assert.equal(story.steps.length, 3);
    for (const scene of story.steps.keys()) assert.deepEqual(storyRoute(routeFor(i, scene)), { i, scene });
  }
  for (const hash of ['#misterios', '#misterios/falso', '#misterios/gps/0', '#misterios/gps/4', '#aula-51'])
    assert.equal(storyRoute(hash), null);
});
test('seis intervenções da Leda com legenda em cada um dos cinco mistérios', () => {
  const lines = JSON.parse(readFileSync('src/observatorio/escuta.json', 'utf8'));
  assert.equal(lines.length, 5);
  for (const [i, clips] of lines.entries()) {
    assert.equal(clips.length, 6);
    clips.forEach((line, k) => {
      assert.ok(line.trim());
      assert.ok(statSync('public/pistas/' + i + '-' + k + '.mp3').size > 4000);
    });
  }
});
