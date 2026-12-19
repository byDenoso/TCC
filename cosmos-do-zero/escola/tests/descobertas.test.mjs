import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mysteries } from '../src/observatorio/misterios.ts';
import { bridge } from '../src/observatorio/busca.ts';

test('Cada aula tem um título curto e um desfecho próprio', () => {
  const rows = readFileSync('src/observatorio/viradas.txt', 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((l) => l.split('|'));
  assert.equal(rows.length, 118);
  for (const parts of rows) {
    assert.equal(parts.length, 2);
    assert.ok(parts[0].length <= 40 && parts[1].length <= 165);
  }
  for (const k of [0, 1]) assert.equal(new Set(rows.map((r) => r[k])).size, 118);
});
test('Cada mistério tem três cenas, pistas e uma saída', () => {
  assert.equal(mysteries.length, 5);
  for (const m of mysteries) {
    assert.equal(new Set(m.steps).size, 3);
    assert.ok(m.steps.every((n) => n >= 1 && n <= 118));
    assert.equal(m.clues.length, 3);
    assert.ok(m.options[m.correct] && m.end && m.hint && m.lab);
  }
});
test('Perguntas cotidianas recebem uma resposta e uma experiência', () => {
  for (const [q, n] of [
    ['a lua tem luz própria?', 5],
    ['a luz do sol demora quanto tempo?', 9],
    ['por que as estrelas piscam', 15],
    ['como o universo começou', 62],
    ['tamanho da terra', 7],
    ['por que não sentimos a Terra girar', 2],
    ['o que tem dentro de um buraco negro', 50],
    ['o sol vai explodir?', 47],
    ['o que é uma estrela cadente', 75],
    ['por que flutuamos no espaço', 26],
    ['se a Terra gira por que não caímos', 26],
    ['como se sabe que tem um planeta ali', 117],
    ['o que é um ano-luz', 9],
    ['como uma estrela morre', 47],
    ['o universo tem uma borda', 116],
    ['o que é a matéria escura', 79],
    ['existe vida em outro planeta', 117],
    ['por que a lua muda de forma', 5],
    ['por que o pôr do sol é vermelho', 15],
    ['como o celular sabe onde estou', 51],
    ['por que o céu é azul', 15],
    ['como saber a distância das estrelas', 92],
    ['ondas gravitacionais', 56],
    ['como funciona uma estrela de nêutrons', 47],
    ['como medir o universo', 96],
    ['de onde vem a luz', 12],
    ['como surgiram os planetas', 117],
    ['a terra é redonda?', 1],
    ['o que é a via láctea', 53],
    ['por que existe a noite', 1],
    ['por que o tempo passa mais devagar', 21],
    ['como uma estrela vira um buraco negro', 47],
  ]) {
    assert.equal(bridge(q)?.[1], n, q);
  }
});
