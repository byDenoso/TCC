/** Curadoria de visualização da aula, independente da bancada complementar em Lesson.lab.
 * null = gráfico didático próprio; nunca carregar uma cena de outro fenômeno por aproximação de assunto.
 * Cada aula precisa ter uma decisão editorial explícita. */
export const lessonVisual = {
  // Nível 1
  'altura-pelo-angulo': null,
  'paralaxe-triangulo': null,
  'escolha-do-referencial': null,
  'dimensoes-de-um-modelo': null,
  'medir-com-a-luz': null,
  'razoes-e-luz-coletada': null,
  'uma-previsao-para-o-pendulo': null,
  'precisao-e-desvio': null,
  'reta-de-calibracao': null,
  'inverter-uma-medida': null,
  // Nível 2
  'inclinacao-posicao-tempo': null,
  'distancia-de-frenagem': null,
  'forcas-no-mesmo-eixo': null,
  'quando-o-atrito-cede': null,
  'mapear-um-campo-eletrico': 'campos',
  'curvar-uma-carga': 'campos',
  'trabalho-vira-energia': null,
  'colisao-com-acoplamento': null,
  'peso-e-distancia-ao-centro': 'gravitacao',
  'velocidade-de-escape': null,
  'somar-ondas': 'ondas',
  'medir-uma-franja': null,
  'pressao-volume-temperatura': 'termo-gas',
  'balanco-de-calor-e-trabalho': 'termo-pistao',
  // Nível 3
  'o-tamanho-do-horizonte': 'buracos-negros',
  'a-ultima-orbita-circular-estavel': null,
  'quanto-tempo-dura-uma-estrela': null,
  'o-raio-de-uma-ana-branca': null,
  'temperatura-pela-cor-da-estrela': null,
  'raio-estelar-por-luz-e-temperatura': null,
  'um-disco-galactico-em-aneis': null,
  'pesar-galaxias-com-orbitas': 'rotacao',
  'o-periodo-revela-a-orbita': 'orbitas',
  'velocidade-nos-extremos-da-elipse': 'orbitas',
  'a-regua-da-paralaxe': null,
  'quantos-fotons-fazem-uma-deteccao': null,
  'o-relogio-de-luz-do-sistema-solar': null,
  'por-que-a-luz-solar-enfraquece': null,
  // Nível 4
  'massa-e-energia-de-ligacao': null,
  'meia-vida-e-relogio-proprio': null,
  'a-cor-necessaria-para-liberar-um-eletron': null,
  'ondas-confinadas-e-niveis-quanticos': null,
  'contabilidade-de-carga-dos-quarks': null,
  'o-espectro-continuo-do-decaimento-beta': null,
  'dois-eventos-um-relogio': 'relatividade',
  'somar-velocidades-relativisticas': null,
  'medir-gravidade-com-duas-massas': null,
  'o-relogio-e-o-redshift-gravitacional': 'buracos-negros',
  // Nível 5
  'pressao-e-diluicao': 'energia-escura',
  'sinal-da-aceleracao': 'energia-escura',
  'distancia-que-acompanha-o-fluxo': 'fator-de-escala',
  'ler-a-expansao-em-uma-linha': 'fator-de-escala',
  'crescimento-de-uma-sobredensidade': 'estruturas',
  'tamanho-de-uma-perturbacao': 'estruturas',
  'relogio-da-era-da-radiacao': null,
  'entropia-fotons-e-neutrinos': null,
  'inclinacao-do-diagrama-de-hubble': 'expansao',
  'velocidade-peculiar-na-escala-local': null,
  'massa-dentro-da-orbita': 'rotacao',
  'convergencia-e-massa-projetada': 'lentes',
  'inventario-da-expansao': 'fator-de-escala',
  'quando-as-densidades-se-igualam': 'energia-escura',
  'temperatura-da-luz-fossil': 'cmb',
  'escalas-angulares-no-ceu': null,
  // Nível 6
  'curvatura-e-energia': null,
  'conservacao-local-e-fluido': null,
  'solucao-potencia-do-fator-de-escala': 'fator-de-escala',
  'idade-como-integral': 'fator-de-escala',
  'potencia-por-intervalo-logaritmico': null,
  'suavizacao-e-sigma-oito': null,
  'prior-e-verossimilhanca': null,
  'marginalizar-uma-calibracao': null,
  'historia-de-uma-equacao-de-estado': null,
  'curvatura-e-distancia-transversal': null,
  'distancias-na-metrica': null,
  'luz-na-metrica-flrw': null,
  'horizonte-sonoro-do-arrasto': null,
  'regua-transversal-e-radial': null,
  'modos-de-crescimento': null,
  'taxa-logaritmica-de-crescimento': 'estruturas',
  'diferencas-com-covariancia': null,
  'degenerescencia-regua-e-hubble': null,
} as const satisfies Record<string, string | null>;

export type LessonVisualSlug = keyof typeof lessonVisual;

export function visualScene(slug: string): string | null {
  if (!Object.hasOwn(lessonVisual, slug)) throw new Error("Aula sem visualização curada: " + slug);
  return lessonVisual[slug as LessonVisualSlug];
}

/** A solução a∝t²ᐟ³ exige que a simulação seja iniciada em matéria pura, não em ΛCDM. */
export const lessonVisualPresets: Readonly<Record<string, string>> = {
  "solucao-potencia-do-fator-de-escala": "Somente matéria",
};

// Both sides of a recommendation use this list. The historical lab field also
// exists in archived lessons and is not evidence that a model fits the question.
const complementary: Partial<Record<LessonVisualSlug,string>> = {
  'velocidade-de-escape': 'gravitacao',
  'medir-uma-franja': 'ondas',
  'a-ultima-orbita-circular-estavel': 'buracos-negros',
  'meia-vida-e-relogio-proprio': 'relatividade',
  'medir-gravidade-com-duas-massas': 'gravitacao',
  'velocidade-peculiar-na-escala-local': 'expansao',
  'historia-de-uma-equacao-de-estado': 'energia-escura',
  'modos-de-crescimento': 'estruturas',
  'degenerescencia-regua-e-hubble': 'expansao',
};
export function relatedLab(slug:string) {
 const scene=visualScene(slug);
 if (scene && !scene.startsWith('termo-')) return scene;
 return complementary[slug as LessonVisualSlug];
}
