import { test } from 'node:test';
import assert from 'node:assert/strict';
import { instantes } from '../src/observatorio/instantes.ts';
import { bridge } from '../src/observatorio/busca.ts';
import { mysteries } from '../src/observatorio/misterios.ts';
test('Uma pista por aula, em uma posição alcançável', () => {
  const seen = new Set();
  for (let i = 1; i <= 118; i++) {
    const [point, question] = instantes[i];
    assert.ok(point >= 0 && point <= 100);
    assert.equal(point % ({ 7: 10, 18: 20 }[i] || 1), 0);
    assert.ok(question.length > 12 && !seen.has(question));
    seen.add(question);
  }
});
test('Perguntas de primeira visita levam à estrela ou ao nascimento do buraco negro', () => {
  for (const q of ['Qual é a cor do Sol?', 'cor do sol', 'O Sol é branco?', 'Por que o Sol é amarelo?'])
    assert.equal(bridge(q)?.[1], 13);
  assert.equal(bridge('Como nasce um buraco negro?')?.[1], 47);
});
test('O desfecho diferencia uma investigação concluída da próxima etapa', () => {
  assert.match(mysteries[2].end, /TESS/);
  assert.match(mysteries[1].label, /outro erro/);
});
