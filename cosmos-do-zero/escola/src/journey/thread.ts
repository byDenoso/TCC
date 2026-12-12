// Build-time copy. A lesson receives only its own transition and neighbouring links.
import { book } from './book.ts';
import { byKey, itinerary, type Place } from './bridges.ts';
import { firstLook } from '../lib/firstLook.ts';
import type { LessonVisualSlug } from '../lib/lessonVisual.ts';
const transitions: Record<string, string> = {
  'viagem-endereco':
    'De perto, a sua casa parece parada. De longe, ela gira com a Terra. Para descrever um movimento, precisamos dizer de onde olhamos.',
  'escolha-do-referencial':
    'A esteira e o piso oferecem duas maneiras de descrever a viagem. Escolha o piso e risque no chão uma marca para começar a medir.',
  'inclinacao-posicao-tempo':
    'A marca diz onde o carrinho está. Para saber se ele vai parar a tempo, precisamos acompanhar como sua velocidade muda.',
  'distancia-de-frenagem':
    'Uma sequência de posições revela uma frenagem. No céu, uma sequência de noites revela a viagem da Lua e a mudança de sua aparência.',
  'viagem-lua':
    'O formato da Lua nos deu uma pista sobre sua posição. Para localizar algo no céu, podemos medir quanto erguemos os olhos acima do horizonte.',
  'altura-pelo-angulo':
    'Uma torre distante pode parecer menor que uma árvore próxima. Para comparar mundos, precisamos de uma régua que valha para todos.',
  'viagem-tamanhos':
    'O Sol é imenso e, visto de longe, cabe num pequeno disco no céu. O que muda na quantidade de luz que recebemos quando nos afastamos dele?',
  'por-que-a-luz-solar-enfraquece':
    'Ao viajar para longe do Sol, um painel recebe menos luz. Há outra mudança que um relógio a bordo consegue revelar.',
  'viagem-pulso':
    'Uma distância conhecida nos deu o tempo de viagem do clarão. Vamos inverter o raciocínio e usar a espera para descobrir uma distância.',
  'medir-com-a-luz':
    'Quando enviamos uma pergunta a uma nave e esperamos a resposta, há dois caminhos para contar.',
  'o-relogio-de-luz-do-sistema-solar':
    'O atraso conta de onde veio a mensagem. A própria luz também traz pistas sobre o lugar de onde partiu.',
  'viagem-cor':
    'Observe onde a emissão é mais intensa. A distância entre os topos da onda funciona como uma pista da temperatura.',
  'temperatura-pela-cor-da-estrela':
    'Saber a temperatura é só uma parte do problema. Duas estrelas de mesmo tamanho podem emitir quantidades de luz muito diferentes.',
  'raio-estelar-por-luz-e-temperatura':
    'A energia total diz quanto a estrela emite. Agora espalhe essa luz em cores e procure os trechos que faltam.',
  'viagem-assinatura':
    'Para separar riscos tão próximos, instrumentos fazem ondas de luz se encontrarem. Comece com duas ondas chegando ao mesmo ponto.',
  'somar-ondas':
    'Mude um pouco o caminho de uma das ondas. Em alguns lugares elas se reforçam e em outros se cancelam, desenhando faixas.',
  'medir-uma-franja':
    'As faixas na tela vêm dos caminhos da luz. Já os riscos do espectro nascem das energias que os átomos podem trocar. Uma onda presa ajuda a imaginar essa seleção.',
  'ondas-confinadas-e-niveis-quanticos':
    'Um conjunto de linhas identifica um elemento. Se o desenho inteiro aparecer deslocado, ainda podemos reconhecê-lo e investigar o que mudou no trajeto.',
  'viagem-desvio':
    'Uma fonte em movimento pode mudar a cor que recebemos. Para interpretar a mudança, precisamos distinguir a velocidade da fonte da velocidade da própria luz.',
  'somar-velocidades-relativisticas':
    'A tripulação e quem observa a nave medem a mesma velocidade da luz. Veja o que acontece quando comparam o tempo entre dois pulsos.',
  'dois-eventos-um-relogio':
    'Um detector precisa registrar quando a luz chega. Também precisa responder ao tipo de luz que recebe. Vamos olhar para a mesma nuvem com instrumentos diferentes.',
  'viagem-janelas':
    'Para transformar luz em sinal, alguns detectores usam a energia que chega a cada encontro entre luz e matéria.',
  'a-cor-necessaria-para-liberar-um-eletron':
    'A luz pode liberar um elétron de uma superfície. Depois de solto, o sentido de seu movimento pode mudar sob a ação de uma força elétrica.',
  'mapear-um-campo-eletrico':
    'Um campo elétrico pode acelerar uma carga a partir do repouso. Experimente agora desviar uma carga que já se move usando um campo magnético.',
  'curvar-uma-carga':
    'Uma força de lado pode curvar um caminho. Troque a partícula por um satélite e o campo magnético pela atração da Terra. A causa muda, mas a curva continua sendo a pista.',
  'viagem-orbita':
    'Antes de completar uma volta, a esfera já está caindo. Para enxergar o começo desse movimento, solte uma bolinha perto do chão.',
  'dimensoes-de-um-modelo':
    'Na queda, aumentar a altura muda o tempo de viagem. No balanço, podemos repetir o movimento e cronometrar muitas voltas.',
  'uma-previsao-para-o-pendulo':
    'Um balanço de mesmo comprimento pode marcar tempos diferentes em outros mundos. A atração também varia quando nos afastamos de um único planeta.',
  'peso-e-distancia-ao-centro':
    'A atração diminui com a distância. Imagine dar à esfera um impulso suficiente para que ela nunca precise voltar.',
  'velocidade-de-escape':
    'Abaixo da velocidade de escape, um planeta pode continuar ligado à sua estrela. Vamos usar uma volta completa para medir o ano desse mundo.',
  'o-periodo-revela-a-orbita':
    'A duração do ano dá uma visão da órbita inteira. Ao acompanhar trechos de uma mesma volta, descobrimos que o planeta também muda de ritmo.',
  'velocidade-nos-extremos-da-elipse':
    'A distância à estrela muda ao longo da órbita. Até em um único instante, os dois lados de um mundo ficam a distâncias diferentes do astro que o atrai.',
  'viagem-mares':
    'Retire os oceanos da cena e solte duas pequenas esferas lado a lado. A variação da distância entre elas torna visível a diferença de atração.',
  'medir-gravidade-com-duas-massas':
    'Em queda livre, a separação entre as esferas pode mudar. Essa pista nos leva à forma dos caminhos ao redor de uma massa.',
  'viagem-curvatura':
    'A malha ajuda a pensar em trajetórias. Na descrição do espaço e do tempo juntos, até uma região vazia admite perguntas sobre geometria.',
  'curvatura-e-energia':
    'A geometria pode alterar a trajetória de um raio de luz. Uma galáxia distante pode então aparecer para nós por vários caminhos.',
  'viagem-lente':
    'Uma lente altera a imagem por causa de uma massa no caminho. Para isolar outro efeito, retire a lente e mude apenas a geometria do espaço entre nós e a fonte.',
  'distancias-na-metrica':
    'Dois meridianos num globo mostram como a separação pode crescer mais devagar. Agora imagine uma geometria em que os caminhos se abram mais depressa.',
  'curvatura-e-distancia-transversal':
    'A geometria muda a largura que atribuímos a uma fonte distante. Volte à estrela mais próxima de nós. Como o Sol mantém seu tamanho sob o próprio peso?',
  'viagem-fusao':
    'No Sol, o peso das camadas e a diferença de pressão se equilibram. Comece com uma situação mais simples, dois empurrões na mesma direção ou em direções opostas.',
  'forcas-no-mesmo-eixo':
    'Se dois empurrões se anulam, a velocidade permanece igual. Mas quem produz a força contrária quando puxamos uma caixa e ela nem sai do lugar?',
  'quando-o-atrito-cede':
    'Enquanto a caixa fica parada, o puxão não a desloca. Troque a caixa por um carrinho que se move e acompanhe a energia transferida ao empurrá-lo.',
  'trabalho-vira-energia':
    'Um empurrão ao longo de um caminho transfere energia. Dentro de um recipiente, incontáveis impactos das partículas do gás produzem pressão nas paredes.',
  'pressao-volume-temperatura':
    'Com as paredes fixas, aquecer o gás eleva a pressão. Deixe uma das paredes deslizar e observe para onde pode ir a energia.',
  'balanco-de-calor-e-trabalho':
    'Um gás que se expande pode entregar energia ao redor. Dentro de uma estrela, de onde vem a energia que alimenta esse processo?',
  'massa-e-energia-de-ligacao':
    'Quando núcleos leves se unem dentro de uma estrela e liberam energia, a reserva disponível diminui. O ritmo de consumo decide quanto tempo ela dura.',
  'viagem-estrela':
    'Duas estrelas podem ter reservas e ritmos de consumo muito diferentes. Vamos comparar as estimativas mantendo explícito o modelo usado.',
  'quanto-tempo-dura-uma-estrela':
    'Ao acabar o hidrogênio no centro, a história continua. Siga o caso de uma estrela parecida com o Sol até o núcleo compacto que sobra.',
  'o-raio-de-uma-ana-branca':
    'Uma anã branca pode se sustentar depois da fase de fusão. Em alguns núcleos muito mais massivos, o colapso pode ir além e formar uma região sem volta.',
  'viagem-abismo':
    'A luz que escapa traz notícias do tempo perto do horizonte. Imagine sinais emitidos em intervalos regulares por um relógio mantido lá perto.',
  'o-relogio-e-o-redshift-gravitacional':
    'Um sinal ainda pode chegar de uma região onde uma sonda já não conseguiria manter uma órbita circular estável. Vamos localizar esse outro limite.',
  'a-ultima-orbita-circular-estavel':
    'No centro de muitas galáxias existe um buraco negro. Afaste a câmera até enxergar a distribuição de estrelas de toda a galáxia.',
  'viagem-galaxias':
    'Depois de girar o disco, olhe de frente e compare a luz de faixas cada vez mais afastadas do centro.',
  'um-disco-galactico-em-aneis':
    'A luz revela onde brilham as estrelas. Seus movimentos oferecem outra pista sobre a matéria que existe dentro de cada órbita.',
  'pesar-galaxias-com-orbitas':
    'Usamos a atração de uma galáxia para interpretar uma órbita. O que acontece com essas órbitas quando uma segunda galáxia passa perto?',
  'viagem-encontro':
    'As estrelas das duas galáxias quase sempre passam longe umas das outras. Para entender o que mudaria se dois corpos ficassem unidos, monte uma colisão em uma pista.',
  'colisao-com-acoplamento':
    'Os carrinhos se unem por contato. Galáxias podem formar grupos pela atração a distância. Vamos procurar esses grupos em uma região maior do céu.',
  'viagem-rede':
    'Mesmo num mapa incompleto, podemos estudar a separação entre regiões mais densas. Comece com um padrão regular cuja repetição é fácil de medir.',
  'tamanho-de-uma-perturbacao':
    'Um mapa real reúne ondulações de vários tamanhos. Para descobrir o peso de cada tamanho, compare faixas de escala proporcionais.',
  'potencia-por-intervalo-logaritmico':
    'Ao fazer a média sobre uma região, algumas ondulações quase desaparecem. Mude o tamanho da região e procure as que sobrevivem.',
  'suavizacao-e-sigma-oito':
    'O mapa mostra a estrutura que conseguiu crescer. Para descobrir quando ela se formou, vamos comprimir toda a história do Universo em um calendário.',
  'viagem-calendario':
    'Para preencher os meses do calendário precisamos de um relógio. A distância entre galáxias muito afastadas pode fazer esse papel, se soubermos como ela cresceu.',
  'solucao-potencia-do-fator-de-escala':
    'Num universo preenchido apenas por matéria, as distâncias crescem cada vez mais devagar. Tente descobrir a idade desse universo a partir de uma única fotografia de hoje.',
  'idade-como-integral':
    'Para ler o tempo nas distâncias, tivemos de imaginar a expansão inteira. Vamos desenhar essa expansão do ponto de vista de várias galáxias.',
  'viagem-expansao':
    'Uma passa pode manter o mesmo lugar no desenho do pão enquanto a distância até as outras aumenta. Construa um mapa que cresça com a massa.',
  'distancia-que-acompanha-o-fluxo':
    'A distância cresce entre duas galáxias. Imagine agora uma onda de luz atravessando esse mesmo espaço enquanto ele cresce.',
  'ler-a-expansao-em-uma-linha':
    'A luz guarda uma pista do tamanho do Universo quando partiu. Voltar a épocas cada vez mais compactas também nos leva a temperaturas mais altas.',
  'viagem-plasma':
    'No início quente, o tempo disponível para reunir partículas era curto. O resfriamento nos dá uma pista de quanto tempo havia passado.',
  'relogio-da-era-da-radiacao':
    'Para saber quais núcleos podiam se formar naquele intervalo, olhe para as peças que os compõem. Comece pela diferença entre um próton e um nêutron.',
  'contabilidade-de-carga-dos-quarks':
    'Um nêutron livre pode se transformar em próton. Além da carga, acompanhe como a energia se reparte entre as partículas que saem.',
  'o-espectro-continuo-do-decaimento-beta':
    'Cada transformação divide a energia de um jeito. Se observarmos muitos núcleos instáveis, podemos prever quantos ainda estarão presentes depois de algum tempo.',
  'meia-vida-e-relogio-proprio':
    'As transformações ocorrem enquanto o Universo se expande e esfria. Duas populações de partículas que deixam de trocar energia podem terminar com temperaturas diferentes.',
  'entropia-fotons-e-neutrinos':
    'Os neutrinos já viajavam quase livres quando a luz ainda mudava de direção muitas vezes. Acompanhe o momento em que a luz também passou a atravessar grandes distâncias.',
  'viagem-nevoa':
    'Quando a névoa se dissipa, aparece um mapa com manchas de muitos tamanhos. Para compará-las, precisamos medir quanto céu cada uma ocupa.',
  'escalas-angulares-no-ceu':
    'O tamanho das manchas guarda a geometria daquela época. Para entender a cor da luz que chega hoje, acompanhe uma única onda na viagem até aqui.',
  'viagem-foton':
    'Uma onda se alonga durante a viagem. Quando observamos o conjunto de todas essas ondas, a mudança aparece como uma queda de temperatura.',
  'temperatura-da-luz-fossil':
    'Se a luz esfria, cada partícula de luz carrega menos energia. No mesmo intervalo, o volume que contém essas partículas também cresce.',
  'conservacao-local-e-fluido':
    'A luz perdeu importância na expansão e a matéria formou galáxias. Para descobrir quanta matéria há nelas, volte a observar as órbitas.',
  'viagem-halo':
    'Os marcadores da borda continuam rápidos no modelo com um halo. Use o tamanho das órbitas para estimar quanta massa essa rapidez exige.',
  'massa-dentro-da-orbita':
    'Em uma galáxia, a atração mantém as estrelas em órbita. Em escalas muito maiores, acompanhamos como a distância entre galáxias muda de uma época para outra.',
  'viagem-aceleracao':
    'Os passos mais largos mostram que a separação cresce cada vez mais depressa. Dividir essa rapidez pela distância do próprio par responde a outra pergunta.',
  'inventario-da-expansao':
    'A taxa por unidade de distância pode diminuir enquanto o mesmo par se afasta cada vez mais depressa. Para estudar a aceleração, varie agora a proporção de matéria.',
  'sinal-da-aceleracao':
    'A matéria e a energia escura afetam a aceleração com pesos diferentes. A mudança de sinal e o empate entre as densidades são dois acontecimentos distintos.',
  'quando-as-densidades-se-igualam':
    'A matéria era mais importante no passado. Resta entender como pequenas diferenças na sua distribuição deram origem às concentrações que vemos hoje.',
  'viagem-universo':
    'Mudar a atração altera o desenho das concentrações. Para comparar épocas, observe a diferença entre uma região e a média de sua própria época.',
  'crescimento-de-uma-sobredensidade':
    'O contraste aumentou neste exemplo. Dê à matéria uma velocidade inicial diferente e veja se um excesso de densidade sempre precisa crescer.',
  'modos-de-crescimento':
    'Há soluções em que uma diferença diminui. Vamos seguir agora a parte que cresce e comparar seu ritmo com o da expansão.',
  'taxa-logaritmica-de-crescimento':
    'O modelo prevê quanto as concentrações podem crescer. Para confrontá-lo com o céu, precisamos primeiro recolher a luz das galáxias.',
  'viagem-telescopio':
    'A abertura recolheu mais luz no mesmo tempo. Compare o tamanho dos espelhos usando uma unidade comum de área.',
  'razoes-e-luz-coletada':
    'Coletar luz torna visíveis estrelas fracas. Para descobrir se uma delas está próxima, observe a mesma estrela de dois lugares.',
  'viagem-paralaxe':
    'Você já viu o salto mudar com a distância do dedo. Use agora o tamanho do salto de uma estrela para estimar sua distância.',
  'paralaxe-triangulo':
    'As estrelas parecem saltar muito pouco. Vamos repetir a medida com uma unidade angular menor e distinguir o salto inteiro da metade usada na conta.',
  'a-regua-da-paralaxe':
    'Quando o salto fica pequeno demais para o instrumento, outras pistas entram em cena. Uma delas é a quantidade de luz que recebemos.',
  'viagem-velas':
    'O brilho pode fornecer uma distância. Quando a luz levou bilhões de anos para chegar, o tamanho aparente de uma galáxia pede outra medida de distância.',
  'luz-na-metrica-flrw':
    'Para transformar um ângulo em distância, precisamos conhecer o tamanho físico de alguma coisa. Um padrão entre muitas galáxias pode fornecer essa régua.',
  'viagem-eco':
    'A posição do pequeno pico guarda a distância percorrida pela onda. Para estimar o comprimento da régua, varie o instante em que a onda deixa sua marca.',
  'horizonte-sonoro-do-arrasto':
    'Com o comprimento da régua estimado, podemos procurá-la no céu de dois jeitos, de um lado para o outro e ao longo da linha de visão.',
  'regua-transversal-e-radial':
    'Medir uma régua em muitos lugares ajuda a reduzir a incerteza. Mas o que acontece se todas as medições compartilharem o mesmo desvio?',
  'viagem-evidencia':
    'No instrumento bem ajustado, a média melhora com novas leituras independentes. Comece repetindo uma medida de tempo e acompanhe o tamanho da incerteza.',
  'precisao-e-desvio':
    'Uma média bem determinada ainda pode ficar longe do valor correto. Antes de confiar no sensor, observe o que ele marca sem nenhuma carga.',
  'reta-de-calibracao':
    'Agora conhecemos o sinal que já estava ali e quanto ele varia a cada novo empurrão. Vamos fazer o caminho de volta, do sinal para a força.',
  'inverter-uma-medida':
    'Reconstruímos uma causa possível a partir de uma leitura. Quando o instrumento tem incerteza, várias causas podem combinar com o mesmo resultado.',
  'prior-e-verossimilhanca':
    'Duas previsões podem empatar diante de uma medida. Se a própria calibração também for incerta, o intervalo de previsões compatíveis pode se alargar.',
  'marginalizar-uma-calibracao':
    'Dois observatórios podem usar a mesma referência. Nesse caso, parte da incerteza é compartilhada e a comparação muda.',
  'diferencas-com-covariancia':
    'A importância de uma discordância depende dos erros que as medidas compartilham. Aplique esse cuidado a duas estimativas reais da expansão de hoje.',
  'viagem-hubble':
    'Para acompanhar a primeira medida, comece com um conjunto ideal de galáxias próximas. Compare quanto cada uma se afasta a cada segundo.',
  'inclinacao-do-diagrama-de-hubble':
    'O modelo usou apenas o afastamento causado pela expansão. Acrescente agora um movimento local, como o provocado pela atração de um grupo vizinho.',
  'velocidade-peculiar-na-escala-local':
    'Para reduzir a influência da vizinhança, podemos olhar mais longe e usar a régua primordial. Aí surge uma nova dúvida sobre o comprimento dessa régua.',
  'degenerescencia-regua-e-hubble':
    'Quando duas explicações combinam com o mesmo sinal, uma observação independente pode separá-las. Em uma colisão de aglomerados, podemos comparar o mapa do gás com o mapa da massa.',
  'viagem-escuro':
    'Para construir o mapa da massa, estudamos como a luz de fundo se deforma. Experimente concentrar mais matéria na mesma área ao longo da linha de visão.',
  'convergencia-e-massa-projetada':
    'O desvio da luz ajuda a localizar a matéria escura. A energia escura é outra questão, investigada pela história da expansão. O que essa história permite dizer sobre o futuro?',
  'viagem-destinos':
    'Um futuro possível depende de como a energia escura muda com a expansão. Compare sua evolução com a da matéria em volumes cada vez maiores.',
  'pressao-e-diluicao':
    'Até aqui, a relação entre pressão e densidade seguiu uma regra fixa. O que as observações poderiam revelar se essa relação mudasse com a época?',
  'historia-de-uma-equacao-de-estado':
    'A história da expansão determina quanto tempo havia entre duas épocas. Esse intervalo também limita o crescimento dos buracos negros que já existiam no Universo jovem.',
  'viagem-sementes':
    'A linha do gráfico marca uma massa enorme. Para imaginar suas dimensões, converta a massa em tamanho do horizonte de um buraco negro idealizado.',
  'o-tamanho-do-horizonte':
    'Estudamos um objeto invisível pela influência que exerce sobre a luz. Com outra física e em outra escala, uma pequena falta de luz pode revelar um mundo.',
  'viagem-vida':
    'Uma passagem deixa uma queda de brilho. Para confiar num sinal tão pequeno, precisamos distinguir uma variação real das flutuações na contagem da luz.',
  'quantos-fotons-fazem-uma-deteccao':
    'De volta à janela, imagine alguém observando o trânsito da Terra diante do Sol. Uma pequena queda de brilho denunciaria o nosso planeta. Que outra pista revelaria que há alguém aqui para fazer perguntas?',
};
function label(p: Place) {
  return {
    ...p,
    question: p.station ? book.find((s) => s.id === p.group)!.q : firstLook[p.key as LessonVisualSlug].question,
  };
}
export const directory = itinerary.map(label);
export type Destination = (typeof directory)[number];
export function thread(key: string) {
  const p = byKey.get(key);
  if (!p || !transitions[key]) throw new Error('Aula fora da jornada ' + key);
  const i = p.number - 1;
  return {
    here: directory[i],
    previous: directory[i - 1] ?? null,
    next: directory[i + 1] ?? null,
    transition: transitions[key],
    total: directory.length,
    lessons: p.station ? directory.filter((x) => x.group === p.group && !x.station) : [],
  };
}
export type Thread = ReturnType<typeof thread>;
