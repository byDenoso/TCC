import type { LessonVisualSlug } from '../lib/lessonVisual';
import type { Cut, Pair } from './cut';

/** Open spatial slices, Ωₖ=0.03, radial and transverse distance in Hubble units.
 * Only the difference is magnified in the ray diagram, never the plotted value. */
export function lateralDistance(radial: number, magnification = 1) {
  const k = Math.sqrt(0.03);
  const distance = Math.sinh(k * radial) / k;
  return radial + magnification * (distance - radial);
}

/**
 * Lift the model written in each lesson's MDX to the film. Inputs and outputs
 * are in that lesson's units. The constants include its stated simplifications
 * (e.g. g = 10 m/s², Ωk = 0.03, or a hypothetical radiation-only universe).
 * This is a teaching model, not a fit or a measurement. No extrapolation.
 * tests/film.test.ts checks every row against the original reference table.
 */
export const laws: Record<LessonVisualSlug, (x: number) => number> = {
  'escolha-do-referencial': x => 2 * x,
  'inclinacao-posicao-tempo': x => 8 - 2 * x,
  'distancia-de-frenagem': x => 12 - 3 * x,
  'altura-pelo-angulo': x => 10 * Math.tan(x * Math.PI / 180),
  'por-que-a-luz-solar-enfraquece': x => 1361 / x ** 2,
  'medir-com-a-luz': x => 18 * x,
  'o-relogio-de-luz-do-sistema-solar': x => 8.3167464 * x,
  'temperatura-pela-cor-da-estrela': x => 2_898_000 / x,
  'raio-estelar-por-luz-e-temperatura': x => x ** 4,
  'somar-ondas': x => x === 180 ? 0 : 2 * Math.abs(Math.cos(Math.PI * x / 360)),
  'medir-uma-franja': x => 1 / x,
  'ondas-confinadas-e-niveis-quanticos': x => x * x,
  'somar-velocidades-relativisticas': x => (x + 0.6) / (1 + 0.6 * x),
  'dois-eventos-um-relogio': x => 1 / Math.sqrt(1 - x * x),
  'a-cor-necessaria-para-liberar-um-eletron': x => x - 2,
  'mapear-um-campo-eletrico': x => 0.3 * x,
  'curvar-uma-carga': x => 1 / x,
  'dimensoes-de-um-modelo': x => Math.sqrt(2 * x / 10),
  'uma-previsao-para-o-pendulo': x => 2 * Math.sqrt(x),
  'peso-e-distancia-ao-centro': x => 1 / x ** 2,
  'velocidade-de-escape': x => 1 / Math.sqrt(x),
  'o-periodo-revela-a-orbita': x => x ** 1.5,
  'velocidade-nos-extremos-da-elipse': x => (1 + x) / (1 - x),
  'medir-gravidade-com-duas-massas': x => 1 / x ** 3,
  'curvatura-e-energia': x => 4 * x,
  'distancias-na-metrica': x => Math.sin(x),
  'curvatura-e-distancia-transversal': x => 100 * (lateralDistance(x) / x - 1),
  'forcas-no-mesmo-eixo': x => x / 4,
  'quando-o-atrito-cede': x => x,
  'trabalho-vira-energia': x => 5 * x,
  'pressao-volume-temperatura': x => x / 3,
  'balanco-de-calor-e-trabalho': x => 250 - x,
  'massa-e-energia-de-ligacao': x => 931.5 * x,
  'quanto-tempo-dura-uma-estrela': x => 10 / x ** 2.5,
  'o-raio-de-uma-ana-branca': x => 1 / Math.cbrt(x),
  'o-relogio-e-o-redshift-gravitacional': x => Math.sqrt(1 - 1 / x),
  'a-ultima-orbita-circular-estavel': x => 8.859 * x,
  'um-disco-galactico-em-aneis': x => Math.exp(-x / 3),
  'pesar-galaxias-com-orbitas': x => 40 * x / 43,
  'colisao-com-acoplamento': x => (6 + x) / 3,
  'tamanho-de-uma-perturbacao': x => 2 * Math.PI / x,
  'potencia-por-intervalo-logaritmico': x => 2000 * x ** 3 / (2 * Math.PI ** 2),
  'suavizacao-e-sigma-oito': x => x === 0 ? 1 : (3 * (Math.sin(x) - x * Math.cos(x)) / x ** 3) ** 2,
  'solucao-potencia-do-fator-de-escala': x => x ** (2 / 3),
  'idade-como-integral': x => 2 * x ** 1.5 / 3,
  'distancia-que-acompanha-o-fluxo': x => 60 * x,
  'ler-a-expansao-em-uma-linha': x => 1 / (1 + x),
  'relogio-da-era-da-radiacao': x => 1 / x ** 2,
  'contabilidade-de-carga-dos-quarks': x => x - 1,
  'o-espectro-continuo-do-decaimento-beta': x => 0.782 - x,
  'meia-vida-e-relogio-proprio': x => 2 ** (-x),
  'entropia-fotons-e-neutrinos': x => Math.cbrt(x / 5.5),
  'escalas-angulares-no-ceu': x => 180 / x,
  'temperatura-da-luz-fossil': x => 2.7255 * (1 + x),
  'conservacao-local-e-fluido': x => 1 / x ** 4,
  'massa-dentro-da-orbita': x => 40 * x / 43,
  'inventario-da-expansao': x => Math.sqrt(0.3 * (1 + x) ** 3 + 0.7),
  'sinal-da-aceleracao': x => 1.5 * x - 1,
  'quando-as-densidades-se-igualam': x => 3 * (1 + x) ** 3 / 7,
  'crescimento-de-uma-sobredensidade': x => 0.1 * x,
  'modos-de-crescimento': x => 1 / x ** 1.5,
  'taxa-logaritmica-de-crescimento': x => x ** 0.8,
  'razoes-e-luz-coletada': x => (x / 10) ** 2,
  'paralaxe-triangulo': x => 1 / x,
  'a-regua-da-paralaxe': x => 1000 / x,
  'luz-na-metrica-flrw': x => x / (1 + x),
  'horizonte-sonoro-do-arrasto': x => 180_000 * x,
  'regua-transversal-e-radial': x => 1 / x,
  'precisao-e-desvio': x => 0.12 / Math.sqrt(x),
  'reta-de-calibracao': x => 0.2 * (1 + x),
  'inverter-uma-medida': x => 5 * x - 1,
  'prior-e-verossimilhanca': x => Math.exp(-((x - 70) ** 2) / 8),
  'marginalizar-uma-calibracao': x => Math.hypot(3,x),
  'diferencas-com-covariancia': x => Math.sqrt(2 / (1 - x)),
  'inclinacao-do-diagrama-de-hubble': x => 70 * x,
  'velocidade-peculiar-na-escala-local': x => 300 / x,
  'degenerescencia-regua-e-hubble': x => 1 / x,
  'convergencia-e-massa-projetada': x => x / 3000,
  'pressao-e-diluicao': x => (1 + x) ** 0.6,
  'historia-de-uma-equacao-de-estado': x => Math.exp(1.2 * (x - 1)) / x ** 1.2,
  'o-tamanho-do-horizonte': x => 2.953 * x,
  'quantos-fotons-fazem-uma-deteccao': x => Math.sqrt(x),
};

function lawFor(clip: Cut) {
  return laws[clip.id as LessonVisualSlug];
}

/** The visual object, curve, keyboard and readout share one physical state.
 * Ordinal controls must not create a fractional harmonic or quark count. */
export function readSeries(clip: Cut, u: number) {
  const { points, from, to, discrete } = clip.series!;
  const progress = Math.max(0, Math.min(1, u));
  const model = lawFor(clip);
  if (discrete || !model) {
    const index = Math.round(from + (to - from) * progress);
    return { point: points[index], progress: (index - from) / (to - from) };
  }
  if (progress === 0 || progress === 1) return { point: points[progress ? to : from], progress };
  const x = points[from][0] + (points[to][0] - points[from][0]) * progress;
  const point: Pair = [x, model(x)];
  return { point, progress };
}

const curves = new WeakMap<Pair[], { id: string; path: Pair[] }>();
export function curveFor(clip: Cut): Pair[] {
  const { points, discrete } = clip.series!;
  return modelCurve(clip.id, points, discrete);
}

/** Share the path with the full lesson. The table and slider continue to use
 * only actual samples: interpolated drawing vertices are not observations. */
export function modelCurve(id: string, points: Pair[], discrete: boolean): Pair[] {
  const model = laws[id as LessonVisualSlug];
  if (discrete || !model || points.length < 2) return points;
  const previous = curves.get(points);
  if (previous?.id === id) return previous.path;
  const curve: Pair[] = [];
  // Retain the exact interval boundaries, including irregularly sampled data.
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1][0], b = points[i][0];
    for (let j = 0; j < 24; j++) {
      const x = a + ((b - a) * j) / 24;
      curve.push([x, model(x)]);
    }
  }
  const end = points.at(-1)![0];
  curve.push([end, model(end)]);
  curves.set(points, { id, path: curve });
  return curve;
}
