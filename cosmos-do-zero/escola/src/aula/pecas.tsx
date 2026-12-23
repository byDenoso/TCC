// Peças que os visuais do modo aula dividem: cores, medidas do quadro e pequenos desenhos.
export const COR = {
  papel: 'var(--aula-papel)',
  tinta: 'var(--aula-tinta)',
  azul: 'var(--aula-azul)',
  azulClaro: 'var(--aula-azul-claro)',
  laranja: 'var(--aula-luz)',
  suave: 'var(--aula-suave)',
  rua: 'var(--aula-rua)',
  neve: '#f4f6fb',
};
export type Props = { acao: string; desde: number; local: number; params: Record<string, string | number> };
export const W = 800,
  H = 450;
export const frac = (x: number) => x - Math.floor(x);
export const entrada = (desde: number, d = 0.6) => Math.min(1, Math.max(0, desde / d));
export const num = (v: string | number | undefined, d: number) => (v === undefined ? d : Number(v));

export function Pessoa({ x, y, cor }: { x: number; y: number; cor: string }) {
  return (
    <g>
      <circle cx={x} cy={y - 52} r={10} fill={cor} stroke={COR.tinta} strokeWidth={2.5} />
      <path d={`M${x} ${y - 42} L${x} ${y - 16} M${x - 13} ${y - 34} L${x + 13} ${y - 34} M${x} ${y - 16} L${x - 10} ${y} M${x} ${y - 16} L${x + 10} ${y}`} stroke={COR.tinta} strokeWidth={3} fill="none" />
    </g>
  );
}
export function Selo({ x, y, texto }: { x: number; y: number; texto: string }) {
  return (
    <g>
      <rect x={x - 70} y={y - 22} width={140} height={32} rx={16} fill={COR.laranja} />
      <text x={x} y={y} textAnchor="middle" className="aula-selo">{texto}</text>
    </g>
  );
}
