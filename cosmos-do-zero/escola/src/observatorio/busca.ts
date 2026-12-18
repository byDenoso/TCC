// Termos de quem chega à viagem pelo fenômeno, sem conhecer seu nome.
const aliases: Record<number, string> = {
  5: 'fases da lua crescente minguante',
  9: 'sol apagasse desaparecesse',
  13: 'cor temperatura',
  22: 'orion tres marias webb poeira',
  26: 'por que a lua nao cai na terra orbita satelite gravidade',
  37: 'anel de einstein lentes gravitacionais',
  50: 'buraco negro sombra horizonte',
  51: 'gps celular mapa relogio satelite',
  52: 'buraco negro orbita',
  62: 'big bang idade universo',
  65: 'big bang centro universo',
  74: 'fundo cosmico cmb',
  75: 'eclipse solar lua',
  79: 'materia escura',
  81: 'energia escura supernova',
  106: 'hubble h0 expansao',
  115: 'buraco negro',
  117: 'exoplaneta planeta transitando tess',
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
  let total = 0;
  for (const t of q) {
    if (primary.includes(t)) total += 6;
    else if (primary.some((w) => w.startsWith(t))) total += 4;
    else if (words.some((w) => w.startsWith(t))) total++;
    else return 0;
  }
  return total;
}
