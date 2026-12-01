type Bilingual = [pt: string, en: string];

export interface Stop {
  id: string;
  meters: number;
  name: Bilingual;
  title: Bilingual;
  story: Bilingual;
  measure: Bilingual;
  subject: Bilingual;
  source: string;
  credit: Bilingual;
  image?: string;
}

const mpc = 3.08567758149e22;
const au = 149597870700;
const lightYear = 9460730472580800;

export const stops: Stop[] = [
  {
    id: 'proton',
    meters: 1e-15,
    name: ['Próton', 'Proton'],
    title: ['Dentro do núcleo', 'Inside the nucleus'],
    story: [
      'Um femtômetro cabe um milhão de bilhões de vezes em um metro. Nessa escala, experimentos medem como a carga elétrica se distribui dentro de um próton. Seu raio de carga é de aproximadamente 0,841 femtômetro.',
      'A million billion femtometres fit in one metre. At this scale, experiments measure how electric charge spreads inside a proton. Its charge radius is about 0.841 femtometres.',
    ],
    measure: ['1 femtômetro', '1 femtometre'],
    subject: ['Escala nuclear', 'Nuclear length scale'],
    source: 'https://physics.nist.gov/cgi-bin/cuu/Value?rp',
    credit: ['Diagrama esquemático da escala nuclear', 'Schematic illustration of nuclear scale'],
  },
  {
    id: 'atomo',
    meters: 5.29177e-11,
    name: ['Átomo', 'Atom'],
    title: ['A nuvem eletrônica', 'The electron cloud'],
    story: [
      'No hidrogênio em seu estado de menor energia, o elétron tem maior probabilidade de ser encontrado numa casca a esta distância do núcleo. A nuvem eletrônica também se estende além dela.',
      'In hydrogen’s lowest-energy state, the most likely distance from the electron to the nucleus is about one Bohr radius. The electron cloud also extends beyond it.',
    ],
    measure: ['52,9 picômetros', '52.9 picometres'],
    subject: ['Raio de Bohr', 'Bohr radius'],
    source: 'https://doi.org/10.1351/goldbook.B00693',
    credit: ['Modelo ilustrativo da nuvem eletrônica', 'Schematic electron cloud'],
  },
  {
    id: 'celula',
    meters: 7.2e-6,
    name: ['Célula', 'Cell'],
    title: ['Uma gota de sangue', 'A drop of blood'],
    story: [
      'Vista ao microscópio, uma hemácia humana parece um disco com o centro afundado dos dois lados. Seriam necessárias cerca de 140 hemácias alinhadas lado a lado para cobrir um milímetro.',
      'Under a microscope, a human red blood cell looks like a disc indented on both sides. About 140 of these cells lined up side by side would span a millimetre.',
    ],
    measure: ['≈ 7,2 micrômetros', '≈ 7.2 micrometres'],
    subject: ['Diâmetro de uma hemácia', 'Red blood cell diameter'],
    source: 'https://cdn.who.int/media/docs/default-source/blood-transfusion-safety/guidelines-and-principles-for-safe-blood-transfusion-practice-module-3-.pdf#page=20',
    credit: ['Ilustração esquemática de uma hemácia', 'Schematic red blood cell'],
  },
  {
    id: 'humano',
    meters: 1,
    name: ['Escala humana', 'Human scale'],
    title: ['Um metro de luz', 'A metre of light'],
    story: [
      'Imagine uma régua de um metro diante de você. A luz no vácuo vai de uma ponta à outra em apenas 3,34 bilionésimos de segundo. É assim que ligamos a unidade de comprimento a um relógio.',
      'Imagine a one-metre ruler in front of you. In a vacuum, light travels from one end to the other in just 3.34 billionths of a second. This connects our unit of length to a clock.',
    ],
    measure: ['1 metro', '1 metre'],
    subject: ['Comprimento da régua', 'Length of the ruler'],
    source: 'https://www.bipm.org/en/si-base-units/metre',
    credit: ['Diagrama de escala', 'Scale diagram'],
  },
  {
    id: 'saturno',
    meters: 273560000,
    name: ['Saturno', 'Saturn'],
    title: ['Os anéis de Saturno', 'The rings of Saturn'],
    story: [
      'Os pontos de gelo que formam os anéis seguem suas próprias órbitas. Na borda externa do anel A, o diâmetro chega a 274 mil quilômetros. Visto de perfil, esse disco vasto se reduz a um traço.',
      'The chunks of ice that make up the rings each follow their own orbit. At the outer edge of the A ring the diameter reaches 274,000 kilometres. Seen edge-on, this vast disc shrinks to a line.',
    ],
    measure: ['≈ 274 mil km', '≈ 274,000 km'],
    subject: ['Diâmetro externo do anel A', 'Outer diameter of the A ring'],
    source: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/satringfact.html',
    credit: ['Modelo em Blender com mapa da NASA/JPL-Caltech', 'Blender model with a NASA/JPL-Caltech map'],
    image: '/viagem/saturno-1200.webp',
  },
  {
    id: 'luz',
    meters: 384400000,
    name: ['Terra e Lua', 'Earth and Moon'],
    title: ['Um segundo até a Lua', 'A second to the Moon'],
    story: [
      'A luz leva 1,28 segundo para percorrer a distância média entre a Terra e a Lua. Ao medir o tempo de ida e volta de um pulso de laser refletido na Lua, astrônomos acompanham sua órbita.',
      'Light takes 1.28 seconds to cross the average Earth–Moon distance. By timing a laser pulse reflected back from the Moon, astronomers track the Moon’s orbit.',
    ],
    measure: ['384.400 km', '384,400 km'],
    subject: ['Distância média entre os centros', 'Mean centre-to-centre distance'],
    source: 'https://science.nasa.gov/moon/by-the-numbers/',
    credit: ['Modelo em Blender com mapas da NASA e LROC', 'Blender model with NASA and LROC maps'],
    image: '/viagem/luz-1200.webp',
  },
  {
    id: 'estrelas',
    meters: 1.3914e9,
    name: ['Estrelas', 'Stars'],
    title: ['A nossa estrela', 'Our star'],
    story: [
      'A luz do Sol leva cerca de 4,6 segundos para percorrer uma distância igual ao seu diâmetro. Sua superfície luminosa tem temperatura efetiva de 5.772 K. A cor da luz ajuda a medir a temperatura de outras estrelas.',
      'Light takes about 4.6 seconds to cover a distance equal to the Sun’s diameter. Its luminous surface has an effective temperature of 5,772 K. Starlight colour helps us estimate other stars’ temperatures.',
    ],
    measure: ['1,39 milhão de km', '1.39 million km'],
    subject: ['Diâmetro solar nominal', 'Nominal solar diameter'],
    source: 'https://www.iau.org/static/resolutions/IAU2015_English.pdf#page=7',
    credit: ['Superfície estelar em Blender. No modo 3D, o halo projeta uma camada emissora idealizada', 'Blender stellar surface. In 3D, the halo projects an idealized emitting shell'],
    image: '/viagem/estrelas-1200.webp',
  },
  {
    id: 'buraco-negro',
    meters: 6.35e10,
    name: ['Buraco negro', 'Black hole'],
    title: ['Luz ao redor da sombra', 'Light around the shadow'],
    story: [
      'O gás quente ao redor de Sagitário A* emite luz que a gravidade desvia. O Event Horizon Telescope mediu um anel brilhante com 51,8 ± 2,3 microssegundos de arco no céu. À distância do centro galáctico, isso corresponde a cerca de 63 milhões de quilômetros.',
      'Hot gas around Sagittarius A* emits light that gravity bends. The Event Horizon Telescope measured a bright ring spanning 51.8 ± 2.3 microarcseconds on the sky. At the distance of the Galactic Centre, that spans about 63 million kilometres.',
    ],
    measure: ['≈ 63 milhões de km', '≈ 63 million km'],
    subject: ['Diâmetro do anel de emissão', 'Diameter of the emission ring'],
    source: 'https://eventhorizontelescope.org/publications/first-sagittarius-event-horizon-telescope-results-iv-variability-morphology-and',
    credit: ['Simulação de um disco ao redor de um buraco negro sem rotação', 'Simulated disc around a non-rotating black hole'],
    image: '/viagem/buraco-negro-1200.webp',
  },
  {
    id: 'sistema-solar',
    meters: 30.07 * au,
    name: ['Sistema Solar', 'Solar System'],
    title: ['A órbita de Netuno', 'Neptune’s orbit'],
    story: [
      'Uma unidade astronômica corresponde a cerca de 150 milhões de quilômetros. Netuno orbita o Sol a aproximadamente 30 dessas unidades. Enquanto ele completa uma volta, a Terra dá cerca de 165.',
      'One astronomical unit is about 150 million kilometres. Neptune orbits the Sun at about 30 of these units. While it completes one orbit, Earth goes around about 165 times.',
    ],
    measure: ['≈ 30 unidades astronômicas', '≈ 30 astronomical units'],
    subject: ['Semieixo maior da órbita', 'Orbital semimajor axis'],
    source: 'https://ssd.jpl.nasa.gov/planets/approx_pos.html',
    credit: ['Modelo em Blender com mapas NASA/JPL-Caltech, Hubble e USGS', 'Blender model with NASA/JPL-Caltech, Hubble and USGS maps'],
    image: '/viagem/sistema-solar-1200.webp',
  },
  {
    id: 'galaxias',
    meters: 110000 * lightYear,
    name: ['Galáxias', 'Galaxies'],
    title: ['Braços de uma espiral', 'Arms of a spiral'],
    story: [
      'Procure a barra de estrelas no centro da espiral. Os braços começam nas suas pontas. Esta ilustração se inspira em NGC 1300, cujo mosaico do Hubble cobre cerca de 110 mil anos-luz de lado a lado.',
      'Look for the bar of stars at the centre of the spiral. The arms begin at its ends. NGC 1300 inspired this illustration. The Hubble mosaic of that galaxy spans about 110,000 light-years.',
    ],
    measure: ['≈ 110 mil anos-luz', '≈ 110,000 light-years'],
    subject: ['Largura do mosaico de referência', 'Width of the reference mosaic'],
    source: 'https://science.nasa.gov/asset/hubble/barred-spiral-galaxy-ngc-1300/',
    credit: ['Espiral ilustrada em Blender, inspirada em NGC 1300', 'Blender illustration inspired by NGC 1300'],
    image: '/viagem/galaxias-1200.webp',
  },
  {
    id: 'teia-cosmica',
    meters: 124 * mpc,
    name: ['Teia cósmica', 'Cosmic web'],
    title: ['Filamentos e vazios', 'Filaments and voids'],
    story: [
      'Siga uma faixa luminosa até o encontro com outra. A gravidade concentra matéria em filamentos e aglomerados, contornando regiões mais vazias. O modelo mostra um recorte de 124 megaparsecs, cerca de 404 milhões de anos-luz.',
      'Follow a bright strand to where it meets another. Gravity draws matter into filaments and clusters around emptier regions. This model shows a region 124 megaparsecs across, about 404 million light-years.',
    ],
    measure: ['124 megaparsecs', '124 megaparsecs'],
    subject: ['Diâmetro comóvel da simulação', 'Comoving diameter of the simulation'],
    source: 'https://doi.org/10.1038/nature13674',
    credit: ['Simulação em Blender pela aproximação de Zel’dovich', 'Blender simulation using the Zel’dovich approximation'],
    image: '/viagem/teia-cosmica-1200.webp',
  },
  {
    id: 'medidas',
    meters: 147.09 * mpc,
    name: ['Como medimos', 'How we measure'],
    title: ['Como medimos o Universo', 'How we measure the Universe'],
    story: [
      'Ondas sonoras do Universo jovem deixaram uma separação preferida entre galáxias. O DESI DR2 mediu essa marca com mais de 14 milhões de galáxias e quasares. Seu tamanho aparente revela a distância quando conhecemos o comprimento da régua.',
      'Sound waves in the young Universe left a preferred spacing between galaxies. DESI DR2 measured the pattern with more than 14 million galaxies and quasars. Its apparent size reveals distance once we know the length of the ruler.',
    ],
    measure: ['147,09 ± 0,26 Mpc', '147.09 ± 0.26 Mpc'],
    subject: ['Régua acústica · Planck, ΛCDM plano', 'Acoustic ruler · Planck, flat ΛCDM'],
    source: 'https://doi.org/10.1103/tr6y-kpc6',
    credit: ['Mapa observacional de David Kirkby / DESI Collaboration', 'Observational map by David Kirkby / DESI Collaboration'],
    image: '/museu/desi.webp',
  },
  {
    id: 'expansao',
    meters: (299792.458 / 67.36) * mpc,
    name: ['Expansão', 'Expansion'],
    title: ['A luz se estica', 'Light stretches'],
    story: [
      'Quando as distâncias entre galáxias que acompanham a expansão dobram, o comprimento de onda da luz em viagem também dobra. A taxa de expansão hoje define uma escala de comprimento: dividindo a velocidade da luz por H₀, obtemos cerca de 4,45 bilhões de parsecs no ajuste do Planck.',
      'When distances between galaxies following the expansion double, the wavelength of light travelling between them doubles too. Today’s expansion rate sets a length scale. Dividing the speed of light by H₀ gives about 4.45 billion parsecs in the Planck fit.',
    ],
    measure: ['≈ 4,45 gigaparsecs', '≈ 4.45 gigaparsecs'],
    subject: ['Distância de Hubble hoje', 'Hubble distance today'],
    source: 'https://doi.org/10.1051/0004-6361/201833910',
    credit: ['Grade ilustrativa de galáxias em expansão', 'Illustrated grid of galaxies in an expanding universe'],
    image: '/viagem/expansao-1200.webp',
  },
  {
    id: 'luz-fossil',
    meters: 4.4e26,
    name: ['Luz fóssil', 'Fossil light'],
    title: ['O horizonte observável', 'The observable horizon'],
    story: [
      'Esta esfera ilustra a luz que começou a viajar livremente quando o Universo tinha cerca de 380 mil anos. A expansão a trouxe às micro-ondas. A matéria que a espalhou está hoje a cerca de 45 bilhões de anos-luz. O horizonte observável fica um pouco além, a cerca de 46 bilhões de anos-luz.',
      'This sphere illustrates light that began travelling freely when the Universe was about 380,000 years old. Expansion stretched it into microwaves. The matter that scattered it is now about 45 billion light-years away. The observable horizon lies a little farther, about 46 billion light-years away.',
    ],
    measure: ['≈ 46 bilhões de anos-luz', '≈ 46 billion light-years'],
    subject: ['Raio atual do Universo observável', 'Present radius of the observable Universe'],
    source: 'https://arxiv.org/abs/astro-ph/0310571',
    credit: ['Mapa simulado de flutuações de temperatura', 'Simulated map of temperature fluctuations'],
    image: '/viagem/luz-fossil-1200.webp',
  },
];
