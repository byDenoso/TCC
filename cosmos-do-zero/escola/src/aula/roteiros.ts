// Leitura dos roteiros em tempo de construção (getStaticProps/getStaticPaths e testes).
import fs from 'node:fs';
import path from 'node:path';
import { validar, type Roteiro } from './roteiro.ts';

export function roteiros(slugsDeAulas?: string[]): Roteiro[] {
  const pasta = path.join(process.cwd(), 'content', 'roteiros');
  if (!fs.existsSync(pasta)) return [];
  return fs
    .readdirSync(pasta)
    .filter((f) => f.endsWith('.json'))
    .map((f) => {
      const r = JSON.parse(fs.readFileSync(path.join(pasta, f), 'utf8')) as Roteiro;
      const erros = validar(r, slugsDeAulas);
      if (r.slug + '.json' !== f) erros.push(`arquivo ${f} deve se chamar ${r.slug}.json`);
      if (r.audio_base) {
        const voz = path.join(process.cwd(), 'public', r.audio_base, 'voz.json');
        if (fs.existsSync(voz)) r.gravacao = JSON.parse(fs.readFileSync(voz, 'utf8'));
      }
      if (erros.length) throw Error(`Roteiro ${f} inválido:\n- ` + erros.join('\n- '));
      return r;
    });
}
