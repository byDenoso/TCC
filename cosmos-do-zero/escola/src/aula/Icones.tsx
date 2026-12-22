// Desenhos dos cartões do modo aula, na área entre y = 140 e y = 440.
import { COR, W, entrada, frac, Pessoa } from './pecas';
import { Carro } from './Cenas';

function Onibus({ x, cor }: { x: number; cor: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x={0} y={232} width={250} height={128} rx={18} fill={cor} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={16 + i * 48} y={250} width={38} height={44} rx={7} fill={COR.papel} />)}
      <rect x={210} y={250} width={28} height={92} rx={6} fill={COR.papel} />
      {[54, 190].map((r) => <g key={r}><circle cx={r} cy={362} r={20} fill={COR.tinta} /><circle cx={r} cy={362} r={8} fill={COR.papel} /></g>)}
    </g>
  );
}

const DESENHOS: Record<string, (desde: number) => React.ReactElement> = {
  // o ônibus do lado sai devagar; o seu fica
  'dois-onibus': (desde) => {
    const s = frac(desde / 6.5) * 6.5,
      dx = 48 * Math.max(0, s - 1) ** 1.5;
    return (
      <g>
        <rect x={-W} y={382} width={3 * W} height={6} fill={COR.tinta} />
        <Onibus x={430 + dx} cor={COR.azulClaro} />
        <Onibus x={120} cor={COR.azul} />
        <circle cx={251} cy={272} r={11} fill={COR.laranja} />
        <path d="M239 294 Q251 280 263 294 Z" fill={COR.laranja} />
        <text x={245} y={424} textAnchor="middle" className="aula-rotulo">o seu</text>
        <text x={555} y={424} textAnchor="middle" className="aula-rotulo">o do lado</text>
      </g>
    );
  },
  // o sofá gira junto com a Terra
  'sofa-na-terra': (desde) => {
    const g = desde * 26;
    return (
      <g>
        <path d="M400 165 A145 145 0 0 1 545 310" stroke={COR.laranja} strokeWidth={5} fill="none" strokeDasharray="8 9" />
        <path d="M545 316 l-9 -15 l18 0 Z" fill={COR.laranja} />
        <g transform={`rotate(${g} 400 310)`}>
          <circle cx={400} cy={310} r={98} fill={COR.azul} />
          <path d="M336 262 q34 -34 62 -10 q22 20 -4 38 q-34 8 -28 34 q-30 -6 -30 -62 Z M424 330 q34 -14 48 10 q0 36 -34 46 q-22 -20 -14 -56 Z M414 228 q26 0 40 20 q-22 12 -40 -20 Z" fill={COR.azulClaro} />
          <g transform="translate(400 212)">
            <rect x={-30} y={-32} width={60} height={26} rx={9} fill={COR.laranja} />
            <rect x={-38} y={-22} width={14} height={22} rx={6} fill={COR.laranja} stroke={COR.tinta} strokeWidth={2} />
            <rect x={24} y={-22} width={14} height={22} rx={6} fill={COR.laranja} stroke={COR.tinta} strokeWidth={2} />
            <rect x={-25} y={-14} width={50} height={14} rx={5} fill={COR.laranja} stroke={COR.tinta} strokeWidth={2} />
          </g>
        </g>
      </g>
    );
  },
  // cabine fechada: a gota cai reto, parado ou navegando
  navio: (desde) => {
    const o = (desde * 60) % 120,
      f = frac(desde / 1.3);
    return (
      <g>
        <path d="M210 330 L590 330 L540 400 L262 400 Z" fill={COR.azul} />
        <rect x={276} y={206} width={236} height={124} rx={8} fill={COR.papel} stroke={COR.azul} strokeWidth={8} />
        <path d="M344 214 l-13 24 l26 0 Z" fill={COR.tinta} />
        <circle cx={344} cy={246 + 58 * f * f} r={6} fill={COR.laranja} />
        <rect x={326} y={308} width={36} height={18} rx={4} fill={COR.azulClaro} />
        <rect x={400} y={262} width={92} height={62} rx={10} fill={COR.azulClaro} />
        <g transform={`translate(${446 + Math.sin(desde * 1.1) * 22} 292) scale(${Math.cos(desde * 1.1) > 0 ? 1 : -1} 1)`}>
          <path d="M-14 0 Q0 -13 14 0 Q0 13 -14 0 Z M-12 0 l-10 -8 l0 16 Z" fill={COR.laranja} />
        </g>
        <path d={`M${-W} 402 ${Array.from({ length: 41 }, () => 'q30 -14 60 0').join(' ')} L${W * 2} 470 L${-W} 470 Z`} transform={`translate(${-o} 0)`} fill={COR.azulClaro} />
      </g>
    );
  },
  // desce do 2 ao −2 sem parar no térreo
  elevador: (desde) => {
    const s = frac(desde / 6) * 6,
      m = 2 - Math.min(4, Math.max(0, s - 0.6) * 0.95),
      y = (a: number) => 286 - a * 58;
    return (
      <g>
        <rect x={-W} y={y(0) + 26} width={3 * W} height={300} fill={COR.azulClaro} opacity={0.45} />
        <rect x={345} y={y(2) - 27} width={110} height={y(-2) - y(2) + 54} rx={6} fill={COR.papel} stroke={COR.tinta} strokeWidth={4} />
        {[2, 1, 0, -1, -2].map((a) => (
          <g key={a}>
            {a > -2 && <line x1={345} x2={455} y1={y(a) + 28} y2={y(a) + 28} stroke={COR.suave} strokeWidth={2} />}
            <text x={480} y={y(a) + 9} className="aula-leitura" fill={a ? COR.tinta : COR.laranja}>{a < 0 ? '−' + -a : a}{a === 0 && ' térreo'}</text>
          </g>
        ))}
        <rect x={362} y={y(m) - 23} width={76} height={47} rx={5} fill={COR.azul} />
        <line x1={400} x2={400} y1={y(m) - 23} y2={y(m) + 24} stroke={COR.papel} strokeWidth={3} />
        <path d="M296 226 l0 90 m-14 -18 l14 20 l14 -20" stroke={COR.laranja} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  },
  // o saldo cruza o zero e continua descendo
  banco: (desde) => {
    const s = frac(desde / 6) * 6,
      saldo = Math.round(120 - 60 * Math.min(4.6, Math.max(0, s - 0.4)));
    return (
      <g>
        <rect x={250} y={160} width={300} height={246} rx={22} fill={COR.papel} stroke={COR.tinta} strokeWidth={5} />
        <text x={400} y={206} textAnchor="middle" className="aula-rotulo">saldo do fim do mês</text>
        <text x={400} y={296} textAnchor="middle" className="aula-numero" style={{ fontSize: 68 }} fill={saldo > 0 ? COR.azul : COR.laranja}>{saldo < 0 ? '−' + -saldo : saldo}</text>
        <path d="M400 326 l0 44 m-15 -17 l15 19 l15 -19" stroke={COR.laranja} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(0 ${Math.sin(desde * 5) * 4})`} />
      </g>
    );
  },
  // o cachorro atravessa e o carro já freou
  cachorro: (desde) => {
    const c = 700 - 58 * Math.min(desde, 3.2),
      p = Math.sin(desde * 11) * (desde < 3.2 ? 9 : 0),
      freia = 150 + 190 * (1 - Math.max(0, 1 - desde / 1.9) ** 2);
    return (
      <g>
        <rect x={-W} y={384} width={3 * W} height={34} fill={COR.rua} />
        <Carro x={freia} y={388} giro={freia * 4} freio />
        <g transform={`translate(${c} 384)`}>
          <path d={`M-22 -20 L${-24 - p} 0 M-12 -20 L${-12 + p} 0 M20 -20 L${20 - p} 0 M30 -20 L${32 + p} 0`} stroke={COR.tinta} strokeWidth={6} strokeLinecap="round" />
          <path d={`M34 -36 q18 -8 ${16 + Math.sin(desde * 14) * 6} -28`} stroke={COR.laranja} strokeWidth={8} fill="none" strokeLinecap="round" />
          <rect x={-30} y={-46} width={68} height={30} rx={15} fill={COR.laranja} />
          <path d="M-58 -54 Q-62 -76 -38 -76 Q-18 -76 -18 -54 Q-18 -38 -38 -38 L-54 -40 Q-64 -44 -58 -54 Z" fill={COR.laranja} />
          <path d="M-28 -74 q14 0 12 24 q-10 2 -14 -10 Z" fill={COR.tinta} />
          <circle cx={-44} cy={-61} r={3.5} fill={COR.tinta} />
          <circle cx={-59} cy={-50} r={4.5} fill={COR.tinta} />
          <rect x={-26} y={-44} width={8} height={14} rx={3} fill={COR.azul} />
        </g>
      </g>
    );
  },
  // espaço de sobra entre dois carros, com chuva
  distancia: (desde) => (
    <g>
      {Array.from({ length: 26 }, (_, i) => {
        const f = frac(desde * 0.9 + i * 0.381);
        return <line key={i} x1={60 + ((i * 97) % 700)} y1={140 + f * 230} x2={54 + ((i * 97) % 700)} y2={158 + f * 230} stroke={COR.azulClaro} strokeWidth={4} strokeLinecap="round" />;
      })}
      <rect x={-W} y={382} width={3 * W} height={34} fill={COR.rua} />
      {Array.from({ length: 29 }, (_, i) => <rect key={i} x={-W + i * 90 - ((desde * 220) % 90)} y={397} width={44} height={5} fill={COR.neve} />)}
      <Carro x={210} y={386} giro={desde * 600} />
      <Carro x={712} y={386} giro={desde * 600} cor={COR.laranja} />
      <path d="M240 330 L570 330 M256 316 L238 330 L256 344 M554 316 L572 330 L554 344" stroke={COR.tinta} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M405 300 q-30 -22 -30 -42 q0 -18 16 -18 q10 0 14 10 q4 -10 14 -10 q16 0 16 18 q0 20 -30 42 Z" fill={COR.laranja} transform={`translate(405 270) scale(${1 + 0.05 * Math.sin(desde * 5)}) translate(-405 -270)`} />
    </g>
  ),
  // a montanha medida de longe por ângulos
  montanha: (desde) => {
    const p = entrada(desde - 0.4, 1.2);
    return (
      <g>
        <path d="M430 402 L560 200 L590 226 L620 186 L760 402 Z" fill={COR.azul} />
        <path d="M534 240 L560 200 L590 226 L620 186 L654 238 L632 230 L616 250 L592 240 L566 256 Z" fill={COR.neve} />
        <rect x={-W} y={400} width={3 * W} height={6} fill={COR.tinta} />
        {[110, 230].map((x) => (
          <g key={x}>
            <line x1={x} y1={352} x2={x + (620 - x) * p} y2={352 - 166 * p} stroke={COR.laranja} strokeWidth={5} strokeLinecap="round" />
            <path d={`M${x} 356 l-16 44 M${x} 356 l16 44 M${x} 356 l0 44`} stroke={COR.tinta} strokeWidth={5} strokeLinecap="round" />
            <rect x={x - 17} y={343} width={34} height={15} rx={6} fill={COR.tinta} transform={`rotate(-18 ${x} 350)`} />
          </g>
        ))}
        <text x={320} y={438} textAnchor="middle" className="aula-rotulo">mais de 170 km</text>
      </g>
    );
  },
  // dobra a folha; depois anda para trás até a rampa de 45 graus tocar o topo da árvore
  dobradura: (desde) => {
    const s = frac(desde / 9) * 9,
      d = Math.min(1, Math.max(0, s - 0.8) / 1.2),
      anda = Math.min(1, Math.max(0, s - 2.8) / 3),
      topo = 178,
      olho = 348,
      arvore = 690,
      x = arvore - (olho - topo) * (0.42 + 0.58 * anda),
      sobe = arvore - x;
    return (
      <g>
        <rect x={-W} y={400} width={3 * W} height={6} fill={COR.tinta} />
        <path d={`M${arvore} 402 l0 -70`} stroke={COR.tinta} strokeWidth={14} strokeLinecap="round" />
        <path d={`M${arvore} ${topo} q42 0 42 42 q32 16 20 54 q-8 58 -62 56 q-54 2 -62 -56 q-12 -38 20 -54 q0 -42 42 -42 Z`} fill={COR.azul} />
        {s > 2.4 && (
          <g>
            <line x1={x} y1={olho} x2={arvore} y2={olho - sobe} stroke={COR.laranja} strokeWidth={5} strokeLinecap="round" />
            {anda === 1 && <circle cx={arvore} cy={topo} r={13 + 3 * Math.sin(s * 6)} fill="none" stroke={COR.laranja} strokeWidth={5} />}
          </g>
        )}
        <Pessoa x={x} y={400} cor={COR.laranja} />
        <g transform="translate(190 296)">
          <path d="M-84 84 L84 84 L84 -84 Z" fill={COR.laranja} />
          {/* a outra metade da folha dobra sobre a diagonal */}
          <path d={`M-84 84 L84 -84 L${-84 + 168 * d} ${-84 + 168 * d} Z`} fill={d > 0.5 ? COR.azulClaro : COR.papel} stroke={COR.tinta} strokeWidth={3} strokeLinejoin="round" />
          <text x={-34} y={74} className="aula-leitura" fill={COR.tinta} opacity={d === 1 ? 1 : 0}>45°</text>
        </g>
      </g>
    );
  },
};

export function Icone({ nome, desde }: { nome: string; desde: number }) {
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
  if (nome in DESENHOS) return DESENHOS[nome](desde);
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
