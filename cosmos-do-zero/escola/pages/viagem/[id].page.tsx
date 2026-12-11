import { useRef, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Meta } from '../../src/components/Frame';
import {
  book,
  chapters,
  code,
  sources,
  route,
  research,
  lab,
  type Stop,
  type Id,
} from '../../src/journey/book';
import { Icon, useTravel } from '../../src/journey/navigation';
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
  aceleracao: 'Evidência observacional',
  universo: 'Modelo para explorar hipóteses',
  hubble: 'Divergência entre medidas',
  escuro: 'Hipótese em teste',
  destinos: 'Cenários especulativos',
  sementes: 'Hipótese de crescimento',
  vida: 'Evidência de um trânsito',
};
export function getStaticPaths() {
  return { paths: book.map((s) => ({ params: { id: s.id } })), fallback: false };
}
export function getStaticProps({ params }: { params: { id: string } }) {
  return { props: { id: params.id } };
}
export default function Journey({ id }: { id: Id }) {
  return <Lesson key={id} s={book.find((s) => s.id === id)!} />;
}
function Lesson({ s }: { s: Stop }) {
  const i = book.indexOf(s),
    next = book[i + 1],
    prev = book[i - 1],
    key = 'viagem-' + s.id;
  const { stats, student } = useTravel(),
    fav = stats.favorites.has(key),
    done = stats.discoveries.has(key);
  const [choice, select] = useState(''),
    [changed, change] = useState(false),
    [status, notify] = useState(''),
    [note, write] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [seen, reveal] = useState(false);
  const storage = student.loaded
    ? student.account
      ? 'conta-' + student.account.name
      : 'visitante-local'
    : '';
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
          <a href={'/mapa/#' + s.ch}>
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
              {code(i + 1)} / {book.length}
            </span>
          </div>
        </nav>
        <h1>{s.q}</h1>
        <p className="jr-intro">{s.observe}</p>
        <details className="jr-predict">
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
                  change(false);
                }}
              >
                {answer}
              </button>
            ))}
          </div>
          {choice && (
            <p role="status">
              {changed
                ? (choice === s.yes
                    ? 'Sua previsão coincide com o modelo. '
                    : 'Compare com o que o modelo mostra. ') + s.reason
                : 'Mude uma condição na cena para conferir.'}
            </p>
          )}
        </details>
        <Stage s={s} storage={storage} onChange={() => change(true)} />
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
                  {s.id === 'hubble' && (
                    <p>
                      <a href="https://arxiv.org/abs/1807.06209">Planck 2018</a> ·{' '}
                      <a href="https://arxiv.org/abs/2112.04510">SH0ES 2022</a>
                    </p>
                  )}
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
          <div className="jr-between jr-continue">
            {prev ? (
              <Link href={route(prev.id)}>
                <Icon n="left" />
                {prev.name}
              </Link>
            ) : (
              <a href="/mapa/">Ver o mapa</a>
            )}
            <Link href={next ? route(next.id) : '/mapa/'}>
              <small>{next ? 'A seguir · ' + next.name : 'Fim da viagem'}</small>
              <strong>
                {next?.q ?? 'Revisitar o mapa da viagem'}
                <Icon n="arrow" />
              </strong>
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
