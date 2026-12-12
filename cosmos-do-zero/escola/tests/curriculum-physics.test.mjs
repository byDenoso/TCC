// Independent of the exercise keys, graph ordinates and the interactive models.
// Each entry follows the units and assumptions printed in the corresponding lesson.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { grade } from '../src/lib/school.ts';
const { sqrt, cbrt, sin, cos, PI, tan, hypot, sinh, exp } = Math;
const rad = PI / 180,
  lightMinute = 149597870700 / 299792458 / 60,
  massUnit = 4.3e-6 * 1e10;
const rules = {
  'altura-pelo-angulo': [12 * tan(45 * rad) + 1.5, (x) => 10 * tan(x * rad)],
  'paralaxe-triangulo': [1 / (0.5 / 2), (x) => 1 / x],
  'escolha-do-referencial': ['Permanece em repouso', (x) => (3 - 1) * x],
  'dimensoes-de-um-modelo': ['√(L/g)', (x) => sqrt((2 * x) / 10)],
  'medir-com-a-luz': [(3 * 60 * 300000) / 1e6, (x) => x * 60 * 0.3],
  'razoes-e-luz-coletada': [(30 / 20) ** 2, (x) => (x / 10) ** 2],
  'uma-previsao-para-o-pendulo': [sqrt(1 / 0.25), (x) => sqrt(x / 0.25)],
  'precisao-e-desvio': [0.12 / sqrt(16), (x) => 0.12 / sqrt(x)],
  'reta-de-calibracao': [(0.8 - 0.2) / 3, (x) => 0.2 + 0.2 * x],
  'inverter-uma-medida': [(1.1 - 0.2) / 0.2, (x) => (x - 0.2) / 0.2],
  'inclinacao-posicao-tempo': [(0 - 6) / (4 - 1), (x) => 8 - 2 * x],
  'distancia-de-frenagem': [12 ** 2 / (2 * 3), (x) => 12 - 3 * x],
  'forcas-no-mesmo-eixo': [(18 - 8) / 5, (x) => x / 4],
  'quando-o-atrito-cede': [0.3 * 4 * 10, (x) => Math.min(x, 12)],
  'mapear-um-campo-eletrico': [300 * -2e-6 * 1e3, (x) => (300 * x) / 1000],
  'curvar-uma-carga': [(100 * 1.6e-21) / (1.6e-19 * 0.2), (x) => (100 * 0.01) / x],
  'trabalho-vira-energia': [sqrt((2 * 25) / 2), (x) => 5 * x],
  'colisao-com-acoplamento': [(2 * 3 - 3) / (2 + 1), (x) => (6 + x) / 3],
  'peso-e-distancia-ao-centro': [9 / 3 ** 2, (x) => 1 / x ** 2],
  'velocidade-de-escape': [10 * sqrt(2), (x) => 1 / sqrt(x)],
  'somar-ondas': [hypot(1 + cos(120 * rad), sin(120 * rad)), (x) => 2 * Math.abs(cos((x * rad) / 2))],
  'medir-uma-franja': [(1e3 * 500e-9 * 2) / 0.0005, (x) => (1e3 * 500e-9 * 2) / (x / 1000)],
  'pressao-volume-temperatura': [(100 * 450) / 300, (x) => (100 * x) / 300],
  'balanco-de-calor-e-trabalho': [250 - 90, (x) => 250 - x],
  'o-tamanho-do-horizonte': [
    10 * Number(((2 * 1.3271244e20) / 299792458 ** 2 / 1000).toFixed(3)),
    (x) => 2.953 * x,
  ],
  'a-ultima-orbita-circular-estavel': [3 * 45, (x) => 3 * 2.953 * x],
  'quanto-tempo-dura-uma-estrela': [(10 * 2) / 10, (x) => (10 * x) / x ** 3.5],
  'o-raio-de-uma-ana-branca': ['O raio diminui como a raiz cúbica inversa da massa.', (x) => 1 / cbrt(x)],
  'temperatura-pela-cor-da-estrela': [2898000 / 483, (x) => 2898000 / x],
  'raio-estelar-por-luz-e-temperatura': [sqrt(16), (x) => x ** 4],
  'um-disco-galactico-em-aneis': [exp(-6 / 3), (x) => exp(-x / 3)],
  'pesar-galaxias-com-orbitas': [(5e10 * (12 / 6)) / 1e9, (x) => (200 ** 2 * x) / massUnit],
  'o-periodo-revela-a-orbita': [sqrt(4 ** 3), (x) => sqrt(x ** 3)],
  'velocidade-nos-extremos-da-elipse': [(12 * (1 + 0.5)) / (1 - 0.5), (x) => (1 + x) / (1 - x)],
  'a-regua-da-paralaxe': [1000 / (40 / 2), (x) => 1000 / x],
  'quantos-fotons-fazem-uma-deteccao': [(7 ** 2 * (3 + 6)) / 3 ** 2, (x) => (3 * x) / sqrt(9 * x)],
  'o-relogio-de-luz-do-sistema-solar': [(2 * 2 * 499) / 60, (x) => x * lightMinute],
  'por-que-a-luz-solar-enfraquece': [1361 / 4, (x) => 1361 / x ** 2],
  'massa-e-energia-de-ligacao': [0.003 * 931.5, (x) => 931.5 * x],
  'meia-vida-e-relogio-proprio': [800 * 0.5 ** (8 / 2 / 2), (x) => 0.5 ** x],
  'a-cor-necessaria-para-liberar-um-eletron': [
    'Não há fotoemissão monofotônica nesse regime, pois a energia do fóton permanece abaixo do limiar.',
    (x) => x - 2,
  ],
  'ondas-confinadas-e-niveis-quanticos': [(3 ** 2 - 1) * 0.4, (x) => x * x],
  'contabilidade-de-carga-dos-quarks': ['Trocar um d por um u.', (x) => (2 * x - (3 - x)) / 3],
  'o-espectro-continuo-do-decaimento-beta': [0.782 - 0.3, (x) => 0.782 - x],
  'dois-eventos-um-relogio': [6 / sqrt(1 - 0.8 ** 2), (x) => 1 / sqrt(1 - x * x)],
  'somar-velocidades-relativisticas': [1.2 / (1 + 0.6 ** 2), (x) => (x + 0.6) / (1 + 0.6 * x)],
  'medir-gravidade-com-duas-massas': [1 / 2 ** 3, (x) => 1 / x ** 3],
  'o-relogio-e-o-redshift-gravitacional': [1000 * sqrt(1 - 1 / 4), (x) => sqrt(1 - 1 / x)],
  'pressao-e-diluicao': [3 ** (3 * (1 - 2 / 3)), (x) => (1 + x) ** (3 * (1 - 0.8))],
  'sinal-da-aceleracao': [0.4 / 2 - 0.6, (x) => x / 2 - (1 - x)],
  'distancia-que-acompanha-o-fluxo': [60 * 0.6, (x) => 60 * x],
  'ler-a-expansao-em-uma-linha': [500 / 1500, (x) => 1 / (1 + x)],
  'crescimento-de-uma-sobredensidade': [(0.02 * 0.6) / 0.2, (x) => (0.02 * x) / 0.2],
  'tamanho-de-uma-perturbacao': [(2 * PI) / 0.25, (x) => (2 * PI) / x],
  'relogio-da-era-da-radiacao': [4 ** 2, (x) => x ** -2],
  'entropia-fotons-e-neutrinos': [2.7255 * cbrt(4 / 11), (x) => cbrt(x / 5.5)],
  'inclinacao-do-diagrama-de-hubble': [3400 / 50, (x) => 70 * x],
  'velocidade-peculiar-na-escala-local': [(100 * 210) / (30 * 70), (x) => (100 * 210) / (x * 70)],
  'massa-dentro-da-orbita': [(200 ** 2 * 10) / massUnit, (x) => (x * 40000) / massUnit],
  'convergencia-e-massa-projetada': [450 / 3000, (x) => x / 3000],
  'inventario-da-expansao': [0.3 * 3 ** 3 + 0.7, (x) => sqrt(0.3 * (1 + x) ** 3 + 0.7)],
  'quando-as-densidades-se-igualam': [cbrt(0.8 / 0.2) - 1, (x) => (0.3 * (1 + x) ** 3) / 0.7],
  'temperatura-da-luz-fossil': [4 * 2.7255, (x) => 2.7255 * (1 + x)],
  'escalas-angulares-no-ceu': [180 / 180, (x) => 180 / x],
  'curvatura-e-energia': [4 * 2, (x) => 4 * x],
  'conservacao-local-e-fluido': [0.5 ** 4, (x) => x ** -4],
  'solucao-potencia-do-fator-de-escala': [cbrt(8 ** 2), (x) => cbrt(x ** 2)],
  'idade-como-integral': [(2 / 3) * (1 - 0.25 ** 1.5), (x) => (2 / 3) * x ** 1.5],
  'potencia-por-intervalo-logaritmico': [
    (2000 * 0.1 ** 3) / (2 * PI ** 2),
    (x) => (2000 * x ** 3) / (2 * PI ** 2),
  ],
  'suavizacao-e-sigma-oito': [0.2 * 0.5 * 0.8, (x) => (x ? ((3 * (sin(x) - x * cos(x))) / x ** 3) ** 2 : 1)],
  'prior-e-verossimilhanca': [(68 / 4 + 72 / 4) / (1 / 4 + 1 / 4), (x) => exp(-0.5 * ((x - 70) / 2) ** 2)],
  'marginalizar-uma-calibracao': [hypot(3, 4), (x) => hypot(3, x)],
  'historia-de-uma-equacao-de-estado': [-1 + 0.4 * (1 - 0.5), (x) => x ** -1.2 * exp(1.2 * (x - 1))],
  'curvatura-e-distancia-transversal': [
    (100 * 0.03) / 6,
    (x) => 100 * (sinh(sqrt(0.03) * x) / (sqrt(0.03) * x) - 1),
  ],
  'distancias-na-metrica': [100 * sin(PI / 2), (x) => sin(x)],
  'luz-na-metrica-flrw': [(4000 * 1.5) / (1 + 1.5), (x) => x / (1 + x)],
  'horizonte-sonoro-do-arrasto': [180000 * 0.001, (x) => 180000 * x],
  'regua-transversal-e-radial': [1 / 0.05, (x) => 1 / x],
  'modos-de-crescimento': [(1 / 0.25) ** -1.5, (x) => x ** -1.5],
  'taxa-logaritmica-de-crescimento': [0.25 ** 0.8, (x) => x ** 0.8],
  'diferencas-com-covariancia': [(72 - 68) / sqrt(4 + 4 - 2 * 0.5 * 2 * 2), (x) => 4 / sqrt(8 - 8 * x)],
  'degenerescencia-regua-e-hubble': [1 / 1.2, (x) => 1 / x],
};
test('Gabaritos e gráficos de todo o acervo por cálculo independente', () => {
  const files = readdirSync('content').filter((f) => f.endsWith('.mdx'));
  assert.equal(files.length, Object.keys(rules).length);
  let n = 0;
  for (const file of files) {
    const {
      slug,
      exercise: q,
      graph,
    } = JSON.parse(
      readFileSync('content/' + file, 'utf8')
        .split(/\r?\n---\r?\n/)[0]
        .slice(3),
    );
    assert.equal(slug + '.mdx', file);
    const [solution, law] = rules[slug];
    if (typeof solution === 'string') assert.equal(q.choices[q.answer], solution, slug);
    else {
      assert(grade(q, solution), slug + ' → ' + solution);
      assert(Math.abs(solution - q.answer) < 0.0006, slug + ' → precisão da chave');
    }
    for (const [x, y] of graph.points) {
      assert(Math.abs(y - law(x)) < 5.1e-8, slug + ' em ' + x + ' → ' + y + ' vs ' + law(x));
      n++;
    }
  }
  console.info(files.length + ' gabaritos e ' + n + ' pontos físicos recalculados');
});
