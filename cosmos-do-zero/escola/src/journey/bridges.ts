import { book, route, type Id } from './book.ts';
import type { LessonVisualSlug } from '../lib/lessonVisual.ts';
import type { summarize } from '../lib/records.ts';

// The 36 existing station IDs and the 82 exercise IDs are also the persistence keys.
// Use the same order in the map, the lesson footer and every resume link.
export const extensions = {
  endereco: ['escolha-do-referencial', 'inclinacao-posicao-tempo', 'distancia-de-frenagem'],
  lua: ['altura-pelo-angulo'],
  tamanhos: ['por-que-a-luz-solar-enfraquece'],
  pulso: ['medir-com-a-luz', 'o-relogio-de-luz-do-sistema-solar'],
  cor: ['temperatura-pela-cor-da-estrela', 'raio-estelar-por-luz-e-temperatura'],
  assinatura: ['somar-ondas', 'medir-uma-franja', 'ondas-confinadas-e-niveis-quanticos'],
  desvio: ['somar-velocidades-relativisticas', 'dois-eventos-um-relogio'],
  janelas: ['a-cor-necessaria-para-liberar-um-eletron', 'mapear-um-campo-eletrico', 'curvar-uma-carga'],
  orbita: [
    'dimensoes-de-um-modelo',
    'uma-previsao-para-o-pendulo',
    'peso-e-distancia-ao-centro',
    'velocidade-de-escape',
    'o-periodo-revela-a-orbita',
    'velocidade-nos-extremos-da-elipse',
  ],
  mares: ['medir-gravidade-com-duas-massas'],
  curvatura: ['curvatura-e-energia'],
  lente: ['distancias-na-metrica', 'curvatura-e-distancia-transversal'],
  fusao: [
    'forcas-no-mesmo-eixo',
    'quando-o-atrito-cede',
    'trabalho-vira-energia',
    'pressao-volume-temperatura',
    'balanco-de-calor-e-trabalho',
    'massa-e-energia-de-ligacao',
  ],
  estrela: ['quanto-tempo-dura-uma-estrela', 'o-raio-de-uma-ana-branca'],
  abismo: ['o-relogio-e-o-redshift-gravitacional', 'a-ultima-orbita-circular-estavel'],
  galaxias: ['um-disco-galactico-em-aneis', 'pesar-galaxias-com-orbitas'],
  encontro: ['colisao-com-acoplamento'],
  rede: ['tamanho-de-uma-perturbacao', 'potencia-por-intervalo-logaritmico', 'suavizacao-e-sigma-oito'],
  calendario: ['solucao-potencia-do-fator-de-escala', 'idade-como-integral'],
  expansao: ['distancia-que-acompanha-o-fluxo', 'ler-a-expansao-em-uma-linha'],
  plasma: [
    'relogio-da-era-da-radiacao',
    'contabilidade-de-carga-dos-quarks',
    'o-espectro-continuo-do-decaimento-beta',
    'meia-vida-e-relogio-proprio',
    'entropia-fotons-e-neutrinos',
  ],
  nevoa: ['escalas-angulares-no-ceu'],
  foton: ['temperatura-da-luz-fossil', 'conservacao-local-e-fluido'],
  halo: ['massa-dentro-da-orbita'],
  aceleracao: ['inventario-da-expansao', 'sinal-da-aceleracao', 'quando-as-densidades-se-igualam'],
  universo: ['crescimento-de-uma-sobredensidade', 'modos-de-crescimento', 'taxa-logaritmica-de-crescimento'],
  telescopio: ['razoes-e-luz-coletada'],
  paralaxe: ['paralaxe-triangulo', 'a-regua-da-paralaxe'],
  velas: ['luz-na-metrica-flrw'],
  eco: ['horizonte-sonoro-do-arrasto', 'regua-transversal-e-radial'],
  evidencia: [
    'precisao-e-desvio',
    'reta-de-calibracao',
    'inverter-uma-medida',
    'prior-e-verossimilhanca',
    'marginalizar-uma-calibracao',
    'diferencas-com-covariancia',
  ],
  hubble: [
    'inclinacao-do-diagrama-de-hubble',
    'velocidade-peculiar-na-escala-local',
    'degenerescencia-regua-e-hubble',
  ],
  escuro: ['convergencia-e-massa-projetada'],
  destinos: ['pressao-e-diluicao', 'historia-de-uma-equacao-de-estado'],
  sementes: ['o-tamanho-do-horizonte'],
  vida: ['quantos-fotons-fazem-uma-deteccao'],
} as const satisfies Record<Id, readonly LessonVisualSlug[]>;
export const itinerary = book
  .flatMap((s) => [
    { key: 'viagem-' + s.id, group: s.id, chapter: s.ch, href: route(s.id), station: true },
    ...extensions[s.id].map((slug) => ({
      key: slug as string,
      group: s.id,
      chapter: s.ch,
      href: '/aulas/' + slug + '/',
      station: false,
    })),
  ])
  .map((item, i) => ({ ...item, number: i + 1 }));
export type Place = (typeof itinerary)[number];
export const byKey = new Map(itinerary.map((p) => [p.key, p]));
type Progress = Pick<ReturnType<typeof summarize>, 'done' | 'read' | 'discoveries' | 'latest'>;
export function completed(p: Place, stats: Progress) {
  return p.station ? stats.discoveries.has(p.key) : stats.done.has(p.key) || stats.read.has(p.key);
}
export function resumePlace(stats: Progress) {
  const last = byKey.get(stats.latest);
  if (!last || !completed(last, stats)) return last;
  return (
    itinerary.slice(last.number).find((p) => !completed(p, stats)) ??
    itinerary.find((p) => !completed(p, stats))
  );
}
