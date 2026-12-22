// Biblioteca de visuais do modo aula. Cada visual é uma função pura do tempo:
// recebe a ação vigente e há quantos segundos ela começou, e desenha um SVG 16:9.
// Isso permite pausar, voltar e mudar a velocidade sem estado escondido.
// As cores vêm de styles/aula.css, que as tira da identidade do site (dia e noite).
import type { TipoVisual } from './roteiro';

export const COR = {
  papel: 'var(--aula-papel)',
  tinta: 'var(--aula-tinta)',
  azul: 'var(--aula-azul)',
  azulClaro: 'var(--aula-azul-claro)',
  laranja: 'var(--aula-luz)',
  suave: 'var(--aula-suave)',
};
type Props = { acao: string; desde: number; local: number; params: Record<string, string | number> };
const W = 800,
  H = 450;
const frac = (x: number) => x - Math.floor(x);
const entrada = (desde: number, d = 0.6) => Math.min(1, Math.max(0, desde / d));
const num = (v: string | number | undefined, d: number) => (v === undefined ? d : Number(v));

function Relogio({ x, y, r, angulo, rotulo, cor, leitura }: { x: number; y: number; r: number; angulo: number; rotulo: string; cor: string; leitura?: string }) {
  const a = ((angulo - 90) * Math.PI) / 180;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={COR.papel} stroke={COR.tinta} strokeWidth={4} />
      {Array.from({ length: 12 }, (_, i) => {
        const b = (i * Math.PI) / 6;
        return <line key={i} x1={x + Math.cos(b) * r * 0.82} y1={y + Math.sin(b) * r * 0.82} x2={x + Math.cos(b) * r * 0.92} y2={y + Math.sin(b) * r * 0.92} stroke={COR.tinta} strokeWidth={i % 3 ? 2 : 4} />;
      })}
      <line x1={x} y1={y} x2={x + Math.cos(a) * r * 0.78} y2={y + Math.sin(a) * r * 0.78} stroke={cor} strokeWidth={5} strokeLinecap="round" />
      <circle cx={x} cy={y} r={6} fill={cor} />
      <text x={x} y={y + r + 34} textAnchor="middle" className="aula-rotulo">{rotulo}</text>
      {leitura && <text x={x} y={y - r - 18} textAnchor="middle" className="aula-leitura" fill={cor}>{leitura}</text>}
    </g>
  );
}

function DoisRelogios({ acao, desde, params }: Props) {
  const v = num(params.v, 0.8),
    lento = Math.sqrt(1 - v * v);
  const passo = 90; // graus por segundo, só para ser visível
  const atrasa = acao !== 'iguais';
  const angA = desde * passo,
    angB = desde * passo * (atrasa ? lento : 1);
  const balanco = atrasa ? Math.sin(desde * 2.2) * 18 : 0;
  const lado = acao === 'lado-a-lado';
  const tA = Math.min(10, desde * 2),
    tB = tA * lento;
  return (
    <g opacity={entrada(desde)}>
      <Relogio x={250} y={215} r={105} angulo={angA} rotulo="fica no laboratório" cor={COR.azul} leitura={lado ? tA.toFixed(1).replace('.', ',') + ' s' : undefined} />
      <g transform={`translate(${balanco} 0)`}>
        {atrasa && [0, 1, 2].map((i) => <line key={i} x1={400 + i * 4} y1={170 + i * 40} x2={430 + i * 4} y2={170 + i * 40} stroke={COR.laranja} strokeWidth={3} opacity={0.6} />)}
        <Relogio x={550} y={215} r={105} angulo={angB} rotulo={atrasa ? 'viaja a 80% da luz' : 'igualzinho'} cor={atrasa ? COR.laranja : COR.azul} leitura={lado ? tB.toFixed(1).replace('.', ',') + ' s' : undefined} />
      </g>
    </g>
  );
}

function TremRelampagos({ acao, desde }: Props) {
  const c = 210,
    v = 70,
    meio = 400,
    meia = 190;
  // A cena repete a cada 4,5 s. Os raios caem em τ = 0, com o trem centrado na plataforma.
  const tau = acao === 'trem' ? frac(desde / 4.5) * 4.5 - 3 : frac(desde / 4.5) * 4.5 - 1.2;
  const xc = meio + v * tau;
  const raios = tau >= 0 && acao !== 'trem';
  const frente = meio + meia,
    tras = meio - meia;
  const r = Math.max(0, c * tau);
  const chegouPlat = raios && tau >= meia / c;
  const chegouFrente = raios && tau >= meia / (c + v),
    chegouTras = raios && tau >= meia / (c - v);
  const foco = acao === 'luz-trem' ? 'trem' : acao === 'luz-plataforma' || acao === 'raios' ? 'plataforma' : '';
  return (
    <g>
      <rect x={-W} y={330} width={3 * W} height={10} fill={COR.tinta} />
      {Array.from({ length: 49 }, (_, i) => <rect key={i} x={i * 50 + 10 - W} y={340} width={30} height={6} fill={COR.suave} />)}
      <g transform={`translate(${xc - meia} 0)`}>
        <rect x={0} y={250} width={2 * meia} height={70} rx={10} fill={COR.azul} />
        {Array.from({ length: 7 }, (_, i) => <rect key={i} x={20 + i * 52} y={265} width={34} height={22} rx={3} fill={COR.azulClaro} />)}
        <circle cx={40} cy={322} r={9} fill={COR.tinta} />
        <circle cx={2 * meia - 40} cy={322} r={9} fill={COR.tinta} />
        <Pessoa x={meia} y={250} cor={foco === 'trem' ? COR.laranja : COR.papel} />
      </g>
      <Pessoa x={meio} y={428} cor={foco === 'plataforma' ? COR.laranja : COR.papel} />
      <text x={meio + 26} y={402} className="aula-rotulo">na plataforma</text>
      <text x={xc} y={172} textAnchor="middle" className="aula-rotulo">no trem</text>
      {raios && (
        <>
          {[tras, frente].map((x) => (
            <g key={x}>
              {tau < 0.35 && <path d={`M${x} 40 L${x - 14} 150 L${x + 6} 150 L${x - 10} 250`} stroke={COR.laranja} strokeWidth={6} fill="none" />}
              <circle cx={x} cy={300} r={r} fill="none" stroke={COR.laranja} strokeWidth={2} opacity={Math.max(0, 0.5 - tau * 0.12)} />
              <circle cx={x} cy={300} r={10} fill={COR.laranja} opacity={Math.max(0, 1 - tau * 2)} />
            </g>
          ))}
          {[tras + r, frente - r].map((x, i) => x > 0 && x < W && <circle key={i} cx={x} cy={300} r={7} fill={COR.laranja} />)}
        </>
      )}
      {foco === 'plataforma' && chegouPlat && <Selo x={meio - 100} y={402} texto="os dois juntos" />}
      {foco === 'trem' && chegouFrente && <Selo x={xc + 105} y={222} texto="1º · frente" />}
      {foco === 'trem' && chegouTras && <Selo x={xc - 105} y={222} texto="2º · trás" />}
    </g>
  );
}
function Pessoa({ x, y, cor }: { x: number; y: number; cor: string }) {
  return (
    <g>
      <circle cx={x} cy={y - 52} r={10} fill={cor} stroke={COR.tinta} strokeWidth={2.5} />
      <path d={`M${x} ${y - 42} L${x} ${y - 16} M${x - 13} ${y - 34} L${x + 13} ${y - 34} M${x} ${y - 16} L${x - 10} ${y} M${x} ${y - 16} L${x + 10} ${y}`} stroke={COR.tinta} strokeWidth={3} fill="none" />
    </g>
  );
}
function Selo({ x, y, texto }: { x: number; y: number; texto: string }) {
  return (
    <g>
      <rect x={x - 70} y={y - 22} width={140} height={32} rx={16} fill={COR.laranja} />
      <text x={x} y={y} textAnchor="middle" className="aula-selo">{texto}</text>
    </g>
  );
}

function OnibusBola({ acao, desde }: Props) {
  const T = 1.4,
    alt = 95,
    vb = 110;
  const dentro = acao === 'dentro';
  const ciclo = 4 * T;
  const s = frac(desde / ciclo) * ciclo;
  const xBus = dentro ? 400 : 120 + vb * s;
  const f = frac(desde / T);
  const yBola = 300 - 4 * alt * f * (1 - f);
  const rastro: string[] = [];
  if (acao === 'rastro')
    for (let k = 0; k <= 60; k++) {
      const q = (s * k) / 60;
      const g = frac(q / T);
      rastro.push(`${k ? 'L' : 'M'}${120 + vb * q} ${300 - 4 * alt * g * (1 - g)}`);
    }
  return (
    <g>
      <rect x={-W} y={360} width={3 * W} height={8} fill={COR.tinta} />
      {Array.from({ length: 27 }, (_, i) => {
        const x = (dentro ? ((i * 110 - vb * desde) % 2970 + 2970) % 2970 : i * 110) - 990;
        return <rect key={i} x={x} y={300} width={8} height={60} fill={COR.suave} />;
      })}
      <g transform={`translate(${xBus - 130} 0)`}>
        <rect x={0} y={170} width={260} height={175} rx={18} fill="none" stroke={COR.azul} strokeWidth={6} />
        <rect x={0} y={318} width={260} height={27} fill={COR.azul} />
        <circle cx={55} cy={352} r={16} fill={COR.tinta} />
        <circle cx={205} cy={352} r={16} fill={COR.tinta} />
      </g>
      {acao === 'rastro' && <path d={rastro.join(' ')} stroke={COR.laranja} strokeWidth={3} fill="none" strokeDasharray="6 6" />}
      <circle cx={xBus} cy={yBola} r={13} fill={COR.laranja} />
      <text x={400} y={110} textAnchor="middle" className="aula-rotulo">{dentro ? 'visto de dentro do ônibus' : 'visto da calçada'}</text>
    </g>
  );
}

function RelogioDeLuz({ acao, desde, params }: Props) {
  const v = num(params.v, 0.6),
    g = 1 / Math.sqrt(1 - v * v);
  const L = 170,
    c = 170,
    base = 290,
    topo = base - L;
  const meio = (tt: number, periodo: number) => {
    const f = frac(tt / periodo);
    return f < 0.5 ? base - (2 * f) * L : topo + (2 * f - 1) * L;
  };
  if (acao === 'triangulo') {
    const p = entrada(desde, 1.2);
    const dx = v * g * L; // base do triângulo = v·Δt/2 em unidades de L
    const x0 = 330;
    return (
      <g>
        <line x1={x0} y1={base} x2={x0} y2={topo} stroke={COR.azul} strokeWidth={5} />
        <line x1={x0} y1={base} x2={x0 + dx * p} y2={base - L * p} stroke={COR.laranja} strokeWidth={5} />
        <line x1={x0} y1={base + 18} x2={x0 + dx * p} y2={base + 18} stroke={COR.tinta} strokeWidth={3} strokeDasharray="5 5" />
        <text x={x0 - 18} y={(base + topo) / 2} textAnchor="end" className="aula-rotulo" fill={COR.azul}>tempo de bordo</text>
        <text x={x0 + dx / 2 + 40} y={(base + topo) / 2 + 6} className="aula-rotulo" fill={COR.laranja} opacity={p}>tempo de fora</text>
        <text x={x0 + dx / 2} y={base + 50} textAnchor="middle" className="aula-rotulo" opacity={p}>o quanto a nave andou</text>
        <text x={400} y={70} textAnchor="middle" className="aula-titulo-pequeno">a diagonal é sempre maior que a subida</text>
      </g>
    );
  }
  const movendo = acao !== 'parado';
  const per0 = (2 * L) / c,
    per = movendo ? per0 * g : per0;
  const ciclo = 2 * per;
  const s = frac(desde / ciclo) * ciclo;
  const vx = (v * c) / 1; // px/s
  const x = movendo ? 240 + vx * s : 520;
  const rastro: string[] = [];
  if (movendo && acao === 'rastro')
    for (let k = 0; k <= 80; k++) {
      const q = (s * k) / 80;
      rastro.push(`${k ? 'L' : 'M'}${240 + vx * q} ${meio(q, per)}`);
    }
  const ticks = Math.floor(desde / per);
  return (
    <g>
      {movendo && (
        <g opacity={0.8}>
          <Espelhos x={80} topo={topo} base={base} />
          <circle cx={80} cy={meio(desde, per0)} r={9} fill={COR.azul} />
          <text x={80} y={base + 48} textAnchor="middle" className="aula-rotulo">parado</text>
          <text x={80} y={topo - 24} textAnchor="middle" className="aula-leitura" fill={COR.azul}>{tiques(Math.floor(desde / per0))}</text>
        </g>
      )}
      {acao === 'rastro' && <path d={rastro.join(' ')} stroke={COR.laranja} strokeWidth={3} fill="none" strokeDasharray="6 6" />}
      <Espelhos x={x} topo={topo} base={base} />
      <circle cx={x} cy={meio(desde, per)} r={10} fill={COR.laranja} />
      <circle cx={x} cy={meio(desde, per)} r={20} fill={COR.laranja} opacity={0.2} />
      <text x={x} y={base + 48} textAnchor="middle" className="aula-rotulo">{movendo ? 'na nave' : 'relógio de luz'}</text>
      <text x={x} y={topo - 24} textAnchor="middle" className="aula-leitura" fill={COR.laranja}>{tiques(ticks)}</text>
    </g>
  );
}
const tiques = (n: number) => n + (n === 1 ? ' tique' : ' tiques');
function Espelhos({ x, topo, base }: { x: number; topo: number; base: number }) {
  return (
    <g>
      <rect x={x - 45} y={topo - 12} width={90} height={10} fill={COR.tinta} />
      <rect x={x - 45} y={base + 2} width={90} height={10} fill={COR.tinta} />
      <rect x={x - 48} y={topo - 12} width={96} height={base - topo + 24} fill="none" stroke={COR.suave} strokeWidth={1.5} strokeDasharray="3 5" />
    </g>
  );
}

function Numero({ acao, desde, params }: Props) {
  const revela = acao === 'revelar';
  const p = revela ? entrada(desde, 0.8) : 0;
  return (
    <g>
      <text x={230} y={250} textAnchor="middle" className="aula-numero" fill={COR.azul} opacity={entrada(desde)}>{params.de}</text>
      <text x={230} y={310} textAnchor="middle" className="aula-rotulo">no relógio de bordo</text>
      <path d="M340 225 L450 225 M430 205 L452 225 L430 245" stroke={COR.tinta} strokeWidth={5} fill="none" opacity={entrada(desde)} />
      <g transform={`translate(590 250) scale(${0.7 + 0.5 * p})`}>
        <text x={0} y={0} textAnchor="middle" className="aula-numero" fill={revela ? COR.laranja : COR.suave}>{revela ? params.para : '?'}</text>
      </g>
      <text x={590} y={330} textAnchor="middle" className="aula-rotulo" opacity={revela ? 1 : 0.6}>no laboratório</text>
      <text x={400} y={90} textAnchor="middle" className="aula-titulo-pequeno">{params.legenda}</text>
    </g>
  );
}

function Icone({ nome, desde }: { nome: string; desde: number }) {
  if (nome === 'satelite') {
    const a = desde * 0.5;
    return (
      <g>
        <circle cx={400} cy={300} r={80} fill={COR.azul} />
        <path d="M340 280 q40 -30 70 0 q30 30 55 -5" stroke={COR.azulClaro} strokeWidth={8} fill="none" />
        <ellipse cx={400} cy={300} rx={190} ry={70} fill="none" stroke={COR.suave} strokeDasharray="4 6" />
        <g transform={`translate(${400 + Math.cos(a) * 190} ${300 + Math.sin(a) * 70})`}>
          <rect x={-10} y={-10} width={20} height={20} fill={COR.laranja} />
          <rect x={-38} y={-5} width={24} height={10} fill={COR.tinta} />
          <rect x={14} y={-5} width={24} height={10} fill={COR.tinta} />
        </g>
      </g>
    );
  }
  const a = (desde * 60 - 90) * (Math.PI / 180);
  return (
    <g>
      <rect x={370} y={170} width={60} height={260} rx={20} fill={COR.azul} />
      <circle cx={400} cy={300} r={70} fill={COR.papel} stroke={COR.tinta} strokeWidth={6} />
      <line x1={400} y1={300} x2={400 + Math.cos(a) * 52} y2={300 + Math.sin(a) * 52} stroke={COR.laranja} strokeWidth={5} strokeLinecap="round" />
      <line x1={400} y1={300} x2={400} y2={262} stroke={COR.tinta} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
}
function Cartao({ desde, params }: Props) {
  return (
    <g opacity={entrada(desde)}>
      <text x={400} y={78} textAnchor="middle" className="aula-titulo">{params.titulo}</text>
      <text x={400} y={118} textAnchor="middle" className="aula-rotulo">{params.texto}</text>
      <Icone nome={String(params.icone)} desde={desde} />
    </g>
  );
}
function Titulo({ desde, params }: Props) {
  return (
    <g opacity={entrada(desde)}>
      <text x={400} y={210} textAnchor="middle" className="aula-titulo">{params.titulo}</text>
      {params.subtitulo && <text x={400} y={260} textAnchor="middle" className="aula-rotulo">{params.subtitulo}</text>}
    </g>
  );
}
function Fecho({ desde }: Props) {
  const p = entrada(desde, 1.2);
  return (
    <g opacity={p}>
      <circle cx={400} cy={185} r={58} fill="none" stroke={COR.azul} strokeWidth={6} />
      <circle cx={400} cy={185} r={58} fill="none" stroke={COR.laranja} strokeWidth={6} strokeDasharray={`${364 * p} 400`} transform="rotate(-90 400 185)" />
      <text x={400} y={300} textAnchor="middle" className="aula-titulo">Cosmos do Zero</text>
      <text x={400} y={338} textAnchor="middle" className="aula-rotulo">uma escola do NEXO Research Institute</text>
    </g>
  );
}

const MAPA: Record<TipoVisual, (p: Props) => React.ReactElement> = {
  titulo: Titulo,
  'dois-relogios': DoisRelogios,
  'trem-relampagos': TremRelampagos,
  'onibus-bola': OnibusBola,
  'relogio-de-luz': RelogioDeLuz,
  numero: Numero,
  cartao: Cartao,
  fecho: Fecho,
};

export function Visual({ tipo, ...p }: Props & { tipo: TipoVisual }) {
  const V = MAPA[tipo];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="aula-svg" role="img" aria-label="Animação da cena">
      <V {...p} />
    </svg>
  );
}
