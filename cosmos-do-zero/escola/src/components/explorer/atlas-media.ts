export type AtlasPoint = {
  name: string;
  x: number;
  y: number;
  detail: string;
};

export const atlasMedia = {
  solar: {
    file: 'saturno.webp',
    kind: 'Retratos modelados e mapas de missão',
    credit: 'Cosmos · mapas NASA/JPL-Caltech e USGS, com fontes por planeta',
    source: 'https://github.com/byDenoso/TCC/blob/cosmos-do-zero/cosmos-do-zero/assets/source/solar-materials/manifest.json',
    invitation: 'Compare o ritmo dos planetas.',
  },
  trappist: {
    file: 'trappist.webp',
    kind: 'Ilustração artística',
    credit: 'NASA/JPL-Caltech',
    source: 'https://science.nasa.gov/exoplanets/trappist1/',
    invitation: 'Veja a assinatura de um trânsito.',
  },
  orion: {
    file: 'orion-visivel.webp',
    kind: 'Fotografias do céu · luz visível e telescópio VISTA',
    credit: 'ESO/J. Emerson/VISTA e R. Gendler. Agradecimento: Cambridge Astronomical Survey Unit · CC BY 4.0 · recorte e alinhamento',
    source: 'https://www.eso.org/public/images/eso1006c/',
    invitation: 'Compare a luz visível e o infravermelho.',
  },
  m31: {
    file: 'm31.webp',
    kind: 'Fotografia do céu · telescópio de 0,9 m de Kitt Peak',
    credit: 'T.A. Rector e B.A. Wolpa/NOIRLab/NSF/AURA · CC BY 4.0 · girada, recortada e com contraste ajustado',
    source: 'https://noirlab.edu/public/images/noao-m31/',
    invitation: 'Do bojo às faixas de poeira.',
  },
  virgo: {
    file: 'virgo.webp',
    kind: 'Mapa observacional · SDSS',
    credit: 'Sloan Digital Sky Survey · composição SkyServer/DR18 · contraste realçado (arcsinh)',
    source: 'https://skyserver.sdss.org/dr18/SkyServerWS/ImgCutout/getjpeg?ra=187.25&dec=10.65&scale=25.2&width=1200&height=900',
    invitation: 'Localize galáxias no aglomerado.',
  },
  teia: {
    file: 'desi.webp',
    kind: 'Mapa observacional · DESI',
    credit: 'David Kirkby / DESI Collaboration',
    source: 'https://data.desi.lbl.gov/doc/',
    invitation: 'Siga filamentos, nós e vazios.',
  },
} as const;

export type AtlasId = keyof typeof atlasMedia;

export const solarPortraits = ['mercurio', 'venus', 'terra', 'marte', 'jupiter', 'saturno', 'urano', 'netuno'];

export const orionPoints: AtlasPoint[] = [
  { name: 'Trapézio', x: 45, y: 56, detail: 'No meio do clarão há um grupo de estrelas jovens e muito quentes. A luz ultravioleta delas acende o gás ao redor.' },
  { name: 'Berço escondido', x: 42.6, y: 20, detail: 'Na luz visível, só se vê uma nuvem marrom. No infravermelho, aparece uma fila de estrelas avermelhadas que ainda estão nascendo dentro dela.' },
  { name: 'Nuvem vizinha (M43)', x: 41, y: 40.5, detail: 'Uma única estrela quente ilumina esta nuvem redonda. Uma faixa escura de poeira a separa do clarão principal.' },
];

export const andromedaPoints: AtlasPoint[] = [
  { name: 'Bojo central', x: 53.5, y: 37, detail: 'A concentração mais luminosa marca o centro da galáxia, onde predominam populações estelares mais antigas.' },
  { name: 'Faixas de poeira', x: 74, y: 14, detail: 'A poeira absorve a luz das estrelas atrás dela e desenha filamentos escuros no disco.' },
  { name: 'Berçários de estrelas', x: 23, y: 82, detail: 'Os pontos cor-de-rosa são nuvens de hidrogênio acesas por estrelas recém-nascidas. Eles marcam os braços da espiral.' },
  { name: 'M32', x: 93, y: 92, detail: 'Esta bolinha é outra galáxia, bem menor, que acompanha Andrômeda.' },
];

export const virgoPoints: AtlasPoint[] = [
  { name: 'M87', x: 44.7, y: 22.3, detail: 'Galáxia elíptica gigante próxima ao centro do aglomerado, a cerca de 54 milhões de anos-luz.' },
  { name: 'M49', x: 47.8, y: 92.1, detail: 'Outra galáxia elíptica gigante, ao sul de M87. Ela domina uma subestrutura do aglomerado de Virgem.' },
  { name: 'Cadeia de Markarian', x: 59.8, y: 14, detail: 'A faixa de galáxias passa por M84 e M86. Sua forma no céu é uma projeção das posições das galáxias.' },
];

export const webPoints: AtlasPoint[] = [
  { name: 'Região densa', x: 66, y: 28, detail: 'Nesta projeção, regiões mais povoadas concentram muitos dos objetos observados.' },
  { name: 'Filamentos', x: 45, y: 42, detail: 'Faixas de galáxias conectam concentrações em escalas maiores que um único aglomerado.' },
  { name: 'Região esparsa', x: 55, y: 73, detail: 'O mapa contém regiões com menos pontos. A densidade aparente também depende do recorte e da seleção do levantamento.' },
];
