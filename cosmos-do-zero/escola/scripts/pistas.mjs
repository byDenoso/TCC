// Montagem de frases já gravadas para o modo Narrado. Rode na raiz da escola com ffmpeg.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const ts = JSON.parse(readFileSync('src/observatorio/gravacoes.json'));
const lines = JSON.parse(execFileSync(process.execPath, ['scripts/locucoes.mjs']));
const takes = [
  ['museu-0-buraco-negro', '50.0', '111.1', '37.1', '111.0', '50.1'],
  ['21.0', '51.0', 'museu-0-cidade', '27.0', '51.1', '51.2'],
  ['117.0', '118.0', '118.2', '75.1', '117.2', '117.1'],
  ['museu-0-luz', 'museu-0-proxima-centauri', '9.0', '9.1', '9.2', '9.3'],
  ['15.0', '67.0', '15.1', '12.2', '15.2', '67.1'],
];
mkdirSync('public/pistas', { recursive: true });
const captions = takes.map((row, i) =>
  row.map((clip, j) => {
    const [id, k = 0] = clip.split('.'),
      from = ts[id][k - 1] || 0,
      to = ts[id][k];
    execFileSync('ffmpeg', [
      '-loglevel',
      'error',
      '-y',
      '-i',
      'public/narrado/' + id + '.mp3',
      '-ss',
      String(from),
      '-t',
      String(to - from),
      '-metadata',
      'artist=Narrado',
      '-b:a',
      '80k',
      'public/pistas/' + i + '-' + j + '.mp3',
    ]);
    return lines[id][k];
  }),
);
writeFileSync('src/observatorio/escuta.json', JSON.stringify(captions, null, 2) + '\n');
