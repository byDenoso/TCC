// Texto do guia visual. Nenhuma fórmula, nenhuma notação científica:
// cada parada é uma pergunta, uma frase de abertura, um brinquedo e a ideia que fica.
export type L = [pt: string, en: string];

export type SceneId =
  | 'terra-lua'
  | 'sol'
  | 'luz-do-sol'
  | 'sistema-solar'
  | 'proxima-centauri'
  | 'buraco-negro'
  | 'via-lactea'
  | 'teia-cosmica'
  | 'expansao'
  | 'luz-fossil'
  | 'como-medimos';

export type Act = { id: string; name: L };

export const acts: Act[] = [
  { id: 'perto', name: ['Perto de casa', 'Close to home'] },
  { id: 'estrelas', name: ['Entre as estrelas', 'Among the stars'] },
  { id: 'universo', name: ['O Universo inteiro', 'The whole Universe'] },
  { id: 'saber', name: ['Como sabemos', 'How we know'] },
];

export type Scene = {
  id: SceneId;
  /** âncoras antigas do museu que caem nesta parada */
  aliases: string[];
  act: string;
  short: L;
  question: L;
  lead: L;
  takeaway: L;
  credit?: { text: L; href?: string };
};

export const scenes: Scene[] = [
  {
    id: 'terra-lua',
    aliases: ['voce', 'humano', 'escala-humana', 'cidade', 'terra', 'luz', 'lua'],
    act: 'perto',
    short: ['Terra e Lua', 'Earth and Moon'],
    question: ['Quanto espaço existe entre a Terra e a Lua?', 'How much room is there between Earth and the Moon?'],
    lead: [
      'Nos livros, a Lua aparece logo ao lado da Terra. Aqui as duas estão no tamanho e na distância certos, com a Lua no ponto mais afastado da sua órbita.',
      'Textbooks draw the Moon right next to Earth. Here both have the right size and the right separation, with the Moon at the farthest point of its orbit.',
    ],
    takeaway: [
      'Todos os outros planetas do Sistema Solar cabem nesse vão, lado a lado. Até Júpiter e Saturno.',
      'Every other planet in the Solar System fits into that gap, side by side. Jupiter and Saturn included.',
    ],
    credit: { text: ['Retratos dos planetas: Cosmos do Zero, com mapas NASA/JPL-Caltech e USGS', 'Planet portraits: Cosmos do Zero, from NASA/JPL-Caltech and USGS maps'] },
  },
  {
    id: 'sol',
    aliases: ['estrelas', 'saturno'],
    act: 'perto',
    short: ['Sol', 'Sun'],
    question: ['Do tamanho de quê é a Terra perto do Sol?', 'How big is Earth next to the Sun?'],
    lead: [
      'Esta é uma fotografia real do Sol. As manchinhas escuras são regiões um pouco mais frias da superfície. Arraste a Terra para cima delas.',
      'This is a real photograph of the Sun. The small dark spots are slightly cooler patches of its surface. Drag Earth onto them.',
    ],
    takeaway: [
      'A Terra inteira tem mais ou menos o tamanho de uma mancha solar. Uma fila de Terras mal atravessa o disco do Sol.',
      'All of Earth is roughly the size of a sunspot. A whole row of Earths barely crosses the Sun’s disc.',
    ],
    credit: {
      text: ['ESA & NASA/Solar Orbiter/PHI Team · CC BY-SA 3.0 IGO', 'ESA & NASA/Solar Orbiter/PHI Team · CC BY-SA 3.0 IGO'],
      href: 'https://www.esa.int/media/phi-s-view-of-the-sun-in-visible-light',
    },
  },
  {
    id: 'luz-do-sol',
    aliases: [],
    act: 'perto',
    short: ['Luz do Sol', 'Sunlight'],
    question: ['Se o Sol apagasse agora, quando você perceberia?', 'If the Sun went out right now, when would you notice?'],
    lead: [
      'A luz é a coisa mais rápida que existe, e mesmo assim leva um tempinho para atravessar o espaço entre o Sol e a Terra.',
      'Light is the fastest thing there is, and it still needs a little while to cross the space between the Sun and Earth.',
    ],
    takeaway: [
      'O céu continuaria claro pelo tempo de passar um café. Você sempre vê o Sol como ele era alguns minutos atrás.',
      'The sky would stay bright for about as long as it takes to brew a coffee. You always see the Sun as it was a few minutes ago.',
    ],
  },
  {
    id: 'sistema-solar',
    aliases: ['ano-luz'],
    act: 'perto',
    short: ['Sistema Solar', 'Solar System'],
    question: ['Como é viajar montado num raio de luz?', 'What is it like to ride a beam of light?'],
    lead: [
      'Saia do Sol na velocidade da luz e atravesse o Sistema Solar com as distâncias de verdade. Os planetas são tão pequenos que marcamos o lugar de cada um.',
      'Leave the Sun at the speed of light and cross the Solar System at its true distances. The planets are so small that we mark where each one is.',
    ],
    takeaway: [
      'Quase tudo no Sistema Solar é espaço vazio. Mesmo a luz leva uma tarde inteira para chegar ao último planeta.',
      'The Solar System is almost entirely empty space. Even light needs a whole afternoon to reach the last planet.',
    ],
  },
  {
    id: 'proxima-centauri',
    aliases: ['proxima'],
    act: 'estrelas',
    short: ['Estrela vizinha', 'Nearest star'],
    question: ['Onde fica a estrela mais próxima?', 'Where is the nearest star?'],
    lead: [
      'Encolha o Sistema Solar inteiro, com todas as órbitas, até ele caber numa moeda. Agora procure a próxima estrela.',
      'Shrink the whole Solar System, every orbit included, until it fits on a coin. Now look for the next star.',
    ],
    takeaway: [
      'Se a moeda estiver num gol, a estrela vizinha fica logo depois do outro gol. Entre uma estrela e outra, só há vazio.',
      'Put the coin in one goal and the neighbouring star sits just past the other goal. Between one star and the next there is only emptiness.',
    ],
  },
  {
    id: 'buraco-negro',
    aliases: ['sagitario-a'],
    act: 'estrelas',
    short: ['Buraco negro', 'Black hole'],
    question: ['O que um buraco negro faz com a luz?', 'What does a black hole do to light?'],
    lead: [
      'Mire a lanterna. Os raios que passam longe quase não sentem nada. Os que passam perto fazem curva, e alguns nunca mais saem.',
      'Aim the torch. Rays that pass far away barely notice anything. Rays that pass close bend, and some never come out.',
    ],
    takeaway: [
      'Um buraco negro entorta o caminho da luz que passa por perto. Quem passa longe segue viagem; quem chega perto demais não encontra caminho de volta.',
      'A black hole bends the path of light that passes nearby. Light that keeps its distance carries on; light that comes too close finds no way back.',
    ],
  },
  {
    id: 'via-lactea',
    aliases: ['ngc-1300', 'galaxias'],
    act: 'estrelas',
    short: ['Via Láctea', 'Milky Way'],
    question: ['Quanto tempo o Sol leva para dar uma volta na galáxia?', 'How long does the Sun take to circle the galaxy?'],
    lead: [
      'Nossa galáxia é parecida com esta da fotografia: uma barra no centro e braços em espiral. O Sol fica a meio caminho da borda. Volte no tempo e acompanhe a viagem dele.',
      'Our galaxy looks much like the one in this photograph: a bar in the middle and spiral arms. The Sun sits about halfway to the edge. Go back in time and follow its journey.',
    ],
    takeaway: [
      'Na última vez que o Sol esteve neste mesmo ponto da galáxia, os primeiros dinossauros estavam surgindo.',
      'The last time the Sun was at this same point in the galaxy, the first dinosaurs were just appearing.',
    ],
    credit: {
      text: ['NGC 1300 · Legacy Surveys / D. Lang (Perimeter Institute)', 'NGC 1300 · Legacy Surveys / D. Lang (Perimeter Institute)'],
      href: 'https://www.legacysurvey.org/viewer?ra=49.9208&dec=-19.4111&layer=ls-dr10&zoom=14',
    },
  },
  {
    id: 'teia-cosmica',
    aliases: ['teia'],
    act: 'universo',
    short: ['Teia cósmica', 'Cosmic web'],
    question: ['Por que as galáxias formam uma teia?', 'Why do galaxies form a web?'],
    lead: [
      'No começo, a matéria estava espalhada quase por igual. Quase. Solte a gravidade e veja o que as pequenas diferenças viram.',
      'In the beginning, matter was spread out almost evenly. Almost. Switch on gravity and watch what the tiny differences become.',
    ],
    takeaway: [
      'Onde havia um pouquinho mais de matéria, a gravidade puxou mais. Surgem paredes, fios e nós, e entre eles ficam grandes vazios. É assim que as galáxias estão arrumadas.',
      'Wherever there was a little more matter, gravity pulled harder. Walls, threads and knots appear, with huge voids between them. That is how galaxies are arranged.',
    ],
  },
  {
    id: 'expansao',
    aliases: ['universo-observavel'],
    act: 'universo',
    short: ['Expansão', 'Expansion'],
    question: ['O Universo está crescendo para onde?', 'Where is the Universe expanding to?'],
    lead: [
      'Escolha uma galáxia para ser a sua casa e deixe o tempo passar. Depois escolha outra e repita.',
      'Pick a galaxy to be your home and let time run. Then pick another one and do it again.',
    ],
    takeaway: [
      'De qualquer galáxia, todas as outras parecem se afastar, e as mais distantes se afastam mais depressa. Qualquer galáxia vê a mesma coisa, porque o espaço entre todas estica por igual. A luz que viaja por ele estica junto e fica mais vermelha.',
      'From any galaxy, all the others seem to move away, and the farthest ones recede fastest. Every galaxy sees the same thing, because the space between all of them stretches evenly. Light travelling through it stretches too and turns redder.',
    ],
  },
  {
    id: 'luz-fossil',
    aliases: ['cmb', 'horizonte'],
    act: 'universo',
    short: ['Luz fóssil', 'Fossil light'],
    question: ['Até onde dá para enxergar?', 'How far can we see?'],
    lead: [
      'Olhar longe é olhar para o passado, porque a luz demora a chegar. Afaste o olhar e veja o Universo cada vez mais jovem.',
      'Looking far away means looking into the past, because light takes time to arrive. Look further and see an ever younger Universe.',
    ],
    takeaway: [
      'No limite, encontramos o brilho de quando o Universo inteiro era um gás quente e luminoso. Essa luz fóssil vem de todas as direções, e não dá para enxergar além dela.',
      'At the limit we find the glow from when the whole Universe was a hot, shining gas. That fossil light comes from every direction, and we cannot see past it.',
    ],
    credit: {
      text: ['Mapa da luz fóssil: ESA/Planck Collaboration', 'Fossil-light map: ESA/Planck Collaboration'],
      href: 'https://www.esa.int/media/planck-s-view-of-the-cosmic-microwave-background-en-213137',
    },
  },
  {
    id: 'como-medimos',
    aliases: ['medidas', 'como-sabemos', 'proton', 'atomo', 'celula'],
    act: 'saber',
    short: ['Medir distâncias', 'Measuring distances'],
    question: ['Como medir a distância de algo que não dá para alcançar?', 'How do you measure the distance to something you cannot reach?'],
    lead: [
      'Algumas estrelas explodem sempre com o mesmo brilho, como lâmpadas da mesma marca. Afaste a lâmpada da esquerda até ela parecer tão fraca quanto a da direita.',
      'Some stars always explode with the same brightness, like light bulbs of the same brand. Move the left bulb away until it looks as faint as the one on the right.',
    ],
    takeaway: [
      'Se você sabe o brilho verdadeiro de uma lâmpada, o quanto ela parece fraca diz o quanto ela está longe. Os astrônomos fazem isso com estrelas que explodem em galáxias distantes.',
      'If you know how bright a bulb really is, how faint it looks tells you how far away it is. Astronomers do exactly this with exploding stars in distant galaxies.',
    ],
  },
];

export const ui = {
  title: ['Cosmos do Zero · O Universo sem fórmulas', 'Cosmos do Zero · The Universe without formulas'] as L,
  description: [
    'Um guia visual e interativo do Universo para quem nunca estudou física. Toque, arraste e veja.',
    'A visual, interactive guide to the Universe for people who never studied physics. Tap, drag and see.',
  ] as L,
  kicker: ['Guia visual', 'Visual guide'] as L,
  heroTitle: ['O Universo, sem fórmulas', 'The Universe, without formulas'] as L,
  heroLead: [
    'Onze brinquedos para sentir o tamanho das coisas, da Lua até a luz mais antiga que existe. Nenhuma conta: basta tocar, arrastar e olhar.',
    'Eleven toys for getting a feel for the size of things, from the Moon to the oldest light there is. No maths: just tap, drag and look.',
  ] as L,
  start: ['Começar pela Lua', 'Start with the Moon'] as L,
  idea: ['A ideia', 'The idea'] as L,
  next: ['Próxima parada', 'Next stop'] as L,
  skip: ['Pular para o conteúdo', 'Skip to content'] as L,
  endTitle: ['E agora?', 'What next?'] as L,
  endLead: [
    'Você atravessou o Universo sem fazer uma única conta. Se quiser ver de onde vêm essas ideias, a escola mostra as medidas e as contas por trás de cada uma.',
    'You crossed the Universe without doing a single calculation. If you want to see where these ideas come from, the school shows the measurements and the maths behind each one.',
  ] as L,
  endSchool: ['Abrir a escola (com matemática)', 'Open the school (with maths, PT)'] as L,
  endAgain: ['Recomeçar a viagem', 'Start again'] as L,
  endSources: ['Fontes e créditos das imagens', 'Image sources and credits (PT)'] as L,
};
