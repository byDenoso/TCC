type Bilingual = [pt: string, en: string];

export type ImageNature = 'observation' | 'simulation' | 'diagram' | 'map';

export interface Chapter {
  id: string;
  anchor: string;
  aliases: string[];
  lesson: string;
  nature: ImageNature;
  name: Bilingual;
  title: Bilingual;
  story: Bilingual;
  measure: Bilingual;
  subject: Bilingual;
  comparison: Bilingual;
  source: string;
  credit: Bilingual;
  plate: Bilingual;
  archive?: string;
  licence?: { url: string; name: string };
  description?: Bilingual;
  thumb?: string;
  width?: number;
  height?: number;
  image?: string;
}

export interface Stop extends Chapter {
  meters: number;
}

const mpc = 3.08567758149e22;
const au = 149597870700;
const lightYear = 9460730472580800;
export const saturnRingADiameter = 273560000;

export const micro: Stop[] = [
  {
    id: 'proton',
    anchor: 'proton',
    aliases: [],
    lesson: 'contabilidade-de-carga-dos-quarks',
    nature: 'diagram',
    meters: 1e-15,
    name: ['Próton', 'Proton'],
    title: ['Dentro do núcleo', 'Inside the nucleus'],
    story: [
      'Um femtômetro cabe um milhão de bilhões de vezes em um metro. Nessa escala, experimentos medem como a carga elétrica se distribui dentro de um próton. Seu raio de carga é de aproximadamente 0,841 femtômetro.',
      'A million billion femtometres fit in one metre. At this scale, experiments measure how electric charge spreads inside a proton. Its charge radius is about 0.841 femtometres.',
    ],
    measure: ['1 femtômetro', '1 femtometre'],
    subject: ['Escala nuclear', 'Nuclear length scale'],
    comparison: ['Um milímetro de uma régua contém um trilhão desses intervalos.', 'A single millimetre on a ruler spans a trillion of these intervals.'],
    source: 'https://physics.nist.gov/cgi-bin/cuu/Value?rp',
    plate: ['Diagrama de escala', 'Scale diagram'],
    credit: ['Diagrama esquemático da escala nuclear', 'Schematic illustration of nuclear scale'],
  },
  {
    id: 'atomo',
    anchor: 'atomo',
    aliases: [],
    lesson: 'ondas-confinadas-e-niveis-quanticos',
    nature: 'diagram',
    meters: 5.29177e-11,
    name: ['Átomo', 'Atom'],
    title: ['A nuvem eletrônica', 'The electron cloud'],
    story: [
      'No hidrogênio em seu estado de menor energia, o elétron tem maior probabilidade de ser encontrado numa casca a esta distância do núcleo. A nuvem eletrônica também se estende além dela.',
      'In hydrogen’s lowest-energy state, the most likely distance from the electron to the nucleus is about one Bohr radius. The electron cloud also extends beyond it.',
    ],
    measure: ['52,9 picômetros', '52.9 picometres'],
    subject: ['Raio de Bohr', 'Bohr radius'],
    comparison: [
      'Para cobrir um milímetro, seriam necessários cerca de 19 milhões desses raios.',
      'About 19 million of these radii would fit across a single millimetre.',
    ],
    source: 'https://doi.org/10.1351/goldbook.B00693',
    plate: ['Diagrama de escala', 'Scale diagram'],
    credit: ['Modelo ilustrativo da nuvem eletrônica', 'Schematic electron cloud'],
  },
  {
    id: 'celula',
    anchor: 'celula',
    aliases: [],
    lesson: 'precisao-e-desvio',
    nature: 'diagram',
    meters: 7.2e-6,
    name: ['Célula', 'Cell'],
    title: ['Uma gota de sangue', 'A drop of blood'],
    story: [
      'Vista ao microscópio, uma hemácia humana parece um disco com o centro afundado dos dois lados. Seriam necessárias cerca de 140 hemácias alinhadas lado a lado para cobrir um milímetro.',
      'Under a microscope, a human red blood cell looks like a disc indented on both sides. About 140 of these cells lined up side by side would span a millimetre.',
    ],
    measure: ['≈ 7,2 micrômetros', '≈ 7.2 micrometres'],
    subject: ['Diâmetro de uma hemácia', 'Red blood cell diameter'],
    comparison: [
      'Uma fila de 140 hemácias ocuparia cerca de um milímetro na sua régua.',
      'A line of 140 red blood cells would cover about a millimetre on your ruler.',
    ],
    source: 'https://cdn.who.int/media/docs/default-source/blood-transfusion-safety/guidelines-and-principles-for-safe-blood-transfusion-practice-module-3-.pdf#page=20',
    plate: ['Diagrama de escala', 'Scale diagram'],
    credit: ['Ilustração esquemática de uma hemácia', 'Schematic red blood cell'],
  },
];

export const journey: Stop[] = [
  {
    id: 'humano',
    anchor: 'voce',
    aliases: ['humano', 'escala-humana'],
    lesson: 'altura-pelo-angulo',
    nature: 'diagram',
    meters: 1.7,
    name: ['Você', 'You'],
    title: ['Você está aqui', 'You are here'],
    story: [
      'Imagine uma pessoa de 1,70 m ao seu lado. Essa altura é o ponto de partida da viagem. No vácuo, a luz percorre a distância dos pés à cabeça em 5,7 bilionésimos de segundo.',
      'Imagine a person 1.70 m tall standing beside you. Their height is our starting point. In a vacuum, light covers the distance from their feet to their head in 5.7 billionths of a second.',
    ],
    measure: ['1,70 m', '1.70 m'],
    subject: ['Altura de uma pessoa de referência', 'Height of a reference person'],
    comparison: [
      'Seis pessoas dessa altura, deitadas em fila, alcançariam pouco mais de dez metros.',
      'Six people of this height lying head to toe would span just over ten metres.',
    ],
    source: 'https://www.bipm.org/en/si-base-units/metre',
    plate: ['Diagrama de escala', 'Scale diagram'],
    credit: ['Ilustração da escala humana', 'Human-scale illustration'],
  },
  {
    id: 'cidade',
    anchor: 'cidade',
    aliases: ['cidade-humana', 'city'],
    lesson: 'inclinacao-posicao-tempo',
    nature: 'diagram',
    meters: 10000,
    name: ['Cidade', 'City'],
    title: ['Uma travessia pela cidade', 'Across a city'],
    story: [
      'Imagine dois bairros separados por dez quilômetros em linha reta. No mapa, a régua liga os dois pontos. Pelas ruas, curvas e desvios podem alongar o caminho.',
      'Imagine two neighbourhoods ten kilometres apart in a straight line. On a map, a ruler connects them. Turns and detours along the streets can make the journey longer.',
    ],
    measure: ['10 km', '10 km'],
    subject: ['Distância em linha reta num exemplo urbano', 'Straight-line distance in a city example'],
    comparison: [
      'A cinco quilômetros por hora, você levaria duas horas para caminhar essa distância.',
      'At five kilometres an hour, you would take two hours to walk this distance.',
    ],
    source: 'https://www.bipm.org/en/measurement-units/si-prefixes',
    plate: ['Diagrama de um percurso de referência', 'Reference route diagram'],
    credit: ['Mapa esquemático · Cosmos do Zero', 'Schematic map · Cosmos do Zero'],
    description: [
      'Duas marcas sobre uma malha de ruas delimitam um segmento de dez quilômetros.',
      'Two markers on a street grid mark the ends of a ten-kilometre segment.',
    ],
    image: '/museu/cidade.svg',
    thumb: '/museu/cidade.svg',
  },
  {
    id: 'terra',
    anchor: 'terra',
    aliases: ['earth'],
    lesson: 'peso-e-distancia-ao-centro',
    nature: 'map',
    meters: 12742000,
    name: ['Terra', 'Earth'],
    title: ['O tamanho da Terra', 'The size of Earth'],
    story: [
      'Nosso planeta é ligeiramente achatado nos polos. Uma esfera com o mesmo volume teria um raio de 6.371 quilômetros. Seu diâmetro médio é o dobro desse valor.',
      'Our planet is slightly flattened at the poles. A sphere with the same volume would have a radius of 6,371 kilometres. Its mean diameter is twice that value.',
    ],
    measure: ['12.742 km', '12,742 km'],
    subject: ['Diâmetro médio da Terra', 'Mean diameter of Earth'],
    comparison: [
      'Se a Terra fosse um globo de mesa de 20 centímetros, a Lua ficaria a cerca de seis metros do centro dele.',
      'If Earth were a tabletop globe 20 centimetres wide, the Moon would be about six metres from its centre.',
    ],
    source: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html',
    plate: ['Globo renderizado com mapa de satélite', 'Rendered globe with satellite map'],
    credit: ['Mapa NASA Blue Marble · renderização Cosmos do Zero', 'NASA Blue Marble map · rendered by Cosmos do Zero'],
    archive: 'https://neo.gsfc.nasa.gov/view.php?datasetId=BlueMarbleNG',
    description: [
      'Retrato da Terra construído em Blender sobre o mapa da superfície terrestre da NASA.',
      'Earth rendered in Blender using NASA’s global surface map.',
    ],
    image: '/atlas/terra.webp',
    thumb: '/atlas/terra.webp',
  },
  {
    id: 'saturno',
    anchor: 'saturno',
    aliases: [],
    lesson: 'massa-dentro-da-orbita',
    nature: 'observation',
    meters: saturnRingADiameter,
    name: ['Saturno', 'Saturn'],
    title: ['Os anéis de Saturno', 'The rings of Saturn'],
    story: [
      'Os pontos de gelo que formam os anéis seguem suas próprias órbitas. Na borda externa do anel A, o diâmetro chega a 274 mil quilômetros. Visto de perfil, esse disco vasto se reduz a um traço.',
      'The chunks of ice that make up the rings each follow their own orbit. At the outer edge of the A ring the diameter reaches 274,000 kilometres. Seen edge-on, this vast disc shrinks to a line.',
    ],
    measure: ['≈ 274 mil km', '≈ 274,000 km'],
    subject: ['Diâmetro externo do anel A', 'Outer diameter of the A ring'],
    comparison: [
      'Cabem 21 Terras inteiras, lado a lado, de uma borda à outra do anel A.',
      'Twenty-one whole Earths would fit side by side across Saturn’s A ring.',
    ],
    source: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/satringfact.html',
    plate: ['Mosaico em cor natural aproximada', 'Approximate natural-colour mosaic'],
    credit: ['Cassini · NASA/JPL-Caltech/Space Science Institute', 'Cassini · NASA/JPL-Caltech/Space Science Institute'],
    description: ['Uma sombra atravessa os anéis de Saturno no mosaico que a Cassini registrou em 25 de abril de 2016.', 'A shadow crosses Saturn’s rings in this Cassini mosaic recorded on 25 April 2016.'],
    archive: 'https://science.nasa.gov/resource/saturn-approaching-northern-summer-2/',
    width: 1536,
    height: 803,
    image: '/museu/fotografias/saturno.webp',
    thumb: '/museu/fotografias/saturno-thumb.webp',
  },
  {
    id: 'luz',
    anchor: 'terra-lua',
    aliases: ['luz', 'terra-e-lua', 'lua'],
    lesson: 'o-relogio-de-luz-do-sistema-solar',
    nature: 'observation',
    meters: 384400000,
    name: ['Terra e Lua', 'Earth and Moon'],
    title: ['Um segundo até a Lua', 'A second to the Moon'],
    story: [
      'A luz leva 1,28 segundo para percorrer a distância média entre a Terra e a Lua. Ao medir o tempo de ida e volta de um pulso de laser refletido na Lua, astrônomos acompanham sua órbita.',
      'Light takes 1.28 seconds to cross the average Earth–Moon distance. By timing a laser pulse reflected back from the Moon, astronomers track the Moon’s orbit.',
    ],
    measure: ['384.400 km', '384,400 km'],
    subject: ['Distância média entre os centros', 'Mean centre-to-centre distance'],
    comparison: [
      'Imagine 30 globos terrestres encostados. A fila quase alcança a distância média da Terra à Lua.',
      'Line up 30 Earth globes edge to edge. The row nearly spans the average Earth–Moon distance.',
    ],
    source: 'https://science.nasa.gov/moon/by-the-numbers/',
    plate: ['Fotografia em luz visível', 'Visible-light photograph'],
    credit: ['DSCOVR/EPIC · NASA/NOAA', 'DSCOVR/EPIC · NASA/NOAA'],
    description: ['A Lua passa em frente à Terra e cobre parte do disco no registro do EPIC de 16 de julho de 2015.', 'The Moon passes in front of Earth, covering part of its disc in this EPIC image from 16 July 2015.'],
    archive: 'https://epic.gsfc.nasa.gov/galleries/2015/lunar_transit',
    width: 1536,
    height: 1536,
    image: '/museu/fotografias/luz.webp',
    thumb: '/museu/fotografias/luz-thumb.webp',
  },
  {
    id: 'estrelas',
    anchor: 'sol',
    aliases: ['estrelas'],
    lesson: 'raio-estelar-por-luz-e-temperatura',
    nature: 'observation',
    meters: 1.3914e9,
    name: ['Sol', 'Sun'],
    title: ['A nossa estrela', 'Our star'],
    story: [
      'A luz do Sol leva cerca de 4,6 segundos para percorrer uma distância igual ao seu diâmetro. Sua superfície luminosa tem temperatura efetiva de 5.772 K. A cor da luz ajuda a medir a temperatura de outras estrelas.',
      'Light takes about 4.6 seconds to cover a distance equal to the Sun’s diameter. Its luminous surface has an effective temperature of 5,772 K. Starlight colour helps us estimate other stars’ temperatures.',
    ],
    measure: ['1,39 milhão de km', '1.39 million km'],
    subject: ['Diâmetro solar nominal', 'Nominal solar diameter'],
    comparison: [
      'Seriam necessárias cerca de 109 Terras em fila para atravessar o disco do Sol.',
      'It would take about 109 Earths in a row to span the Sun’s disc.',
    ],
    source: 'https://www.iau.org/static/resolutions/IAU2015_English.pdf#page=7',
    plate: ['Mosaico em luz visível · 617 nm', 'Visible-light mosaic · 617 nm'],
    credit: ['ESA & NASA/Solar Orbiter/PHI Team · Processamento por membros da equipe PHI no MPS', 'ESA & NASA/Solar Orbiter/PHI Team · Image processing by PHI Team members at MPS'],
    licence: { url: 'https://creativecommons.org/licenses/by-sa/3.0/igo/', name: 'CC BY-SA 3.0 IGO' },
    description: ['Manchas escuras atravessam a fotosfera no mosaico do Solar Orbiter. A paleta representa uma faixa estreita de luz vermelha.', 'Dark sunspots mark the photosphere in this Solar Orbiter mosaic. Its palette represents a narrow band of red light.'],
    archive: 'https://www.esa.int/media/phi-s-view-of-the-sun-in-visible-light',
    width: 1536,
    height: 1536,
    image: '/museu/fotografias/estrelas.webp',
    thumb: '/museu/fotografias/estrelas-thumb.webp',
  },
  {
    id: 'buraco-negro',
    anchor: 'buraco-negro',
    aliases: ['sagitario-a'],
    lesson: 'a-ultima-orbita-circular-estavel',
    nature: 'simulation',
    meters: 6.35e10,
    name: ['Buraco negro', 'Black hole'],
    title: ['Luz ao redor da sombra', 'Light around the shadow'],
    story: [
      'O gás quente ao redor de Sagitário A* emite luz que a gravidade desvia. O Event Horizon Telescope mediu um anel brilhante com 51,8 ± 2,3 microssegundos de arco no céu. À distância do centro galáctico, isso corresponde a cerca de 63 milhões de quilômetros.',
      'Hot gas around Sagittarius A* emits light that gravity bends. The Event Horizon Telescope measured a bright ring spanning 51.8 ± 2.3 microarcseconds on the sky. At the distance of the Galactic Centre, that spans about 63 million kilometres.',
    ],
    measure: ['≈ 63 milhões de km', '≈ 63 million km'],
    subject: ['Diâmetro do anel de emissão', 'Diameter of the emission ring'],
    comparison: [
      'Se a Terra tivesse um centímetro de diâmetro, o anel brilhante teria cerca de 50 metros de largura de borda a borda.',
      'If Earth were one centimetre wide, the bright ring would measure about 50 metres from edge to edge.',
    ],
    source: 'https://eventhorizontelescope.org/publications/first-sagittarius-event-horizon-telescope-results-iv-variability-morphology-and',
    plate: ['Simulação de trajetórias da luz', 'Simulated light paths'],
    credit: ['Simulação de um disco ao redor de um buraco negro sem rotação', 'Simulated disc around a non-rotating black hole'],
    image: '/viagem/buraco-negro-1200.webp',
  },
  {
    id: 'sistema-solar',
    anchor: 'sistema-solar',
    aliases: ['netuno'],
    lesson: 'o-periodo-revela-a-orbita',
    nature: 'observation',
    meters: 30.07 * au,
    name: ['Sistema Solar', 'Solar System'],
    title: ['A órbita de Netuno', 'Neptune’s orbit'],
    story: [
      'Uma unidade astronômica corresponde a cerca de 150 milhões de quilômetros. Netuno orbita o Sol a aproximadamente 30 dessas unidades. Enquanto ele completa uma volta, a Terra dá cerca de 165.',
      'One astronomical unit is about 150 million kilometres. Neptune orbits the Sun at about 30 of these units. While it completes one orbit, Earth goes around about 165 times.',
    ],
    measure: ['≈ 30 unidades astronômicas', '≈ 30 astronomical units'],
    subject: ['Semieixo maior da órbita', 'Orbital semimajor axis'],
    comparison: [
      'Se a distância média da Terra ao Sol fosse um passo de um metro, Netuno ficaria a cerca de 30 metros do Sol.',
      'If Earth’s average distance from the Sun were one metre-long stride, Neptune would be about 30 metres from the Sun.',
    ],
    source: 'https://ssd.jpl.nasa.gov/planets/approx_pos.html',
    plate: ['Reconstrução da cor aparente', 'Reconstructed apparent colour'],
    credit: ['Patrick Irwin / University of Oxford / NASA, Voyager 2', 'Patrick Irwin / University of Oxford / NASA, Voyager 2'],
    licence: { url: 'https://creativecommons.org/licenses/by/4.0/', name: 'CC BY 4.0' },
    description: ['Netuno aparece em azul-claro, com nuvens visíveis. A equipe de Patrick Irwin reconstruiu a cor a partir dos filtros da Voyager 2. Recorte do painel inferior direito.', 'Neptune appears pale blue with visible clouds. Patrick Irwin’s team reconstructed its colour from Voyager 2 filter images. Cropped from the lower-right panel.'],
    archive: 'https://ras.ac.uk/media/1488',
    width: 760,
    height: 760,
    image: '/museu/fotografias/sistema-solar.webp',
    thumb: '/museu/fotografias/sistema-solar-thumb.webp',
  },
  {
    id: 'ano-luz',
    anchor: 'ano-luz',
    aliases: ['light-year'],
    lesson: 'medir-com-a-luz',
    nature: 'diagram',
    meters: lightYear,
    name: ['Ano-luz', 'Light-year'],
    title: ['A distância de um ano de luz', 'How far light goes in a year'],
    story: [
      'Acenda uma lanterna no espaço. A frente de luz avançará quase 300 mil quilômetros a cada segundo. A distância que ela percorre no vácuo em um ano recebe o nome de ano-luz.',
      'Switch on a torch in space. Its light front will travel nearly 300,000 kilometres each second. The distance it travels through a vacuum in a year is called a light-year.',
    ],
    measure: ['1 ano-luz', '1 light-year'],
    subject: ['Distância percorrida pela luz no vácuo em um ano juliano', 'Distance light travels in vacuum in one Julian year'],
    comparison: [
      'Um avião a 900 quilômetros por hora precisaria de cerca de 1,2 milhão de anos para percorrer essa distância.',
      'At 900 kilometres an hour, an aircraft would need about 1.2 million years to cover this distance.',
    ],
    source: 'https://science.nasa.gov/exoplanets/what-is-a-light-year/',
    plate: ['Diagrama de uma frente de luz', 'Light-front diagram'],
    credit: ['Diagrama de propagação · Cosmos do Zero', 'Propagation diagram · Cosmos do Zero'],
    description: [
      'Doze marcas subdividem a distância alcançada por uma frente de luz em um ano.',
      'Twelve divisions show how far a light front reaches in one year.',
    ],
    image: '/museu/ano-luz.svg',
    thumb: '/museu/ano-luz.svg',
  },
  {
    id: 'proxima-centauri',
    anchor: 'proxima-centauri',
    aliases: ['proxima'],
    lesson: 'a-regua-da-paralaxe',
    nature: 'diagram',
    meters: 4.246 * lightYear,
    name: ['Proxima Centauri', 'Proxima Centauri'],
    title: ['A estrela mais próxima do Sol', 'The nearest star to the Sun'],
    story: [
      'A luz leva pouco mais de quatro anos para viajar de Proxima Centauri até o Sol. Ao longo do ano, a Terra muda de posição e a estrela parece se deslocar em relação ao fundo do céu. Esse pequeno desvio, chamado paralaxe, revela a distância.',
      'Light takes just over four years to travel from Proxima Centauri to the Sun. As Earth moves around its orbit, the star appears to shift against the background sky. This tiny shift, called parallax, reveals the distance.',
    ],
    measure: ['≈ 4,25 anos-luz', '≈ 4.25 light-years'],
    subject: ['Distância do Sol a Proxima Centauri', 'Distance from the Sun to Proxima Centauri'],
    comparison: [
      'Uma mensagem de luz enviada no seu aniversário de dez anos chegaria à estrela pouco depois do seu aniversário de 14.',
      'A light signal sent on your tenth birthday would reach the star shortly after your fourteenth birthday.',
    ],
    source: 'https://www.aanda.org/articles/aa/pdf/2023/02/aa44250-22.pdf#page=9',
    plate: ['Diagrama de distância', 'Distance diagram'],
    description: ['O esquema representa a separação entre o Sol e Proxima Centauri.', 'The diagram represents the separation between the Sun and Proxima Centauri.'],
    credit: ['Diagrama da Escola · Distância pela paralaxe do Gaia, catálogo CNS5', 'School diagram · Distance from the Gaia parallax in the CNS5 catalogue'],
  },
  {
    id: 'via-lactea',
    anchor: 'via-lactea',
    aliases: [],
    lesson: 'um-disco-galactico-em-aneis',
    nature: 'diagram',
    meters: 100000 * lightYear,
    name: ['Via Láctea', 'Milky Way'],
    title: ['O disco de estrelas onde vivemos', 'The disc of stars we live in'],
    story: [
      'O Sol e Proxima Centauri fazem parte da Via Láctea. A faixa clara que vemos no céu é seu disco de estrelas visto de dentro. O disco tem cerca de 100 mil anos-luz de diâmetro e vai ficando mais tênue nas bordas.',
      'The Sun and Proxima Centauri both belong to the Milky Way. The pale band we see in the night sky is its disc of stars seen from within. The disc is about 100,000 light-years across and gradually fades at its edges.',
    ],
    measure: ['≈ 100 mil anos-luz', '≈ 100,000 light-years'],
    subject: ['Diâmetro aproximado do disco estelar', 'Approximate diameter of the stellar disc'],
    comparison: [
      'A luz leva mil vidas de cem anos para atravessar o disco da nossa galáxia.',
      'Light takes a thousand hundred-year lifetimes to cross our galaxy’s disc.',
    ],
    source: 'https://imagine.gsfc.nasa.gov/science/objects/milkyway1.html',
    plate: ['Esquema do disco galáctico', 'Diagram of the galactic disc'],
    description: ['O esquema representa o disco estelar da Via Láctea.', 'The diagram represents the stellar disc of the Milky Way.'],
    credit: ['Diagrama da Escola · Escala do disco segundo a NASA', 'School diagram · Stellar disc scale from NASA'],
  },
  {
    id: 'galaxias',
    anchor: 'ngc-1300',
    aliases: ['galaxias'],
    lesson: 'pesar-galaxias-com-orbitas',
    nature: 'observation',
    meters: 110000 * lightYear,
    name: ['NGC 1300', 'NGC 1300'],
    title: ['Braços de uma espiral', 'Arms of a spiral'],
    story: [
      'Procure a barra de estrelas no centro da espiral. Os braços começam nas suas pontas. O mosaico do Hubble mostra NGC 1300 e cobre cerca de 110 mil anos-luz de lado a lado.',
      'Look for the bar of stars at the centre of the spiral. The arms begin at its ends. This Hubble mosaic shows NGC 1300 across a field about 110,000 light-years wide.',
    ],
    measure: ['≈ 110 mil anos-luz', '≈ 110,000 light-years'],
    subject: ['Largura do mosaico de referência', 'Width of the reference mosaic'],
    comparison: [
      'Se o mosaico ocupasse uma foto impressa de 22 centímetros de largura, cada centímetro representaria cerca de 5 mil anos-luz.',
      'If the mosaic filled a print 22 centimetres wide, each centimetre would span about 5,000 light-years.',
    ],
    source: 'https://science.nasa.gov/asset/hubble/barred-spiral-galaxy-ngc-1300/',
    plate: ['Mosaico de quatro filtros', 'Four-filter mosaic'],
    credit: ['Hubble/ACS · NASA, ESA, Hubble Heritage Team (STScI/AURA). Colaboração de P. Knezek (WIYN)', 'Hubble/ACS · NASA, ESA, Hubble Heritage Team (STScI/AURA). Acknowledgment to P. Knezek (WIYN)'],
    description: ['Uma barra atravessa o centro da galáxia NGC 1300. Dois braços espirais partem de suas extremidades.', 'A bar crosses the centre of NGC 1300. Two spiral arms emerge from its ends.'],
    archive: 'https://science.nasa.gov/asset/hubble/barred-spiral-galaxy-ngc-1300/',
    width: 1536,
    height: 876,
    image: '/museu/fotografias/galaxias.webp',
    thumb: '/museu/fotografias/galaxias-thumb.webp',
  },
  {
    id: 'teia-cosmica',
    anchor: 'teia-cosmica',
    aliases: [],
    lesson: 'crescimento-de-uma-sobredensidade',
    nature: 'simulation',
    meters: 124 * mpc,
    name: ['Teia cósmica', 'Cosmic web'],
    title: ['Filamentos e vazios', 'Filaments and voids'],
    story: [
      'Siga uma faixa luminosa até o encontro com outra. A gravidade concentra matéria em filamentos e aglomerados, contornando regiões mais vazias. O modelo mostra um recorte de 124 megaparsecs, cerca de 404 milhões de anos-luz.',
      'Follow a bright strand to where it meets another. Gravity draws matter into filaments and clusters around emptier regions. This model shows a region 124 megaparsecs across, about 404 million light-years.',
    ],
    measure: ['124 megaparsecs', '124 megaparsecs'],
    subject: ['Diâmetro comóvel da simulação', 'Comoving diameter of the simulation'],
    comparison: [
      'Num modelo em que a Via Láctea tivesse um centímetro de largura, esta região teria cerca de 40 metros de ponta a ponta na escala de hoje.',
      'In a model where the Milky Way was one centimetre wide, this region would stretch about 40 metres across at today’s scale.',
    ],
    source: 'https://www.giss.nasa.gov/staff/mway/cluster/zeldovich.pdf',
    plate: ['Simulação da distribuição de matéria', 'Simulated matter distribution'],
    credit: ['Simulação em Blender pela aproximação de Zel’dovich', 'Blender simulation using the Zel’dovich approximation'],
    description: ['Filamentos e nós formados por 60.610 partículas da simulação. A câmera separa três faixas de profundidade.', 'Filaments and nodes formed by 60,610 simulated particles. The camera separates three depth ranges.'],
    image: '/museu/teia-fundo.webp',
  },
  {
    id: 'expansao',
    anchor: 'expansao',
    aliases: [],
    lesson: 'inclinacao-do-diagrama-de-hubble',
    nature: 'diagram',
    meters: (299792.458 / 67.36) * mpc,
    name: ['Expansão', 'Expansion'],
    title: ['A luz se estica', 'Light stretches'],
    story: [
      'Quando as distâncias entre galáxias que acompanham a expansão dobram, o comprimento de onda da luz em viagem também dobra. A taxa de expansão hoje define uma escala de comprimento: dividindo a velocidade da luz por H₀, obtemos cerca de 4,45 bilhões de parsecs no ajuste do Planck.',
      'When distances between galaxies following the expansion double, the wavelength of light travelling between them doubles too. Today’s expansion rate sets a length scale. Dividing the speed of light by H₀ gives about 4.45 billion parsecs in the Planck fit.',
    ],
    measure: ['≈ 4,45 gigaparsecs', '≈ 4.45 gigaparsecs'],
    subject: ['Distância de Hubble hoje', 'Hubble distance today'],
    comparison: [
      'Se o disco da Via Láctea medisse um centímetro, a distância de Hubble de hoje ocuparia cerca de 1,45 quilômetro.',
      'If the Milky Way’s disc were one centimetre wide, today’s Hubble distance would stretch about 1.45 kilometres.',
    ],
    source: 'https://doi.org/10.1051/0004-6361/201833910',
    plate: ['Visualização da expansão', 'Expansion diagram'],
    credit: ['Grade ilustrativa de galáxias em expansão', 'Illustrated grid of galaxies in an expanding universe'],
    image: '/viagem/expansao-1200.webp',
  },
  {
    id: 'luz-fossil',
    anchor: 'universo-observavel',
    aliases: ['luz-fossil', 'horizonte-observavel'],
    lesson: 'o-tamanho-do-horizonte',
    nature: 'map',
    meters: 4.4e26,
    name: ['Universo observável', 'Observable Universe'],
    title: ['O horizonte observável', 'The observable horizon'],
    story: [
      'O mapa do Planck mostra a luz que começou a viajar livremente quando o Universo tinha cerca de 380 mil anos. A expansão a trouxe às micro-ondas. A matéria que a espalhou está hoje a cerca de 45 bilhões de anos-luz. O horizonte observável fica um pouco além, a cerca de 46 bilhões de anos-luz.',
      'The Planck map shows light that began travelling freely when the Universe was about 380,000 years old. Expansion stretched it into microwaves. The matter that scattered it is now about 45 billion light-years away. The observable horizon lies a little farther, about 46 billion light-years away.',
    ],
    measure: ['≈ 46 bilhões de anos-luz', '≈ 46 billion light-years'],
    subject: ['Raio atual do Universo observável', 'Present radius of the observable Universe'],
    comparison: [
      'Com a Via Láctea reduzida a um centímetro, o raio do Universo observável alcançaria cerca de 4,6 quilômetros.',
      'Shrink the Milky Way to one centimetre and the radius of the observable universe would reach about 4.6 kilometres.',
    ],
    source: 'https://arxiv.org/abs/astro-ph/0310571',
    plate: ['Mapa de temperatura em cores representativas', 'Temperature map in representative colors'],
    credit: ['ESA/Planck Collaboration', 'ESA/Planck Collaboration'],
    description: ['O mapa de todo o céu registra pequenas variações da temperatura da radiação cósmica de fundo.', 'This all-sky map records small variations in the temperature of the cosmic microwave background.'],
    archive: 'https://www.esa.int/media/planck-s-view-of-the-cosmic-microwave-background-en-213137',
    width: 1120,
    height: 747,
    image: '/museu/fotografias/planck-cmb.webp',
    thumb: '/museu/fotografias/planck-cmb-thumb.webp',
  },
];

export const final: Chapter = {
  id: 'medidas',
  anchor: 'como-medimos',
  aliases: ['medidas', 'como-sabemos'],
  lesson: 'degenerescencia-regua-e-hubble',
  nature: 'map',
  name: ['Como medimos', 'How we measure'],
  title: ['Como sabemos tudo isso', 'How do we know all this?'],
  story: [
    'Ondas sonoras no Universo jovem deixaram uma distância característica entre galáxias. O DESI DR2 mediu essa régua em mais de 14 milhões de galáxias e quasares. Também podemos comparar o brilho de supernovas para medir distâncias. Quando calibramos essas explosões com estrelas próximas, a taxa de expansão de hoje sai maior do que a prevista a partir da luz fóssil no modelo cosmológico padrão. Essa diferença é a tensão de H₀.',
    'Sound waves in the young Universe left a characteristic spacing between galaxies. DESI DR2 measured this ruler using over 14 million galaxies and quasars. We can also compare the brightness of supernovae to measure distances. Calibrating these explosions with nearby stars gives a higher expansion rate today than the standard cosmological model predicts from the oldest light. The difference is called the H₀ tension.',
  ],
  measure: ['147,09 ± 0,26 Mpc', '147.09 ± 0.26 Mpc'],
  subject: ['Régua acústica · Planck, ΛCDM plano', 'Acoustic ruler · Planck, flat ΛCDM'],
  comparison: [
    'Com a Via Láctea reduzida a um centímetro, esta régua acústica teria cerca de 48 metros na escala de hoje.',
    'Shrink the Milky Way to one centimetre and this acoustic ruler would span about 48 metres at today’s scale.',
  ],
  source: 'https://doi.org/10.1103/tr6y-kpc6',
  plate: ['Mapa de posições de galáxias', 'Map of galaxy positions'],
  description: ['Cada ponto marca uma galáxia observada pelo DESI. Os pontos se agrupam em faixas e deixam regiões mais vazias.', 'Each point marks a galaxy observed by DESI. The points cluster into strands with emptier regions between them.'],
  credit: ['Mapa observacional de David Kirkby / DESI Collaboration', 'Observational map by David Kirkby / DESI Collaboration'],
  image: '/museu/desi.webp',
};

export const stations = journey;
export const stops: Stop[] = [...micro, ...journey];

export function findStop(anchor: string): Stop | undefined {
  const key = anchor.replace(/^#/, '');
  return stops.find((stop) => stop.anchor === key || stop.aliases.includes(key));
}
