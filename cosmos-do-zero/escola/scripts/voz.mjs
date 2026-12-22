// Mede cada fala gravada de uma aula: duração e volume a cada 50 ms (algarismos de 0 a 9).
// O player usa as durações para montar a linha do tempo e o volume para a estrela que brilha com a voz.
// Uso: node scripts/voz.mjs <slug>   (precisa do ffmpeg)
import { execFileSync } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
const pasta = `public/aulas/${process.argv[2]}/audio/`,
  taxa = 16000,
  passo = taxa / 20;
const voz = {};
for (const f of readdirSync(pasta).filter((x) => x.endsWith('.mp3')).sort()) {
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', pasta + f, '-ar', String(taxa), '-ac', '1', '-f', 's16le', '-'], { maxBuffer: 1 << 28 });
  const total = pcm.length >> 1;
  let n = '';
  for (let i = 0; i < total; i += passo) {
    let soma = 0;
    const fim = Math.min(total, i + passo);
    for (let j = i; j < fim; j++) soma += (pcm.readInt16LE(2 * j) / 32768) ** 2;
    const db = 10 * Math.log10(soma / (fim - i) + 1e-9);
    n += Math.round(9 * Math.min(1, Math.max(0, (db + 42) / 30)));
  }
  voz[f.slice(0, -4)] = { d: +(total / taxa).toFixed(2), n };
}
writeFileSync(pasta + 'voz.json', JSON.stringify(voz) + '\n');
console.log(Object.keys(voz).length + ' falas, ' + Object.values(voz).reduce((a, v) => a + v.d, 0).toFixed(1) + ' s');
