// O convite de cada capítulo, usado na página inicial e na lista de aulas.
export const openings: { art: number; intro: string; line: string; go: [lesson: number, text: string] }[] = [
  {
    art: 1,
    intro: 'Da sua janela ao espaço',
    line: 'Encontre seu país. Depois, embarque num trem com uma chave na mão.',
    go: [1, 'Encontrar o Brasil'],
  },
  {
    art: 7,
    intro: 'A Terra como régua',
    line: 'Até onde dá para medir com uma régua feita de luz?',
    go: [9, 'Seguir o último clarão'],
  },
  {
    art: 15,
    intro: 'O que a luz carrega',
    line: 'Uma estrela manda uma mensagem. Ela está escondida nas cores.',
    go: [22, 'Ver através da poeira'],
  },
  {
    art: 26,
    intro: 'Uma queda sem fim',
    line: 'Jogue algo para a frente. Com impulso suficiente, a queda pode durar anos.',
    go: [37, 'Dobrar a luz'],
  },
  {
    art: 47,
    intro: 'A origem dos elementos',
    line: 'Para descobrir de onde vieram os seus átomos, entre numa estrela.',
    go: [50, 'Explorar um buraco negro'],
  },
  {
    art: 56,
    intro: 'O caminho do Sol',
    line: 'O Sol leva a gente numa viagem que dura milhões de anos.',
    go: [56, 'Cruzar duas galáxias'],
  },
  {
    art: 75,
    intro: 'Antes das estrelas',
    line: 'Volte até a época em que a luz mal conseguia atravessar o espaço.',
    go: [75, 'Criar um eclipse'],
  },
  {
    art: 79,
    intro: 'As pistas da gravidade',
    line: 'Quanta matéria falta na conta de uma galáxia?',
    go: [79, 'Revelar matéria invisível'],
  },
  {
    art: 89,
    intro: 'O olhar de quem pesquisa',
    line: 'Estique o braço e feche um olho. Seu dedo vai ajudar a medir o céu.',
    go: [91, 'Medir com os olhos'],
  },
  {
    art: 117,
    intro: 'Perguntas em aberto',
    line: 'Um pontinho some na luz de uma estrela. É outro mundo ou um truque da câmera?',
    go: [117, 'Procurar um planeta'],
  },
];

// Dez cenas em que uma mudança altera tudo.
export const specials: Record<number, string> = {
  9: 'Apague o Sol',
  20: 'Quase à velocidade da luz',
  22: 'Enxergue o invisível',
  26: 'Desligue a gravidade',
  37: 'Dobre o espaço',
  47: 'Escolha o destino da estrela',
  50: 'Caia num buraco negro',
  68: 'Volte ao começo',
  79: 'Desligue a matéria escura',
  117: 'Descubra um planeta',
};
