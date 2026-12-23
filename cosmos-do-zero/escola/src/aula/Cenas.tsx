// Cenas do primeiro capítulo da trilha: esteira, trilho, rolo de papel, frenagem e torre.
// Como em Visuais.tsx, cada uma é função pura da ação vigente e do tempo desde que ela começou.
import { COR, W, entrada, frac, Pessoa, type Props } from './pecas';

const menos = (n: number) => (n < 0 ? '−' + Math.abs(n) : String(n)).replace('.', ',');
const limitar = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const Chao = ({ y }: { y: number }) => <rect x={-W} y={y} width={3 * W} height={6} fill={COR.tinta} />;

export function Seta({ x1, x2, y, cor, texto, acima = true }: { x1: number; x2: number; y: number; cor: string; texto?: string; acima?: boolean }) {
  const s = Math.sign(x2 - x1) || 1,
    ponta = Math.min(14, Math.abs(x2 - x1));
  return (
    <g>
      <path d={`M${x1} ${y} L${x2 - s * ponta * 0.6} ${y}`} stroke={cor} strokeWidth={7} strokeLinecap="round" />
      <path d={`M${x2} ${y} l${-s * ponta} ${-ponta * 0.75} l0 ${ponta * 1.5} Z`} fill={cor} stroke={cor} strokeWidth={2} strokeLinejoin="round" />
      {texto && (
        <text x={(x1 + x2) / 2} y={acima ? y - 18 : y + 34} textAnchor="middle" className="aula-leitura" fill={cor}>{texto}</text>
      )}
    </g>
  );
}

// ---------- Esteira: um metro do chão vale 44 pontos ----------
const M = 44;
function Robo({ x, y, passo, andando = true }: { x: number; y: number; passo: number; andando?: boolean }) {
  const p = andando ? Math.sin(passo * 9) : 0;
  return (
    <g transform={`translate(${x} ${y - Math.abs(p) * 3}) scale(1.22)`}>
      <path d={`M-9 -22 L${-9 - p * 9} -2 l-9 0 M9 -22 L${9 + p * 9} -2 l-9 0`} stroke={COR.tinta} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={-22} y={-58} width={44} height={38} rx={10} fill={COR.azul} />
      <path d={`M14 -44 L${20 + p * 6} -30`} stroke={COR.tinta} strokeWidth={5} strokeLinecap="round" />
      <line x1={0} y1={-98} x2={0} y2={-112} stroke={COR.tinta} strokeWidth={4} />
      <circle cx={0} cy={-116} r={6} fill={COR.laranja} />
      <rect x={-26} y={-98} width={52} height={36} rx={13} fill={COR.papel} stroke={COR.tinta} strokeWidth={4} />
      <circle cx={-15} cy={-81} r={5} fill={COR.tinta} />
      <circle cx={1} cy={-81} r={5} fill={COR.tinta} />
      <path d="M-14 -71 q6 5 12 0" stroke={COR.tinta} strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
}
function Fita({ desloca }: { desloca: number }) {
  const o = ((desloca % M) + M) % M;
  return (
    <g>
      <rect x={-W} y={290} width={3 * W} height={26} fill={COR.azulClaro} />
      {Array.from({ length: 58 }, (_, i) => <path key={i} d={`M${-W + i * M + o} 294 l9 9 l-9 9`} stroke={COR.azul} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
      {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={-W + i * 132 + 20} cy={332} r={14} fill="none" stroke={COR.tinta} strokeWidth={4} />)}
    </g>
  );
}
function Marcas({ desloca }: { desloca: number }) {
  const o = ((desloca % M) + M) % M;
  return (
    <g>
      <Chao y={352} />
      {Array.from({ length: 58 }, (_, i) => <rect key={i} x={-W + i * M + o} y={358} width={4} height={13} fill={COR.suave} />)}
    </g>
  );
}
export function Esteira({ acao, desde }: Props) {
  if (acao === 'lados' || acao === 'soma' || acao === 'duelo') {
    const robo = acao === 'duelo' ? -3 : -1,
      px = 78,
      x0 = acao === 'duelo' ? 400 : 283;
    const p1 = entrada(desde, 0.7),
      p2 = entrada(desde - 0.7, 0.7),
      p3 = entrada(desde - 1.8, 0.7);
    if (acao === 'lados')
      return (
        <g>
          <line x1={90} y1={225} x2={710} y2={225} stroke={COR.suave} strokeWidth={4} />
          <Seta x1={400} x2={400 - 260 * p1} y={225} cor={COR.laranja} texto={p1 === 1 ? 'pra cá é menos' : undefined} />
          <Seta x1={400} x2={400 + 260 * p1} y={225} cor={COR.azul} texto={p1 === 1 ? 'pra cá é mais' : undefined} />
          <circle cx={400} cy={225} r={12} fill={COR.tinta} />
          <text x={400} y={275} textAnchor="middle" className="aula-rotulo">zero</text>
        </g>
      );
    return (
      <g>
        <text x={400} y={74} textAnchor="middle" className="aula-titulo-pequeno">a cada segundo</text>
        <line x1={x0} y1={110} x2={x0} y2={acao === 'soma' ? 372 : 300} stroke={COR.suave} strokeWidth={3} strokeDasharray="4 7" />
        <Seta x1={x0} x2={x0 + 3 * px * p1} y={155} cor={COR.azul} texto={p1 === 1 ? 'esteira +3' : undefined} />
        {p2 > 0 && <Seta x1={x0 + 3 * px} x2={x0 + 3 * px + robo * px * p2} y={245} cor={COR.laranja} texto={p2 === 1 ? 'robô ' + menos(robo) : undefined} />}
        {acao === 'soma' && p3 > 0 && <Seta x1={x0} x2={x0 + 2 * px * p3} y={340} cor={COR.tinta} texto={p3 === 1 ? 'no chão +2' : undefined} />}
        {acao === 'duelo' && <text x={400} y={385} textAnchor="middle" className="aula-numero" style={{ fontSize: 78 }} fill={COR.suave} opacity={p2}>?</text>}
      </g>
    );
  }
  if (acao === 'na-esteira') {
    const s = frac(desde / 6.5) * 6.5;
    const x = 560 - M * s;
    return (
      <g>
        <text x={400} y={84} textAnchor="middle" className="aula-rotulo">visto por quem vai em cima da esteira</text>
        <Marcas desloca={-3 * M * desde} />
        <Fita desloca={0} />
        <Pessoa x={650} y={290} cor={COR.laranja} />
        <line x1={560} y1={290} x2={560} y2={150} stroke={COR.suave} strokeWidth={3} strokeDasharray="5 7" />
        <Robo x={x} y={290} passo={desde} />
      </g>
    );
  }
  if (acao === 'empate') {
    return (
      <g>
        <text x={400} y={74} textAnchor="middle" className="aula-titulo-pequeno">+3 − 3 = 0</text>
        <Marcas desloca={0} />
        <Fita desloca={3 * M * desde} />
        <line x1={400} y1={96} x2={400} y2={352} stroke={COR.laranja} strokeWidth={3} strokeDasharray="5 7" />
        <Robo x={400} y={290} passo={desde * 1.9} />
        <Seta x1={456} x2={588} y={215} cor={COR.azul} texto="+3" />
        <Seta x1={344} x2={212} y={215} cor={COR.laranja} texto="−3" />
        <Pessoa x={120} y={438} cor={COR.laranja} />
        <text x={150} y={420} className="aula-rotulo">no chão, ele nem sai do lugar</text>
      </g>
    );
  }
  // Visto do chão: a fita anda 3 metros por segundo e o robô avança 2.
  const passos = acao === 'passos';
  // a contagem dos passos não recomeça: as marcas ficam na tela enquanto a Leda faz a conta
  const s = passos ? desde : frac(desde / 6.4) * 6.4;
  const x = passos ? 130 + 2 * M * Math.min(4, s) * 1.35 : 90 + 2 * M * s;
  const k = passos ? 1.35 : 1;
  return (
    <g>
      <text x={400} y={passos ? 46 : 84} textAnchor="middle" className="aula-rotulo">visto por quem ficou no chão</text>
      <Marcas desloca={0} />
      <Fita desloca={3 * M * k * (passos ? Math.min(4, s) : s)} />
      <Pessoa x={400} y={438} cor={COR.laranja} />
      {passos &&
        [1, 2, 3, 4].map((i) => {
          const a = 130 + 2 * M * k * (i - 1);
          return s >= i - 0.02 && (
            <g key={i}>
              <path d={`M${a} 122 q${M * k} -34 ${2 * M * k} 0`} stroke={COR.laranja} strokeWidth={5} fill="none" strokeLinecap="round" />
              <text x={a + M * k} y={94} textAnchor="middle" className="aula-leitura" fill={COR.laranja}>+2 m</text>
            </g>
          );
        })}
      <Robo x={x} y={290} passo={desde} andando={!passos || s < 4} />
    </g>
  );
}

// ---------- Trilho: um metro vale 72 pontos, com o zero em x = 290 ----------
const T0 = 290,
  TM = 72;
const naMarca = (m: number) => T0 + m * TM;
function Carrinho({ x, y = 292, giro = 0, fantasma, lado = -1 }: { x: number; y?: number; giro?: number; fantasma?: boolean; lado?: 1 | -1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${-lado * 1.25} 1.25)`} opacity={fantasma ? 0.35 : 1}>
      <path d="M-36 -18 L-36 -34 Q-36 -42 -28 -42 L-12 -42 L-4 -58 Q-2 -62 4 -62 L20 -62 Q26 -62 28 -56 L36 -34 L36 -18 Z" fill={COR.azul} />
      <path d="M2 -42 L8 -55 L18 -55 L23 -42 Z" fill={COR.papel} />
      <circle cx={-33} cy={-32} r={4.5} fill={COR.laranja} />
      {[-20, 20].map((r) => (
        <g key={r} transform={`translate(${r} -13) rotate(${giro * -lado})`}>
          <circle r={12} fill={COR.tinta} />
          <line x1={-8} x2={8} y1={0} y2={0} stroke={COR.papel} strokeWidth={3} />
        </g>
      ))}
      <path d="M0 -14 L0 0" stroke={COR.laranja} strokeWidth={4} />
    </g>
  );
}
function Regua({ y = 292, destaque = [0] as number[], de = -3, ate = 6 }) {
  return (
    <g>
      <rect x={-W} y={y} width={3 * W} height={6} fill={COR.tinta} />
      {Array.from({ length: ate - de + 1 }, (_, i) => de + i).map((m) => (
        <g key={m}>
          <rect x={naMarca(m) - 2} y={y + 6} width={4} height={destaque.includes(m) ? 24 : 14} fill={destaque.includes(m) ? COR.laranja : COR.suave} />
          <text x={naMarca(m)} y={y + 60} textAnchor="middle" className="aula-leitura" fill={destaque.includes(m) ? COR.laranja : COR.tinta} style={destaque.includes(m) ? { fontSize: 34 } : undefined}>{menos(m)}</text>
        </g>
      ))}
    </g>
  );
}
export function Trilho({ acao, desde }: Props) {
  if (acao === 'sinal') {
    const s = frac(desde / 4) * 4,
      d = 100 * (s - 0.6);
    return (
      <g>
        {[185, 355].map((y) => <rect key={y} x={-W} y={y} width={3 * W} height={6} fill={COR.tinta} />)}
        <Carrinho x={560 - d} y={185} giro={desde * 260} />
        <Carrinho x={240 + d} y={355} giro={desde * 260} lado={1} />
        <text x={400} y={82} textAnchor="middle" className="aula-leitura" fill={COR.laranja}>−2: pra esquerda</text>
        <text x={400} y={252} textAnchor="middle" className="aula-leitura" fill={COR.azul}>+2: pra direita</text>
        <text x={400} y={414} textAnchor="middle" className="aula-rotulo">a pressa é a mesma</text>
      </g>
    );
  }
  if (acao === 'marcas') {
    const p = entrada(desde - 0.4, 0.8);
    return (
      <g>
        <Regua />
        <Carrinho x={naMarca(2)} />
        {p > 0 && <Seta x1={naMarca(0) - 22} x2={naMarca(0) - 22 - 170 * p} y={140} cor={COR.laranja} texto={p === 1 ? 'menos' : undefined} />}
        {p > 0 && <Seta x1={naMarca(0) + 22} x2={naMarca(0) + 22 + 370 * p} y={140} cor={COR.azul} texto={p === 1 ? 'mais' : undefined} />}
      </g>
    );
  }
  if (acao === 'travessia' || acao === 'contar') {
    const s = frac(desde / 4.6) * 4.6;
    const t = acao === 'contar' ? 2 : limitar(s - 0.6, 0, 2);
    const arcos = acao === 'contar' ? Math.floor(limitar(desde / 0.55, 0, 4)) : 0;
    return (
      <g>
        <Regua destaque={[2, -2]} />
        <Carrinho x={naMarca(2)} fantasma />
        <Carrinho x={naMarca(2 - 2 * t)} giro={t * 520} />
        {Array.from({ length: arcos }, (_, i) => (
          <g key={i}>
            <path d={`M${naMarca(2 - i)} 196 q${-TM / 2} -44 ${-TM} 0`} stroke={COR.laranja} strokeWidth={5} fill="none" strokeLinecap="round" />
            <text x={naMarca(1.5 - i)} y={156} textAnchor="middle" className="aula-leitura" fill={COR.laranja}>{i + 1}</text>
          </g>
        ))}
        {acao === 'travessia' ? (
          <text x={400} y={110} textAnchor="middle" className="aula-leitura" fill={COR.azul}>{t.toFixed(1).replace('.', ',')} s</text>
        ) : (
          arcos === 4 && <text x={400} y={90} textAnchor="middle" className="aula-titulo-pequeno">4 metros em 2 segundos</text>
        )}
      </g>
    );
  }
  if (acao === 'medir' || acao === 'medido') {
    const p = acao === 'medido' ? entrada(desde, 0.9) : 0;
    return (
      <g>
        <Regua destaque={[6, 0]} />
        <Carrinho x={naMarca(6)} fantasma={acao === 'medido'} />
        <Carrinho x={naMarca(0)} />
        <text x={naMarca(6)} y={200} textAnchor="middle" className="aula-rotulo">1 segundo</text>
        <text x={naMarca(0)} y={200} textAnchor="middle" className="aula-rotulo">4 segundos</text>
        {p > 0 && <Seta x1={naMarca(6)} x2={naMarca(6) - 6 * TM * p} y={150} cor={COR.laranja} texto={p === 1 ? '−6 m em 3 s' : undefined} />}
        <text x={400} y={76} textAnchor="middle" className="aula-titulo" style={{ fill: acao === 'medido' ? COR.laranja : COR.suave }} opacity={acao === 'medido' ? p : 1}>
          {acao === 'medido' ? '−2 m/s' : '? m/s'}
        </text>
      </g>
    );
  }
  // passa: o carrinho cruza a pista inteira sem mudar a velocidade
  const s = frac((desde + 0.7) / 5.2) * 5.2;
  const m = 8 - 2.2 * s;
  return (
    <g>
      <Regua />
      <Carrinho x={naMarca(m)} giro={s * 420} />
      {Math.abs(m) < 0.75 && <circle cx={T0} cy={254} r={70} fill="none" stroke={COR.laranja} strokeWidth={4} opacity={1 - Math.abs(m) / 0.75} />}
    </g>
  );
}

// ---------- Rolo de papel: a caneta do elevador risca o papel que corre com o tempo ----------
const ANDAR = 50,
  TERREO = 225;
const alturaDo = (m: number) => TERREO - m * ANDAR;
const trechosDoElevador: Record<string, [number, number][]> = {
  // [instante, andar]; entre dois pontos a velocidade é constante
  riscar: [[0, 2.6], [5.2, -2.6], [6.4, -2.6]],
  parado: [[0, 2], [2.6, 2], [6.2, -2.4], [7, -2.4]],
  rapido: [[0, 2.7], [3, 1.1], [4.7, -2.6], [6.6, -2.6]],
  cruza: [[0, 2.6], [5.2, -2.6], [6.6, -2.6]],
  'vai-e-volta': [[0, 2.5], [2.5, -2.5], [5, 2.5], [8, 2.5]],
};
export function RoloDePapel({ acao, desde }: Props) {
  const pontos = trechosDoElevador[acao] ?? trechosDoElevador.riscar;
  const fim = pontos[pontos.length - 1][0],
    s = acao === 'vai-e-volta' ? Math.min(desde, fim) : frac(desde / fim) * fim,
    corre = 74; // pontos de papel por segundo
  const em = (t: number) => {
    const j = Math.max(1, pontos.findIndex((q) => q[0] >= t));
    const [a, b] = [pontos[j - 1], pontos[j]];
    return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]);
  };
  const caneta = 588;
  const ultimo = acao === 'riscar' || acao === 'cruza' ? 5.2 : acao === 'vai-e-volta' ? 5 : fim;
  const agora = Math.min(s, ultimo);
  const risco = [0, ...pontos.map((q) => q[0]).filter((t) => t > 0 && t < agora), agora].map((t) => [caneta - corre * (agora - t), alturaDo(em(t))]);
  const cruzou = acao === 'cruza' && agora > 2.6;
  return (
    <g>
      <rect x={-W} y={60} width={W + caneta} height={330} fill={COR.papel} />
      {Array.from({ length: 24 }, (_, i) => {
        const x = caneta - ((corre * agora) % corre) - i * corre;
        return <line key={i} x1={x} x2={x} y1={60} y2={390} stroke={COR.suave} strokeWidth={1.5} opacity={0.45} />;
      })}
      {[2, 1, -1, -2].map((a) => <line key={a} x1={-W} x2={caneta} y1={alturaDo(a)} y2={alturaDo(a)} stroke={COR.suave} strokeWidth={1.5} opacity={0.45} />)}
      <line x1={-W} x2={caneta} y1={TERREO} y2={TERREO} stroke={COR.tinta} strokeWidth={3} strokeDasharray="8 8" />
      <path d={risco.map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}`).join(' ')} stroke={COR.laranja} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {acao === 'vai-e-volta' && s >= 5 && (
        <g opacity={entrada(s - 5, 0.5)}>
          <line x1={caneta - corre * agora} x2={caneta} y1={alturaDo(2.5)} y2={alturaDo(2.5)} stroke={COR.azul} strokeWidth={5} strokeDasharray="12 9" />
          <text x={caneta - corre * 2.5} y={alturaDo(2.5) - 13} textAnchor="middle" className="aula-leitura" fill={COR.azul}>na média: zero</text>
        </g>
      )}
      {cruzou && (
        <g>
          <circle cx={caneta - corre * (agora - 2.6)} cy={TERREO} r={24} fill="none" stroke={COR.azul} strokeWidth={5} />
          <text x={caneta - corre * (agora - 2.6) + 34} y={TERREO - 22} className="aula-leitura" fill={COR.azul}>zero</text>
        </g>
      )}
      <rect x={612} y={46} width={96} height={358} rx={8} fill={COR.azulClaro} stroke={COR.tinta} strokeWidth={4} />
      {[2, 1, 0, -1, -2].map((a) => (
        <text key={a} x={728} y={alturaDo(a) + 9} className="aula-leitura" fill={a ? COR.tinta : COR.laranja}>{menos(a)}</text>
      ))}
      <line x1={660} x2={660} y1={48} y2={alturaDo(em(agora)) - 28} stroke={COR.tinta} strokeWidth={3} />
      <g transform={`translate(660 ${alturaDo(em(agora))})`}>
        <rect x={-34} y={-28} width={68} height={56} rx={6} fill={COR.azul} />
        <line x1={0} y1={-28} x2={0} y2={28} stroke={COR.papel} strokeWidth={3} />
        <path d="M-34 0 L-62 0" stroke={COR.tinta} strokeWidth={6} />
        <path d="M-60 -7 L-74 0 L-60 7 Z" fill={COR.laranja} stroke={COR.tinta} strokeWidth={2} />
      </g>
    </g>
  );
}

// ---------- Frenagem: 12 m/s perdendo 3 m/s a cada segundo, como na aula escrita ----------
const caminho = (t: number, v = 12) => {
  const u = Math.min(t, v / 3);
  return v * u - 1.5 * u * u;
};
export function Carro({ x, y, giro = 0, cor = COR.azul, freio, escala = 1 }: { x: number; y: number; giro?: number; cor?: string; freio?: boolean; escala?: number }) {
  // x é a posição do para-choque da frente
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <path d="M-112 -16 L-112 -38 Q-112 -46 -102 -48 L-88 -50 L-74 -72 Q-71 -77 -64 -77 L-38 -77 Q-32 -77 -28 -72 L-14 -52 Q0 -49 0 -36 L0 -16 Z" fill={cor} />
      <path d="M-78 -51 L-67 -68 L-54 -68 L-54 -51 Z M-48 -51 L-48 -68 L-37 -68 L-25 -51 Z" fill={COR.papel} />
      <rect x={-7} y={-39} width={8} height={9} rx={3} fill={COR.laranja} />
      <rect x={-114} y={-40} width={8} height={12} rx={3} fill={freio ? '#e0342b' : COR.suave} />
      {freio && <circle cx={-112} cy={-34} r={13} fill="#e0342b" opacity={0.25} />}
      {[-86, -25].map((r) => (
        <g key={r} transform={`translate(${r} -14) rotate(${giro})`}>
          <circle r={14} fill={COR.tinta} />
          <circle r={6} fill={COR.papel} />
          <line x1={0} x2={0} y1={-13} y2={-7} stroke={COR.papel} strokeWidth={3} />
        </g>
      ))}
    </g>
  );
}
function Rua({ y = 330, rola = 0 }: { y?: number; rola?: number }) {
  const o = ((rola % 90) + 90) % 90;
  return (
    <g>
      <rect x={-W} y={y} width={3 * W} height={36} fill={COR.rua} />
      {Array.from({ length: 29 }, (_, i) => <rect key={i} x={-W + i * 90 - o} y={y + 16} width={44} height={5} fill={COR.neve} />)}
    </g>
  );
}
const Faixa = ({ a, b, y, cor, texto, p = 1 }: { a: number; b: number; y: number; cor: string; texto: string; p?: number }) => (
  <g opacity={p}>
    <rect x={a + 1.5} y={y} width={Math.max(0, b - a - 3)} height={16} rx={5} fill={cor} />
    <text x={(a + b) / 2} y={y + 48} textAnchor="middle" className="aula-leitura" fill={COR.tinta}>{texto}</text>
  </g>
);
function Ponteiro({ x, y, r, v, max = 16, cor }: { x: number; y: number; r: number; v: number; max?: number; cor: string }) {
  const a = ((150 + (240 * v) / max) * Math.PI) / 180;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={COR.papel} stroke={cor} strokeWidth={r > 50 ? 7 : 5} />
      <line x1={x} y1={y} x2={x + Math.cos(a) * r * 0.74} y2={y + Math.sin(a) * r * 0.74} stroke={cor} strokeWidth={r > 50 ? 6 : 5} strokeLinecap="round" />
      <circle cx={x} cy={y} r={r * 0.11} fill={cor} />
    </g>
  );
}
export function Frenagem({ acao, desde }: Props) {
  if (acao === 'dois' || acao === 'quatro-vezes' || acao === 'dobro') {
    // o mais rápido precisa de 96 m: 5,9 pontos por metro
    const e = 5.9,
      x0 = 160;
    const t = acao === 'dois' ? -1 : Math.max(0, desde * (acao === 'dobro' ? 1.5 : 2.2) - 0.4);
    const anda = acao === 'dois' ? 0 : 1;
    const a = x0 + e * caminho(t, 12) * anda,
      b = x0 + e * caminho(t, 24) * anda;
    const pa = entrada(t - 4, 0.5) * anda,
      pb = entrada(t - 8, 0.5) * anda;
    const chega = acao === 'dois' ? -260 * Math.max(0, 1 - desde / 1.6) : 0;
    const m = acao === 'dobro';
    return (
      <g>
        <Rua y={170} rola={0} />
        <Rua y={338} rola={0} />
        <line x1={x0} y1={64} x2={x0} y2={386} stroke={COR.laranja} strokeWidth={4} strokeDasharray="7 7" />
        <text x={x0 + 14} y={82} className="aula-rotulo">freio!</text>
        <Carro x={a + chega} y={172} giro={a * 4 + chega * 3} freio={acao !== 'dois' || desde > 1.6} />
        <Carro x={b + chega * 1.6} y={340} giro={b * 4 + chega * 5} cor={COR.laranja} freio={acao !== 'dois' || desde > 1.6} />
        {acao === 'dois' && (
          <g opacity={entrada(desde - 1.4)}>
            <text x={x0 + 26} y={150} className="aula-leitura" fill={COR.azul}>1× a velocidade</text>
            <text x={x0 + 26} y={318} className="aula-leitura" fill={COR.tinta}>2× a velocidade</text>
          </g>
        )}
        {pa > 0 && <Faixa a={x0} b={x0 + e * 24} y={212} cor={COR.azul} texto={m ? '24 m' : '1×'} p={pa} />}
        {pb > 0 && <Faixa a={x0} b={x0 + e * 96} y={382} cor={COR.laranja} texto={m ? '96 m' : '4×'} p={pb} />}
      </g>
    );
  }
  if (acao === 'correndo' || acao === 'susto') {
    return (
      <g>
        <Ponteiro x={400} y={130} r={74} v={12} cor={COR.azul} />
        <text x={400} y={180} textAnchor="middle" className="aula-leitura" fill={COR.azul} style={{ paintOrder: 'stroke', stroke: COR.papel, strokeWidth: 7 }}>12 m/s</text>
        <Rua rola={desde * 330} />
        {[0, 1, 2].map((i) => <line key={i} x1={300 - i * 8 - frac(desde * 2 + i / 3) * 40} x2={268 - i * 8 - frac(desde * 2 + i / 3) * 40} y1={270 + i * 18} y2={270 + i * 18} stroke={COR.suave} strokeWidth={4} strokeLinecap="round" />)}
        <Carro x={468} y={332} giro={desde * 700} />
        {acao === 'susto' && (
          <g transform={`translate(560 ${238 - Math.abs(Math.sin(desde * 5)) * 7})`}>
            <path d="M-40 -34 Q-40 -52 -22 -52 L60 -52 Q78 -52 78 -34 L78 -6 Q78 12 60 12 L-8 12 L-34 32 L-26 10 Q-40 6 -40 -6 Z" fill={COR.laranja} />
            <text x={19} y={-9} textAnchor="middle" className="aula-selo" style={{ fontSize: 28 }}>opa!</text>
          </g>
        )}
      </g>
    );
  }
  if (acao === 'media' || acao === 'conta') {
    const vs = [12, 9, 6, 3, 0];
    return (
      <g>
        {vs.map((v, i) => {
          const meio = v === 6,
            p = entrada(desde - i * 0.28, 0.4);
          const x = 104 + i * 148;
          return (
            <g key={v} opacity={p}>
              <Ponteiro x={x} y={meio ? 150 : 158} r={meio ? 62 : 46} v={v} cor={meio ? COR.laranja : COR.azul} />
              <text x={x} y={258} textAnchor="middle" className="aula-leitura" fill={meio ? COR.laranja : COR.tinta} style={meio ? { fontSize: 40 } : undefined}>{v}</text>
            </g>
          );
        })}
        <text x={400} y={312} textAnchor="middle" className="aula-rotulo" opacity={entrada(desde - 1.5)}>de 12 até 0, a média é 6 metros por segundo</text>
        {acao === 'conta' && <text x={400} y={392} textAnchor="middle" className="aula-titulo" opacity={entrada(desde - 0.6)}>6 × 4 segundos = ?</text>}
      </g>
    );
  }
  if (acao === 'reacao') {
    const e = 17,
      x0 = 150,
      t = desde * 1.1;
    const susto = Math.min(1, t),
      x = x0 + e * (12 * susto + caminho(Math.max(0, t - 1)));
    return (
      <g>
        <Rua />
        <Carro x={x} y={332} giro={x * 4} freio={t >= 1} />
        <Faixa a={x0} b={x0 + e * 12 * susto} y={380} cor={COR.laranja} texto={susto === 1 ? '12 m de susto' : ''} />
        {t > 1 && <Faixa a={x0 + e * 12} b={Math.max(x0 + e * 12 + 4, x)} y={380} cor={COR.azul} texto={t >= 3.4 ? 'aqui o freio age' : ''} />}
        <text x={400} y={110} textAnchor="middle" className="aula-titulo-pequeno">{t < 1 ? 'o pé ainda não chegou no freio' : 'agora sim, freando'}</text>
      </g>
    );
  }
  // freando, metades, fatias, total: a mesma freada de 24 m, com marcas diferentes no chão
  const e = 23.5,
    x0 = 150;
  // as fatias aparecem no compasso da narração: a primeira só depois da frase de abertura
  const ritmo = acao === 'fatias' ? 0.42 : acao === 'freando' ? 0.78 : 1.1;
  // e o freio só pega quando a contagem começa: “doze, nove, seis, três, zero”
  const espera = acao === 'fatias' ? 2 : acao === 'freando' ? 3.45 : 0;
  const t = acao === 'total' ? 4 : Math.max(0, desde - espera) * ritmo;
  // antes do freio o carro segue a 12 m/s e quem passa é a rua
  const rodou = acao === 'freando' ? e * 12 * ritmo * Math.min(desde, espera) : 0;
  const x = x0 + e * caminho(t);
  const v = Math.max(0, 12 - 3 * t);
  const cortes = acao === 'metades' ? [0, 2, 4] : [0, 1, 2, 3, 4];
  const nomes = acao === 'metades' ? ['18 m', '6 m'] : ['10,5 m', '7,5 m', '4,5 m', '1,5 m'];
  return (
    <g>
      {acao === 'freando' && (
        <g>
          <Ponteiro x={400} y={128} r={72} v={v} cor={COR.azul} />
          <text x={400} y={232} textAnchor="middle" className="aula-leitura" fill={COR.azul}>{Math.max(0, 12 - 3 * Math.floor(Math.min(4, t) + 0.001))} m/s</text>
        </g>
      )}
      {acao === 'metades' && <text x={400} y={120} textAnchor="middle" className="aula-titulo-pequeno">2 segundos de cada lado</text>}
      {acao === 'fatias' && <text x={400} y={120} textAnchor="middle" className="aula-titulo-pequeno">um pedaço por segundo</text>}
      {acao === 'total' && (
        <g opacity={entrada(desde)}>
          <text x={x0 + e * 12} y={160} textAnchor="middle" className="aula-numero" fill={COR.laranja}>24 m</text>
          <path d={`M${x0} 218 L${x0} 200 L${x0 + e * 24} 200 L${x0 + e * 24} 218`} stroke={COR.laranja} strokeWidth={5} fill="none" strokeLinejoin="round" />
        </g>
      )}
      <Rua rola={rodou} />
      <Carro x={x} y={332} giro={(x + rodou) * 4} freio={t > 0} />
      {acao !== 'freando' &&
        cortes.slice(1).map((c, i) => {
          const a = x0 + e * caminho(cortes[i]),
            b = x0 + e * caminho(Math.min(c, t));
          const curta = acao !== 'metades' && i === 3;
          return t > cortes[i] && (
            <g key={c}>
              <Faixa a={a} b={b} y={380} cor={i % 2 ? COR.laranja : COR.azul} texto={t >= c && !curta ? nomes[i] : ''} />
              {curta && t >= c && <text x={b + 22} y={428} textAnchor="middle" className="aula-leitura" fill={COR.tinta}>{nomes[i]}</text>}
            </g>
          );
        })}
    </g>
  );
}

// ---------- Torre: um metro vale 25 pontos; o olho fica a 1,5 m do chão ----------
const PM = 25,
  SOLO = 398,
  OLHO = SOLO - 1.5 * PM;
function Olhador({ x, vira = 1 }: { x: number; vira?: 1 | -1 }) {
  return (
    <g transform={`translate(${x} ${SOLO}) scale(${0.72 * vira} 0.72)`}>
      <Pessoa x={0} y={0} cor={COR.laranja} />
    </g>
  );
}
function TorreAlta({ x, altura, largura = 62, some = 0 }: { x: number; altura: number; largura?: number; some?: number }) {
  const h = altura * PM,
    y = SOLO - h;
  return (
    <g>
      <rect x={x} y={y} width={largura} height={h} fill={COR.azul} />
      <path d={`M${x - 6} ${y} l0 -12 l14 0 l0 6 l${largura / 2 - 13} 0 l0 -6 l10 0 l0 6 l${largura / 2 - 13} 0 l0 -6 l14 0 l0 12 Z`} fill={COR.azul} opacity={1 - some} />
      {Array.from({ length: Math.floor(h / 46) }, (_, i) => <rect key={i} x={x + largura / 2 - 7} y={y + 22 + i * 46} width={14} height={20} rx={7} fill={COR.azulClaro} />)}
    </g>
  );
}
function Nuvem({ x, y, s = 1, o = 1 }: { x: number; y: number; s?: number; o?: number }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} d="M-90 34 Q-122 34 -120 6 Q-116 -20 -84 -18 Q-74 -58 -30 -54 Q4 -78 36 -48 Q78 -56 86 -18 Q122 -16 118 12 Q116 34 88 34 Z" fill={COR.neve} stroke={COR.suave} strokeWidth={4} />;
}
function Angulo({ x, y, graus, r = 62, lado = 1, texto }: { x: number; y: number; graus: number; r?: number; lado?: 1 | -1; texto?: string }) {
  const a = (graus * Math.PI) / 180;
  return (
    <g>
      <path d={`M${x + lado * r} ${y} A${r} ${r} 0 0 ${lado > 0 ? 0 : 1} ${x + lado * r * Math.cos(a)} ${y - r * Math.sin(a)}`} stroke={COR.laranja} strokeWidth={5} fill="none" />
      <text x={x + lado * (r + 12) * Math.cos(a / 2)} y={y - (r + 12) * Math.sin(a / 2) + 8} textAnchor={lado > 0 ? 'start' : 'end'} className="aula-leitura" fill={COR.tinta}>{texto ?? Math.round(graus) + '°'}</text>
    </g>
  );
}
export function Torre({ acao, desde }: Props) {
  const chao = <Chao y={SOLO} />;
  if (acao === 'duas' || acao === 'rampas-do-olhar') {
    const r = acao === 'rampas-do-olhar',
      p = r ? entrada(desde, 1.1) : 0;
    const alturas = [30, 45].map((g) => 10 * Math.tan((g * Math.PI) / 180));
    return (
      <g>
        <TorreAlta x={150 - 56} altura={alturas[0] + 1.5} largura={56} />
        <TorreAlta x={650} altura={alturas[1] + 1.5} largura={56} />
        {chao}
        {[-1, 1].map((l, i) => {
          const a = ((i ? 45 : 30) * Math.PI) / 180,
            c = r ? (250 / Math.cos(a)) * p + 105 * (1 - p) : 105;
          return (
            <g key={l}>
              <line x1={400} y1={OLHO} x2={400 + l * 150} y2={OLHO} stroke={COR.suave} strokeWidth={3} strokeDasharray="5 7" />
              <line x1={400} y1={OLHO} x2={400 + l * c * Math.cos(a)} y2={OLHO - c * Math.sin(a)} stroke={COR.laranja} strokeWidth={6} strokeLinecap="round" />
              <Angulo x={400} y={OLHO} graus={i ? 45 : 30} lado={l as 1 | -1} r={74} />
            </g>
          );
        })}
        <Olhador x={400} />
        {/* as nuvens escondem os topos até a pergunta ser respondida */}
        {p < 1 && <g opacity={1 - p}><Nuvem x={122 - 60 * p} y={196} s={1.12} /><Nuvem x={678 + 60 * p} y={196} s={1.12} /><Nuvem x={690 + 60 * p} y={118} s={0.95} /><Nuvem x={112 - 60 * p} y={118} s={0.95} /></g>}
        <text x={275} y={SOLO + 34} textAnchor="middle" className="aula-rotulo">10 m</text>
        <text x={525} y={SOLO + 34} textAnchor="middle" className="aula-rotulo">10 m</text>
      </g>
    );
  }
  if (acao === 'um-metro' || acao === 'outros-angulos') {
    const todas = acao === 'outros-angulos',
      base = todas ? 104 : 200;
    const lista = todas ? [30, 45, 60] : [45];
    return (
      <g>
        {lista.map((g, i) => {
          const x = todas ? 50 + i * 244 : 300,
            alt = base * Math.tan((g * Math.PI) / 180),
            // cada triângulo entra quando a narração chega nele
            q = todas ? [0.1, 1.3, 3.9][i] : 0,
            p = entrada(desde - q - 0.2, 0.7),
            y = 330;
          const nome = { 30: '0,58 m', 45: '1 m', 60: '1,73 m' }[g as 30 | 45 | 60];
          return (
            <g key={g} opacity={entrada(desde - q, 0.3)}>
              <path d={`M${x} ${y} L${x + base} ${y} L${x + base * p} ${y - alt * p} Z`} fill={COR.azulClaro} opacity={0.6} />
              <line x1={x} y1={y} x2={x + base} y2={y} stroke={COR.tinta} strokeWidth={5} />
              <line x1={x} y1={y} x2={x + base * p} y2={y - alt * p} stroke={COR.laranja} strokeWidth={6} strokeLinecap="round" />
              <line x1={x + base} y1={y} x2={x + base} y2={y - alt * p} stroke={COR.azul} strokeWidth={7} strokeLinecap="round" />
              <text x={x + base / 2} y={y + 36} textAnchor="middle" className="aula-rotulo">1 m</text>
              <text x={x + base + 12} y={y - alt / 2 + 9} className="aula-leitura" fill={COR.azul} opacity={p}>{nome}</text>
              <text x={x + base / 2} y={y + 78} textAnchor="middle" className="aula-leitura" fill={COR.tinta}>{g}°</text>
            </g>
          );
        })}
      </g>
    );
  }
  const d = acao === 'magico' ? 10 : 12,
    x0 = acao === 'magico' ? 245 : 225,
    xt = x0 + d * PM,
    H = d + 1.5,
    topo = SOLO - H * PM;
  if (acao === 'misterio')
    return (
      <g>
        <TorreAlta x={xt} altura={H} />
        {chao}
        <Olhador x={x0} />
        <path d={`M${xt + 96} ${SOLO} L${xt + 96} ${topo}`} stroke={COR.laranja} strokeWidth={5} strokeDasharray="10 9" />
        <path d={`M${xt + 82} ${SOLO} l28 0 M${xt + 82} ${topo} l28 0`} stroke={COR.laranja} strokeWidth={5} />
        <text x={xt + 116} y={(SOLO + topo) / 2 + 26} className="aula-numero" style={{ fontSize: 84 }} fill={COR.laranja}>?</text>
      </g>
    );
  const sobe = acao === 'olhar' ? 45 * limitar(frac(desde / 5) * 5 / 2.6, 0, 1) : 45;
  const a = (sobe * Math.PI) / 180;
  const faixa = acao === 'olhos' || acao === 'resposta';
  return (
    <g>
      {acao === 'magico' && <rect x={x0} y={OLHO - d * PM} width={d * PM} height={d * PM} fill={COR.azulClaro} opacity={0.45 * entrada(desde)} />}
      <TorreAlta x={xt} altura={H} />
      {faixa && <rect x={xt} y={OLHO} width={62} height={SOLO - OLHO} fill={COR.laranja} opacity={entrada(desde, 0.8)} />}
      {chao}
      <line x1={x0} y1={OLHO} x2={xt} y2={OLHO} stroke={acao === 'magico' ? COR.azul : COR.suave} strokeWidth={acao === 'magico' ? 6 : 3} strokeDasharray={acao === 'magico' ? undefined : '5 7'} />
      <line x1={x0} y1={OLHO} x2={xt} y2={OLHO - d * PM * Math.tan(a)} stroke={COR.laranja} strokeWidth={6} strokeLinecap="round" />
      <Angulo x={x0} y={OLHO} graus={Math.max(1, sobe)} />
      <Olhador x={x0} />
      {acao === 'magico' && (
        <g>
          <line x1={xt} y1={OLHO} x2={xt} y2={OLHO - d * PM} stroke={COR.laranja} strokeWidth={8} />
          <text x={x0 + (d * PM) / 2} y={OLHO + 30} textAnchor="middle" className="aula-leitura" fill={COR.azul} style={{ paintOrder: 'stroke', stroke: 'var(--aula-fundo)', strokeWidth: 8 }}>10 m</text>
          <text x={xt + 76} y={OLHO - (d * PM) / 2} className="aula-leitura" fill={COR.tinta}>10 m</text>
        </g>
      )}
      {acao === 'olhos' && (
        <g>
          <line x1={x0} y1={OLHO} x2={xt + 62} y2={OLHO} stroke={COR.laranja} strokeWidth={4} />
          <text x={xt + 76} y={SOLO - 10} className="aula-rotulo">seus olhos</text>
        </g>
      )}
      {(acao === 'conta' || acao === 'resposta') && (
        <g>
          <text x={x0 + (d * PM) / 2} y={SOLO + 36} textAnchor="middle" className="aula-leitura" fill={COR.tinta}>12 m</text>
          <text x={x0 - 26} y={SOLO - 12} textAnchor="end" className="aula-leitura" fill={COR.tinta}>1,5 m</text>
          {acao === 'conta' ? (
            <text x={xt + 84} y={250} className="aula-numero" style={{ fontSize: 84 }} fill={COR.laranja}>?</text>
          ) : (
            <g opacity={entrada(desde, 0.7)}>
              <text x={xt + 76} y={OLHO - 140} className="aula-leitura" fill={COR.tinta}>12 m</text>
              <text x={xt + 76} y={SOLO - 10} className="aula-leitura" fill={COR.tinta}>+ 1,5 m</text>
              <text x={xt + 76} y={OLHO - 60} className="aula-titulo" style={{ fill: COR.laranja }} dy={-140}>13,5 m</text>
            </g>
          )}
        </g>
      )}
    </g>
  );
}
