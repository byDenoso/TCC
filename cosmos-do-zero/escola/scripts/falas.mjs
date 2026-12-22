// Lista id e texto limpo de cada fala de um roteiro, para gerar a narração (uma fala = um .mp3).
// Uso: node scripts/falas.mjs <slug> > docs/modo-aula/FALAS_<slug>.tsv
import { readFileSync } from 'node:fs';
const slug = process.argv[2];
const r = JSON.parse(readFileSync(`content/roteiros/${slug}.json`, 'utf8'));
const linhas = ['id\tcena\ttexto'];
for (const c of r.cenas) {
  const todas = [...c.falas, ...(c.pausa?.opcoes.flatMap((o) => o.falas) ?? []), ...(c.depois ?? [])];
  for (const f of todas) linhas.push(`${f.id}\t${c.id}\t${f.texto.replace(/\*/g, '')}`);
}
console.log(linhas.join('\n'));
