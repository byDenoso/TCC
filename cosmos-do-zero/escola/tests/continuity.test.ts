import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';
import { book } from '../src/journey/book.ts';
import { extensions, byKey, itinerary, resumePlace } from '../src/journey/bridges.ts';
import { summarize } from '../src/lib/records.ts';
import { directory, thread } from '../src/journey/thread.ts';
import { birthAge } from '../src/journey/physics.ts';
import { matchesLesson, type Lesson } from '../src/lib/school.ts';
import { firstLook } from '../src/lib/firstLook.ts';
import { relatedLab, type LessonVisualSlug } from '../src/lib/lessonVisual.ts';

const lessons = readdirSync('content')
  .filter((f) => f.endsWith('.mdx'))
  .map(
    (f) =>
      JSON.parse(
        readFileSync('content/' + f, 'utf8')
          .split(/\r?\n---\r?\n/)[0]
          .slice(3),
      ) as Lesson,
  );

test('Uma única sequência cobre o currículo, com ligação de ida e volta entre todas as aulas vizinhas', () => {
  const keys = book.map((s) => 'viagem-' + s.id).concat(lessons.map((l) => l.slug));
  assert.equal(directory.length, 118);
  assert.equal(byKey.size, keys.length);
  assert.deepEqual(directory.map((p) => p.key).sort(), keys.sort());
  assert.equal(new Set(directory.map((p) => thread(p.key).transition)).size, 118);
  assert.deepEqual(
    directory.filter((p) => p.station).map((p) => p.group),
    book.map((s) => s.id),
  );
  for (const [i, node] of directory.entries()) {
    const path = thread(node.key);
    assert.equal(node.number, i + 1);
    assert.equal(path.previous?.key, directory[i - 1]?.key);
    assert.equal(path.next?.key, directory[i + 1]?.key);
    assert(node.chapter >= (path.previous?.chapter ?? 1));
    if (node.station) {
      assert(path.lessons.length);
      assert.deepEqual(
        path.lessons.map((p) => p.key),
        extensions[node.group],
      );
    } else {
      assert(thread('viagem-' + node.group).lessons.some((p) => p.key === node.key));
    }
  }
});
test('A retomada respeita descobertas, exercícios e etapas apenas abertas', () => {
  const saved = {
    read: new Set<string>(),
    done: new Set<string>(),
    discoveries: new Set<string>(),
    latest: '',
  };
  assert.equal(resumePlace(saved), undefined);
  for (const [i, p] of itinerary.entries()) {
    saved.latest = p.key;
    assert.equal(resumePlace(saved)?.href, p.href);
    (p.station ? saved.discoveries : saved.done).add(p.key);
    assert.equal(resumePlace(saved)?.href, itinerary[i + 1]?.href);
  }
  assert.equal(resumePlace(saved), undefined);
  saved.done.delete('quando-o-atrito-cede');
  assert.equal(resumePlace(saved)?.key, 'quando-o-atrito-cede');
});
test('A leitura conclui uma aula sem nota e pode ser desfeita sem perder exercícios', () => {
  const p = itinerary[1];
  const open = { id: '1', at: 1, kind: 'open' as const, lesson: p.key, value: '' };
  const read = { ...open, id: '2', at: 2, kind: 'read' as const, value: 'yes' };
  const undo = { ...read, id: '3', at: 3, value: 'no' };
  const s = summarize([open, read]);
  assert.equal(resumePlace(s)?.key, itinerary[2].key);
  assert.equal(s.done.size + s.attempts.length + s.discoveries.size + s.reviews.length, 0);
  assert.equal(resumePlace(summarize([open, read, undo]))?.key, p.key);
  assert.equal(
    resumePlace(summarize([open, read, undo, { ...open, id: '4', at: 4, kind: 'attempt', correct: true }]))
      ?.key,
    itinerary[2].key,
  );
});

test('Pergunta, título antigo e vocabulário da cena identificam a mesma aula', () => {
  for (const l of lessons) {
    const g = firstLook[l.slug as LessonVisualSlug];
    const card = { ...l, title: g.question, formalTitle: l.title, example: g.imagine };
    for (const q of [l.title, g.question, g.imagine]) assert(matchesLesson(card, q), l.slug);
  }
  const friction = thread('quando-o-atrito-cede');
  assert.equal(friction.previous?.key, 'forcas-no-mesmo-eixo');
  assert.equal(friction.next?.key, 'trabalho-vira-energia');
  assert.equal(relatedLab(friction.here.key), undefined);
});
test('Cronômetro, equilíbrio estático e duas hipóteses de duração estelar', () => {
  const points = (slug: string) => lessons.find((l) => l.slug === slug)!.graph.points;
  for (const [height, time] of points('dimensoes-de-um-modelo'))
    assert(Math.abs(5 * time * time - height) < 1e-7);
  const friction = points('quando-o-atrito-cede');
  for (const [pull, resistance] of friction) assert.equal(pull - resistance, 0);
  assert.equal(friction.at(-1)![0], 12);
  const simple = points('quanto-tempo-dura-uma-estrela');
  assert.equal(simple[0][1], 10);
  assert.equal(birthAge(1), 8.54032);
  assert.equal(birthAge(2), 1.008831);
  assert(simple.every(([m]) => Number.isFinite(birthAge(m))));
});
