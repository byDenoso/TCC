import { useEffect, useState } from 'react';
import { diary, read, type Investigation } from './memoria';
import { asset } from './assets';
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
  const text = milestones
    .filter(([k]) => log[k])
    .map(([, s, t]) => s + ' · ' + t)
    .join('\n');
  return (
    <section className="logbook" id="diario" tabIndex={-1}>
      <div>
        <span>Diário de bordo</span>
        <h2>{complete ? 'Você leu a luz de uma estrela.' : 'Da sombra à descoberta'}</h2>
        <p>
          {complete
            ? 'Uma queda de brilho também pode vir de duas estrelas em órbita. O que mais você mediria?'
            : 'Comece cobrindo o Sol com a Lua. Depois, use a mesma ideia para procurar um planeta. Suas pistas ficam neste navegador.'}
        </p>
        {text && (
          <a
            download="Minha-viagem.txt"
            href={
              'data:text/plain;charset=utf-8,' +
              encodeURIComponent(
                'Cosmos do Zero · Meu diário\n\n' +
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
