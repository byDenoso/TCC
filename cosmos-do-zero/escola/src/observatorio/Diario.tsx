import { useEffect, useState, useRef } from 'react';
import { mysteries, recordKey, routeFor, type Findings } from './misterios';
import { diary, read, type Investigation, attemptKey, type Attempts } from './memoria';
import { asset } from './assets';
import tess from './tess.json';

// O diário reconstrói o quadro ao abri-lo, sem gravar imagens na memória do navegador.
function Memory({ url }: { url: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, set] = useState(false);
  const frame = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => set(entry.isIntersecting));
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  const story = url.startsWith('#misterios/') ? mysteries.findIndex((_, i) => routeFor(i, 2) === url) : -1;
  const n = story >= 0 ? mysteries[story].steps[2] : Number(url.slice(6));
  useEffect(() => {
    if (!show || !frame.current) return;
    const el = frame.current;
    let live = true,
      raf = 0;
    Promise.all([import('./cenas'), import('./filme')]).then(([{ paint }, { project }]) => {
      if (!live) return;
      const start = performance.now();
      if (n === 17) el.dataset.aperture = 'yes';
      if ([17, 20, 51, 117, 118].includes(n)) el.dataset.variant = 'yes';
      if ([55, 71, 99, 111].includes(n)) el.dataset.take = '1';
      const at =
        story === 4 || n === 51
          ? 0
          : (({ 1: 0.64, 3: 0.51, 5: 0.5, 17: 0.7, 32: 0.5, 53: 0.5, 117: 0.5 } as Record<number, number>)[
              n
            ] ?? 1);
      const draw = () => {
        if (!live) return;
        const ready = n === 50 ? project(el, n, 0.5, false, undefined) : paint(el, n, at);
        if (!ready && performance.now() - start < 8000) raf = requestAnimationFrame(draw);
      };
      draw();
    });
    return () => {
      live = false;
      cancelAnimationFrame(raf);
    };
  }, [show, n, story]);
  return (
    <div className="memory-scene" ref={ref} aria-hidden="true">
      {show &&
        (story === 3 ? (
          <img src={asset('/luz/estacao.webp')} alt="" />
        ) : story === 2 ? (
          <div>
            {tess.runs[1].light.map((v, i) => (
              <i key={i} style={{ opacity: Math.max(0.1, Math.min(0.98, 0.93 + 56 * (v - 1))) }} />
            ))}
          </div>
        ) : (
          <canvas ref={frame} width="448" height="252" />
        ))}
    </div>
  );
}
const milestones = [
  ['eclipse', 'Eclipse', 'A Lua cobriu o disco do Sol. A coroa ficou visível.', 'Alinhar a Lua', 'aula-75'],
  [
    'transit',
    'Trânsito',
    'O planeta bloqueou uma parte da luz da estrela.',
    'Passar um planeta pela estrela',
    'aula-117',
  ],
  [
    'tess',
    'Telescópio',
    'Você localizou uma queda de brilho nas medidas da missão TESS.',
    'Investigar a luz',
    'tess',
  ],
  [
    'camera',
    'Câmera',
    'Você escolheu o ponto dourado como candidato. Ele acompanhou o céu e merece nova observação.',
    'Testar a câmera',
    'aula-118',
  ],
] as const;
export function Logbook({ panel = false }: { panel?: boolean }) {
  const [log, set] = useState<Investigation>({});
  const [message, announce] = useState('');
  const [expanded, expand] = useState(false);
  const [found, find] = useState<Findings>({});
  const [notes, note] = useState<Attempts>({});
  const [town, city] = useState('');
  useEffect(() => {
    const sync = () => {
      find(read(recordKey, {}));
      note(read(attemptKey, {}));
      city(read('cosmos:cidade', ''));
    };
    const types = ['cosmos:enigma', 'cosmos:achado', 'cosmos:cidade', 'pageshow'];
    sync();
    types.forEach((key) => addEventListener(key, sync));
    return () => types.forEach((key) => removeEventListener(key, sync));
  }, []);
  const memories = [
    ...Object.entries(found)
      .filter(([k]) => mysteries[+k])
      .map(([k, v]) => ({
        id: routeFor(+k, 2),
        name: mysteries[+k].title,
        first: v.first,
        observation: v.proof,
      })),
    ...Object.entries(notes).map(([k, v]) => ({ ...v, id: '#aula-' + k })),
  ];
  async function exportCard() {
    try {
      const { saveInvestigation } = await import('./Cartao');
      await saveInvestigation();
      announce('Cartão pronto para salvar.');
    } catch {
      announce('Não foi possível gerar a imagem. Tente novamente.');
    }
  }
  useEffect(() => {
    set(read(diary, {}));
    const step = (e: Event) => set((prior) => ({ ...prior, [(e as CustomEvent).detail]: true }));
    addEventListener('cosmos:passo', step);
    return () => removeEventListener('cosmos:passo', step);
  }, []);
  const complete = milestones.every(([k]) => log[k]);
  const investigation = milestones
    .filter(([k]) => log[k])
    .map(([, s, t]) => s + ' · ' + t)
    .join('\n');
  const text = [
    investigation,
    ...memories.map((m) => m.name + '\nMeu primeiro palpite · ' + m.first + '\n' + m.observation),
  ]
    .filter(Boolean)
    .join('\n\n');
  return (
    <section className="logbook" id="diario" tabIndex={-1}>
      <div>
        <span>Diário de bordo{town ? ' · ' + town : ''}</span>
        <h2>
          {complete
            ? 'Você leu a luz de uma estrela.'
            : Object.keys(found).length === 5
              ? 'Você resolveu os cinco mistérios.'
              : memories.length
                ? 'O que você descobriu?'
                : 'Da sombra à descoberta'}
        </h2>
        <p>
          {complete
            ? 'Uma queda de brilho também pode vir de duas estrelas em órbita. O que mais você mediria?'
            : memories.length
              ? 'Compare seu primeiro palpite com o que a cena revelou. Guarde uma cópia para levar suas descobertas com você.'
              : 'Comece cobrindo o Sol com a Lua. Depois, use a mesma ideia para procurar um planeta. Suas pistas ficam neste navegador.'}
        </p>
        {memories.length > 0 && (
          <details className="findings" onToggle={(e) => expand(e.currentTarget.open)}>
            <summary>
              {memories.length === 1
                ? 'Minha primeira descoberta'
                : 'Minhas descobertas (' + memories.length + ')'}
            </summary>
            {memories.map((m) => (
              <div key={m.id}>
                <strong>{m.name}</strong>
                {expanded && <Memory url={m.id} />}
                <p>Meu primeiro palpite · {m.first}</p>
                <p>{m.observation}</p>
                <a href={(panel ? '/' : '') + m.id}>Rever cena →</a>
              </div>
            ))}
          </details>
        )}
        {!panel && (
          <button className="homecoming" data-screen="119">
            Voltar {town ? 'à minha cidade' : 'para casa'} →
          </button>
        )}
        {text && (
          <a
            download="Minha-viagem.txt"
            href={
              'data:text/plain;charset=utf-8,' +
              encodeURIComponent(
                'Cosmos do Zero · Meu diário\n\n' +
                  (town ? 'Ponto de partida · ' + town + '\n\n' : '') +
                  text +
                  '\n\nUma queda de brilho basta para confirmar um planeta?\nhttps://cosmos.denerpereira.com.br/#aula-75',
              )
            }
          >
            Guardar diário ↓
          </a>
        )}
        {complete && (
          <button className="card-download" onClick={exportCard}>
            Salvar cartão ↓
          </button>
        )}
        {!panel && <a href="#meu-ceu">Ver meu céu →</a>}
        {message && <p role="status">{message}</p>}
      </div>
      <ol>
        {milestones.map(([k, s, t, action, id]) => (
          <li key={id}>
            <a href={(panel ? '/' : '') + '#' + id}>
              <b aria-hidden>{log[k] ? '✓' : '◇'}</b>
              <div>
                <strong>{s}</strong>
                {log[k] ? t : action + ' →'}
              </div>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
export function Route({ n }: { n: number }) {
  if (n !== 75 && n !== 117 && n !== 118) return null;
  return (
    <div className="shadow-route">
      <a
        onClick={(e) => {
          if (
            n === 75 &&
            !e.metaKey &&
            !e.ctrlKey &&
            !e.shiftKey &&
            !e.altKey &&
            !matchMedia('(prefers-reduced-motion:reduce)').matches
          )
            document.querySelector('.flight-cut')?.classList.add('crossing');
        }}
        href={n === 75 ? '#aula-117' : n === 117 ? '#tess' : '#diario'}
      >
        <img
          loading="lazy"
          alt=""
          src={asset(
            n === 75 ? '/luz/mundo-m.webp' : n === 117 ? '/luz/mundo.webp' : '/luz/horizonte-m.webp',
          )}
        />
        <span>
          <small>
            {n === 75
              ? 'Do eclipse ao trânsito'
              : n === 117
                ? 'Dados reais da missão TESS'
                : 'Diário de bordo'}
          </small>
          {n === 75
            ? 'E se fosse um planeta diante de outra estrela?'
            : n === 117
              ? 'Investigar dados reais da TESS'
              : 'Rever minhas pistas'}
        </span>
        <b>→</b>
      </a>
      {n === 75 ? (
        <a href="#aula-76">Seguir em ordem ↓</a>
      ) : (
        <a href={n === 117 ? '#aula-75' : '#tess'}>
          ← {n === 117 ? 'Voltar ao eclipse' : 'Voltar à estrela'}
        </a>
      )}
    </div>
  );
}
