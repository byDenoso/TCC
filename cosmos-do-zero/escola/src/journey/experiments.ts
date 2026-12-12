import type { Id } from './book.ts';
import { atEvent, year, dateAt, fate, criticalImpact } from './physics.ts';

// Each checkpoint describes a visible outcome, plus a reproducible setting
// for keyboard access. Only the physical state of a rendered scene counts.
type State = { v: number[]; t: number };
type Check = { label: string; v: number[]; t: number; accepts: (v: number[], t: number) => boolean };
function check(label: string, v: number[], t: number, accepts?: Check['accepts']): Check {
  return {
    label,
    v,
    t,
    accepts:
      accepts ??
      ((values, time) => v.every((x, i) => Math.abs(x - values[i]) < 1e-6) && Math.abs(time - t) < 0.0001),
  };
}
const solar = atEvent(4) / year;
const double = Math.log(2) / Math.log(1090);
export const observations: Record<Id, Check[]> = {
  endereco: [check('Enquadrar a Via Láctea', [6], 6 / 9, (_, t) => t >= 6 / 9 && t < 6.04 / 9)],
  lua: [check('Ir à metade do ciclo', [4], 0.5, (_, t) => Math.abs(t - 0.5) < 0.0001)],
  tamanhos: [check('Medir Júpiter', [2], 1, ([a], t) => a === 2 && t > 0.99)],
  pulso: [
    check('Chegada à Lua', [0, 0, 0], 1, ([a, b], t) => a === 0 && !b && t === 1),
    check('Chegada ao Sol', [1, 0, 0], 1, ([a, b], t) => a === 1 && !b && t === 1),
  ],
  cor: [
    check('Ver a 3.000 K', [3000], 0.5, ([a]) => a === 3000),
    check('Aquecer a 6.000 K', [6000], 0.5, ([a]) => a === 6000),
  ],
  assinatura: [
    check('Alinhar o sódio', [0, 0], 0.5, ([a, b]) => !a && !b),
    check('Alinhar o hidrogênio', [1, 0], 0.5, ([a, b]) => a === 1 && !b),
  ],
  desvio: [check('Aproximar a fonte', [0, -25], 1, ([a, b], t) => !a && b < 0 && t > 0.1)],
  janelas: [
    check('Observar em rádio', [0], 0.1, ([a]) => a === 0),
    check('Observar em raios X', [4], 0.9, ([a]) => a === 4),
  ],
  orbita: [
    check('Seguir uma volta', [7.07], 0.36, ([a], t) => fate(a) === 'Órbita quase circular' && t >= 0.35),
  ],
  mares: [
    check('Distância média', [1], 0.5, ([a]) => a === 1),
    check('Aproximar a Lua', [0.6], 0.5, ([a]) => a <= 0.8),
  ],
  curvatura: [
    check('Massa de referência', [1, 2.8], 0.85, ([a, b], t) => a === 1 && b === 2.8 && t > 0.8),
    check('Dobrar a massa', [2, 2.8], 0.85, ([a, b], t) => a === 2 && b === 2.8 && t > 0.8),
  ],
  lente: [check('Centralizar a fonte', [0, 1], 0.5, ([a, b]) => a === 0 && b > 0)],
  fusao: [
    check('Núcleo a 10 milhões de K', [10], 0.5, ([a]) => a === 10),
    check('Núcleo a 20 milhões de K', [20], 0.5, ([a]) => a === 20),
  ],
  estrela: [
    check('Uma massa solar', [1], 0.65, ([a], t) => a === 1 && t >= 0.65),
    check('Quinze massas solares', [15], 0.65, ([a], t) => a === 15 && t >= 0.65),
  ],
  abismo: [
    check('Traçar um raio rasante', [2.598, 2], 1, ([a], t) => a > 0 && a < criticalImpact && t === 1),
  ],
  galaxias: [check('Olhar o disco de perfil', [0, 90], 0.5, ([a, b]) => !a && b >= 87)],
  encontro: [
    check('Passagem distante', [1.7], 1, ([a], t) => a === 1.7 && t === 1),
    check('Passagem próxima', [0.2], 1, ([a], t) => a === 0.2 && t === 1),
  ],
  rede: [
    check('Recortar a região', [15], 0.5, ([a]) => a <= 25),
    check('Ampliar a cobertura', [100], 0.5, ([a]) => a === 100),
  ],
  calendario: [
    check(
      'Localizar a formação do Sistema Solar',
      [0],
      solar,
      ([a], t) => dateAt(t, a) >= atEvent(4) - 1e-6 && dateAt(t, a) < atEvent(5),
    ),
  ],
  expansao: [
    check('Observar da passa E', [0, 4, 2], 1, ([, b, d], t) => b === 4 && t * (d - 1) > 0.2),
    check('Mudar de observadora', [0, 0, 2], 1, ([, b, d], t) => b !== 4 && t * (d - 1) > 0.2),
  ],
  plasma: [
    check('Antes da união dos núcleos', [1], 0.45, (_, t) => t >= 0.32 && t < 0.68),
    check('Após o resfriamento', [1], 0.9, (_, t) => t >= 0.68),
  ],
  nevoa: [
    check('Atravessar o plasma', [100], 0.2, ([a], t) => a === 100 && t < 0.3),
    check('Ver o céu mais tarde', [100], 0.9, ([a], t) => a === 100 && t > 0.8),
  ],
  foton: [
    check('Onda no início', [0], 0, ([a], t) => !a && t === 0),
    check('Dobrar a escala', [0], double, ([a], t) => !a && Math.abs(t - double) < 0.00015),
  ],
  halo: [check('Comparar as bordas', [10, 100], 0.5, ([a, b]) => a >= 8 && b >= 75)],
  aceleracao: [check('Comparar os passos finais', [2], 1, (_, t) => t >= 0.99)],
  universo: [
    check('Gravidade de referência', [1, 1, 0.8, 1, 1], 1),
    check('Aumentar a atração', [1, 1.6, 0.8, 1, 1], 1),
  ],
  telescopio: [check('1 m por 5 segundos', [1, 5], 1), check('2 m por 5 segundos', [2, 5], 1)],
  paralaxe: [
    check('Dedo a um palmo', [0, 0, 1], 1, ([a, , d]) => !a && d === 1),
    check('Dedo a três palmos', [0, 0, 3], 1, ([a, , d]) => !a && d === 3),
  ],
  velas: [
    check('Igualar as duas luzes', [1, 1], 0.5, ([a, b]) => a === 1 && b === 1),
    check('Dobrar só a distância', [2, 1], 0.5, ([a, b]) => a === 2 && b === 1),
  ],
  eco: [
    check('Antes do fim do arrasto', [1], 0.32, (_, t) => t > 0.05 && t < 0.5),
    check('Comparar a marca final', [1], 1, (_, t) => t > 0.9),
  ],
  evidencia: [
    check('16 medidas com desvio de 3', [16, 3], 1),
    check('100 medidas com o mesmo desvio', [100, 3], 1),
  ],
  hubble: [
    check('Resultados publicados', [0], 0.5, ([a]) => a === 0),
    check('Aumentar as distâncias', [8], 0.5, ([a]) => a > 0),
  ],
  escuro: [check('Sobrepor após a passagem', [2, 5], 1, ([a, b], t) => a === 2 && b <= 20 && t >= 0.8)],
  destinos: [check('Avançar as três histórias', [2], 1, (_, t) => t >= 0.85)],
  sementes: [check('100 massas solares', [0, 90], 1), check('100 mil massas solares', [3, 90], 1)],
  vida: [
    check('Raio de 10% no centro', [10, 0], 0.5, ([a, b], t) => a === 10 && !b && Math.abs(t - 0.5) < 0.01),
    check('Raio de 20% no centro', [20, 0], 0.5, ([a, b], t) => a === 20 && !b && Math.abs(t - 0.5) < 0.01),
  ],
};

// A completed comparison requires all the distinct observations, in either order.
export function observed(id: Id, prior: number[], state: State) {
  const index = observations[id].findIndex((o) => o.accepts(state.v, state.t));
  return index < 0 || prior.includes(index) ? prior : [...prior, index];
}
export function pauseAt(id: Id, prior: number[], prev: State, next: number) {
  for (const [i, goal] of observations[id].entries()) {
    if (!prior.includes(i) && prev.t < goal.t && goal.t <= next && goal.accepts(prev.v, goal.t))
      return goal.t;
  }
  return next;
}
