// A direção depende do que faz sentido manipular em cada cena.
const wide = [
  1, 6, 10, 15, 22, 28, 32, 37, 40, 48, 50, 53, 58, 65, 67, 72, 75, 79, 85, 92, 96, 100, 106, 110, 117, 118,
];
const dark = [
  5, 9, 11, 19, 22, 26, 32, 37, 47, 50, 53, 56, 58, 65, 68, 74, 75, 77, 79, 81, 89, 96, 103, 106, 108, 111,
  115, 117, 118,
];
const lab = [
  3, 7, 13, 17, 21, 24, 29, 34, 39, 44, 49, 51, 60, 63, 70, 73, 82, 87, 91, 94, 99, 102, 105, 109, 114,
];
const compare = [
  2, 16, 22, 27, 35, 38, 41, 46, 51, 55, 61, 63, 69, 74, 77, 80, 83, 87, 91, 92, 98, 100, 102, 103, 104, 106,
  112, 113, 114, 115,
];
const sequence = [
  4, 9, 10, 11, 20, 31, 32, 43, 47, 48, 53, 56, 57, 62, 68, 71, 72, 78, 81, 82, 84, 86, 88, 95, 97, 107, 108,
  110, 116, 117,
];
const touch = [
  1, 5, 6, 8, 15, 19, 24, 26, 29, 30, 33, 37, 40, 42, 44, 45, 50, 54, 58, 65, 66, 70, 75, 90, 93, 94, 101,
  118,
];
export function layout(n: number) {
  const type = wide.includes(n) ? 'ex-wide' : n % 4 === 2 || n % 4 === 3 ? 'ex-left' : 'ex-right';
  return (
    type +
    ' ' +
    (dark.includes(n) ? 'midnight' : lab.includes(n) ? 'workbench' : 'paper') +
    ' mode-' +
    mode(n)
  );
}
export function mode(n: number) {
  if ([26,30].includes(n)) return 'launch';
  if ([40, 77, 90, 93, 102, 106, 112, 113, 114, 115].includes(n)) return 'time';
  return n === 50
    ? 'horizon'
    : compare.includes(n)
      ? 'pair'
      : sequence.includes(n)
        ? 'time'
        : touch.includes(n)
          ? 'touch'
          : [7, 18, 59, 96, 99].includes(n)
            ? 'steps'
            : 'rail';
}
export const prompts: Record<number, string> = {
  1: 'Gire o globo',
  5: 'Deslize sobre a Lua',
  6: 'Mova o observador',
  8: 'Mova a placa',
  15: 'Arraste o espectro',
  19: 'Mova a sirene',
  24: 'Desloque a carga',
  26: 'Lance a estação',
  29: 'Suba com a balança',
  30: 'Lance a sonda',
  33: 'Arraste a Lua',
  37: 'Arraste até alinhar',
  40: 'Abra o Sol',
  42: 'Empurre o sofá',
  44: 'Comprima o ar',
  45: 'Mova o êmbolo',
  50: 'Incline o disco',
  54: 'Mova o anel',
  58: 'Aproxime os fios',
  65: 'Toque em outra galáxia',
  66: 'Estique o espaço',
  70: 'Aproxime os quarks',
  75: 'Arraste a Lua',
  90: 'Abra o espelho',
  93: 'Afaste a estrela',
  94: 'Mova o farol',
  101: 'Ilumine o sensor',
  118: 'Acumule luz',
};
export const actions: Record<number, string[]> = {
  1: ['Índico', 'Brasil', 'África'],
  5: ['Nova', 'Cheia', 'Minguante'],
  6: ['Perto', 'Encaixar', 'Longe'],
  15: ['Separar', 'Alinhar'],
  26: ['Cair', 'Elipse', 'Circular'],
  30: ['Voltar', 'Escapar'],
  37: ['Desalinhar', 'Fechar anel'],
  40: ['Superfície', 'Núcleo'],
  103: ['Poucas explosões', 'Muitas explosões'],
  106: ['Luz antiga', 'Estrelas próximas'],
  65: ['Juntas', 'Afastadas'],
  75: ['Separar', 'Eclipsar'],
  90: ['Inicial', 'Dobro'],
  118: ['Breve', 'Longa'],
};
export const positions: Record<number, number[]> = {
  1: [0, 64, 100],
  5: [0, 50, 75],
  6: [0, 35, 100],
  26: [15, 86, 100],
};
export const notes: Record<number, string> = {
  1: 'Seu endereço cósmico',
  6: 'Uma experiência de rua',
  11: 'Diário de bordo',
  22: 'Observatório',
  26: 'Sala de lançamento',
  32: 'O tempo de uma órbita',
  37: 'Lente gravitacional',
  40: 'Por dentro da estrela',
  50: 'À beira do horizonte',
  51: 'Relógios em órbita',
  53: 'Um ano galáctico',
  58: 'A trama de galáxias',
  65: 'Escolha um ponto de vista',
  75: 'Na sombra da Lua',
  77: 'A luz mais antiga',
  79: 'Uma pista invisível',
  89: 'Coletando luz',
  96: 'Arqueologia do cosmos',
  100: 'Teste de precisão',
  106: 'Duas pistas do Universo',
  110: 'A colisão',
  117: 'Investigação de exoplanetas',
  118: 'O limite da descoberta',
};
