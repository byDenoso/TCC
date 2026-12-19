// Ponto na linha de tempo, pergunta ou pista, gesto que libera a próxima tomada.
export const pauses: Record<number, [number, string, string, string?]> = {
  8: [
    0.246,
    'Acenda a lanterna do celular. O que acontece com a mancha quando você se afasta da parede?',
    'Afastar a lanterna',
  ],
  9: [0.49, 'O Sol apagou. Por que ainda é dia?', 'Seguir o último clarão'],
  20: [0.247, 'A bordo, você acelera. A luz da lanterna também fica mais rápida?', 'Comparar as medidas'],
  21: [0.332, 'Olhe os dois relógios no reencontro. Qual marcou menos tempo?', 'Conferir a volta'],
  22: [
    0,
    'Saímos de Órion. No Caranguejo, compare os fios de gás com o centro em cinco tipos de luz.',
    'Começar pelo rádio',
  ],
  27: [0, 'Você para o cronômetro na chegada. Ele mostrou metros ou segundos?', 'Ver o resultado'],
  33: [0, 'Olhe a costa de frente para a Lua. Depois, compare com a costa oposta.', 'Mover a Lua'],
  36: [0, 'Uma caixa fechada recebe energia. O desvio da balança foi ampliado para você ver.', 'Guardar luz'],
  37: [0.975, 'Os arcos se fecharam. Quantas galáxias havia atrás da lente?', 'Ver a fonte'],
  45: [0, 'Da seringa à bomba de bicicleta. Onde você sente o calor ao apertar depressa?', 'Comprimir o ar'],
  47: [0, 'Qual estrela vamos acompanhar desde o nascimento?', 'Como o Sol', 'Muito mais massiva'],
  48: [
    0,
    'Qual vai esgotar o combustível primeiro? Compare o tamanho dos reservatórios e a rapidez do consumo.',
    'Acelerar o tempo',
  ],
  49: [0, 'Uma anã branca é o núcleo compacto que sobrou de uma estrela.', 'Acrescentar massa'],
  54: [
    0,
    'A praça está cheia. O bairro inteiro tem mais gente. Onde há mais pessoas por quarteirão?',
    'Comparar regiões',
  ],
  59: [
    0,
    'Você chega à mesma sala em dois dias. Uma vez está vazia, na outra está lotada.',
    'Comparar vizinhos',
  ],
  64: [
    0,
    'Dois carros chegam juntos com a mesma velocidade. Será que saíram na mesma hora?',
    'Rever a viagem',
  ],
  68: [
    0,
    'Vamos voltar no tempo. Deslize para a esquerda para refazer a história na ordem normal.',
    'Rebobinar',
  ],
  69: [
    0.749,
    'A mesma luz ocupa menos espaço. O que muda na energia de cada partícula de luz?',
    'Encurtar as ondas',
  ],
  71: [0.3, 'O elétron levou só parte da energia. Onde foi parar o resto?', 'Revelar a pista'],
  73: [
    0.45,
    'O termômetro dos neutrinos deixou de acompanhar o da luz. Qual ficará mais quente?',
    'Comparar temperaturas',
  ],
  78: [0, 'De onde veio a energia para erguer o peso?', 'Soltar o êmbolo'],
  83: [
    0.66,
    'As marcas se afastam. Em cada segundo, avançam mais ou menos que no anterior?',
    'Comparar os passos',
  ],
  86: [
    0,
    'A arquibancada esvazia. Se os outros setores esvaziam mais rápido, o seu se destaca ainda mais.',
    'Ver a mesma ideia no céu',
  ],
  91: [
    0,
    'Levante um dedo diante de uma janela. Feche um olho de cada vez. O que parece saltar?',
    'Alternar os olhos',
  ],
  92: [0, 'Lembra do seu dedo? Troque cada olho por uma posição da Terra.', 'Ver a estrela mudar de lugar'],
  95: [0.499, 'Cada pulso chega com menos energia. E o intervalo entre eles?', 'Comparar as chegadas'],
  103: [
    0,
    'Nas noites anteriores, Ana viu muitos alarmes falsos. Bia viu várias estrelas novas. Agora recebem a mesma foto.',
    'Comparar as hipóteses',
  ],
  104: [
    0,
    'Duas câmeras deram a mesma leitura. Uma delas é mais sensível. Será que receberam a mesma luz?',
    'Comparar as câmeras',
  ],
  113: [
    0,
    'A mesma quantidade de matéria cabe numa caixa maior. O que acontece em cada pedaço?',
    'Comparar com luz e vácuo',
  ],
  116: [
    0,
    '“Acabei de acender uma luz.” Quem já poderia ter recebido essa notícia?',
    'Acompanhar a mensagem',
  ],
  117: [0.328, 'Quando o brilho vai cair mais? Marque um instante na barra.', 'Testar meu palpite'],
  118: [0.66, 'O sensor mudou de posição. Qual sinal merece uma nova observação?', 'Conferir com a Leda'],
};
export function divide(line: string): string[] {
  if (line.length <= 80) return [line];
  const words = line.split(' ');
  let cut = 1,
    best = Infinity;
  for (let i = 1; i < words.length; i++) {
    const len = words.slice(0, i).join(' ').length;
    const distance =
      Math.abs(len - line.length / 2) -
      (/[.!?]$/.test(words[i - 1]) ? 17 : /[,]$/.test(words[i - 1]) ? 10 : 0);
    if (distance < best) {
      best = distance;
      cut = i;
    }
  }
  return [...divide(words.slice(0, cut).join(' ')), ...divide(words.slice(cut).join(' '))];
}
export function caption(lines: string[], t: number) {
  const k = Math.min(lines.length - 1, Math.floor(t * lines.length)),
    line = lines[k];
  if (line.length <= 80) return line;
  const parts = divide(line);
  let at = (t * lines.length - k) * line.length;
  for (const part of parts) {
    if (at <= part.length) return part;
    at -= part.length + 1;
  }
  return parts[parts.length - 1];
}
