const lines: Record<number, string[]> = {
  2: [
    'Você está parado no trem?',
    'O banco fica ao seu lado enquanto a estação passa pela janela.',
    'Solte a chave. Para você, ela cai na vertical.',
    'Para quem ficou na plataforma, ela também avança.',
  ],
  9: [
    'Imagine que o Sol parou de emitir luz.',
    'A última luz já está a caminho.',
    'Aqui ainda é dia.',
    'Só depois de pouco mais de oito minutos o céu escureceria.',
  ],
  20: [
    'Acenda uma lanterna no espaço.',
    'Acelere em direção às estrelas.',
    'O céu parece se juntar à sua frente.',
    'As cores também mudam. Aqui exageramos o efeito para você ver.',
  ],
  22: [
    'Veja o que sobrou de uma estrela que explodiu. Em rádio, aparece uma grande nuvem.',
    'Infravermelho. A poeira aquecida ganha destaque.',
    'Luz visível. Repare nos fios de gás.',
    'Ultravioleta. A região central chama a atenção.',
    'Raios X. O centro revela partículas muito energéticas.',
  ],
  26: [
    'A estação avança e cai ao mesmo tempo.',
    'Imagine desligar a gravidade.',
    'Sem a força que curva a trajetória, ela segue em linha reta.',
  ],
  37: [
    'Essa galáxia parece se repetir.',
    'Uma grande massa no caminho desvia a luz.',
    'Ajuste o alinhamento para ver os arcos se juntarem.',
  ],
  47: [
    'Escolha a massa com que a estrela nasce.',
    'Uma estrela massiva gasta o combustível muito depressa.',
    'Quando o núcleo colapsa, as camadas externas podem explodir.',
  ],
  50: [
    'Olhe para o arco acima da sombra.',
    'Parte dessa luz saiu de trás do buraco negro.',
    'A gravidade curvou o caminho da luz. Esta aproximação é uma ilustração.',
  ],
  68: [
    'Rebobine a história. As galáxias formam uma teia.',
    'As grandes galáxias se desfazem.',
    'Agora somem as primeiras estrelas.',
    'Antes de o céu ficar transparente, a luz esbarrava em elétrons livres.',
  ],
  79: [
    'Comece com duas estrelas imaginárias no mesmo ponto.',
    'Em azul, o movimento observado. Em ouro, a previsão usando apenas a matéria visível.',
    'Nas bordas, a velocidade observada costuma ser maior. Essa diferença é uma pista da matéria escura.',
  ],
  117: [
    'Um planeta vai cruzar a estrela.',
    'Percebeu a queda de brilho?',
    'Agora procure o sinal nos dados de um telescópio de verdade.',
  ],
  118: [
    'Dois pontos apareceram no sensor.',
    'Movemos a câmera. O rosa ficou parado na tela.',
    'O dourado acompanhou o céu. É um candidato a fonte real.',
  ],
};
export function script(n: number, lesson: { copy: string[] }, town: string, variant: boolean) {
  const departure = [
    town || 'Você está aqui.',
    'Terra. Toda a nossa história cabe neste mundo.',
    'Lua. Nossa vizinha mais próxima.',
    'Sistema Solar. Daqui, a Terra já quase sumiu.',
    'Via Láctea. O Sol é uma entre bilhões de estrelas.',
    'Grupo Local. A nossa família de galáxias.',
    'Teia cósmica. Tudo o que você já conheceu está naquele ponto.',
  ];
  if (n === 0) return departure;
  if (n === 119)
    return departure
      .reverse()
      .slice(0, 6)
      .map((s) => s.split('.')[0])
      .concat(['Você continua no mesmo lugar. Mas agora sabe onde está.']);
  if (variant && n === 26)
    return [
      'A gravidade continua ligada.',
      'A cada instante, a estação cai em direção à Terra.',
      'Ela avança tão depressa que dá a volta sem atingir o chão.',
    ];
  if (variant && n === 47)
    return [
      'Agora escolha uma estrela como o Sol.',
      'Ela vai inchar e perder suas camadas externas.',
      'O núcleo que sobra é uma anã branca.',
    ];
  if (variant && n === 79)
    return [
      'Acompanhe uma estrela na periferia.',
      'Esta é a velocidade observada.',
      'Compare com a previsão que considera apenas a matéria visível.',
    ];
  if (n === 8) return ['Acenda uma lanterna no espaço.', lesson.copy[0], lesson.copy[1], lesson.copy[3]];
  if (n === 69)
    return [
      lesson.copy[0],
      lesson.copy[1],
      'Além de se concentrarem num espaço menor,',
      'os fótons ganham energia quando encurtamos suas ondas.',
    ];
  if (n === 95)
    return [
      lesson.copy[0],
      'A luz chega com menos energia',
      'e com mais intervalo entre os fótons.',
      lesson.copy[3],
    ];
  if (n === 83 || n === 104) return [lesson.copy[0], lesson.copy[1], lesson.copy[3].split('.')[0] + '.'];
  return lines[n] || [lesson.copy[0], lesson.copy[1], lesson.copy[3]];
}

export function recordingId(n: number, variant: boolean) {
  return String(n) + (variant && [26, 47, 79].includes(n) ? '-b' : '');
}
