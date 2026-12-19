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
