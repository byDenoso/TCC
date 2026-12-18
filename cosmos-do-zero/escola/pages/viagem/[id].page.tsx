import { opening } from '../../src/observatorio/aberturas';
import { ReturnLink } from '../../src/observatorio/Ponte';
import { useRef, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { thread, type Thread } from '../../src/journey/thread';
import { StarClocks } from '../../src/journey/StarClocks';
import { Passage } from '../../src/journey/Passage';
import { Meta } from '../../src/components/Frame';
import {
  book,
  chapters,
  code,
  sources,
  further,
  route,
  research,
  lab,
  type Stop,
  type Id,
} from '../../src/journey/book';
import { Icon, useTravel } from '../../src/journey/navigation';
import { observations } from '../../src/journey/experiments';
import { record } from '../../src/lib/student';
import { bands, credit } from '../../src/journey/instruments';
const Stage = dynamic(() => import('../../src/journey/Stage'), {
  ssr: false,
  loading: () => (
    <div className="jr-loading" role="status">
      Preparando o instrumento…
    </div>
  ),
});
const statusOfEvidence: Partial<Record<Id, string>> = {
  abismo: 'Previsão de um modelo sem rotação',
  encontro: 'Cenário possível',
  nevoa: 'Mapa observado e transição ilustrada',
  halo: 'Evidência de massa adicional',
  aceleracao: 'Aceleração inferida de observações · curvas ilustrativas',
  universo: 'Modelo para explorar hipóteses',
  hubble: 'Medida local e inferência cosmológica',
  escuro: 'Hipótese ilustrada e observação independente',
  destinos: 'Cenários especulativos',
  sementes: 'Hipótese de crescimento',
  vida: 'Curva de trânsito simulada',
};
export function getStaticPaths() {
  return { paths: book.map((s) => ({ params: { id: s.id } })), fallback: false };
}
export function getStaticProps({ params }: { params: { id: string } }) {
  const path = thread('viagem-' + params.id);
  return { props: { id: params.id, path, scene: opening(path.here.number) } };
}
export default function Journey({ id, path, scene }: { id: Id; path: Thread; scene: string }) {
  return <Lesson scene={scene} key={id} path={path} s={book.find((s) => s.id === id)!} />;
}
function Lesson({ s, path, scene }: { s: Stop; path: Thread; scene: string }) {
  const i = book.indexOf(s),
    key = 'viagem-' + s.id;
  const { stats, student } = useTravel(),
    fav = stats.favorites.has(key),
    done = stats.discoveries.has(key);
  const [choice, select] = useState(''),
    [steps, observe] = useState<number[]>([]),
    [trialKey, remember] = useState(''),
    [status, notify] = useState(''),
    [note, write] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [seen, reveal] = useState(false);
  const storage = student.loaded
    ? student.account
      ? 'conta-' + student.account.name
      : 'visitante-local'
    : '';
  const goals = observations[s.id];
  const checked = steps.length === goals.length;
  const prediction = useRef<HTMLDetailsElement>(null);
  const trialStorage = storage ? 'cosmos-trial:1:' + storage + ':' + s.id : '';
  useEffect(() => {
    if (!trialStorage) return;
    let data;
    try {
      data = JSON.parse(localStorage.getItem(trialStorage) || 'null');
    } catch {}
    const choice = data?.answer === s.yes || data?.answer === s.no ? data.answer : '';
    select(choice);
    observe(
      choice && Array.isArray(data?.steps)
        ? goals.flatMap((g, i) => (data.steps.includes(g.label) ? [i] : []))
        : [],
    );
    reveal(data?.seen === true);
    if (prediction.current) prediction.current.open = !!choice;
    remember(trialStorage);
  }, [trialStorage, s, goals]);
  useEffect(() => {
    if (!trialKey || trialKey !== trialStorage) return;
    try {
      localStorage.setItem(
        trialKey,
        JSON.stringify({ answer: choice, steps: steps.map((i) => goals[i].label), seen }),
      );
    } catch {}
  }, [trialKey, trialStorage, choice, steps, goals, seen]);
  const opened = useRef(false),
    entry = useRef<HTMLDetailsElement>(null);
  const options = i % 3 === 1 || i % 5 === 2 ? [s.no, s.yes] : [s.yes, s.no];
  useEffect(() => {
    if (!student.loaded || opened.current) return;
    opened.current = true;
    if (stats.latest !== key)
      void record({ kind: 'open', lesson: key, value: '' }).catch((e) => notify(e.message));
  }, [student.loaded, key, stats.latest]);
  async function save(kind: 'favorite' | 'discovery' | 'note', value = '') {
    if (busy) return;
    setBusy(true);
    try {
      await record({ kind, lesson: key, value });
      notify(
        kind === 'note'
          ? 'Anotação salva.'
          : kind === 'discovery'
            ? 'Descoberta registrada.'
            : value === 'yes'
              ? 'Guardada nos favoritos.'
              : 'Removida dos favoritos.',
      );
    } catch (e) {
      notify((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const info = s.more && research[s.more],
    show = seen || done;
  return (
    <div className="jr-page">
      <Meta title={s.name} desc={s.q + ' ' + s.observe} />
      <article className="jr-wrap jr-lesson">
        <nav className="jr-between jr-crumb" aria-label="Percurso">
          <a href={'/mapa/#capitulo-' + s.ch}>
            <Icon n="compass" />
            {code(s.ch)} · {chapters[s.ch - 1]}
          </a>
          <div>
            <button
              disabled={!student.loaded || busy}
              title={fav ? 'Remover dos favoritos' : 'Favoritar'}
              aria-label={fav ? 'Remover dos favoritos' : 'Favoritar'}
              aria-pressed={fav}
              onClick={() => save('favorite', fav ? 'no' : 'yes')}
            >
              <Icon n="bookmark" />
            </button>
            <button
              aria-label="Abrir caderno"
              title="Abrir caderno"
              onClick={() => {
                if (entry.current) {
                  entry.current.open = true;
                  entry.current.querySelector('textarea')?.focus();
                }
              }}
            >
              <Icon n="note" />
            </button>
            <span>
              Aula {path.here.number} de {path.total}
            </span>
          </div>
        </nav>
        <ReturnLink number={path.here.number} title={scene} />
        <h1>{s.q}</h1>
        <p className="jr-intro">{s.observe}</p>
        <details className="jr-predict" ref={prediction}>
          <summary>
            <span>Faça uma previsão</span>
            {s.predict}
            <Icon n="down" />
          </summary>
          <div className="jr-presets">
            {options.map((answer) => (
              <button
                key={answer}
                aria-pressed={choice === answer}
                onClick={() => {
                  select(answer);
                  observe([]);
                }}
              >
                {answer}
              </button>
            ))}
          </div>
          {choice && (
            <p role="status">
              {checked
                ? (choice === s.yes
                    ? 'Sua previsão coincide com o que vimos. '
                    : 'Compare sua previsão com o resultado. ') + s.reason
                : 'Para conferir, observe ' +
                  (steps.length ? 'também a próxima cena' : 'a experiência') +
                  '. ' +
                  goals
                    .filter((_, j) => !steps.includes(j))
                    .map((g) => g.label)
                    .join(' · ')}
            </p>
          )}
        </details>
        <Stage s={s} storage={storage} steps={choice ? steps : null} onObservation={observe} />
        <div className="jr-bottom">
          <div className="jr-between jr-explain">
            <div>
              <p className="jr-eyebrow">{s.name}</p>
              <h2>O que você percebeu?</h2>
            </div>
            <button className="jr-action" onClick={() => reveal(!show)} aria-expanded={show} hidden={done}>
              {show ? 'Recolher explicação' : 'Entender a experiência'}
              <Icon n="down" />
            </button>
          </div>
          {show && (
            <section className="jr-story">
              <p className="jr-insight">{s.reason}</p>
              {s.id === 'estrela' && <StarClocks mass={1} simple={10} />}
              <div className="jr-compare">
                <section>
                  <h3>Imagine a cena</h3>
                  <p>{s.like}</p>
                  <h3>Onde a comparação termina</h3>
                  <p>{s.limit}</p>
                </section>
                <section>
                  <h3>Como sabemos?</h3>
                  {statusOfEvidence[s.id] && <p className="jr-eyebrow">{statusOfEvidence[s.id]}</p>}
                  <p>{s.evidence}</p>
                  <a href={sources[s.source][1]}>{sources[s.source][0]} ↗</a>
                  {s.id === 'janelas' && (
                    <ul>
                      {bands.map((b, j) => (
                        <li key={b}>
                          {b} · {credit[j]}
                        </li>
                      ))}
                    </ul>
                  )}
                  {further[s.id]?.map((ref) => (
                    <p key={ref}>
                      <a href={sources[ref][1]}>{sources[ref][0]} ↗</a>
                    </p>
                  ))}
                  {s.id === 'endereco' && (
                    <p>
                      <a href="/escala/">Abrir a régua de escalas</a>
                    </p>
                  )}
                  {lab[s.id] && (
                    <p>
                      <a href={'/laboratorios/' + lab[s.id] + '/'}>Aprofundar no laboratório 3D</a>
                    </p>
                  )}
                </section>
              </div>
              {info && (
                <details>
                  <summary>
                    Como investigamos isso hoje?
                    <Icon n="down" />
                  </summary>
                  <p>{info[0]}</p>
                  <a href={'https://nexoresearch.org/pt/' + info[1]}>
                    NEXO Research Institute · Investigação técnica ↗
                  </a>
                </details>
              )}
              <div className="jr-conclusion">
                <p className="jr-eyebrow">A descoberta</p>
                <h2>{s.key}</h2>
                {done ? (
                  <a href="/painel/">Descoberta registrada · Rever no meu espaço</a>
                ) : (
                  <button
                    disabled={!student.loaded || busy}
                    className="jr-action"
                    onClick={() => save('discovery')}
                  >
                    Registrar descoberta
                    <Icon n="check" />
                  </button>
                )}
              </div>
            </section>
          )}
          <details ref={entry} className="jr-notes">
            <summary>
              Meu caderno
              <Icon n="down" />
            </summary>
            <label>
              O que mudou na sua ideia inicial?
              <textarea
                rows={4}
                maxLength={2400}
                value={note ?? stats.notes[key] ?? ''}
                onChange={(e) => write(e.target.value)}
              />
            </label>
            <button
              disabled={!student.loaded || busy}
              className="jr-free"
              onClick={() => save('note', note ?? stats.notes[key] ?? '')}
            >
              Salvar anotação
            </button>
          </details>
          <p className="jr-status" role="status">
            {student.sync || status}
          </p>
          <Passage path={path} />
        </div>
      </article>
    </div>
  );
}
