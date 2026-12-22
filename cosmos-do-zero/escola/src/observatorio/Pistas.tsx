import { useState, useRef, useEffect } from 'react';
import { read, keep } from './memoria';
import { asset } from './assets';
type Question = [string, string, string, number, string, string];
// Pergunta, duas hipóteses, alternativa correta, mecanismo e pista para a outra resposta.
export const predictions: Record<number, Question> = {
  2: [
    'Do lado de fora do trem, como a chave cai?',
    'Em linha reta para baixo',
    'Avançando enquanto cai',
    1,
    'A chave já viajava com o trem quando saiu da mão.',
    'Imagine filmar a queda da plataforma. A chave continua avançando com o vagão.',
  ],
  4: [
    'Se o carro dobra a velocidade, a freada ocupa o dobro do espaço?',
    'O dobro',
    'Mais que o dobro',
    1,
    'Mantendo a força de frenagem, o carro precisa dissipar quatro vezes mais energia.',
    'Compare a marca dos pneus. A energia do movimento cresce com o quadrado da velocidade.',
  ],
  5: [
    'Na Lua crescente, o que deixa uma parte escura?',
    'O próprio lado noturno da Lua',
    'A sombra da Terra',
    0,
    'Vemos parte do hemisfério que recebe a luz do Sol.',
    'A sombra da Terra só cobre a Lua durante um eclipse lunar.',
  ],
  6: [
    'Com a torre mais longe, você precisa levantar mais ou menos o queixo?',
    'Mais',
    'Menos',
    1,
    'A mesma altura ocupa um ângulo menor quando você recua.',
    'Afaste o observador. A linha de visão fica mais deitada.',
  ],
  8: [
    'Dobrando a distância, a placa recebe quanto da luz inicial?',
    'Metade',
    'Um quarto',
    1,
    'A mesma luz se espalha por uma área quatro vezes maior.',
    'Repare também na largura do feixe na direção que sai da tela.',
  ],
  11: [
    'Sem ruído nem interferência, uma sonda distante responderia na hora?',
    'Sim',
    'Ainda haveria espera',
    1,
    'O sinal precisa ir até a sonda e a resposta precisa voltar.',
    'O rádio viaja à velocidade da luz. Mesmo assim, atravessar o espaço leva tempo.',
  ],
  13: [
    'Qual superfície é mais quente?',
    'A azulada',
    'A avermelhada',
    0,
    'Quando a temperatura cresce, a emissão ganha força nas ondas mais curtas.',
    'Pense numa chama azul. A associação de azul com frio pode enganar aqui.',
  ],
  16: [
    'Acrescentar outra onda pode apagar o som em um ponto?',
    'Pode',
    'Só aumenta o volume',
    0,
    'Se a pressão sobe tanto quanto a outra a faz cair, há cancelamento.',
    'Experimente colocar um pico sobre um vale de mesma amplitude.',
  ],
  22: [
    'Se um ponto desaparece em outra faixa, a estrela se apagou?',
    'Sim',
    'A imagem sozinha não diz',
    1,
    'Cada filtro seleciona parte da luz. A poeira também interfere.',
    'Compare os mesmos pontos. Você trocou a faixa do detector, não acompanhou a estrela no tempo.',
  ],
  26: [
    'Se o motor apagar em órbita, a estação despenca?',
    'Mantém a órbita por um tempo',
    'Cai direto no chão',
    0,
    'Ela já tem velocidade lateral. O arrasto residual altera a órbita aos poucos.',
    'Retirar o motor preserva a velocidade lateral que a estação já tinha.',
  ],
  28: [
    'Qual balanço leva mais tempo para voltar?',
    'O do fio longo',
    'O do fio curto',
    0,
    'Para pequenas oscilações, aumentar o comprimento alonga o período.',
    'Imagine o mesmo ângulo inicial. O balanço mais comprido percorre um arco maior.',
  ],
  32: [
    'Onde o cometa fica mais veloz?',
    'Perto do Sol',
    'Na parte mais distante',
    0,
    'Ao se aproximar, ele ganha energia de movimento.',
    'Acompanhe quantos passos ele dá em intervalos iguais perto do Sol.',
  ],
  37: [
    'O que pode aparecer quando fonte e lente ficam bem alinhadas?',
    'Um anel',
    'Uma mancha apagada',
    0,
    'Num alinhamento ideal com uma lente simétrica, a luz chega de todas as direções em torno da lente.',
    'A luz pode contornar a região central por vários caminhos. Tente alinhar os centros.',
  ],
  40: [
    'De onde vem a energia que mantém o Sol brilhando?',
    'De uma fogueira',
    'Da união de núcleos',
    1,
    'No centro quente e denso, a fusão libera energia.',
    'Uma fogueira precisa de uma reação química. No Sol, a fonte principal é nuclear.',
  ],
  47: [
    'Como o Sol vai terminar sua vida?',
    'Em uma supernova',
    'Como uma anã branca',
    1,
    'O Sol perde as camadas externas e deixa para trás o núcleo quente.',
    'O Sol tem pouca massa para terminar por colapso do núcleo como uma estrela muito massiva.',
  ],
  50: [
    'De onde vem a faixa de cima?',
    'De trás do buraco negro',
    'De dentro dele',
    0,
    'A gravidade desvia luz emitida pelo lado distante do disco.',
    'De dentro dele a luz não consegue sair. Incline a cena e siga o arco.',
  ],
  51: [
    'O relógio do satélite GPS, sem correção, adianta ou atrasa no total?',
    'Adianta',
    'Atrasa',
    0,
    'Na órbita do GPS o efeito da altitude supera o atraso devido ao movimento.',
    'O movimento realmente atrasa o relógio. Mas a menor influência gravitacional lá em cima produz um avanço maior.',
  ],
  56: [
    'Num encontro de galáxias, a maioria das estrelas bate em outra?',
    'Sim',
    'Quase todas passam longe',
    1,
    'As distâncias entre estrelas são enormes em relação aos seus diâmetros.',
    'As galáxias se atravessam. O gás encontra resistência com muito mais facilidade que as estrelas.',
  ],
  65: [
    'Se você mudar de galáxia, as outras ainda se afastam no modelo?',
    'Sim',
    'Só vistas do centro',
    0,
    'Todos os intervalos crescem na mesma proporção. Qualquer origem serve.',
    'Escolha outro ponto e amplie a separação. Veja que o padrão se repete.',
  ],
  75: [
    'Se a Lua estivesse mais longe, o que sobraria no alinhamento?',
    'Um anel de Sol',
    'Uma sombra maior',
    0,
    'O disco da Lua ocuparia uma parte menor do céu.',
    'Afaste o polegar do olho e veja como ele cobre menos do cenário.',
  ],
  79: [
    'Se só houvesse a massa das estrelas visíveis, o que esperar longe do centro?',
    'Órbitas mais rápidas',
    'Órbitas mais lentas',
    1,
    'Além da concentração principal de massa, a velocidade circular tenderia a cair.',
    'Boa parte da luz fica para trás. As altas velocidades observadas são uma pista de massa adicional.',
  ],
  90: [
    'Dobrando o diâmetro, quanta luz o espelho coleta no mesmo tempo?',
    'O dobro',
    'Quatro vezes mais',
    1,
    'A largura e a altura da superfície coletora dobram juntas.',
    'Compare o círculo pequeno com o maior. O que conta é a área.',
  ],
  91: [
    'Ao fechar um olho de cada vez, qual objeto parece mudar mais de lugar?',
    'Seu dedo',
    'O prédio ao fundo',
    0,
    'O objeto próximo muda mais de direção aparente.',
    'Estique o braço e repita o teste. O prédio quase não sai do lugar.',
  ],
  99: [
    'Uma balança sempre desregulada melhora só de repetir a pesagem?',
    'Sim',
    'O desvio continua',
    1,
    'A média pode ficar mais estável em torno de um valor errado.',
    'Repetições ajudam a reduzir flutuações. Um deslocamento comum permanece.',
  ],
  103: [
    'A mesma imagem basta para garantir a mesma interpretação?',
    'Sim',
    'Depende das hipóteses',
    1,
    'Ao mudar a frequência esperada de um evento, muda o peso de uma mesma pista.',
    'Um evento raro precisa de evidência forte para vencer alternativas comuns.',
  ],
  106: [
    'O mapa da luz primordial entrega diretamente o ritmo de expansão de hoje?',
    'Sim',
    'É preciso um modelo',
    1,
    'O mapa registra pistas do passado. A ligação com o presente depende da história de expansão adotada.',
    'O telescópio registrou luz antiga. Prolongar essa história até hoje exige hipóteses.',
  ],
  108: [
    'Toda galáxia próxima precisa se afastar de nós?',
    'Sim',
    'A gravidade local pode vencer',
    1,
    'Andrômeda se aproxima. A expansão descreve o comportamento em grandes escalas.',
    'Imagine um grupo ligado pela gravidade. O movimento dos vizinhos pode contrariar a tendência média.',
  ],
  117: [
    'Qual planeta bloqueia mais luz ao passar pelo centro?',
    'O maior',
    'O mais pesado',
    0,
    'A área coberta cresce com o tamanho aparente do disco.',
    'O trânsito revela principalmente o tamanho relativo. Para medir a massa é preciso procurar outra pista.',
  ],
  118: [
    'Um ponto que aparece sempre no mesmo pixel prova que existe uma estrela ali?',
    'Já prova',
    'Pode ser o detector',
    1,
    'Uma segunda tomada com a câmera deslocada ajuda a separar o céu do instrumento.',
    'Um pixel defeituoso se repete. Desloque a câmera e observe qual ponto acompanha o céu.',
  ],
};
export function Guess({ n }: { n: number }) {
  const [choice, pick] = useState(-1);
  const q = predictions[n];
  const key = 'cosmos:palpite:' + n;
  useEffect(() => {
    if (q) pick(read(key, -1));
  }, [key, q]);
  if (!q) return null;
  return (
    <div className="guess">
      <span>Seu palpite</span>
      <strong>{q[0]}</strong>
      <div>
        {[0, 1].map((i) => (
          <button
            key={i}
            type="button"
            aria-pressed={choice === i}
            onClick={() => {
              const next = choice === i ? -1 : i;
              pick(next);
              keep(key, next);
            }}
          >
            {q[i + 1]}
          </button>
        ))}
      </div>
      <div role="status">
        {choice >= 0 && (
          <span>
            <b>{q[3] === choice ? 'Isso! ' : 'Uma pista. '}</b>
            {q[q[3] === choice ? 4 : 5]}
          </span>
        )}
      </div>
    </div>
  );
}

export const real: Record<number, [string, string, string]> = {
  37: [
    '/luz/ferradura-cosmica',
    'Ferradura Cósmica · Legacy Surveys / D. Lang (Perimeter Institute)',
    'O anel azul é uma galáxia distante. A gravidade da galáxia amarela, no meio do caminho, curvou a luz dela. O anel real se abre de um lado.',
  ],
  50: [
    '/museu/fotografias/sgr-a-eht',
    'Sagitário A* · colaboração EHT',
    'Este anel foi reconstruído com ondas de rádio. A região escura é a sombra. O horizonte é menor que ela. A cor representa intensidade.',
  ],
  53: [
    '/museu/fotografias/galaxias',
    'Galáxia NGC 1300 · Legacy Surveys / D. Lang (Perimeter Institute)',
    'Veja a barra que cruza o centro de outra galáxia espiral. Nossa visão da Via Láctea vem de dentro do disco.',
  ],
  58: [
    '/atlas/desi',
    'DESI · David Kirkby e colaboração DESI',
    'Os pontos marcam objetos catalogados. As regiões menos cobertas pelo levantamento precisam ser distinguidas dos vazios reais.',
  ],
  81: [
    '/atlas/virgo',
    'Aglomerado de Virgem · SDSS',
    'Olhe o campo antes de inserir a explosão simulada. O registro real inclui muitas fontes que também contribuem para o brilho.',
  ],
  89: [
    '/luz/carina-nuvens',
    'Nebulosa de Carina · ESO. Agradecimento: VPHAS+ Consortium/Cambridge Astronomical Survey Unit',
    'Observe os pequenos pontos de luz junto às bordas escuras da nuvem. Coletar mais luz ajuda a enxergar fontes fracas.',
  ],
  103: [
    '/luz/aglomerado-coma',
    'Aglomerado de Coma · SDSS',
    'Escolha um dos pontos. Somente a forma nesta imagem permite dizer se ele variou de brilho? Seria preciso comparar épocas.',
  ],
  108: [
    '/atlas/m31',
    'Andrômeda · T.A. Rector e B.A. Wolpa/NOIRLab/NSF/AURA',
    'As faixas escuras recortam o disco. Uma foto como esta mostra a estrutura. Para medir a aproximação, analisamos o espectro.',
  ],
  111: [
    '/luz/ferradura-cosmica',
    'Ferradura Cósmica · Legacy Surveys / D. Lang (Perimeter Institute)',
    'Há um anel quase completo em torno do centro. A geometria de várias imagens ajuda a reconstruir a distribuição de massa.',
  ],
};
export function Evidence({ n }: { n: number }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, set] = useState(false),
    [zoom, mag] = useState(false);
  const row = real[n];
  if (!row) return null;
  return (
    <>
      <button
        className="observation"
        onClick={() => {
          set(true);
          ref.current?.showModal();
        }}
      >
        Ver a observação real
      </button>
      <dialog
        className="evidence"
        ref={ref}
        aria-label={row[1]}
        onClose={() => {
          set(false);
          mag(false);
        }}
      >
        <section>
          <button className="exit" aria-label="Voltar à aula" onClick={() => ref.current?.close()}>
            ×
          </button>
          <span className="kicker">Observatório NEXO</span>
          <h4>{row[1]}</h4>
          {open && (
            <button
              className="evidence-photo"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty(
                  '--origin',
                  e.detail
                    ? ((e.clientX - rect.x) * 100) / rect.width +
                        '% ' +
                        ((e.clientY - rect.y) * 100) / rect.height +
                        '%'
                    : 'center',
                );
                mag(!zoom);
              }}
              aria-label={zoom ? 'Restaurar imagem' : 'Ampliar detalhe'}
              aria-pressed={zoom}
            >
              {(n === 37 || n === 111) && !zoom && (
                <svg className="arc-pointer" viewBox="0 0 900 500" aria-hidden="true">
                  <path
                    d="M270 352 L350 301 L330 300 M350 301 L341 322"
                    stroke="#fff"
                    strokeWidth="6"
                    fill="none"
                  />
                </svg>
              )}
              <img alt={row[1]} src={asset(row[0] + '.webp')} />
            </button>
          )}
          <small>{zoom ? 'Toque para voltar' : 'Toque no detalhe para ampliar'}</small>
          <p>{row[2]}</p>
        </section>
      </dialog>
    </>
  );
}
