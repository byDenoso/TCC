import {
  C_KM_S,
  KM_POR_UA,
  MLY_POR_MPC,
  T_SOL,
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
  referenciaHorizonte,
  temperaturaCmb,
} from './fisica';
import { LUA_DISTANCIA_KM, PLANETAS_REFERENCIA, picoWienGHz } from '../../lib/astro-reference';
import { saturnRingADiameter } from '../museu/catalog';

export type Leitura = { rotulo: string; valor: string; unidade?: string };
export type Controle = {
  rotulo: string;
  unidade: string;
  min: number;
  max: number;
  passo: number;
  inicial: number;
  /** escala logarítmica no controle deslizante */
  log?: boolean;
  formato?: (v: number) => string;
};
export type Estacao = {
  id: string;
  rotulo: string;
  titulo: string;
  texto: string[];
  controle: Controle;
  leituras: (v: number) => Leitura[];
  nota: string;
  aprofundar: { href: string; texto: string }[];
};

const IDA_LUA_S = LUA_DISTANCIA_KM / C_KM_S;
const KPC_KM = 3.0857e16;
const MYR_S = 3.15576e13;

function comprimento(nm: number): Leitura {
  if (nm >= 1e6) return { rotulo: 'Pico da emissão', valor: formatar(nm / 1e6), unidade: 'mm' };
  if (nm >= 1e4) return { rotulo: 'Pico da emissão', valor: formatar(nm / 1e3), unidade: 'µm' };
  return { rotulo: 'Pico da emissão', valor: formatar(nm), unidade: 'nm' };
}

/** Período orbital na última órbita estável, P = 2π 6^{3/2} GM/c³ ≈ (M/M☉)/2198 s. */
function duracao(s: number): { valor: string; unidade: string } {
  if (s < 1) return { valor: formatar(s * 1000), unidade: 'ms' };
  if (s < 120) return { valor: formatar(s), unidade: 's' };
  if (s < 7200) return { valor: formatar(s / 60), unidade: 'min' };
  if (s < 2 * 86400) return { valor: formatar(s / 3600), unidade: 'h' };
  return { valor: formatar(s / 86400), unidade: 'dias' };
}

function tipoEspectral(T: number) {
  if (T < 3700) return 'M';
  if (T < 5200) return 'K';
  if (T < 6000) return 'G';
  if (T < 7500) return 'F';
  if (T < 10000) return 'A';
  if (T < 30000) return 'B';
  return 'O';
}

export const PLANETAS: [string, number][] = PLANETAS_REFERENCIA.map(({ name, a }) => [name, a]);

export const estacoes: Estacao[] = [
  {
    id: 'luz',
    rotulo: 'Lua',
    titulo: 'A Lua fica a pouco mais de um segundo-luz',
    texto: [
      'Um pulso de laser disparado de um observatório volta dos refletores da Lua em cerca de 2,56 segundos para uma separação de 384 400 km. Metade do tempo de ida e volta, multiplicada pela velocidade da luz, fornece a distância percorrida na ida. Essa é também a distância média aproximada entre os centros da Terra e da Lua.',
      'No Sistema Solar, radar e laser medem distâncias pelo tempo de retorno de um sinal. Para estrelas e galáxias distantes, usamos outros métodos, como paralaxe e indicadores de luminosidade. Avance o pulso até a Lua e veja a distância percorrida.',
    ],
    controle: { rotulo: 'Tempo desde o disparo', unidade: 's', min: 0, max: IDA_LUA_S, passo: 0.01, inicial: 0.64 },
    leituras: (t) => [
      { rotulo: 'Distância percorrida', valor: formatar(distanciaLuzKm(t)), unidade: 'km' },
      { rotulo: 'Fração do caminho até a Lua', valor: formatar((100 * t) / IDA_LUA_S), unidade: '%' },
    ],
    nota: 'Mapas da Terra e da Lua: NASA (Blue Marble Next Generation, julho de 2004, e LROC). Tamanhos e distância fora de escala; a Lua fica a 60 raios terrestres.',
    aprofundar: [
      { href: '/aulas/medir-com-a-luz/', texto: 'Quantos quilômetros cabem em um minuto de luz?' },
      { href: '/aulas/o-relogio-de-luz-do-sistema-solar/', texto: 'O relógio de luz do Sistema Solar' },
    ],
  },
  {
    id: 'sistema-solar',
    rotulo: 'Sistema Solar',
    titulo: 'Quanto mais longe do Sol, mais longo o ano',
    texto: [
      'Kepler publicou em 1619 que o quadrado do período de um planeta é proporcional ao cubo do tamanho da órbita. Para órbitas em torno do Sol, desprezando a massa do planeta, o período em anos e o semieixo maior em unidades astronômicas (au) se relacionam aproximadamente por T² = a³.',
      'Os planetas seguem os períodos siderais de referência do JPL: enquanto Netuno completa uma volta, a Terra dá cerca de 165. Mude o semieixo da órbita clara e compare o período previsto pela lei de Kepler com o do planeta mais próximo.',
    ],
    controle: { rotulo: 'Semieixo maior', unidade: 'au', min: 0.3, max: 40, passo: 0.01, inicial: 1, log: true },
    leituras: (a) => {
      const T = periodoAnos(a);
      const perto = PLANETAS_REFERENCIA.reduce((m, p) => (Math.abs(Math.log(p.a / a)) < Math.abs(Math.log(m.a / a)) ? p : m));
      return [
        T < 2
          ? { rotulo: 'Período calculado (Kepler)', valor: formatar(T * 365.25), unidade: 'dias' }
          : { rotulo: 'Período calculado (Kepler)', valor: formatar(T), unidade: 'anos' },
        { rotulo: 'Planeta mais próximo', valor: `${perto.name} (${perto.a.toLocaleString('pt-BR', { maximumFractionDigits: 3 })} au; ${perto.years.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} anos)` },
      ];
    },
    nota: 'Mapas planetários: NASA/JPL-Caltech (Cassini em Júpiter) e USGS. Tamanhos e distâncias comprimidos; semieixos de J2000 e períodos siderais do JPL compartilhados com o Explorador.',
    aprofundar: [
      { href: '/aulas/o-periodo-revela-a-orbita/', texto: 'O que o período revela sobre a órbita?' },
      { href: '/laboratorios/orbitas/', texto: 'Laboratório de órbitas' },
    ],
  },
  {
    id: 'saturno',
    rotulo: 'Saturno',
    titulo: 'Duas vezes por órbita, os anéis somem de perfil',
    texto: [
      'A borda externa do anel A fica a cerca de 274 mil km de diâmetro. O eixo de Saturno é inclinado 26,7°, então o ângulo com que a Terra vê o plano dos anéis muda ao longo dos 29,45 anos da órbita (período sideral de referência do JPL).',
      'Quando esse ângulo passa por zero, os anéis quase desaparecem num telescópio. Isso aconteceu em março de 2025 e volta a acontecer entre 2038 e 2039. Da Terra, o ângulo não passa de cerca de 27°; acima disso, só uma sonda vê.',
    ],
    controle: { rotulo: 'Inclinação do plano dos anéis', unidade: '°', min: 0, max: 90, passo: 0.5, inicial: 27 },
    leituras: (B) => [
      { rotulo: 'Eixo menor ÷ eixo maior', valor: formatar(razaoAneis(B)) },
      { rotulo: 'Eixo menor da borda externa do anel A', valor: formatar((saturnRingADiameter / 1000) * razaoAneis(B)), unidade: 'km' },
    ],
    nota: 'Cores das faixas tiradas do mapa da NASA/JPL-Caltech e ampliadas no Blender com estrias geradas; divisões finas dos anéis e iluminação ilustrativas.',
    aprofundar: [
      { href: '/niveis/3/', texto: 'Nível 3 · Astronomia' },
      { href: '/laboratorios/gravitacao/', texto: 'Laboratório de gravitação' },
    ],
  },
  {
    id: 'estrelas',
    rotulo: 'Estrelas',
    titulo: 'A cor de uma estrela é um termômetro',
    texto: [
      'A superfície de uma estrela emite aproximadamente como um corpo negro. A lei de Wien liga o pico do espectro à temperatura: λ = 2,898 mm·K / T. O Sol, a 5 772 K, tem o pico perto de 500 nm e parece branco porque emite em todas as cores.',
      'Com o mesmo raio, a luminosidade cresce com a quarta potência da temperatura. Uma estrela duas vezes mais quente que o Sol brilharia 16 vezes mais.',
    ],
    controle: { rotulo: 'Temperatura da superfície', unidade: 'K', min: 2500, max: 40000, passo: 1, inicial: T_SOL, log: true },
    leituras: (T) => [
      comprimento(picoWienNm(T)),
      { rotulo: 'Luminosidade com o raio do Sol', valor: formatar(luminosidadeMesmoRaio(T)), unidade: '× Sol' },
      { rotulo: 'Tipo espectral', valor: tipoEspectral(T) },
    ],
    nota: 'Granulação e campo de estrelas gerados no Blender. Cor de corpo negro pelo ajuste de Tanner Helland.',
    aprofundar: [
      { href: '/aulas/temperatura-pela-cor-da-estrela/', texto: 'Temperatura pela cor da estrela' },
      { href: '/aulas/raio-estelar-por-luz-e-temperatura/', texto: 'Raio estelar por luz e temperatura' },
    ],
  },
  {
    id: 'buraco-negro',
    rotulo: 'Buraco negro',
    titulo: 'O horizonte cresce na proporção da massa',
    texto: [
      'O raio de Schwarzschild, r = 2GM/c², marca a superfície de onde nem a luz escapa. Para uma massa solar ele mede 2,95 km, e dobrar a massa dobra o raio.',
      'O gás que espirala para dentro forma um disco que brilha até cerca de três raios do horizonte, onde fica a última órbita circular estável. A gravidade curva a luz desse disco: a parte de trás aparece por cima e por baixo da sombra, e o lado que gira em nossa direção brilha mais, pelo efeito Doppler relativístico. A sombra mede cerca de 2,6 vezes o raio do horizonte.',
    ],
    controle: {
      rotulo: 'Massa',
      unidade: 'log₁₀ M/M☉',
      min: 0,
      max: 10,
      passo: 0.01,
      inicial: 6.63,
      formato: (v) => formatar(10 ** v) + ' M☉',
    },
    leituras: (lm) => {
      const r = raioSchwarzschildKm(10 ** lm);
      return [
        r > 0.05 * KM_POR_UA
          ? { rotulo: 'Raio do horizonte', valor: formatar(r / KM_POR_UA), unidade: 'au' }
          : { rotulo: 'Raio do horizonte', valor: formatar(r), unidade: 'km' },
        { rotulo: 'Raio da sombra', ...(2.598 * r > 0.05 * KM_POR_UA ? { valor: formatar((2.598 * r) / KM_POR_UA), unidade: 'au' } : { valor: formatar(2.598 * r), unidade: 'km' }) },
        { rotulo: 'Uma volta na última órbita estável', ...duracao((10 ** lm) / 2198) },
        { rotulo: 'Círculo tracejado', valor: `${referenciaHorizonte(10 ** lm).rotulo} (${formatar(referenciaHorizonte(10 ** lm).razao)} × o horizonte)` },
        { rotulo: 'Referência', valor: lm > 9 ? 'M87*: 6,5 × 10⁹ M☉' : lm > 5 ? 'Sagitário A*: 4,3 × 10⁶ M☉' : 'buraco negro estelar' },
      ];
    },
    nota: 'Imagem calculada em tempo real: cada pixel segue um raio de luz na geometria de Schwarzschild (sem rotação do buraco). Disco fino com o perfil de Shakura e Sunyaev e céu de fundo gerados no Blender. Arraste para mudar a inclinação. A aparência é a mesma para qualquer massa; só a escala muda.',
    aprofundar: [
      { href: '/aulas/o-tamanho-do-horizonte/', texto: 'Como a massa define o tamanho do horizonte?' },
      { href: '/aulas/a-ultima-orbita-circular-estavel/', texto: 'A última órbita circular estável' },
      { href: '/laboratorios/buracos-negros/', texto: 'Laboratório de buracos negros' },
    ],
  },
  {
    id: 'galaxias',
    rotulo: 'Galáxias',
    titulo: 'A velocidade das estrelas pesa a galáxia',
    texto: [
      'Numa órbita circular, a gravidade da massa interna fornece a força centrípeta: M = v²r/G. Nas espirais, a velocidade de rotação fica quase constante longe do centro, perto de 220 km/s na Via Láctea, e a massa contida continua crescendo com o raio.',
      'A luz das estrelas não acompanha esse crescimento. A diferença, medida por Vera Rubin e Kent Ford a partir de 1970, é uma das evidências mais antigas de matéria escura nas galáxias.',
      'Na cena, cada estrela gira com essa curva: as de dentro dão mais voltas que as de fora. Os braços não são feitos sempre das mesmas estrelas. São uma onda de densidade que gira mais devagar; as estrelas jovens acendem ao atravessá-la. Escolha um raio para seguir as estrelas daquela órbita.',
    ],
    controle: { rotulo: 'Raio da órbita', unidade: 'kpc', min: 1, max: 25, passo: 0.1, inicial: 8 },
    leituras: (r) => [
      { rotulo: 'Massa dentro da órbita', valor: formatar(massaContida(r, 220)), unidade: 'M☉' },
      { rotulo: 'Uma volta a 220 km/s', valor: formatar((2 * Math.PI * r * KPC_KM) / 220 / MYR_S), unidade: 'milhões de anos' },
    ],
    nota: 'Espiral barrada inspirada em NGC 1300; as posições das estrelas são geradas por um modelo de disco, barra e bojo.',
    aprofundar: [
      { href: '/aulas/pesar-galaxias-com-orbitas/', texto: 'Pesar galáxias com órbitas' },
      { href: '/aulas/um-disco-galactico-em-aneis/', texto: 'Um disco galáctico em anéis' },
      { href: '/laboratorios/rotacao/', texto: 'Laboratório de rotação' },
    ],
  },
  {
    id: 'teia-cosmica',
    rotulo: 'Teia cósmica',
    titulo: 'As galáxias formam filamentos em volta de vazios',
    texto: [
      'Levantamentos de desvio para o vermelho como o SDSS e o DESI mostram que as galáxias não se espalham ao acaso: elas se alinham em filamentos e paredes que se cruzam em aglomerados, em volta de vazios com dezenas de megaparsecs. A estrutura cresceu por gravidade a partir de flutuações pequenas na densidade do Universo jovem.',
      'A região da cena tem 124 Mpc de diâmetro, recortada de uma caixa de 160 Mpc. Escolha um comprimento e compare com o tamanho da nossa galáxia.',
    ],
    controle: { rotulo: 'Comprimento', unidade: 'Mpc', min: 1, max: 124, passo: 1, inicial: 40 },
    leituras: (d) => [
      { rotulo: 'Em anos-luz', valor: formatar(d * MLY_POR_MPC * 1e6) },
      { rotulo: 'Discos da Via Láctea enfileirados', valor: formatar(d / 0.03) },
    ],
    nota: 'Distribuição gerada no Blender pela aproximação de Zel’dovich: um campo gaussiano com o espectro da matéria escura fria desloca 2 milhões de partículas numa caixa de 160 Mpc. Não é um mapa observado.',
    aprofundar: [
      { href: '/aulas/crescimento-de-uma-sobredensidade/', texto: 'Crescimento de uma sobredensidade' },
      { href: '/aulas/tamanho-de-uma-perturbacao/', texto: 'Tamanho de uma perturbação' },
      { href: '/laboratorios/estruturas/', texto: 'Laboratório de estruturas' },
    ],
  },
  {
    id: 'expansao',
    rotulo: 'Expansão',
    titulo: 'O espaço entre as galáxias aumenta',
    texto: [
      'As distâncias entre galáxias afastadas crescem na proporção do fator de escala a(t). As galáxias em si não aumentam, porque a gravidade de cada uma a mantém coesa. Por definição, a vale 1 hoje.',
      'A luz que viaja durante a expansão chega esticada pelo mesmo fator. Emitida quando a valia 0,5, ela chega com o dobro do comprimento de onda, desvio para o vermelho z = 1.',
    ],
    controle: { rotulo: 'Fator de escala', unidade: '', min: 0.3, max: 1, passo: 0.01, inicial: 1 },
    leituras: (a) => [
      { rotulo: 'Desvio para o vermelho da luz emitida', valor: 'z = ' + formatar(redshiftDeEscala(a)) },
      { rotulo: 'Hα emitida em 656 nm chega em', valor: formatar(656.3 / a), unidade: 'nm' },
      { rotulo: 'Separação entre vizinhas', valor: formatar(22 * a), unidade: 'Mpc' },
    ],
    nota: 'Grade de galáxias ilustrativa, 22 Mpc entre vizinhas hoje.',
    aprofundar: [
      { href: '/aulas/ler-a-expansao-em-uma-linha/', texto: 'Ler a expansão em uma linha' },
      { href: '/aulas/inclinacao-do-diagrama-de-hubble/', texto: 'Inclinação do diagrama de Hubble' },
      { href: '/laboratorios/expansao/', texto: 'Laboratório de expansão' },
    ],
  },
  {
    id: 'luz-fossil',
    rotulo: 'Luz fóssil',
    titulo: 'A luz mais antiga chega de todas as direções',
    texto: [
      'Cerca de 380 mil anos depois do início da expansão, o Universo esfriou o bastante para os elétrons se ligarem aos núcleos, e a luz passou a viajar livre. A radiação estava então perto de 3 000 K. Esticada desde z ≈ 1100, ela chega hoje a 2,7255 K, nas micro-ondas. O Planck 2018 estima a idade atual do Universo em cerca de 13,8 bilhões de anos no modelo ΛCDM plano.',
      'A posição do pico depende de como representamos o espectro: hoje, 1,06 mm para a radiância por unidade de comprimento de onda e 160,2 GHz para a radiância por unidade de frequência. As duas densidades espectrais se relacionam pela mudança de variável; por isso os máximos não se convertem simplesmente por λ = c/ν.',
      'As manchas variam a temperatura em poucas partes em cem mil. O tamanho típico delas, cerca de um grau no céu, guarda a geometria e a composição do Universo. A onda embaixo da esfera mostra a luz esticando: volte no tempo e as cristas ficam mais próximas.',
    ],
    controle: {
      rotulo: 'Desvio para o vermelho (z)',
      unidade: '',
      min: 0,
      max: 1100,
      passo: 1,
      inicial: 0,
      formato: (z) => 'z = ' + formatar(Math.round(z)),
    },
    leituras: (z) => [
      { rotulo: 'Temperatura da radiação', valor: z === 0 ? temperaturaCmb(z).toLocaleString('pt-BR', { maximumFractionDigits: 4 }) : formatar(temperaturaCmb(z)), unidade: 'K' },
      { ...comprimento(picoWienNm(temperaturaCmb(z))), rotulo: 'Pico por comprimento de onda (Bλ)' },
      { rotulo: 'Pico por frequência (Bν)', valor: picoWienGHz(temperaturaCmb(z)).toLocaleString('pt-BR', { maximumFractionDigits: 1 }), unidade: 'GHz' },
    ],
    nota: 'Mapa sintético com espectro de potência semelhante ao medido pelo Planck; não é o mapa observado. Temperatura atual: Fixsen (2009), The Temperature of the Cosmic Microwave Background.',
    aprofundar: [
      { href: '/aulas/temperatura-da-luz-fossil/', texto: 'Temperatura da luz fóssil' },
      { href: '/aulas/escalas-angulares-no-ceu/', texto: 'Escalas angulares no céu' },
      { href: '/laboratorios/cmb/', texto: 'Laboratório da radiação cósmica de fundo' },
    ],
  },
];

export { corCorpoNegro };
