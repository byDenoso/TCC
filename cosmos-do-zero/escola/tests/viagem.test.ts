import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  C_KM_S,
  corCorpoNegro,
  distanciaLuzKm,
  formatar,
  luminosidadeMesmoRaio,
  massaContida,
  periodoAnos,
  picoWienNm,
  raioSchwarzschildKm,
  razaoAneis,
  redshiftDeEscala,
  temperaturaCmb,
} from '../src/components/viagem/fisica.ts';

import { LUA_DISTANCIA_KM, PLANETAS_REFERENCIA, T_CMB_K, picoWienGHz } from '../src/lib/astro-reference.ts';

const perto = (a: number, b: number, tol: number) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b} ± ${tol}`);

test('a luz leva 1,28 s até a Lua', () => {
  perto(distanciaLuzKm(LUA_DISTANCIA_KM / C_KM_S), 384400, 1e-8);
  perto(LUA_DISTANCIA_KM / C_KM_S, 1.28222038, 1e-8);
});

test('terceira lei de Kepler: Júpiter e Netuno', () => {
  for (const planet of PLANETAS_REFERENCIA) {
    // Kepler's solar-mass approximation closely matches observed sidereal periods.
    perto(periodoAnos(planet.a), planet.years, planet.years * 0.001);
  }
});

test('anéis de perfil e de frente', () => {
  perto(razaoAneis(0), 0, 1e-12);
  perto(razaoAneis(90), 1, 1e-12);
});

test('Wien e Stefan–Boltzmann para o Sol', () => {
  perto(picoWienNm(5772), 502, 1);
  perto(luminosidadeMesmoRaio(2 * 5772), 16, 1e-9);
});

test('horizonte de Sagitário A* em unidades astronômicas', () => {
  perto(raioSchwarzschildKm(4.3e6) / 149597870.7, 0.0849, 0.0005);
});

test('massa dentro da órbita do Sol na Via Láctea', () => {
  // 220 km/s a 8 kpc: cerca de 9 × 10¹⁰ massas solares
  perto(massaContida(8, 220) / 1e10, 9.0, 0.1);
});

test('redshift da luz emitida em a = 0,5 e temperatura da radiação de fundo', () => {
  perto(redshiftDeEscala(0.5), 1, 1e-12);
  perto(temperaturaCmb(1089), 2970.8, 0.5);
  perto(temperaturaCmb(0), T_CMB_K, 1e-12);
  perto(picoWienNm(T_CMB_K) / 1e6, 1.06320747, 1e-8);
  perto(picoWienGHz(T_CMB_K), 160.2301215, 1e-6);
  assert.ok(Math.abs(299.792458 / picoWienGHz(T_CMB_K) - picoWienNm(T_CMB_K) / 1e6) > 0.5);
});

test('cor de corpo negro: estrelas frias avermelhadas, quentes azuladas', () => {
  const [r1, , b1] = corCorpoNegro(3000);
  const [r2, , b2] = corCorpoNegro(30000);
  assert.ok(r1 > b1);
  assert.ok(b2 > r2);
});

test('formatação brasileira', () => {
  assert.equal(formatar(384400), '384.400');
  assert.equal(formatar(0.5), '0,5');
  assert.match(formatar(9.0e10), /× 10¹⁰$/);
});

test('círculo de referência do horizonte cabe na região do disco', async () => {
  const { referenciaHorizonte } = await import('../src/components/viagem/fisica.ts');
  for (const lm of [0, 0.5, 1, 2, 3, 4, 5, 6, 6.63, 7, 8, 9, 9.81, 10]) {
    const r = referenciaHorizonte(10 ** lm);
    assert.ok(r.razao >= 1.2 && r.razao <= 12, `${lm}: ${r.rotulo} ${r.razao}`);
  }
  assert.equal(referenciaHorizonte(1).rotulo, 'estrela de nêutrons');
  assert.equal(referenciaHorizonte(4.3e6).rotulo, 'órbita da Terra');
  // mais massa, mesmo círculo de referência, círculo menor na tela
  assert.equal(referenciaHorizonte(8e6).rotulo, referenciaHorizonte(5e6).rotulo);
  assert.ok(referenciaHorizonte(8e6).razao < referenciaHorizonte(5e6).razao);
});
