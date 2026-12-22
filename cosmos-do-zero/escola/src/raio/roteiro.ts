// O Último Raio: o filme se passa nos oito minutos entre o Sol se apagar e a Terra perceber.
// Cada cena é uma lista de planos. A fala usa as gravações das aulas; a cartela é só texto.
export type Option = { label: string; to: string; again: string };
export type Beat = {
  key: string;
  // Gravação e trecho. O texto é a legenda do que se ouve.
  say?: [string, number];
  text?: string;
  ms?: number;
  // O filme espera a mão de quem assiste.
  gate?: 'hold' | 'drag' | 'choose';
  prompt?: string;
  // Quanto tempo segurar, ou de onde parte o arrasto.
  need?: number;
  from?: number;
  axis?: 'x' | 'y';
  options?: Option[];
};
export type Scene = {
  id: string;
  title: string;
  world: World;
  // Segundos que faltam para a última luz chegar, no começo e no fim da cena.
  clock?: [number, number];
  mood: Mood;
  lesson?: number;
  beats: Beat[];
  next?: string;
};
export type World =
  | 'terra'
  | 'sol'
  | 'voo'
  | 'eclipse'
  | 'saturno'
  | 'estrela'
  | 'buraco'
  | 'lente'
  | 'tempo'
  | 'volta';
export type Mood = 'casa' | 'vazio' | 'voo' | 'fundo' | 'peso' | 'origem' | 'silencio';

// Luz do Sol até a Terra: 149,6 milhões de km a 299.792 km/s.
export const delay = 499;

export const scenes: Scene[] = [
  {
    id: 'janela',
    title: 'A luz na janela',
    world: 'terra',
    mood: 'casa',
    lesson: 9,
    beats: [
      { key: 'amanhecer', text: 'Olhe esta luz.', ms: 3400 },
      { key: 'idade', text: 'Ela saiu do Sol há oito minutos.', ms: 4000 },
      { key: 'apagar', gate: 'hold', prompt: 'Segure para apagar o Sol', need: 2200 },
    ],
    next: 'apagado',
  },
  {
    id: 'apagado',
    title: 'O Sol se apaga',
    world: 'sol',
    mood: 'vazio',
    lesson: 9,
    clock: [499, 489],
    beats: [
      { key: 'apaga', say: ['9', 0], text: 'Imagine que o Sol parou de emitir luz.' },
      { key: 'casca', say: ['9', 1], text: 'A última luz já está a caminho.' },
    ],
    next: 'dia',
  },
  {
    id: 'dia',
    title: 'Ainda é dia',
    world: 'terra',
    mood: 'casa',
    lesson: 9,
    clock: [489, 475],
    beats: [
      { key: 'dia', say: ['9', 2], text: 'Aqui ainda é dia.' },
      { key: 'dia2', say: ['9', 3], text: 'Só depois de pouco mais de oito minutos o céu escureceria.' },
      { key: 'dia3', text: 'Você tem esse tempo para ir atrás do último raio.', ms: 4200 },
    ],
    next: 'voo',
  },
  {
    id: 'voo',
    title: 'Quase à velocidade da luz',
    world: 'voo',
    mood: 'voo',
    lesson: 20,
    clock: [475, 415],
    beats: [
      { key: 'parado', gate: 'hold', prompt: 'Segure para acelerar', need: 5200 },
      { key: 'junta', say: ['20', 2], text: 'O céu parece se juntar à sua frente.' },
      { key: 'cores', say: ['20', 3], text: 'As cores também mudam. Aqui exageramos o efeito para você ver.' },
      {
        key: 'freia',
        text: 'A última luz do Sol partiu para todos os lados.',
        ms: 3800,
      },
      {
        key: 'escolha',
        gate: 'choose',
        prompt: 'Qual raio você segue?',
        options: [
          { label: 'O que vai até a Lua', to: 'lua', again: 'Seguir o raio até a Lua' },
          { label: 'O que vai até Saturno', to: 'saturno', again: 'Seguir o raio até Saturno' },
        ],
      },
    ],
  },
  {
    id: 'lua',
    title: 'A Lua na frente do Sol',
    world: 'eclipse',
    mood: 'casa',
    lesson: 75,
    clock: [415, 345],
    beats: [
      { key: 'separados', say: ['75', 0], text: 'Como a Lua cobre o Sol inteiro?' },
      { key: 'arrasta', gate: 'drag', prompt: 'Arraste a Lua até esconder o Sol', from: 0 },
      {
        key: 'total',
        say: ['75', 1],
        text: 'Um objeto pequeno e próximo pode ocupar tanto céu quanto um gigante distante.',
      },
      { key: 'coroa', text: 'O Sol é cerca de 400 vezes mais largo. E está cerca de 400 vezes mais longe.', ms: 6200 },
    ],
    next: 'estrela',
  },
  {
    id: 'saturno',
    title: 'Saturno ainda no claro',
    world: 'saturno',
    mood: 'fundo',
    lesson: 11,
    clock: [415, 345],
    beats: [
      { key: 'chega', say: ['0', 3], text: 'Sistema Solar. Daqui, a Terra já quase sumiu.' },
      { key: 'gira', gate: 'drag', prompt: 'Arraste para dar a volta em Saturno', from: 0 },
      { key: 'aneis', text: 'O último raio leva mais de uma hora para chegar aqui.', ms: 4600 },
      { key: 'claro', text: 'Na Terra já seria noite. Em Saturno, o Sol ainda estaria aceso.', ms: 5200 },
    ],
    next: 'estrela',
  },
  {
    id: 'estrela',
    title: 'Por dentro do Sol',
    world: 'estrela',
    mood: 'fundo',
    lesson: 40,
    clock: [345, 290],
    beats: [
      { key: 'aceso', say: ['40', 0], text: 'O que mantém o Sol aceso?' },
      {
        key: 'nucleo',
        say: ['40', 1],
        text: 'No centro do Sol, núcleos de hidrogênio acabam formando hélio e liberando energia.',
      },
      { key: 'envelhece', text: 'Uma estrela não se apaga de repente. Ela envelhece.', ms: 4400 },
      { key: 'duas', say: ['47', 0], text: 'Escolha a massa com que a estrela nasce.' },
      {
        key: 'massa',
        gate: 'choose',
        prompt: 'Qual estrela você acompanha até o fim?',
        options: [
          { label: 'Uma como o Sol', to: 'mansa', again: 'Ver o fim de uma estrela como o Sol' },
          { label: 'Uma muito maior', to: 'gigante', again: 'Ver o fim de uma estrela gigante' },
        ],
      },
    ],
  },
  {
    id: 'mansa',
    title: 'O fim de uma estrela como o Sol',
    world: 'estrela',
    mood: 'casa',
    lesson: 47,
    clock: [290, 240],
    beats: [
      { key: 'incha', say: ['47-b', 1], text: 'Ela vai inchar e perder suas camadas externas.' },
      { key: 'ana', say: ['47-b', 2], text: 'O núcleo que sobra é uma anã branca.' },
      { key: 'futuro', text: 'É o futuro do nosso Sol, daqui a uns cinco bilhões de anos.', ms: 5000 },
      { key: 'outra', text: 'Com muito mais massa, o fim é outro.', ms: 3800 },
    ],
    next: 'buraco',
  },
  {
    id: 'gigante',
    title: 'O fim de uma gigante',
    world: 'estrela',
    mood: 'peso',
    lesson: 47,
    clock: [290, 240],
    beats: [
      { key: 'gasta', say: ['47', 1], text: 'Uma estrela massiva gasta o combustível muito depressa.' },
      { key: 'cede', gate: 'hold', prompt: 'Segure até o núcleo ceder', need: 2600 },
      {
        key: 'explode',
        say: ['47', 2],
        text: 'Quando o núcleo colapsa, as camadas externas podem explodir.',
      },
      { key: 'resto', text: 'No lugar do núcleo pode sobrar um buraco negro.', ms: 4600 },
    ],
    next: 'buraco',
  },
  {
    id: 'buraco',
    title: 'A luz que deu a volta',
    world: 'buraco',
    mood: 'peso',
    lesson: 50,
    clock: [240, 180],
    beats: [
      { key: 'aproxima', text: 'Daqui de dentro nenhuma luz sai.', ms: 4600 },
      { key: 'inclina', gate: 'drag', prompt: 'Arraste para baixo e veja o disco de lado', from: 0, axis: 'y' },
      { key: 'arco', say: ['50', 0], text: 'Olhe para o arco acima da sombra.' },
      { key: 'atras', say: ['50', 1], text: 'Parte dessa luz saiu de trás do buraco negro.' },
      {
        key: 'curva',
        say: ['50', 2],
        text: 'A gravidade curvou o caminho da luz. Esta aproximação é uma ilustração.',
      },
    ],
    next: 'lente',
  },
  {
    id: 'lente',
    title: 'A galáxia repetida',
    world: 'lente',
    mood: 'fundo',
    lesson: 37,
    clock: [180, 125],
    beats: [
      { key: 'repete', say: ['37', 0], text: 'Essa galáxia parece se repetir.' },
      { key: 'massa', say: ['37', 1], text: 'Uma grande massa no caminho desvia a luz.' },
      { key: 'alinha', gate: 'drag', prompt: 'Arraste até os arcos se juntarem', from: 0 },
      { key: 'anel', text: 'Era uma galáxia só, atrás da outra.', ms: 4600 },
    ],
    next: 'tempo',
  },
  {
    id: 'tempo',
    title: 'De volta ao começo',
    world: 'tempo',
    mood: 'origem',
    lesson: 68,
    clock: [125, 40],
    beats: [
      { key: 'noticia', say: ['116', 0], text: 'Até onde uma notícia poderia ter chegado?' },
      { key: 'idade', say: ['116', 1], text: 'O Universo tem idade finita e a luz precisa de tempo para viajar.' },
      { key: 'olhar', text: 'Quanto mais longe você olha, mais antiga é a luz.', ms: 4200 },
      { key: 'rebobina', gate: 'hold', prompt: 'Segure para voltar no tempo', need: 1500 },
      { key: 'teia', say: ['68', 0], text: 'Rebobine a história. As galáxias formam uma teia.' },
      { key: 'desfaz', say: ['68', 1], text: 'As grandes galáxias se desfazem.' },
      { key: 'primeiras', say: ['68', 2], text: 'Agora somem as primeiras estrelas.' },
      {
        key: 'neblina',
        say: ['68', 3],
        text: 'Antes de o céu ficar transparente, a luz esbarrava em elétrons livres.',
      },
      { key: 'antiga', text: 'Este brilho é a luz mais antiga que conseguimos ver.', ms: 5200 },
    ],
    next: 'volta',
  },
  {
    id: 'volta',
    title: 'A volta para casa',
    world: 'volta',
    mood: 'voo',
    lesson: 1,
    clock: [40, 8],
    beats: [
      { key: 'v0', say: ['119', 0], text: 'Teia cósmica' },
      { key: 'v1', say: ['119', 1], text: 'Grupo Local' },
      { key: 'v2', say: ['119', 2], text: 'Via Láctea' },
      { key: 'v3', say: ['119', 3], text: 'Sistema Solar' },
      { key: 'v4', say: ['119', 4], text: 'Lua' },
      { key: 'v5', say: ['119', 5], text: 'Terra' },
      { key: 'v6', say: ['119', 6], text: 'Você continua no mesmo lugar. Mas agora sabe onde está.' },
    ],
    next: 'chegada',
  },
  {
    id: 'chegada',
    title: 'A última luz chega',
    world: 'terra',
    mood: 'casa',
    lesson: 9,
    clock: [8, 0],
    beats: [{ key: 'resta', text: 'Aproveite. São os últimos segundos de Sol.', ms: 8000 }],
    next: 'noite',
  },
  {
    id: 'noite',
    title: 'Só agora',
    world: 'terra',
    mood: 'silencio',
    lesson: 9,
    clock: [0, 0],
    beats: [
      { key: 'escurece', ms: 4200 },
      { key: 'soube', text: 'O Sol se apagou há oito minutos. Só agora você soube.', ms: 5600 },
      { key: 'acender', gate: 'hold', prompt: 'Segure para acender o Sol', need: 2200 },
      { key: 'salto', text: 'A luz nova já saiu. Vamos pular a espera.', ms: 4200 },
    ],
    next: 'aurora',
  },
  {
    id: 'aurora',
    title: 'Toda luz é antiga',
    world: 'terra',
    mood: 'casa',
    lesson: 9,
    beats: [
      { key: 'nasce', ms: 3600 },
      { key: 'antiga', text: 'Toda luz que você vê é uma notícia antiga.', ms: 6000 },
    ],
  },
];
// De onde a Lua parte no eclipse, em raios do Sol. Em pé ela vem mais de cima.
export const moonStart = (tall: boolean): [number, number] => (tall ? [1.35, 1.75] : [2.15, 0.42]);
export const moonUnit = (tall: boolean) => (tall ? 0.2 : 0.165);
export const byId = new Map(scenes.map((s) => [s.id, s]));
export const opening = 'janela';
// Os dois cruzamentos do filme e os lados que ainda não foram vistos.
export const forks = scenes.flatMap((s) =>
  s.beats.flatMap((b) => (b.options ? [{ scene: s.id, options: b.options }] : [])),
);
export const recordings = [...new Set(scenes.flatMap((s) => s.beats.flatMap((b) => (b.say ? [b.say[0]] : []))))];

// Respiro entre uma fala e a próxima.
export const breath = 420;
export const readingTime = (text = '') => Math.max(2600, 1100 + text.length * 58);
export function span(beat: Beat, cues?: number[], voiced = true) {
  if (beat.gate) return Infinity;
  if (beat.ms) return beat.ms;
  const [, i] = beat.say!;
  const heard = cues ? (cues[i] - (cues[i - 1] ?? 0)) * 1000 : 0;
  // Um nome curto precisa de mais tempo de imagem do que de voz.
  return voiced && heard ? Math.max(heard + breath, 2400) : Math.max(heard, readingTime(beat.text));
}
export function clockAt(scene: Scene, beat: number, p: number) {
  if (!scene.clock) return null;
  const [a, b] = scene.clock;
  return a + ((b - a) * (beat + p)) / scene.beats.length;
}
export const clockText = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds - 1e-6));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
