import { readFileSync } from 'node:fs';
const headers = readFileSync('src/observatorio/roteiro.txt', 'utf8')
  .trim()
  .split('\n')
  .map((row) => row.split('|')[0]);
export const opening = (n: number) => headers[n - 1];
