import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { instante, planejar, validar, VISUAIS, type Roteiro } from '../src/aula/roteiro.ts';
import { grade } from '../src/lib/school.ts';

const aulas = readdirSync('content')
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => JSON.parse(readFileSync('content/' + f, 'utf8').replace(/\r/g, '').split('---\n')[1]));
const roteiros: Roteiro[] = readdirSync('content/roteiros').map((f) => JSON.parse(readFileSync('content/roteiros/' + f, 'utf8')));

test('todo roteiro é válido, corresponde a uma aula e tem pelo menos uma pausa', () => {
  assert.ok(roteiros.length >= 1);
  for (const r of roteiros) {
    assert.deepEqual(validar(r, aulas.map((a) => a.slug)), [], r.slug);
    assert.ok(r.cenas.some((c) => c.pausa), r.slug);
  }
});

test('o modelo para a Lumia passa na validação de estrutura', () => {
  const m = JSON.parse(readFileSync('docs/modo-aula/MODELO_ROTEIRO.json', 'utf8'));
  assert.deepEqual(validar(m), []);
});

test('a validação aponta erros de quem escreve o roteiro', () => {
  const r = structuredClone(roteiros[0]);
  r.cenas[0].falas[0].acao = 'voar';
  r.cenas[1].falas[0].id = r.cenas[0].falas[0].id;
  r.cenas.find((c) => c.pausa)!.pausa!.opcoes.forEach((o) => (o.correta = true));
  const erros = validar(r);
  assert.ok(erros.some((e) => e.includes('ação "voar"')));
  assert.ok(erros.some((e) => e.includes('id de fala repetido')));
  assert.ok(erros.some((e) => e.includes('exatamente 1 opção correta')));
});

test('a pausa-exercício usa o gabarito da aula: só a opção correta acerta o exercício', () => {
  for (const r of roteiros) {
    const ex = aulas.find((a) => a.slug === r.slug).exercise;
    for (const c of r.cenas)
      if (c.pausa?.exercicio)
        for (const o of c.pausa.opcoes) assert.equal(grade(ex, o.valor), o.correta, `${r.slug} ${o.texto}`);
  }
});

test('o plano é contínuo, os capítulos e as paradas estão em ordem e o segundo gancho vem antes da metade', () => {
  for (const r of roteiros) {
    const p = planejar(r);
    for (let i = 1; i < p.trechos.length; i++) assert.ok(p.trechos[i].inicio >= p.trechos[i - 1].fim, r.slug);
    for (let i = 1; i < p.cenas.length; i++) assert.equal(p.cenas[i].inicio, p.cenas[i - 1].fim);
    assert.ok(p.paradas.every((x, i) => i === 0 || x.t > p.paradas[i - 1].t));
    const gancho = r.cenas.findIndex((c) => c.papel === 'gancho');
    if (gancho >= 0) assert.ok(p.cenas[gancho].inicio < p.total / 2, 'segundo gancho depois da metade');
    assert.ok(p.total > 60 && p.total < 600, 'duração fora do esperado: ' + p.total);
  }
});

test('escolher outra resposta só muda o tempo depois da pergunta', () => {
  const r = roteiros[0];
  const base = planejar(r);
  const k = base.paradas[0];
  const errada = r.cenas[k.cena].pausa!.opcoes.findIndex((o) => !o.correta);
  const outro = planejar(r, { [k.cena]: errada });
  const antes = (p: typeof base) => p.trechos.filter((x) => x.fim <= k.t).map((x) => [x.fala.id, x.inicio]);
  assert.deepEqual(antes(outro), antes(base));
  assert.ok(outro.trechos.some((x) => x.ramo === errada));
  assert.equal(outro.paradas[0].escolha, errada);
});

test('áudio gravado mais longo estica a fala correspondente', () => {
  const r = roteiros[0];
  const id = r.cenas[0].falas[0].id;
  const p0 = planejar(r),
    p1 = planejar(r, {}, { [id]: 9 });
  const f = (p: typeof p0) => p.trechos.find((x) => x.fala.id === id)!;
  assert.equal(+(f(p1).fim - f(p1).inicio).toFixed(6), 9);
  assert.ok(p1.total > p0.total);
});

test('o instante devolve a ação vigente de cada fala e uma ação válida no começo de cada cena', () => {
  for (const r of roteiros) {
    const p = planejar(r);
    for (const x of p.trechos) {
      const s = instante(r, p, (x.inicio + x.fim) / 2);
      assert.equal(s.trecho?.fala.id, x.fala.id);
      assert.ok((VISUAIS[r.cenas[s.cena].visual.tipo] as readonly string[]).includes(s.acao), x.fala.id + ' ' + s.acao);
      if (x.fala.acao) assert.equal(s.acao, x.fala.acao);
    }
  }
});

test('cada fala gravada tem arquivo, duração e volume, e nenhuma gravação sobra', () => {
  for (const r of roteiros.filter((x) => x.audio_base)) {
    const pasta = 'public' + r.audio_base;
    const voz = JSON.parse(readFileSync(pasta + 'voz.json', 'utf8')) as NonNullable<Roteiro['gravacao']>;
    const falas = r.cenas.flatMap((c) => [...c.falas, ...(c.pausa?.opcoes.flatMap((o) => o.falas) ?? []), ...(c.depois ?? [])]);
    assert.deepEqual(Object.keys(voz).sort(), falas.map((f) => f.id).sort(), r.slug);
    for (const f of falas) {
      assert.ok(existsSync(pasta + f.id + '.mp3'), f.id);
      const { d, n } = voz[f.id];
      const ritmo = f.texto.split(/\s+/).length / d;
      assert.ok(ritmo > 1.2 && ritmo < 4.6, `${f.id}: ${ritmo.toFixed(2)} palavras por segundo`);
      assert.ok(Math.abs(n.length / 20 - d) < 0.11 && Number([...n].sort().at(-1)) >= 6, f.id);
    }
  }
});

test('a pergunta numérica não revela o número antes da resposta', () => {
  for (const r of roteiros) {
    const p = planejar(r);
    for (const k of p.paradas) {
      if (r.cenas[k.cena].visual.tipo !== 'numero') continue;
      assert.equal(instante(r, p, k.t - 0.01).acao, 'pergunta');
    }
  }
});

test('o desenho só entrega a resposta de uma pergunta depois que o aluno escolhe', () => {
  for (const r of roteiros) {
    const p = planejar(r);
    for (const k of p.paradas) {
      const antes = instante(r, p, k.t - 0.01).acao;
      for (const o of k.pausa.opcoes) assert.ok(o.falas[0].acao && o.falas[0].acao !== antes, `${r.slug} ${o.texto}`);
    }
  }
});
