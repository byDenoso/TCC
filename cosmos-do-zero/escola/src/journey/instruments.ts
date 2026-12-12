import type { Id } from './book.ts';
import * as p from './physics.ts';
import { picoWienNm } from '../components/viagem/fisica.ts';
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
  'Órbita de Netuno',
  'Via Láctea',
  'Grupo Local',
  'Teia cósmica',
  'Universo observável',
];
export const meters = [0.005, 2, 2e4, 1.2742e7, 7.688e8, 8.99e12, 9.46e20, 9.46e22, 9.46e24, 8.8e26];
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
  endereco: [pick('Para onde vamos?', landmarks, 0)],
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
    n('Velocidade da fonte (negativa ao se aproximar)', 25, -50, 50, 1, '% da velocidade da luz'),
  ],
  janelas: [pick('Que luz observar?', bands, 2)],
  orbita: [n('Com que velocidade lançar?', 7.07, 0, 12, 0.01, ' km/s')],
  mares: [n('A que distância fica a Lua?', 1, 0.6, 1.5, 0.05, ' × a atual')],
  curvatura: [n('Quanta massa no centro?', 1, 0, 2, 0.05), n('Por onde entrar?', 2.8, -4, 4, 0.1)],
  lente: [n('Onde está a fonte?', 35, -100, 100, 1), n('Quanta massa está no caminho?', 1, 0, 2, 0.05)],
  fusao: [n('Quanto aquecer o núcleo?', 15, 5, 22, 0.5, ' milhões de K')],
  estrela: [n('Com quantos sóis começar?', 1, 1, 40, 1, ' × Sol')],
  abismo: [
    n('A que distância do centro o raio passaria em linha reta?', 3.2, 0, 6, 0.001, ' raios do horizonte'),
    n('A que raio manter o relógio, a partir do centro?', 2, 1.01, 8, 0.01, ' raios'),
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
    n('Quanto aumentar as separações?', 2, 1, 3, 0.05, ' ×'),
  ],
  plasma: [pick('O que destacar?', ['Partículas', 'Luz'])],
  nevoa: [n('Quanto gás ionizado em relação ao padrão?', 100, 50, 150, 5, '%')],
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
    n('Quanto acelerar a expansão no modelo?', 1, 0, 2, 0.1),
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
    pick('Que componente acompanhar?', ['Gás quente', 'Halo hipotético', 'Sobreposição'], 2),
    n('Quanto do atraso do gás atribuir ao halo?', 5, 0, 100, 1, '%'),
  ],
  destinos: [pick('Qual futuro destacar?', ['Persistente', 'Enfraquece', 'Reversão'])],
  sementes: [
    pick('Qual a massa inicial?', ['100 sóis', 'Mil sóis', '10 mil sóis', '100 mil sóis']),
    n('Quanto tempo em atividade?', 90, 5, 100, 5, '%'),
  ],
  vida: [
    n('Qual o raio do planeta?', 10, 2, 25, 1, '% do raio estelar'),
    n('A que distância do centro passa?', 0, 0, 1.4, 0.01, ' raios'),
  ],
};
export const num = (v: number, d = 2) => v.toLocaleString('pt-BR', { maximumFractionDigits: d });
export function show(x: Knob, v: number) {
  if (v === 1 && [' palmos', ' parsecs', ' raios'].includes(x.unit)) return '1' + x.unit.slice(0, -1);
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
      endereco: 0,
      calendario: 0.667,
      estrela: 0.38,
      orbita: 0.225,
      pulso: 0,
      lua: 3 / 8,
      foton: 0,
      evidencia: 1,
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
  if (id === 'endereco') {
    const z = t * 9,
      i = Math.round(z);
    return Math.abs(z - i) < 0.002
      ? landmarks[i]
      : landmarks[Math.floor(z)] + ' → ' + landmarks[Math.ceil(z)];
  }
  if (id === 'foton') return 'Expansão · ' + num(p.photon(t).expansion, 2) + ' ×';
  if (id === 'evidencia') return p.fractionAt(t, v[0]) + ' de ' + v[0] + ' por instrumento';
  if (id === 'hubble') return 'Barras · 1 desvio padrão';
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
function cosmicAge(s: number) {
  const age = (s / p.year) * p.age;
  if (age < 1e6) return num(age, 0) + ' anos';
  if (age < 1e9) return num(age / 1e6, 2) + ' milhões de anos';
  return num(age / 1e9, 4) + ' bilhões de anos';
}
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
export const visibility = p.gasScreen;
export const scenarios = (id: Id, i: number, t: number) =>
  id === 'destinos' ? p.future(i, t) : p.historySize(i, t);
export const span = (a: number, t: number) => 1 + (a - 1) * t;
export function reading(id: Id, v: number[], t: number): [string, string] {
  const [a, b, c] = v;
  switch (id) {
    case 'endereco': {
      const k = Math.round(9 * t);
      const info = [
        'Uma gota grande. A régua indica o tamanho de referência.',
        'Ordem de grandeza da altura de uma pessoa.',
        'Extensão ilustrativa de uma cidade.',
        'O diâmetro médio da Terra é de 12.742 km.',
        'A Lua fica em média a 384.400 km do centro da Terra. A régua indica o diâmetro da órbita.',
        'Até a órbita de Netuno, cerca de 60 distâncias Terra–Sol de uma ponta à outra. O Sistema Solar vai além.',
        'Disco estelar da Via Láctea. O marcador localiza o Sol, que seria menor que um pixel.',
        'Dimensão aproximada do Grupo Local. As galáxias estão ampliadas.',
        'Um recorte ilustrativo da teia, que se estende além do quadro.',
        'Diâmetro comóvel aproximado hoje. O círculo representa nosso alcance, sem indicar uma borda do espaço.',
      ][k];
      return [
        'Escala · ' + formatDistance(diameter(t)),
        info + ' Régua logarítmica. Distâncias e ícones comprimidos na transição.',
      ];
    }
    case 'lua':
      return [
        names[p.phaseIndex(t)] + (Math.abs(8 * t - Math.round(8 * t)) > 0.001 ? ' · fase próxima' : ''),
        num(100 * p.lunar(t), 0) +
          '% do disco iluminado. Vista orientada com o norte lunar para cima. Escalas exageradas.',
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
          (c
            ? 'Tempo real a 1×, enquanto a cena está ativa'
            : num(s / 6, 3) + ' segundos simulados por segundo a 1×') +
          '. Usamos distâncias médias ou de referência entre centros. Astros ampliados.',
      ];
    }
    case 'cor':
      return [
        num(picoWienNm(a), 0) + ' nm',
        'Pico por comprimento de onda. ' +
          (picoWienNm(a) < 380
            ? 'Já caiu no ultravioleta.'
            : picoWienNm(a) > 750
              ? 'Já caiu no infravermelho.'
              : 'O pico está na faixa visível.') +
          ' O traço representa o pico. A esfera combina várias cores.',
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
          ? 'A malha e a onda crescem juntas. A variação escolhida vale no fim do percurso. Emissão de 500 nm.'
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
        num(p.tidal(a)) + ' × efeito lunar médio',
        'Diferença de aceleração em primeira aproximação. Setas e deformação ampliadas. A altura do oceano depende também da costa.',
      ];
    case 'curvatura':
      return [
        !a ? 'Sem atração' : !b ? 'Passagem pelo centro' : 'Trajetória sob atração',
        'Massa relativa de ' +
          num(a) +
          '. A malha é uma analogia. A trajetória segue a gravidade de Newton com centro suavizado.',
      ];
    case 'lente':
      return [
        !b
          ? 'Sem lente'
          : a === 0
            ? 'Anel de Einstein'
            : Math.abs(p.lensOffset(a)) < p.lensRadius
              ? 'Arcos unidos'
              : 'Duas imagens',
        'A cruz marca a fonte sem o desvio. A lente altera a área aparente e preserva o brilho por unidade de área.',
      ];
    case 'fusao':
      return [
        num(a) + ' milhões de K',
        a < 15
          ? 'Com a densidade inicial fixa, a pressão cai. O núcleo tenderia a se contrair.'
          : a > 15
            ? 'Com a densidade inicial fixa, a pressão aumenta. O núcleo tenderia a se expandir.'
            : 'Neste exemplo, a diferença de pressão equilibra o peso. Lampejos ilustrativos.',
      ];
    case 'estrela': {
      const y = p.birthAge(a);
      return [
        p.stage(a, t),
        'Fusão central de hidrogênio · cerca de ' +
          (y >= 1 ? num(y) + ' bilhões' : num(y * 1000, 1) + ' milhões') +
          ' de anos na grade de Genebra sem rotação. Etapas fora de escala. Um desfecho possível.',
      ];
    }
    case 'abismo':
      return [
        a < p.criticalImpact ? 'Trajetória de captura' : 'Trajetória de escape',
        num(60 * p.tick(b), 1) +
          ' s no relógio próximo por 60 s ao longe. O tracejado circular marca a órbita instável da luz. O avanço do raio indica percurso, não tempo.',
      ];
    case 'galaxias':
      return [
        a ? 'Elíptica' : 'Espiral',
        num(b) + '° de inclinação. As órbitas e as cores são ilustrativas.',
      ];
    case 'encontro':
      return [
        t < 0.44 ? 'Aproximação' : t < 0.56 ? 'Passagem' : 'Afastamento',
        'Estrelas simuladas. Separação mínima entre os núcleos de ' + num(2 * a) + ' unidades.',
      ];
    case 'rede':
      return [a + '% da largura', 'A janela recorta uma fatia sintética de um levantamento de galáxias.'];
    case 'calendario': {
      const s = p.dateAt(t, a),
        k = p.calendarEvents.reduce((j, _, i) => (p.atEvent(i) <= s + 0.000001 ? i : j), 0);
      return [p.calendarEvents[k][1], p.dateText(s) + ' · ' + cosmicAge(s) + ' desde a fase quente.'];
    }
    case 'expansao':
      return [
        num(span(c, t)) + ' × a distância inicial',
        'Vista de ' +
          String.fromCharCode(65 + b) +
          '. As distâncias usam como unidade o espaçamento inicial entre vizinhas.',
      ];
    case 'plasma':
      return [
        t < 0.32 ? 'Plasma de quarks e glúons' : t < 0.68 ? 'Prótons e nêutrons' : 'Núcleos leves',
        t < 0.32
          ? 'Primeiras frações de segundo.'
          : t < 0.68
            ? 'O resfriamento permite novos agrupamentos.'
            : 'Primeiros minutos. Restam muitos prótons isolados. Há também núcleos de hélio. Os elétrons continuam livres.',
      ];
    case 'nevoa':
      return [
        visibility(t) > 0.9 ? 'Céu transparente' : visibility(t) > 0.1 ? 'Átomos se formam' : 'Névoa opaca',
        'Mapa de temperatura · ESA / Planck Collaboration. O controle altera os desvios do feixe, mantendo a história de ionização fixa.',
      ];
    case 'foton': {
      const f = p.photon(t);
      return [
        a ? num(f.temp) + ' K' : f.wave >= 1000 ? num(f.wave / 1000, 3) + ' mm' : num(f.wave, 2) + ' µm',
        (a ? 'Temperatura do banho de radiação. ' : 'Comprimento de uma onda representativa. ') +
          (f.expansion < 35
            ? 'Da última dispersão à época escura.'
            : f.expansion < 160
              ? 'Época aproximada das primeiras fontes de luz.'
              : 'A luz segue até nós.') +
          ' Avanço por fator de expansão. Grade e onda comprimidas juntas.',
      ];
    }
    case 'halo':
      return [
        num(p.speedAt(a, 0), 0) + ' e ' + num(p.speedAt(a, b / 100), 0) + ' km/s',
        'Velocidades circulares em dois modelos, no mesmo raio. Gráficos de velocidade em função do raio, em escalas iguais.',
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
            : 'Expansão prescrita. Aceleração ajustável imita o efeito da energia escura. Crescimento linear.'),
      ];
    }
    case 'telescopio':
      return [
        num(a * a * b * t, 2) + ' × a coleta de referência',
        'Coleta média em relação a 1 m de diâmetro por 1 s. A contagem dos pontos flutua.',
      ];
    case 'paralaxe':
      return [
        a
          ? num(p.parallax(c)) + '″ de salto'
          : num((2 * Math.atan(0.065 / (0.4 * c)) * 180) / Math.PI, 1) + '° de salto',
        a
          ? 'Salto máximo em seis meses. A paralaxe anual vale metade disso, cerca de ' + num(1 / c, 3) + '″.'
          : 'Um palmo de 20 cm e olhos separados por 6,5 cm.',
      ];
    case 'velas':
      return [
        num(p.luminosity(b, a) * 100, 1) + '% do primeiro brilho',
        'A área luminosa indica o fluxo recebido. O tamanho físico das fontes não está representado.',
      ];
    case 'eco':
      return [
        t < 0.55 ? 'Onda em movimento' : 'Escala preservada',
        'À esquerda, tamanho angular. À direita, excesso de pares por separação comóvel. Ângulo relativo de ' +
          num(1 / a) +
          ' × para a régua final.',
      ];
    case 'evidencia': {
      const n = p.fractionAt(t, a);
      return [
        n ? 'Erro padrão · ' + num(5 / Math.sqrt(n)) : 'Sem medidas',
        'Pontos e barras mostram médias e erros padrão de duas amostras simuladas. O desvio de calibração de B é ' +
          num(b) +
          '.',
      ];
    }
    case 'hubble':
      return [
        num(p.hLocal(a), 2) + ' ± ' + num(p.shoes.sigma / (1 + a / 100), 2) + ' e 67,4 ± 0,5',
        (a
          ? 'Cenário hipotético. A mudança de escala também altera a incerteza local. '
          : 'Resultados publicados. ') + 'Escala local e inferência de Planck em km/s por megaparsec.',
      ];
    case 'escuro':
      return [
        tools[id][0].options![a]!,
        t < 0.5
          ? 'Os componentes ainda viajam juntos.'
          : 'Rosa indica gás. Azul indica um halo hipotético. As lentes medem a massa total projetada. Esquema sem escala.',
      ];
    case 'sementes':
      return [
        num(p.seedMass(a + 2, b / 100, t), 0) + ' sóis',
        'Crescimento ideal por gás. Em atividade, a massa multiplica-se por 2,72 em 45 milhões de anos.',
      ];
    case 'vida':
      return [
        num(100 * p.occultation(a / 100, b, (t - 0.5) * 3.4), 3) + '% de queda',
        'Disco estelar uniforme. A curva amplia a queda de brilho. Nos trajetos rasantes, só parte do planeta cobre a estrela.',
      ];
  }
}
