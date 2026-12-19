// Termos de quem chega à viagem pelo fenômeno, sem conhecer seu nome.
const aliases: Record<number, string> = {
  1: 'onde fica terra endereco lugar estamos estou moro aqui',
  40: 'estrela sol brilha brilham fusao energia',
  47: 'nascimento estrela formam nascem formacao morte supernova',
  53: 'galaxia via lactea',
  21: 'tempo viagem viajar passa diferente devagar rapido dilatacao envelhece futuro passado',
  5: 'fases da lua crescente minguante',
  9: 'sol apagasse desaparecesse sumir apagar desaparece acabar some sumisse',
  13: 'cor temperatura',
  22: 'orion tres marias webb poeira',
  26: 'por que a lua nao cai na terra orbita satelite gravidade',
  37: 'anel de einstein lentes gravitacionais',
  50: 'buraco negro sombra horizonte',
  51: 'gps celular mapa relogio satelite',
  52: 'buraco negro orbita',
  62: 'big bang idade universo surgiu origem comecou nasceu inicio tudo surgiu comeco',
  65: 'big bang centro universo',
  74: 'fundo cosmico cmb',
  75: 'eclipse solar lua',
  79: 'materia escura',
  81: 'energia escura supernova',
  106: 'hubble h0 expansao',
  112: 'fim universo acaba acabar destino futuro termina infinito',
  115: 'buraco negro',
  117: 'exoplaneta planeta transitando tess vida fora terra extraterrestre alienigena',
  118: 'camera detector estrela ruido',
};
const ignore = new Set([
  'a',
  'as',
  'o',
  'os',
  'da',
  'do',
  'de',
  'em',
  'na',
  'no',
  'das',
  'dos',
  'ao',
  'por',
  'que',
  'uma',
  'um',
  'como',
  'pra',
  'e',
  'se',
  'porque',
  'sera',
  'aula',
  'quero',
  'ver',
  'funciona',
  'saber',
  'sobre',
  'para',
  'me',
  'mostre',
  'acontece',
  'aconteceria',
  'eu',
  'com',
  'qual',
  'sao',
  'existe',
  'tem',
  'ha',
  'explique',
  'entender',
  'quando',
  'entao',
  'mesmo',
  'nosso',
  'nos',
  'voce',
  'faz',
  'posso',
  'aprender',
  'fazem',
]);
export function terms(s: string) {
  return (
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .match(/[a-z0-9]+/g) || []
  )
    .filter((x) => !ignore.has(x))
    .map((t) => (t.length > 3 ? t.replace(/oes$/, 'ao').replace(/s$/, '') : t));
}
export function score(n: number, fields: string[], q: string[]) {
  if (q.length === 1 && /^\d+$/.test(q[0])) return +q[0] === n ? 100 : 0;
  if (!q.length) return 0;
  const primary = terms(fields[0] + ' ' + (aliases[n] || ''));
  const words = terms(fields.slice(1).join(' '));
  const related = terms(aliases[n] || '');
  let total = 0,
    hits = 0;
  if (q.length === 1 && q[0] === 'sol' && n === 9) return 150;
  if (q.length === 1 && q[0] === 'terra' && n === 1) return 150;
  for (const t of q) {
    if (related.includes(t)) total += 10;
    else if (primary.includes(t)) total += 6;
    else if (t.length >= 3 && primary.some((w) => w.startsWith(t))) total += 4;
    else if (words.some((w) => w === t || (t.length >= 4 && w.startsWith(t)))) total++;
    else continue;
    hits++;
  }
  return hits === q.length ? total + 100 : hits >= Math.ceil(q.length * 0.65) ? total : 0;
}

// Quem chega com uma pergunta pode começar pela resposta, mesmo quando a aula cobre só uma parte dela.
const bridges: [RegExp, number, string][] = [
  [
    /lua.*luz propria|luz propria.*lua|lua.*brilha/,
    5,
    'A Lua reflete luz do Sol. Gire a Lua e procure a parte iluminada que você consegue ver.',
  ],
  [
    /sol.*(demora|quanto tempo|levar|leva |tempo.*luz)|luz.*tempo.*sol/,
    9,
    'A luz do Sol passa pouco mais de oito minutos viajando até nós. Acompanhe o último clarão.',
  ],
  [
    /estrela.*pisca|pisca.*estrela/,
    15,
    'O ar em movimento desvia um pouco a luz da estrela e faz o brilho oscilar. Na aula, investigue outra pista da luz, a cor.',
  ],
  [
    /universo.*(comec|surg|nasce|origem)|(?:origem|surgiu|comecou).*universo/,
    62,
    'O Universo já foi muito mais quente e denso. Veja essa história inteira no espaço de um ano.',
  ],
  [
    /(tamanho|diametro|largura).*terra|terra.*(tamanho|diametro)/,
    7,
    'A Terra mede cerca de 12.700 km de um lado ao outro. Quantas caberiam lado a lado em Júpiter?',
  ],
  [
    /(sentim|sinto|perceb).*terra.*gir/,
    2,
    'Você, o ar e o chão giram juntos. Num trem em velocidade constante é fácil esquecer o movimento. A Terra também muda de direção ao girar, mas aqui o efeito é pequeno.',
  ],
  [
    /(dentro|interior).*buraco|buraco negro.*dentro/,
    50,
    'De dentro do horizonte, a luz não consegue voltar até nós. O arco da cena vem do lado de fora. Siga o caminho dele.',
  ],
  [
    /sol.*(explod|morrer|morte)/,
    47,
    'O Sol vai inchar e perder suas camadas externas. O núcleo quente que sobra é uma anã branca. Compare com uma estrela mais massiva.',
  ],
  [
    /estrela.*cadente|meteoro\b/,
    75,
    'Uma estrela cadente é o clarão de um pequeno objeto atravessando a atmosfera. Outro fenômeno que dá para ver daqui é o eclipse.',
  ],
  [
    /flutua.*(espaco|orbita)|astronauta.*flutua/,
    26,
    'A estação e quem está dentro dela caem juntos. Veja por que continuam dando a volta na Terra.',
  ],
  [
    /terra.*(caimos|cair|jogados|arremessa)/,
    26,
    'A gravidade nos mantém no chão. A rotação da Terra reduz um pouco o peso que sentimos perto do equador. Veja o que muda em órbita.',
  ],
  [
    /planeta.*(ali|existe)|(?:sabe|achar|encontrar|descobrir).*planeta/,
    117,
    'Olhe o brilho da estrela. Uma queda que se repete pode revelar a passagem de um planeta. Teste a hipótese.',
  ],
  [
    /\bano[s -]+luz\b/,
    9,
    'Um ano-luz é a distância que a luz percorre no vácuo em um ano. Comece com uma viagem de poucos minutos, do Sol à Terra.',
  ],
  [
    /estrela.*buraco negro/,
    47,
    'Quando o núcleo de uma estrela massiva desaba, pode se formar um buraco negro. Escolha a estrela mais massiva para acompanhar o destino dela.',
  ],
  [
    /estrela.*(morr|morte|acaba)|(?:morte|fim|destino).*estrela/,
    47,
    'Depende muito da massa com que ela nasceu. Compare a última etapa da vida de duas estrelas.',
  ],
  [
    /universo.*(borda|parede|beirada)|(?:borda|limite).*universo/,
    116,
    'O limite do que vemos é até onde a luz teve tempo de nos alcançar. Isso ainda deixa em aberto o que existe além.',
  ],
  [
    /materia escura/,
    79,
    'As estrelas nas bordas das galáxias giram depressa demais para a atração da matéria visível sozinha. Compare os dois movimentos.',
  ],
  [
    /vida.*planeta|vida fora/,
    117,
    'Ainda procuramos sinais de vida. A primeira pista aqui é de um planeta. Veja a sombra dele passar.',
  ],
  [
    /lua.*(forma|fase)|fase.*lua/,
    5,
    'À medida que a Lua dá a volta na Terra, muda a porção iluminada que fica à nossa vista.',
  ],
  [
    /por do sol.*(vermelh|laranja)|sol.*avermelhad/,
    15,
    'Perto do horizonte, a luz atravessa mais ar. Boa parte do azul se espalha pelo caminho e o Sol parece mais vermelho. Explore as cores.',
  ],
  [
    /celular.*(onde|localiza|mapa|posicao)|rua errada/,
    51,
    'Seu celular estima a distância até vários satélites pelo tempo de viagem dos sinais. Atrase o relógio e veja onde vai parar.',
  ],
  [
    /ceu.*azul|azul.*ceu/,
    15,
    'O ar espalha mais a luz azul do Sol do que a vermelha. Veja como separar as cores da luz.',
  ],
  [
    /distancia.*estrela|estrela.*distancia/,
    92,
    'Para estrelas próximas, observe de dois lados da órbita da Terra. Quanto menor o salto aparente, mais distante a estrela.',
  ],
  [
    /onda[s]? gravitacion/,
    56,
    'Ondas gravitacionais são ondulações do espaço-tempo. Dois buracos negros em órbita podem produzi-las. Ainda não há uma simulação de ondas aqui. Conheça outro tipo de encontro, entre galáxias.',
  ],
  [
    /estrela.*neutron/,
    47,
    'É o núcleo extremamente compacto que pode sobrar quando uma estrela massiva colapsa. Na aula, compare os destinos das estrelas.',
  ],
  [
    /medir.*universo|medimos.*universo/,
    96,
    'Cada instrumento tem seu alcance. Veja como ligamos as medidas de estrelas próximas às de galáxias distantes.',
  ],
  [
    /de onde vem a luz\b/,
    12,
    'Um fio quente já emite luz antes de você ver o vermelho. Aumente a temperatura devagar.',
  ],
  [
    /(surg|nasce|form).*planeta|planeta.*(nasce|surg|se forma)/,
    117,
    'Planetas podem se formar no disco de gás e poeira em torno de uma estrela jovem. Na aula, procure um mundo já formado.',
  ],
  [
    /terra.*(redonda|esferica)|forma da terra/,
    1,
    'A Terra é quase uma esfera, um pouco achatada nos polos. Gire o globo até encontrar o Brasil.',
  ],
  [/via lactea/, 53, 'É a galáxia onde moramos. Encontre o Sol e acompanhe uma volta ao redor do centro.'],
  [
    /existe a noite|fica de noite|dia e noite|anoitece/,
    1,
    'Enquanto a Terra gira, sua cidade passa do lado iluminado para o lado escuro. Gire o globo para ver a mudança.',
  ],
  [
    /tempo.*(devagar|lent|diferente)/,
    21,
    'Dois relógios juntos na partida podem discordar na volta. Leve um deles numa viagem muito rápida.',
  ],
];
export function bridge(search: string) {
  const normalized = search
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  return bridges.find(([pattern]) => pattern.test(normalized));
}
