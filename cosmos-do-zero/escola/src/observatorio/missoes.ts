type Target = { from: number; to: number; ask: string; answer: string };
function goal(from: number, to: number, ask: string, answer: string): Target {
  return { from, to, ask, answer };
}
export const targets: Record<number, Target> = {
  1: goal(
    61,
    67,
    'Gire o planeta até trazer o Brasil para o centro.',
    'Você encontrou o Brasil. Agora imagine o disco inteiro reduzido a um ponto.',
  ),
  2: goal(
    97,
    100,
    'Encontre um lugar de onde a chave pareça cair reto.',
    'Do vagão, a chave cai aos seus pés. Ela já tinha a velocidade do trem.',
  ),
  3: goal(49, 53, 'Faça os carrinhos andarem lado a lado.', 'Mesmos espaços entre fotos, mesma rapidez.'),
  5: goal(48, 52, 'Encontre a Lua cheia.', 'A face voltada para você está iluminada por inteiro.'),
  6: goal(
    33,
    36,
    'Recue até a linha de visão virar a diagonal de um quadrado.',
    'A distância ao pé da torre agora vale a altura acima dos seus olhos.',
  ),
  7: goal(
    99,
    100,
    'Preencha a largura de Júpiter.',
    'Quase onze Terras de lado a lado. Imagine preencher o volume.',
  ),
  10: goal(
    48,
    52,
    'Pare o clarão no instante em que toca a Lua.',
    'Metade do percurso. O relógio na Terra ainda precisa esperar a volta.',
  ),
  15: goal(
    99,
    100,
    'Encaixe as duas linhas amarelas nas falhas do espectro.',
    'As duas marcas coincidem. Encontramos uma pista de sódio.',
  ),
  16: goal(
    98,
    100,
    'Faça as duas ondas produzirem silêncio.',
    'As pressões se compensam. A vibração de baixo desapareceu.',
  ),
  23: goal(
    65,
    100,
    'Encontre uma cor que libere o elétron.',
    'O fóton já tem energia suficiente para soltar um elétron deste metal.',
  ),
  26: goal(
    99,
    100,
    'Arraste de lado e solte para lançar a estação em órbita circular.',
    'O movimento de lado compensa a queda. A nave continua caindo em volta da Terra.',
  ),
  32: goal(
    49,
    51,
    'Pare o cometa o mais perto possível do Sol.',
    'É aqui que ele viaja mais depressa. Esse ponto se chama periélio.',
  ),
  37: goal(
    99,
    100,
    'Arraste para a esquerda até fechar o anel.',
    'Você formou um anel de Einstein. A mesma galáxia aparece ao redor da lente.',
  ),
  41: goal(73, 75, 'Equilibre os dois empurrões.', 'As forças se cancelam. A caixa não ganha velocidade.'),
  47: goal(
    92,
    100,
    'Descubra o que sobra depois que o Sol perde as camadas externas.',
    'O núcleo encolhe até virar uma anã branca quente.',
  ),
  62: goal(
    100,
    100,
    'Procure a humanidade no calendário do Universo.',
    'A história humana surge no último instante do último dia.',
  ),
  75: goal(
    99,
    100,
    'Cubra o disco do Sol com a Lua.',
    'O disco solar sumiu. Ao redor dele aparece a atmosfera externa, a coroa.',
  ),
  90: goal(
    100,
    100,
    'Dobre o diâmetro e compare com o círculo laranja.',
    'A abertura agora tem quatro vezes a área inicial.',
  ),
  100: goal(
    95,
    100,
    'Corrija a mira sem espalhar os dardos.',
    'O centro do grupo chegou ao alvo. A precisão permaneceu igual.',
  ),
  117: goal(
    47,
    53,
    'Leve o planeta ao centro. Depois, troque o tamanho dele.',
    'A queda de luz depende da área que o planeta cobre.',
  ),
  118: goal(
    84,
    100,
    'Acumule luz até destacar a fonte dentro do círculo.',
    'Uma exposição longa ajuda a encontrar pontos fracos. Mover a câmera ajuda a descobrir de onde eles vêm.',
  ),
};
