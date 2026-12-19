// Cada roteiro usa as mesmas cenas e gravações das aulas. As pontes só entram depois da experiência.
export const mysteries = [
  {
    title: 'A luz que deu a volta',
    art: 50,
    hook: 'Tem uma faixa de luz sobre a sombra de um buraco negro. De onde ela saiu?',
    steps: [37, 50, 111],
    clues: [
      'Uma galáxia, várias imagens. E se a luz passar ao lado de um buraco negro?',
      'O arco entrega o desvio. Dá para usar essa curva para achar algo que você nem vê?',
      'Siga os arcos com o dedo. O que pode haver no centro dessas curvas?',
    ],
    options: ['Poeira que apaga luz', 'Massa que desvia luz'],
    correct: 1,
    hint: 'Se a luz fosse apenas bloqueada, a imagem faria uma curva?',
    end: 'A faixa acima da sombra traz luz da parte de trás do disco. A mesma gravidade que curva essa luz denuncia massa escondida.',
    lab: 'aula-111',
    label: 'Localizar a massa',
  },
  {
    title: 'A rua que sumiu do GPS',
    art: 2,
    hook: 'Uma chave cai no trem. Para descobrir por que seu celular errou a rua, comece por ela.',
    steps: [2, 21, 51],
    clues: [
      'A mesma chave traçou dois caminhos. Se você levar um relógio, ele também vai discordar do meu?',
      'Os relógios se reencontraram com horas diferentes. E se um deles estivesse num satélite?',
      'A distância vem do tempo que o sinal leva. Se o relógio contar tempo demais, a distância calculada será…',
    ],
    options: ['Maior que a real', 'Menor que a real'],
    correct: 0,
    hint: 'Quanto maior o caminho até o celular, mais tempo o sinal leva. Tente de novo.',
    end: 'Você voltou à sua rua. O GPS ajusta os relógios dos satélites pelos efeitos da velocidade e da gravidade.',
    lab: 'aula-51',
    label: 'Testar outro erro',
  },
  {
    title: 'Um planeta na sombra',
    art: 117,
    hook: 'Você só tem a luz de uma estrela. Será que consegue encontrar um mundo em volta dela?',
    steps: [75, 117, 118],
    clues: [
      'Da Terra você viu a Lua esconder o Sol. De longe, será que bastaria ver o brilho cair?',
      'Um mundo pode bloquear a luz. Mas e se a câmera estiver nos enganando?',
      'Uma estrela perdeu brilho uma vez. Qual é a próxima pista a procurar?',
    ],
    options: ['Outra queda no mesmo ritmo', 'Uma queda maior a cada volta'],
    correct: 0,
    hint: 'Uma órbita traz o planeta de volta. O que deve acontecer com a luz nessa hora?',
    end: 'Você achou uma queda medida pelo TESS. Pode ser um planeta ou outra estrela. A queda se repete?',
    lab: 'tess',
    label: 'Ver outra passagem',
  },
  {
    title: 'A última luz do Sol',
    art: 9,
    hook: 'Se o Sol se apagasse agora, por quanto tempo você ainda sentiria o dia?',
    steps: [9, 10, 116],
    clues: [
      'O último clarão cruzou o espaço até aqui. Agora envie luz para a Lua e espere o eco.',
      'A viagem levou tempo. Se o Universo tem uma idade, até onde uma notícia pode chegar?',
      'Se o Sol apagasse agora, de quando seria a luz que ainda chega à sua janela?',
    ],
    options: ['Deste exato instante', 'Da época em que a luz saiu'],
    correct: 1,
    hint: 'Lembre da Terra iluminada depois que o Sol se apagou na primeira cena.',
    end: 'O último raio levou pouco mais de oito minutos. Uma galáxia distante também aparece como era quando a luz partiu.',
    lab: 'aula-116',
    label: 'Enviar um sinal',
  },
  {
    title: 'A impressão digital do céu',
    art: 15,
    hook: 'Uma estrela está longe demais para uma visita. Como colher uma amostra sem sair da Terra?',
    steps: [12, 15, 67],
    clues: [
      'O fio quente mudou de cor. Vamos procurar marcas ainda mais finas na luz solar.',
      'Você reconheceu o sódio. E se o mesmo desenho chegasse deslocado para o vermelho?',
      'Se as cores mudaram de lugar, como reconhecer o sódio do Sol?',
    ],
    options: ['Comparar o padrão das linhas', 'Comparar o brilho total'],
    correct: 0,
    hint: 'A marca conhecida aqui na Terra funciona como uma referência para a luz que viajou.',
    end: 'Uma amostra de luz deu duas pistas. O desenho identifica elementos, e o deslocamento pode revelar a expansão do espaço.',
    lab: 'aula-67',
    label: 'Esticar a luz',
  },
];
export const mysteryKey = 'cosmos:misterios:1';

// A URL identifica a cena. O instante e as respostas só pertencem a este navegador.
export const slugs = ['luz', 'gps', 'planeta', 'sol', 'espectro'];
export const routeFor = (i: number, scene?: number) =>
  '#misterios/' + slugs[i] + (scene == null ? '' : '/' + (scene + 1));
export function storyRoute(hash: string) {
  const match = /^#misterios\/([a-z]+)(?:\/([123]))?$/.exec(hash);
  const i = match ? slugs.indexOf(match[1]) : -1;
  return i < 0 ? null : { i, scene: match?.[2] ? Number(match[2]) - 1 : -1 };
}
export const pauseKey = (i: number) => 'cosmos:pista:2:' + slugs[i];
export type Checkpoint = {
  scene: number;
  pos: number;
  ask: boolean;
  finished: boolean;
  answer: number;
  proof: number;
  first?: string;
  solved: boolean;
};
export const recordKey = 'cosmos:achados:2';
export type Findings = Record<string, { first: string; proof: string }>;
