import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { firstLook } from '../src/lib/firstLook.ts';
import { book } from '../src/journey/book.ts';
import type { Lesson } from '../src/lib/school.ts';

const lessons = fs
  .readdirSync('content')
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => {
    const raw = fs.readFileSync('content/' + f, 'utf8').replace(/\r/g, '');
    return JSON.parse(raw.slice(3).split('\n---\n')[0]) as Lesson;
  });

test('Cada aula compara duas amostras diferentes da própria série', () => {
  assert.deepEqual(Object.keys(firstLook).sort(), lessons.map((l) => l.slug).sort());
  for (const l of lessons) {
    const g = firstLook[l.slug as keyof typeof firstLook];
    assert.notEqual(g.start, g.end, l.slug);
    for (const x of [g.start, g.end]) {
      assert.equal(l.graph.points.filter((p) => p[0] === x).length, 1, l.slug);
    }
    assert.notEqual(g.answer, g.other, l.slug);
    assert.match(g.imagine, /\?$/, l.slug);
    assert.doesNotMatch([g.question, g.imagine, g.why].join(' '), /[=$]/, l.slug);
  }
});

test('As 118 aberturas convidam a investigar e cada exercício tem uma pista própria', () => {
  const guides = Object.values(firstLook);
  const questions = book.map((s) => s.q).concat(guides.map((g) => g.question));
  assert.equal(new Set(questions).size, 118);
  assert(questions.every((q) => q.endsWith('?')));
  assert.equal(new Set(guides.map((g) => g.hint)).size, 82);
  assert.equal(new Set(book.map((s) => s.tryIt)).size, 36);
});
