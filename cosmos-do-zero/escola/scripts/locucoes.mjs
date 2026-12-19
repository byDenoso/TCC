import { readFileSync } from 'node:fs';
import { script, recordingId } from '../src/observatorio/falas.ts';
import { stops, final } from '../src/components/museu/catalog.ts';
const course = readFileSync('src/observatorio/roteiro.txt', 'utf8')
  .trim()
  .split('\n')
  .map((row) => ({ copy: row.split('|') }));
const cues = {};
for (let n = 0; n <= course.length + 1; n++) {
  for (const variant of [false, true]) {
    const id = recordingId(n, variant);
    cues[id] ??= script(n, course[n - 1], '', variant);
  }
}
for (const lang of [0, 1]) {
  cues['museu-' + lang + '-opening'] = [
    lang
      ? 'The journey begins at human scale. Scroll to explore the Universe.'
      : 'A viagem começa na escala de uma pessoa. Role para explorar o Universo.',
  ];
  for (const s of [...stops, final]) {
    const text = s.story[lang].trim();
    cues['museu-' + lang + '-' + s.id] = [text.match(/^.*?[.!?](?=\s|$)/u)?.[0] ?? text];
  }
}
console.log(JSON.stringify(cues, null, 2));
