// Modo aula: uma lição tocada como um filme.
// O roteiro é dado (JSON em content/roteiros/). Este módulo valida o roteiro e o transforma
// num plano temporal único. O plano é função pura do roteiro, das escolhas do aluno e das
// durações dos áudios conhecidos, de modo que avançar, voltar e trocar de resposta só
// recalculam números, sem estado escondido.

export const VISUAIS = {
  titulo: ['entrar'],
  'dois-relogios': ['iguais', 'um-atrasa', 'lado-a-lado'],
  'trem-relampagos': ['trem', 'raios', 'luz-plataforma', 'luz-trem'],
  'onibus-bola': ['dentro', 'fora', 'rastro'],
  'relogio-de-luz': ['parado', 'movendo', 'rastro', 'triangulo'],
  numero: ["pergunta", "revelar"],
  cartao: ['entrar'],
  esteira: ['na-esteira', 'no-chao', 'passos', 'lados', 'soma', 'duelo', 'empate'],
  trilho: ['passa', 'marcas', 'travessia', 'contar', 'sinal', 'medir', 'medido'],
  'rolo-de-papel': ['riscar', 'parado', 'rapido', 'cruza', 'vai-e-volta'],
  frenagem: ['dois', 'quatro-vezes', 'correndo', 'freando', 'metades', 'susto', 'reacao', 'fatias', 'media', 'conta', 'total', 'dobro'],
  torre: ['misterio', 'olhar', 'duas', 'rampas-do-olhar', 'magico', 'um-metro', 'outros-angulos', 'olhos', 'conta', 'resposta'],
  fecho: ['entrar'],
} as const;
export type TipoVisual = keyof typeof VISUAIS;

export type Fala = {
  id: string;
  texto: string; // trechos entre *asteriscos* ganham o sublinhado laranja
  acao?: string; // instrução para o visual da cena (ver VISUAIS)
  audio?: string; // caminho em /public, ex.: /aulas/<slug>/audio/<id>.mp3
};
export type Opcao = {
  texto: string;
  correta: boolean;
  falas: Fala[];
  valor?: string; // resposta numérica enviada ao exercício da aula quando a pausa tem exercicio: true
};
export type Pausa = {
  pergunta: string;
  opcoes: Opcao[];
  exercicio?: boolean; // a pausa repete o exercício da aula e registra a tentativa no Meu espaço
};
export type Cena = {
  id: string;
  capitulo: string;
  papel?: string; // conflito, identificacao, analogia, ponte, gancho, disputa, wow, resolucao, aplicacao, humor, fecho
  visual: { tipo: TipoVisual; params?: Record<string, string | number> };
  falas: Fala[];
  pausa?: Pausa;
  depois?: Fala[]; // falas comuns a todas as respostas, depois do retorno da pausa
};
export type Roteiro = {
  versao: 1;
  slug: string; // igual ao slug da aula em content/*.mdx
  titulo: string;
  voz: string;
  palavras_por_segundo?: number;
  // Pasta em /public com um .mp3 por fala, nomeado pelo id da fala (ex.: /aulas/<slug>/audio/).
  // Ausente enquanto a narração gravada não existir: o player usa a voz do navegador ou só legendas.
  audio_base?: string;
  // Duração (s) e volume da voz (um algarismo de 0 a 9 a cada 50 ms) de cada fala gravada.
  // Vem de <audio_base>voz.json, escrito por scripts/voz.mjs, e é juntado ao roteiro na construção.
  gravacao?: Record<string, { d: number; n: string }>;
  referencias: { texto: string; url?: string }[];
  cenas: Cena[];
};

export type Trecho = {
  fala: Fala;
  cena: number;
  inicio: number;
  fim: number;
  ramo?: number; // índice da opção, quando a fala é a resposta a uma pausa
};
export type Parada = { cena: number; t: number; pausa: Pausa; escolha?: number };
export type Plano = {
  total: number;
  cenas: { inicio: number; fim: number }[];
  trechos: Trecho[];
  paradas: Parada[];
  capitulos: { nome: string; t: number }[];
};

const RESPIRO = 0.35; // silêncio entre falas
const ENTRADA = 0.6; // tempo para o visual entrar antes da primeira fala
export const PPS_PADRAO = 2.45; // palavras por segundo da narração em PT-BR (~147 por minuto)

export function limpar(texto: string) {
  return texto.replace(/\*/g, '');
}
export function estimar(texto: string, pps = PPS_PADRAO) {
  const palavras = limpar(texto).trim().split(/\s+/).filter(Boolean).length;
  const pontos = (texto.match(/[.?!…:]/g) ?? []).length;
  return Math.max(1.4, palavras / pps + 0.25 * pontos);
}

// escolhas: índice da cena -> opção escolhida. Antes da escolha, o plano supõe a opção correta
// para que a barra de progresso já tenha um comprimento razoável.
export function planejar(
  r: Roteiro,
  escolhas: Record<number, number> = {},
  duracoes: Record<string, number> = {},
): Plano {
  const pps = r.palavras_por_segundo ?? PPS_PADRAO;
  // a gravação manda; sem ela, o tempo de leitura estimado
  const dur = (f: Fala) => duracoes[f.id] ?? estimar(f.texto, pps);
  let t = 0;
  const cenas: Plano['cenas'] = [],
    trechos: Trecho[] = [],
    paradas: Parada[] = [],
    capitulos: Plano['capitulos'] = [];
  r.cenas.forEach((c, i) => {
    const inicio = t;
    if (capitulos.at(-1)?.nome !== c.capitulo) capitulos.push({ nome: c.capitulo, t: inicio });
    t += ENTRADA;
    const falar = (f: Fala, ramo?: number) => {
      const d = dur(f);
      trechos.push({ fala: f, cena: i, inicio: t, fim: t + d, ramo });
      t += d + RESPIRO;
    };
    c.falas.forEach((f) => falar(f));
    if (c.pausa) {
      const escolha = escolhas[i];
      paradas.push({ cena: i, t, pausa: c.pausa, escolha });
      const ramo = escolha ?? Math.max(0, c.pausa.opcoes.findIndex((o) => o.correta));
      t += 0.2;
      c.pausa.opcoes[ramo].falas.forEach((f) => falar(f, ramo));
    }
    c.depois?.forEach((f) => falar(f));
    t += 0.4;
    cenas.push({ inicio, fim: t });
  });
  return { total: t, cenas, trechos, paradas, capitulos };
}

// Estado do filme num instante: cena, fala ativa e ação visual vigente.
export function instante(r: Roteiro, p: Plano, t: number) {
  let cena = p.cenas.findIndex((c) => t < c.fim);
  if (cena < 0) cena = p.cenas.length - 1;
  const dentro = p.trechos.filter((x) => x.cena === cena);
  const ativo = dentro.find((x) => t >= x.inicio && t < x.fim);
  let acao = '';
  for (const x of dentro) if (x.inicio <= t && x.fala.acao) acao = x.fala.acao;
  if (!acao) acao = dentro.find((x) => x.fala.acao)?.fala.acao ?? VISUAIS[r.cenas[cena].visual.tipo][0];
  const inicioAcao = [...dentro].reverse().find((x) => x.inicio <= t && x.fala.acao === acao)?.inicio ?? p.cenas[cena].inicio;
  return {
    cena,
    local: t - p.cenas[cena].inicio,
    duracao: p.cenas[cena].fim - p.cenas[cena].inicio,
    trecho: ativo,
    progresso: ativo ? (t - ativo.inicio) / (ativo.fim - ativo.inicio) : 0,
    acao,
    desdeAcao: t - inicioAcao,
  };
}

// Validação legível, pensada para quem escreve roteiros sem abrir o código.
export function validar(r: Roteiro, slugsDeAulas?: string[]): string[] {
  const erros: string[] = [];
  if (r.versao !== 1) erros.push('versao deve ser 1');
  if (!r.slug) erros.push('slug ausente');
  if (slugsDeAulas && !slugsDeAulas.includes(r.slug)) erros.push(`slug ${r.slug} não corresponde a nenhuma aula`);
  if (!r.cenas?.length) erros.push('roteiro sem cenas');
  const ids = new Set<string>();
  const verFala = (f: Fala, c: Cena) => {
    if (!f.id || !f.texto) erros.push(`fala sem id ou texto na cena ${c.id}`);
    if (ids.has(f.id)) erros.push(`id de fala repetido: ${f.id}`);
    ids.add(f.id);
    if ((f.texto.match(/\*/g) ?? []).length % 2) erros.push(`asterisco sem par em ${f.id}`);
    const acoes = VISUAIS[c.visual.tipo] as readonly string[] | undefined;
    if (f.acao && acoes && !acoes.includes(f.acao))
      erros.push(`ação "${f.acao}" (fala ${f.id}) não existe no visual ${c.visual.tipo}; use ${acoes.join(', ')}`);
    if (limpar(f.texto).split(/\s+/).length > 32) erros.push(`fala ${f.id} longa demais para legenda (máx. 32 palavras)`);
  };
  const cenas = new Set<string>();
  for (const c of r.cenas ?? []) {
    if (cenas.has(c.id)) erros.push(`id de cena repetido: ${c.id}`);
    cenas.add(c.id);
    if (!(c.visual?.tipo in VISUAIS)) erros.push(`visual desconhecido na cena ${c.id}: ${c.visual?.tipo}`);
    if (!c.falas?.length) erros.push(`cena ${c.id} sem falas`);
    c.falas?.forEach((f) => verFala(f, c));
    c.depois?.forEach((f) => verFala(f, c));
    if (c.pausa) {
      const o = c.pausa.opcoes ?? [];
      if (o.length < 2 || o.length > 3) erros.push(`pausa da cena ${c.id} precisa de 2 ou 3 opções`);
      if (o.filter((x) => x.correta).length !== 1) erros.push(`pausa da cena ${c.id} precisa de exatamente 1 opção correta`);
      if (c.pausa.exercicio && o.some((x) => !x.valor)) erros.push(`pausa-exercício da cena ${c.id}: toda opção precisa de valor`);
      o.forEach((x) => {
        if (!x.falas?.length) erros.push(`opção "${x.texto}" da cena ${c.id} sem falas de retorno`);
        x.falas?.forEach((f) => verFala(f, c));
      });
    }
  }
  return erros;
}

export function legenda(texto: string) {
  return texto.split(/(\*[^*]+\*)/g).filter(Boolean).map((s) => ({ texto: s.replace(/\*/g, ''), destaque: s.startsWith('*') }));
}
