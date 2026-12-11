import type { Id } from './book.ts';
import * as p from './physics.ts';
export type Knob = {
  question: string;
  init: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  options?: string[];
};
const n = (question: string, init: number, min: number, max: number, step: number, unit = ''): Knob => ({
  question,
  init,
  min,
  max,
  step,
  unit,
});
const pick = (q: string, options: string[], i = 0): Knob => ({
  ...n(q, i, 0, options.length - 1, 1),
  options,
});
export const targetNames = ['Lua', 'Sol', 'Próxima Centauri', 'Sírius'];
export const filters = ['radio', 'ir', 'optical', 'uv', 'xray'];
export const credit = [
  'NSF/NRAO/VLA',
  'NASA/JPL/Caltech · Spitzer',
  'NASA/STScI · Hubble',
  'ESA/XMM-Newton',
  'NASA/CXC/SAO · Chandra',
];
export const bands = ['Rádio', 'Infravermelho', 'Visível', 'Ultravioleta', 'Raios X'];
export const landmarks = [
  'Gota',
  'Pessoa',
  'Cidade',
  'Terra',
  'Terra e Lua',
  'Sistema Solar',
  'Via Láctea',
  'Grupo Local',
  'Teia cósmica',
  'Universo observável',
];
export const meters = [0.005, 2, 2e4, 1.2742e7, 7.688e8, 9e12, 9.46e20, 9.46e22, 9.46e24, 8.8e26];
export const sizes = [0.2727, 1, 10.97, 109.2];
export const names = [
  'Nova',
  'Crescente',
  'Quarto crescente',
  'Gibosa crescente',
  'Cheia',
  'Gibosa minguante',
  'Quarto minguante',
  'Minguante',
];
export const tools: Record<Id, Knob[]> = {
  endereco: [pick('Para onde vamos?', landmarks, 3)],
  lua: [pick('Que fase procurar?', names, 3)],
  tamanhos: [pick('O que comparar à Terra?', ['Lua', 'Terra', 'Júpiter', 'Sol'], 2)],
  pulso: [
    pick('Para onde vai a luz?', targetNames),
    pick('Quanto do caminho?', ['Ida', 'Ida e volta']),
    pick('Como passa o tempo?', ['Viagem em 6 s', 'Tempo real']),
  ],
  cor: [n('Quanto aquecer a estrela?', 5800, 3000, 20000, 100, ' K')],
  assinatura: [
    pick('Que gás usar como pista?', ['Sódio', 'Hidrogênio']),
    n('Como alinhar a régua?', 18, -40, 40, 1, ' nm'),
  ],
  desvio: [
    pick('O que muda?', ['Fonte em movimento', 'Espaço em expansão']),
    n('Como a fonte se afasta?', 25, -50, 50, 1, '% da luz'),
  ],
  janelas: [pick('Que luz observar?', bands, 2)],
  orbita: [n('Com que velocidade lançar?', 7.07, 0, 12, 0.01, ' km/s')],
  mares: [n('A que distância fica a Lua?', 1, 0.6, 1.5, 0.05, ' × a atual')],
  curvatura: [n('Quanta massa no centro?', 1, 0, 2, 0.05), n('Por onde entrar?', 2.8, -4, 4, 0.1)],
  lente: [n('Onde está a fonte?', 35, -100, 100, 1), n('Quanta massa está no caminho?', 1, 0, 2, 0.05)],
  fusao: [n('Quanto aquecer o núcleo?', 15, 5, 22, 0.5, ' milhões de K')],
  estrela: [n('Com quantos sóis começar?', 1, 1, 40, 1, ' × Sol')],
  abismo: [
    n('Onde mirar o raio?', 3.2, 0, 6, 0.001, ' raios do horizonte'),
    n('Onde manter o relógio?', 2, 1.01, 8, 0.01, ' raios'),
  ],
  galaxias: [
    pick('Qual forma explorar?', ['Espiral', 'Elíptica']),
    n('De que ângulo olhar?', 34, 0, 90, 1, '°'),
  ],
  encontro: [n('Quanto separar os caminhos?', 0.65, 0.2, 1.7, 0.05)],
  rede: [n('Quanto céu conseguimos mapear?', 70, 15, 100, 1, '%')],
  calendario: [
    pick('Que intervalo explorar?', [
      'Ano inteiro',
      'Dezembro',
      'Último dia',
      'Última hora',
      'Últimos 15 min',
      'Último minuto',
    ]),
  ],
  expansao: [
    pick('Que cenário usar?', ['Pão com passas', 'Malha']),
    pick('De qual ponto olhar?', Array.from('ABCDEFGHI')),
    n('Quanto a massa cresce?', 2, 1, 3, 0.05, ' ×'),
  ],
  plasma: [pick('O que destacar?', ['Partículas', 'Luz'])],
  nevoa: [n('Quantos elétrons havia no início?', 100, 50, 150, 5, '%')],
  foton: [pick('O que acompanhar?', ['Onda', 'Temperatura'])],
  halo: [
    n('A que distância do núcleo?', 6, 0.25, 10, 0.25, ' mil parsecs'),
    n('Quanto halo adicionar?', 100, 0, 150, 5, '%'),
  ],
  aceleracao: [pick('Qual ritmo destacar?', ['Desacelera', 'Constante', 'Acelera'], 2)],
  universo: [
    n('Quanta matéria?', 1, 0.1, 1.6, 0.1),
    n('Quanto ela se atrai?', 1, 0, 1.6, 0.1),
    n('Qual o ritmo inicial?', 0.8, 0.4, 1.6, 0.1),
    n('Quanta energia escura?', 1, 0, 2, 0.1),
    n('Qual a variação inicial?', 1, 0.1, 2, 0.1, '%'),
  ],
  telescopio: [
    n('Qual o diâmetro do espelho?', 1, 1, 4, 0.1, ' m'),
    n('Por quanto tempo coletar?', 5, 1, 10, 1, ' s'),
  ],
  paralaxe: [
    pick('Qual experiência?', ['Dedo', 'Estrela']),
    pick('De qual lado olhar?', ['Esquerdo', 'Direito']),
    n('A que distância?', 2, 1, 10, 0.5),
  ],
  velas: [
    n('A que distância fica a segunda luz?', 2, 1, 4, 0.1, ' ×'),
    n('Quanto ela emite?', 1, 0.5, 16, 0.5, ' ×'),
  ],
  eco: [n('De que distância observar?', 1, 1, 3, 0.1, ' ×')],
  evidencia: [
    n('Quantas medidas repetir?', 16, 4, 100, 1),
    n('Quanto deslocar o segundo instrumento?', 3, 0, 6, 0.1),
  ],
  hubble: [n('Como ajustar a distância local?', 0, -5, 15, 0.1, '%')],
  escuro: [
    pick('Que componente acompanhar?', ['Gás quente', 'Massa inferida', 'Sobreposição'], 2),
    n('Quanto a matéria invisível freia?', 5, 0, 100, 1, '%'),
  ],
  destinos: [pick('Qual futuro destacar?', ['Persistente', 'Enfraquece', 'Reversão'])],
  sementes: [
    pick('Qual a massa inicial?', ['100 sóis', 'Mil sóis', '10 mil sóis', '100 mil sóis']),
    n('Quanto tempo em atividade?', 90, 5, 100, 5, '%'),
  ],
  vida: [
    n('Qual o raio do planeta?', 10, 2, 25, 1, '% da estrela'),
    n('A que altura passa?', 0, 0, 1.4, 0.01, ' raios'),
  ],
};
export const num = (v: number, d = 2) => v.toLocaleString('pt-BR', { maximumFractionDigits: d });
export function show(x: Knob, v: number) {
  return x.options?.[v] ?? num(v, 3) + x.unit;
}
export function knobs(id: Id, vs: number[]) {
  const items = tools[id].slice();
  if (id === 'desvio' && vs[0]) items[1] = n('Quanto o espaço cresceu?', 25, 0, 100, 1, '%');
  if (id === 'paralaxe') {
    if (vs[0]) items[1] = pick('De onde observar?', ['Janeiro', 'Julho']);
    items[2] = { ...items[2], unit: vs[0] ? ' parsecs' : ' palmos' };
  }
  return items;
}
export const start = (id: Id) =>
  (
    ({
      endereco: 3 / 9,
      calendario: 0.667,
      estrela: 0.38,
      orbita: 0.225,
      pulso: 0,
      lua: 0.35,
      foton: 0.76,
      plasma: 0.6,
      nevoa: 0.57,
      eco: 0.72,
      abismo: 0.65,
      escuro: 0.88,
      sementes: 0.7,
      universo: 0.9,
    }) as Record<string, number>
  )[id] ?? 0.5;
export const unit = (sec: number) =>
  sec >= 31557600
    ? num(sec / 31557600, 3) + ' anos'
    : sec >= 60
      ? Math.floor(sec / 60) + ' min ' + num(sec % 60, 1) + ' s'
      : num(sec, 3) + ' s';
export const duration = (id: Id, v: number[]) =>
  id === 'pulso' ? (v[2] ? p.lightTime(v[0], !!v[1]) : 6) : id === 'endereco' ? 32 : 16;
export const indexAt = (count: number, t: number) => Math.min(count - 1, Math.floor(t * count));
export function timeLabel(id: Id, v: number[], t: number) {
  if (id === 'calendario') return p.dateText(p.dateAt(t, v[0]));
  if (id === 'endereco') return landmarks[Math.round(t * 9)];
  if (id === 'pulso') return unit(p.lightTime(v[0], !!v[1]) * t);
  if (id === 'lua') return num(t * 29.53, 1) + ' dias';
  if (id === 'nevoa') return num(200 + 330 * t, 0) + ' mil anos';
  if (id === 'sementes') return num(600 * t, 0) + ' milhões de anos';
  if (id === 'telescopio') return num(v[1] * t, 1) + ' s';
  if (id === 'janelas') return bands[indexAt(5, t)];
  return num(t * 100, 0) + '% do percurso';
}
export const diameter = (t: number) => {
  const i = Math.min(8, Math.floor(t * 9));
  return meters[i] * (meters[i + 1] / meters[i]) ** (t * 9 - i);
};
const formatDistance = (m: number) =>
  m < 1
    ? num(m * 1000) + ' mm'
    : m < 1000
      ? num(m) + ' m'
      : m < 1e11
        ? num(m / 1000, 0) + ' km'
        : m < 9.46e15
          ? num(m / 149597870700, 1) + ' distâncias Terra–Sol'
          : m >= 9.46e24
            ? '≈ ' + num(m / 9.46e24, 1) + ' bilhões de anos-luz'
            : num(m / 9.46e15, 0) + ' anos-luz';
export const lineSet = [
  [589, 589.6],
  [410.2, 434, 486.1, 656.3],
];
export const visibility = (t: number) => 1 / (1 + Math.exp(-24 * (t - 180 / 330)));
export const scenarios = (id: Id, i: number, t: number) =>
  id === 'destinos' ? p.future(i, t) : p.historySize(i, t);
export const span = (a: number, t: number) => 1 + (a - 1) * t;
export function reading(id: Id, v: number[], t: number): [string, string] {
  const [a, b, c] = v;
  switch (id) {
    case 'endereco':
      return [
        formatDistance(diameter(t)),
        (Math.round(t * 9) === 4
          ? 'Diâmetro orbital da Lua · raio médio de 384.400 km'
          : landmarks[Math.round(t * 9)]) +
          ' · Escala logarítmica. Os marcos indicam ordens de tamanho e as transições comprimem distâncias.',
      ];
    case 'lua':
      return [
        names[Math.round(8 * t) % 8],
        num(100 * p.lunar(t), 0) + '% do disco iluminado. Tamanhos e separações fora de escala.',
      ];
    case 'tamanhos':
      return [
        num(sizes[a], 3) + ' × Terra',
        'Diâmetros médios na mesma escala. As marcas contam larguras terrestres.',
      ];
    case 'pulso': {
      const s = p.lightTime(a, !!b);
      return [
        unit(s),
        (b ? 'Eco ideal · ' : 'Ida · ') +
          (c ? 'Tempo real a 1×' : num(s / 6, 3) + ' segundos simulados por segundo a 1×') +
          '. Distâncias comprimidas.',
      ];
    }
    case 'cor':
      return [
        num(2897772 / a, 0) + ' nm',
        'Pico por comprimento de onda. ' +
          (2897772 / a < 380
            ? 'Já caiu no ultravioleta.'
            : 2897772 / a > 750
              ? 'Já caiu no infravermelho.'
              : 'O pico está na faixa visível.') +
          ' A onda usa uma escala ampliada.',
      ];
    case 'assinatura':
      return [
        a && b === 0 ? '4 linhas alinhadas' : a ? 'Régua deslocada' : 'Dupla do sódio',
        'A luz se abre do violeta ao vermelho. A régua inferior desliza em nanômetros.',
      ];
    case 'desvio':
      return [
        num(500 * p.shift(((a ? t : 1) * b) / 100, !!a), 1) + ' nm',
        a
          ? 'A malha e a onda crescem juntas. Referência de 500 nm.'
          : 'A fonte se move em relação a quem recebe à direita. Referência de 500 nm.',
      ];
    case 'janelas':
      return [bands[a], credit[a] + ' · Nebulosa do Caranguejo. Cores atribuídas.'];
    case 'orbita':
      return [
        p.fate(a),
        'Lançamento a ' +
          num(a) +
          ' km/s. O traço mostra a trajetória até o solo ou até o limite do desenho.',
      ];
    case 'mares':
      return [
        num(p.tidal(a)) + ' × maré atual',
        'Estimativa para a força de maré lunar em relação à distância média. Deformação ampliada.',
      ];
    case 'curvatura':
      return [
        a ? 'Trajetória sob atração' : 'Sem desvio',
        'Massa relativa de ' + num(a) + '. A malha ilustra a curvatura.',
      ];
    case 'lente':
      return [
        !b
          ? 'Sem lente'
          : a === 0
            ? 'Anel de Einstein'
            : Math.abs(a) < 15
              ? 'Arcos unidos'
              : 'Duas imagens',
        'A cruz indica a fonte sem lente. A imagem secundária pode ficar muito fraca.',
      ];
    case 'fusao':
      return [
        num(a) + ' milhões de K',
        a < 14
          ? 'O peso domina nesta ilustração.'
          : a > 16
            ? 'A pressão favorece a expansão.'
            : 'Pressão e peso se equilibram neste exemplo.',
      ];
    case 'estrela': {
      const y = p.birthAge(a);
      return [
        p.stage(a, t),
        'Tempo típico na fase de fusão de hidrogênio · ' +
          (y >= 1 ? num(y) + ' bilhões' : num(y * 1000, 1) + ' milhões') +
          ' de anos. Durações e raios ilustrativos.',
      ];
    }
    case 'abismo':
      return [
        a < p.horizon ? 'Luz capturada' : 'Luz desviada',
        num(60 * p.tick(b), 1) +
          ' s no relógio próximo para 60 s ao longe. A linha tracejada marca a órbita circular da luz.',
      ];
    case 'galaxias':
      return [
        a ? 'Elíptica' : 'Espiral',
        num(b) + '° de inclinação. As órbitas e as cores são ilustrativas.',
      ];
    case 'encontro':
      return [
        t < 0.44 ? 'Aproximação' : t < 0.56 ? 'Passagem' : 'Afastamento',
        'Duas galáxias idealizadas. Distância mínima entre centros de ' + num(2 * a) + ' unidades.',
      ];
    case 'rede':
      return [a + '% da largura', 'A janela recorta uma fatia sintética de um levantamento de galáxias.'];
    case 'calendario': {
      const s = p.dateAt(t, a),
        k = p.calendarEvents.reduce((j, _, i) => (p.atEvent(i) <= s + 0.000001 ? i : j), 0);
      return [
        p.calendarEvents[k][1],
        p.dateText(s) + ' · ' + num((s / p.year) * 13.8, 4) + ' bilhões de anos desde a fase quente.',
      ];
    }
    case 'expansao':
      return [
        num(span(c, t)) + ' × a distância inicial',
        'Vista de ' +
          String.fromCharCode(65 + b) +
          '. Os segmentos comparam duas vizinhas em distâncias diferentes.',
      ];
    case 'plasma':
      return [
        t < 0.32 ? 'Quarks livres' : t < 0.68 ? 'Prótons e nêutrons' : 'Núcleos leves',
        t < 0.32
          ? 'Primeiras frações de segundo.'
          : t < 0.68
            ? 'O resfriamento permite novos agrupamentos.'
            : 'Primeiros minutos. Os elétrons continuam livres.',
      ];
    case 'nevoa':
      return [
        visibility(t) > 0.9 ? 'Céu transparente' : visibility(t) > 0.1 ? 'Átomos se formam' : 'Névoa opaca',
        'Mapa de temperatura · ESA / Planck Collaboration. As colisões e a transição são esquemáticas.',
      ];
    case 'foton':
      return [
        a ? num(p.photon(t).temp) + ' K' : num(p.photon(t).wave, 2) + ' µm',
        t < 0.55
          ? 'Antes das primeiras estrelas. Escala de tempo não linear.'
          : t < 0.75
            ? 'Estrelas e galáxias começam a brilhar.'
            : 'A luz segue até nós. Comprimento gráfico comprimido.',
      ];
    case 'halo':
      return [
        num(p.speedAt(a, 0), 0) + ' e ' + num(p.speedAt(a, b / 100), 0) + ' km/s',
        'Velocidades à mesma distância do centro, sem e com halo. Perfis teóricos.',
      ];
    case 'aceleracao':
    case 'destinos':
      return [
        num(scenarios(id, a, t)) + ' × a separação inicial',
        tools[id][0].options![a] +
          (id === 'destinos' ? ' · Possibilidade especulativa.' : ' · Intervalos iguais de tempo.'),
      ];
    case 'universo': {
      const { a: scale, d } = p.growth(v, t);
      return [
        num(100 * d) + '% de contraste',
        'Escala de ' +
          num(scale) +
          ' × a inicial. ' +
          (d > 0.2
            ? 'Extrapolação fora do regime de pequenas variações.'
            : 'Unidades relativas. Crescimento linear.'),
      ];
    }
    case 'telescopio':
      return [
        num(a * a * b * t, 2) + ' × a coleta de referência',
        'Referência de um espelho de 1 m em um segundo. Fluxo incidente uniforme.',
      ];
    case 'paralaxe':
      return [
        a
          ? num(p.parallax(c)) + '″ de salto'
          : num((2 * Math.atan(0.065 / (0.4 * c)) * 180) / Math.PI, 1) + '° de salto',
        a
          ? 'Separação angular total em seis meses, ampliada.'
          : 'Um palmo de 20 cm e olhos separados por 6,5 cm.',
      ];
    case 'velas':
      return [
        num(p.luminosity(b, a) * 100, 1) + '% do primeiro brilho',
        'Compare as luzes recebidas à mesma escala. A luminosidade é ajustável.',
      ];
    case 'eco':
      return [
        t < 0.55 ? 'Onda em movimento' : 'Escala preservada',
        'O gráfico mostra uma pequena preferência entre pares. Ângulo aparente relativo de ' +
          num(1 / a) +
          ' × para a régua final.',
      ];
    case 'evidencia':
      return [
        'Margem de ±' + num(5 / Math.sqrt(a)),
        'Um desvio padrão da média em unidades do instrumento. Exemplo sintético.',
      ];
    case 'hubble':
      return [
        num(p.hLocal(a), 1) + ' contra 67,4',
        'Ritmo local ajustado e valor inferido da luz antiga, em km/s por megaparsec.',
      ];
    case 'escuro':
      return [
        tools[id][0].options![a]!,
        t < 0.5
          ? 'Os componentes ainda viajam juntos.'
          : 'A cor rosa indica gás e a azul sugere a massa dominante. Esquema sem escala.',
      ];
    case 'sementes':
      return [
        num(p.seedMass(a + 2, b / 100, t), 0) + ' sóis',
        'Crescimento ideal por gás. Em atividade, a massa multiplica-se por 2,72 em 45 milhões de anos.',
      ];
    case 'vida':
      return [
        num(100 * p.occultation(a / 100, b, (t - 0.5) * 3.4), 3) + '% de queda',
        'Bloqueio da luz em trânsito. A curva amplia pequenas mudanças de brilho.',
      ];
  }
}
