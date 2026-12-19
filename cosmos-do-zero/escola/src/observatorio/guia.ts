// A ação abre a experiência. As duas leituras descrevem os extremos do controle.
// No meio vale a dica do roteiro ou a pista de alinhamento da missão.
export const guia: Record<number, [string, string, string]> = {
  1: [
    'Abrir o globo',
    'O Índico está de frente. Gire até passar pela África.',
    'A África ficou de frente. Volte um pouco para ver o Brasil.',
  ],
  2: [
    'Soltar a chave',
    'Da plataforma, a chave avança enquanto cai. Troque para o vagão.',
    'Dentro do trem, você e a chave já viajam juntos.',
  ],
  3: [
    'Abrir a pista',
    'O de baixo ficou para trás. Aumente um pouco a velocidade.',
    'O de baixo passou à frente. Reduza até as marcas coincidirem.',
  ],
  4: [
    'Marcar na pista',
    'Toque na pista de baixo para marcar sua aposta. Depois, freie.',
    'Com o dobro da velocidade, a freada ocupa quatro vezes a distância.',
  ],
  5: [
    'Ver a Lua em órbita',
    'A face iluminada aponta para longe de você. Avance até a Lua cheia.',
    'A Lua voltou a mostrar o lado escuro. Recue até a metade da volta.',
  ],
  6: [
    'Ir até a torre',
    'Você olha quase para cima. Afaste-se para abrir o triângulo.',
    'Agora a base ficou longa demais. Caminhe de volta à torre.',
  ],
  7: [
    'Enfileirar planetas',
    'Uma Terra cobre só uma faixa de Júpiter. Complete a fila.',
    'Compare a largura dos dois mundos. Ainda falta a profundidade.',
  ],
  8: [
    'Acender a lanterna',
    'A luz se concentra numa mancha pequena. Afaste a superfície.',
    'A mesma luz se divide por uma área maior. Cada pedaço recebe menos.',
  ],
  9: [
    'Seguir a última luz',
    'A última luz já saiu do Sol. Aqui ainda é dia.',
    'Só agora a notícia chegou à Terra, trazida pela própria luz.',
  ],
  10: [
    'Disparar o laser',
    'O pulso saiu da Terra. Tente parar o tempo quando ele tocar a Lua.',
    'O eco chegou à Terra. Volte até o instante da reflexão.',
  ],
  11: [
    'Enviar sinal',
    'A pergunta ainda viaja. A sonda precisa recebê-la antes de responder.',
    'Chegou a resposta. Você esperou pela ida e pela volta do sinal.',
  ],
  12: [
    'Acender o filamento',
    'O fio morno já emite luz infravermelha, invisível para nós.',
    'Mais quente, o fio emite mais luz visível. Repare na mudança de cor.',
  ],
  13: [
    'Comparar estrelas',
    'A superfície avermelhada é a mais fria das duas.',
    'A superfície azul é a mais quente. A cor dá uma pista da temperatura.',
  ],
  14: [
    'Ampliar a estrela',
    'Uma superfície pequena tem menos área para emitir luz.',
    'A cor ficou igual. A estrela emite mais luz porque tem mais superfície.',
  ],
  15: [
    'Juntar as faixas',
    'Procure o par de linhas amarelas. Mova as duas juntas até as falhas.',
    'O espaço entre as linhas ajuda a identificar o elemento.',
  ],
  16: [
    'Ver as ondas',
    'As cristas chegam juntas e se reforçam. Atrase uma das ondas.',
    'Uma pressão compensa a outra no ponto de escuta.',
  ],
  17: [
    'Iluminar as fendas',
    'Com a tela perto, as faixas claras quase se encostam.',
    'As faixas se afastaram sem que as fendas saíssem do lugar.',
  ],
  18: [
    'Ver a corda',
    'Conte os trechos que vibram. Experimente tocar a corda.',
    'Mais trechos vibram na mesma corda. Toque de novo e compare o som.',
  ],
  19: [
    'Seguir a sirene',
    'Compare o espaço entre as ondas à frente e atrás da sirene.',
    'À frente, as ondas chegam mais juntas. Quem está ali ouve um som mais agudo.',
  ],
  20: [
    'Entrar na nave',
    'A nave quase não se move em relação ao solo. Siga a luz.',
    'Mesmo da nave veloz, a luz se afasta de você à velocidade da luz.',
  ],
  21: [
    'Acertar os relógios',
    'Os relógios partem juntos. Olhe os ponteiros no reencontro.',
    'O relógio de quem fez a viagem marcou menos tempo.',
  ],
  22: [
    'Abrir as imagens',
    'Escolha uma estrela perto da poeira e passe a divisória sobre ela.',
    'A poeira esconde mais luz em certas faixas. Compare o mesmo ponto.',
  ],
  23: [
    'Testar o metal',
    'Experimente mais luz vermelha. Cada fóton continua com pouca energia.',
    'A luz violeta pode soltar elétrons mesmo com o feixe fraco.',
  ],
  24: [
    'Mover a carga',
    'Veja para onde aponta a força perto da placa da esquerda.',
    'Aqui a força aponta no mesmo sentido. O campo entre as placas é uniforme.',
  ],
  25: [
    'Ligar o campo',
    'Sem campo magnético, a partícula segue em frente.',
    'A trajetória se curva mais. Inverta os polos e veja para qual lado.',
  ],
  26: [
    'Lançar a estação',
    'A estação cai em direção ao solo. Tente mais velocidade lateral.',
    'Compare a trajetória curva com a superfície da Terra.',
  ],
  27: [
    'Escolher a medida',
    'O relógio responde a “quanto tempo levou?”.',
    'A régua responde a “quanto caminho percorreu?”.',
  ],
  28: [
    'Ver a largada',
    'Solte os dois balanços juntos. Siga o que tem a corda mais curta.',
    'O balanço de corda curta já voltou. O de corda longa ainda está a caminho.',
  ],
  29: [
    'Subir na balança',
    'Na superfície, a balança sustenta você contra a gravidade.',
    'Lá em cima a atração é menor. Sua massa continua a mesma.',
  ],
  30: [
    'Preparar a sonda',
    'A sonda ainda está presa à Terra. Veja se a trajetória faz a curva de volta.',
    'Com energia suficiente, a sonda escapa mesmo sentindo a atração da Terra.',
  ],
  31: [
    'Soltar os planetas',
    'Marque onde os dois planetas começam e dê tempo ao de fora.',
    'Durante uma volta do planeta externo, o de dentro completa mais voltas.',
  ],
  32: [
    'Ver o cometa',
    'Longe do Sol, o cometa avança devagar. Siga até a curva fechada.',
    'De volta à região distante, o cometa perde velocidade. Recue até o Sol.',
  ],
  33: [
    'Mover a Lua',
    'Além da água do lado da Lua, observe a costa oposta.',
    'A outra saliência acompanha a Lua do lado oposto da Terra.',
  ],
  34: [
    'Soltar a haste',
    'Com as esferas afastadas, a torção do fio é pequena.',
    'Mais perto, a atração é maior. O fio torce até equilibrar a haste.',
  ],
  35: [
    'Traçar a rota',
    'No globo, siga o caminho curto entre as duas cidades.',
    'No papel, a mesma rota parece fazer uma curva. O mapa distorce distâncias.',
  ],
  36: [
    'Abrir a caixa',
    'Comece com pouca luz presa. Observe a caixa como um todo.',
    'A energia extra da luz também aumenta a massa do conjunto.',
  ],
  37: [
    'Alinhar galáxias',
    'A fonte saiu do alinhamento. Traga os arcos para perto do centro.',
    'Quase lá. Ajuste o centro da galáxia até fechar o círculo.',
  ],
  38: [
    'Ir ao equador',
    'No equador, o espaço entre os meridianos é grande.',
    'Perto do polo, os mesmos meridianos quase se encontram.',
  ],
  39: [
    'Escolher as rotas',
    'Os dois viajantes saem do equador apontando para o norte.',
    'Eles se encontram sem virar. Os caminhos acompanham a curvatura da Terra.',
  ],
  40: [
    'Abrir o Sol',
    'A superfície visível é a camada de onde a luz escapa para nós.',
    'No núcleo, a fusão do hidrogênio libera a energia que sustenta o brilho do Sol.',
  ],
  41: [
    'Testar as forças',
    'Um lado ainda domina. Aumente o empurrão da direita.',
    'Agora passou do equilíbrio. Reduza a força da direita.',
  ],
  42: [
    'Empurrar o sofá',
    'O atrito acompanha seu empurrão e o sofá continua parado.',
    'Você superou o limite do atrito estático. O sofá desliza.',
  ],
  43: [
    'Testar o impulso',
    'Um empurrão curto dá pouco tempo para a velocidade mudar.',
    'A força durou mais. O objeto ganhou mais velocidade.',
  ],
  44: [
    'Abrir o cilindro',
    'Com espaço de sobra, as moléculas chegam menos vezes à parede.',
    'No espaço menor, as batidas na parede ficam mais frequentes.',
  ],
  45: [
    'Comprimir o ar',
    'Repare na agitação do gás antes de empurrar o êmbolo.',
    'Comprimir depressa transferiu energia ao ar. As moléculas se agitam mais.',
  ],
  46: [
    'Juntar as peças',
    'Observe a energia do par enquanto as peças estão separadas.',
    'Ao se ligar, o par libera energia. O conjunto ligado fica com menos massa.',
  ],
  47: [
    'Seguir as estrelas',
    'As estrelas começam no gás. Compare o que sobra de cada uma.',
    'Procure o núcleo que sobrou depois da perda das camadas externas.',
  ],
  48: [
    'Comparar reservas',
    'A estrela azul começa com mais combustível. Veja o ritmo do consumo.',
    'A azul gasta sua reserva mais depressa, mesmo tendo começado com mais.',
  ],
  49: [
    'Ver a anã branca',
    'Guarde o tamanho desta anã branca antes de acrescentar massa.',
    'Com mais massa, a gravidade comprime a estrela e seu raio diminui.',
  ],
  50: [
    'Seguir a luz',
    'Toque na faixa superior e siga o caminho da luz.',
    'A gravidade curva a luz do lado de trás até seus olhos.',
  ],
  51: [
    'Abrir o GPS',
    'Compare os relógios perto do solo, depois suba o satélite.',
    'Mais alto, o relógio adianta pelo efeito da gravidade. Teste a correção.',
  ],
  52: [
    'Entrar em órbita',
    'Longe do limite, uma pequena perturbação ainda permite novas voltas.',
    'Muito perto, o caminho mergulha. Volte à última órbita estável.',
  ],
  53: [
    'Localizar o Sol',
    'Ache o ponto dourado e guarde onde ele começa.',
    'O Sol dá a volta no centro da galáxia neste modelo simplificado.',
  ],
  54: [
    'Medir um anel',
    'Perto do núcleo, a faixa percorre uma volta curta.',
    'Na borda, a mesma largura cobre mais área porque a volta é maior.',
  ],
  55: [
    'Abrir a órbita',
    'Marque onde a estrela deve chegar se só a matéria luminosa a atrair.',
    'A massa extra do halo muda a órbita prevista. Compare com seu palpite.',
  ],
  56: [
    'Separar gás e estrelas',
    'Antes do encontro, localize o gás e as estrelas de cada galáxia.',
    'O gás sofre choques. A maioria das estrelas atravessa o encontro sem colidir.',
  ],
  57: [
    'Ver a colisão',
    'Repare no espaço entre duas marcas de tempo antes da batida.',
    'Os dois seguem juntos. Parte da energia do movimento virou calor e deformação.',
  ],
  58: [
    'Entrar no mapa',
    'No mapa do DESI, procure os fios que cercam as regiões escuras.',
    'De perto aparecem os pontos que formam os filamentos. Cada um marca uma galáxia.',
  ],
  59: [
    'Escolher um grupo',
    'Neste campo quase vazio, o grupo dourado chama atenção.',
    'O grupo ficou igual. Agora há tantos vizinhos que ele se destaca menos.',
  ],
  60: [
    'Explorar a estrutura',
    'Procure grupos pequenos, bem próximos uns dos outros.',
    'Nesta escala, vários grupos se juntam num desenho maior.',
  ],
  61: [
    'Ajustar o foco',
    'Nesta janela pequena, cada grupo de galáxias deixa uma marca.',
    'A média sobre uma região maior apaga detalhes e preserva estruturas largas.',
  ],
  62: [
    'Abrir o calendário',
    'Janeiro marca o começo da expansão. Pule para dezembro.',
    'Aproxime o último dia. Nossa história cabe nos instantes finais.',
  ],
  63: [
    'Comparar os passos',
    'A cada batida, o espaço cresce pela mesma quantidade.',
    'Os passos ficaram menores. A expansão continua, mas perde velocidade.',
  ],
  64: [
    'Reconstituir a viagem',
    'No percurso mais lento, chegar à mesma distância leva mais tempo.',
    'Um passado mais rápido encurta a viagem. O ritmo de hoje conta só parte da história.',
  ],
  65: [
    'Escolher uma galáxia',
    'Toque em outra galáxia para fazer dela sua casa. Depois, expanda o espaço.',
    'As outras se afastam daqui também. Troque de galáxia e repita o teste.',
  ],
  66: [
    'Esticar a malha',
    'Marque duas passas e repare em que parte da massa elas estão.',
    'As passas se afastaram e cada uma manteve seu endereço na malha.',
  ],
  67: [
    'Acompanhar a cor',
    'Guarde o espaço entre as cristas da onda na saída.',
    'A onda chega mais comprida. A luz se desloca para o vermelho.',
  ],
  68: [
    'Soltar um feixe',
    'Tente traçar uma reta entre a luz e a saída do gás quente.',
    'Os encontros com elétrons desviam a luz muitas vezes. Fica difícil ver através do gás.',
  ],
  69: [
    'Voltar no tempo',
    'Com mais espaço, a luz se espalha e cada fóton carrega menos energia.',
    'Voltando no tempo, as ondas encurtam. A radiação ganha importância mais depressa que a matéria.',
  ],
  70: [
    'Abrir o nêutron',
    'Compare o tamanho das duas cargas azuis com o da laranja.',
    'Juntas, as duas negativas compensam a positiva. A soma das cargas é zero.',
  ],
  71: [
    'Seguir a energia',
    'O elétron levou boa parte da energia disponível. Quanto sobrou?',
    'O antineutrino leva uma parcela maior. A energia do elétron diminui.',
  ],
  72: [
    'Seguir o múon',
    'Observe até onde o múon costuma chegar com esta velocidade.',
    'Visto do chão, o relógio do múon rápido anda mais devagar. Ele pode ir mais longe.',
  ],
  73: [
    'Comparar relíquias',
    'Compare a luz e os neutrinos antes da transferência de energia.',
    'Os fótons receberam mais energia. Os neutrinos já viajavam quase sem interagir.',
  ],
  74: [
    'Olhar pela névoa',
    'Os elétrons livres desviam os fótons. A luz mal consegue avançar.',
    'Os elétrons se ligaram aos núcleos. A luz agora percorre grandes distâncias.',
  ],
  75: [
    'Ver o alinhamento',
    'A Lua está fora da linha de visão. Arraste-a na direção do Sol.',
    'Ajuste a borda da Lua até esconder toda a parte brilhante.',
  ],
  76: [
    'Esticar uma onda',
    'Guarde a distância entre as cristas quando a luz começou a viajar.',
    'A expansão alongou a luz antiga até a faixa das micro-ondas. A cor é ilustrativa.',
  ],
  77: [
    'Abrir o mapa',
    'A temperatura parece igual no céu inteiro. Aumente o contraste.',
    'As cores realçam diferenças minúsculas que o satélite Planck mediu.',
  ],
  78: [
    'Soltar o gás',
    'Enquanto o gás está comprimido, olhe a posição do peso.',
    'Ao levantar o peso, o gás transfere energia e esfria neste modelo.',
  ],
  79: [
    'Ver a galáxia',
    'Olhe até onde vai o disco de estrelas que produz a luz.',
    'O halo representa a massa deduzida do movimento das estrelas externas.',
  ],
  80: [
    'Escolher uma órbita',
    'Numa órbita pequena, só uma parte da esfera fica dentro do caminho.',
    'Mais massa ficou dentro da órbita. Numa esfera simétrica, a parte externa se compensa.',
  ],
  81: [
    'Estimar o brilho',
    'Guarde o brilho da explosão próxima. Afaste a fonte sem mudar sua potência.',
    'A mesma explosão parece mais fraca de longe. Compare a previsão com a observação.',
  ],
  82: [
    'Percorrer as eras',
    'No Universo muito jovem, a radiação domina. Avance até a era da matéria.',
    'No modelo padrão, hoje a maior parcela da energia do Universo é a energia escura.',
  ],
  83: [
    'Comparar distâncias',
    'Os espaços entre marcas sucessivas diminuem. Ainda há expansão.',
    'No mesmo intervalo de tempo, cada passo fica maior. É expansão acelerada.',
  ],
  84: [
    'Aumentar o volume',
    'Procure a matéria concentrada no espaço pequeno.',
    'A matéria se diluiu. A densidade da energia do vácuo permanece constante no modelo.',
  ],
  85: [
    'Escolher uma nuvem',
    'Toque numa região um pouco mais cheia e acompanhe a matéria em volta.',
    'A região mais densa atraiu matéria e ampliou a diferença inicial.',
  ],
  86: [
    'Acompanhar o centro',
    'Compare a concentração de matéria no centro e na vizinhança.',
    'O entorno se esvaziou mais depressa. O centro ganhou destaque sem precisar ganhar matéria.',
  ],
  87: [
    'Comparar as nuvens',
    'As duas nuvens começam iguais. Preste atenção ao espaço entre os pontos.',
    'A atração concentra matéria. A expansão pode dificultar o crescimento dos grupos.',
  ],
  88: [
    'Ajustar o crescimento',
    'O contraste cresce devagar. Compare o grupo com a vizinhança.',
    'Com a mesma expansão, o grupo agora se destaca mais depressa.',
  ],
  89: [
    'Abrir o telescópio',
    'O espelho estreito intercepta só parte dos raios que chegam.',
    'O espelho mais largo reúne mais luz da mesma fonte no foco.',
  ],
  90: [
    'Medir o espelho',
    'Guarde o círculo de partida. Dobre a largura e conte quantas áreas cabem.',
    'Compare os setores com a abertura original.',
  ],
  91: [
    'Trocar de olho',
    'Alinhe o dedo com uma marca no fundo. Agora troque de olho.',
    'O dedo parece saltar porque você mudou o ponto de vista.',
  ],
  92: [
    'Viajar com a Terra',
    'Note onde a estrela próxima aparece contra as estrelas de fundo.',
    'Do outro lado da órbita, a direção mudou. Esse salto aparente é a paralaxe.',
  ],
  93: [
    'Comparar estrelas',
    'A estrela próxima parece saltar mais contra o fundo.',
    'Na mesma viagem da Terra, a estrela distante parece se mexer menos.',
  ],
  94: [
    'Acender o farol',
    'Observe quanto da luz do farol chega até você de perto.',
    'Teste outra lâmpada. Uma fonte mais potente pode parecer próxima mesmo estando longe.',
  ],
  95: [
    'Enviar pulsos',
    'Quando os pulsos saem, o intervalo entre eles é curto.',
    'Os pulsos chegam mais separados e cada fóton traz menos energia.',
  ],
  96: [
    'Buscar pares',
    'Com poucos pares, é difícil perceber se alguma distância se repete mais.',
    'O anel representa uma separação mais frequente entre galáxias. O som é uma recriação.',
  ],
  97: [
    'Soltar a onda',
    'A pressão empurra a onda pelo gás quente do Universo jovem.',
    'A onda parou de avançar. A distância que ela percorreu ficou marcada na distribuição da matéria.',
  ],
  98: [
    'Girar a régua',
    'De lado, a régua ocupa uma abertura no céu.',
    'De ponta, comparamos o desvio para o vermelho das duas extremidades.',
  ],
  99: [
    'Fazer uma medida',
    'Uma medida só pode cair longe da média. Repita a experiência.',
    'As medidas se agrupam. Confira o zero para procurar um erro comum a todas.',
  ],
  100: [
    'Abrir o alvo',
    'Os dardos caem juntos, mas longe do centro. Desloque a mira.',
    'Ajuste a posição do grupo sem mudar a distância entre os dardos.',
  ],
  101: [
    'Iluminar a câmera',
    'Com pouca luz, o sensor ainda responde a cada aumento do brilho.',
    'O sensor atingiu o limite. Duas fontes diferentes podem dar a mesma leitura.',
  ],
  102: [
    'Examinar a foto',
    'A leitura bruta mistura a luz da estrela com a do fundo.',
    'Descontando o fundo, fica mais fácil estimar a luz que veio da estrela.',
  ],
  103: [
    'Testar uma hipótese',
    'Se fontes assim são raras, uma mancha pede evidência mais forte.',
    'A foto é a mesma. Só mudou a chance que você atribuía à fonte antes de olhar.',
  ],
  104: [
    'Calibrar a câmera',
    'Com a amplificação conhecida, é mais fácil recuperar o brilho original.',
    'Vários brilhos podem produzir a mesma leitura se a amplificação for incerta.',
  ],
  105: [
    'Pesar a mala',
    'Compare as leituras com e sem o livro antes de mudar o zero.',
    'O mesmo erro entrou nas duas pesagens e sumiu ao calcular a diferença.',
  ],
  106: [
    'Reunir as pistas',
    'A luz antiga permite estimar a expansão de hoje com um modelo do Universo.',
    'A escala de distâncias calibrada com estrelas próximas dá outro ritmo. A causa segue em estudo.',
  ],
  107: [
    'Afastar galáxias',
    'Compare duas galáxias a distâncias diferentes no mesmo intervalo.',
    'A de longe ganha mais distância porque há mais espaço se expandindo no caminho.',
  ],
  108: [
    'Seguir Andrômeda',
    'Guarde onde estão as linhas de referência antes da aproximação.',
    'Ao se aproximar, Andrômeda desloca as linhas de sua luz para o azul.',
  ],
  109: [
    'Encurtar a régua',
    'Uma régua grande e distante cabe entre as duas linhas de visão.',
    'Uma régua menor e mais perto pode ocupar a mesma abertura no céu.',
  ],
  110: [
    'Separar os sinais',
    'Antes da colisão, compare o gás em laranja e a massa inferida em azul.',
    'O gás ficou para trás. A maior parte da massa indicada pelas lentes seguiu em frente.',
  ],
  111: [
    'Localizar a massa',
    'Marque onde você colocaria a massa para desviar a luz deste jeito.',
    'Compare seu palpite com a região estimada. Mais de uma distribuição pode produzir arcos parecidos.',
  ],
  112: [
    'Comparar futuros',
    'Hoje, os dois cenários partem da mesma situação.',
    'Os caminhos se separam porque cada hipótese prevê um futuro diferente para a expansão.',
  ],
  113: [
    'Expandir o espaço',
    'A mesma matéria ocupa um volume maior. Sua densidade diminui.',
    'Aqui a densidade do vácuo se mantém, mesmo quando o espaço aumenta.',
  ],
  114: [
    'Rebobinar a viagem',
    'As partidas foram diferentes. Avance até as últimas marcas.',
    'O mesmo ritmo na chegada pode esconder histórias bem diferentes.',
  ],
  115: [
    'Testar duas origens',
    'Uma semente que nasce cedo tem mais tempo para crescer.',
    'Outra hipótese é crescer mais depressa. A massa final sozinha deixa a dúvida aberta.',
  ],
  116: [
    'Acender o clarão',
    'A luz acabou de sair. Só os vizinhos próximos vão receber a notícia primeiro.',
    'O último vizinho ainda está fora do alcance da luz desta fonte.',
  ],
  117: [
    'Procurar o trânsito',
    'A estrela está livre. Leve o planeta até o meio do disco.',
    'O planeta já passou. Traga-o de volta até cobrir o centro.',
  ],
  118: [
    'Mover a câmera',
    'Com pouca luz, o ponto se confunde com o ruído. Aumente a exposição.',
    'Desloque a câmera e compare os pontos com as estrelas.',
  ],
};
