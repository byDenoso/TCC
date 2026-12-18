import { terms, score } from '../observatorio/busca';
import { book, route, chapters } from '../journey/book';
import { byKey, resumePlace, itinerary } from '../journey/bridges';
import { useState } from 'react';
import { CourseImage } from './CourseImage';
import { matchesText, matchesLesson, levels, type Card } from '../lib/school';
import { summarize } from '../lib/records';
import { usePublished, useStudent } from '../lib/student';
export function Journey({ courses }: { courses: Pick<Card, 'level' | 'slug' | 'title'>[] }) {
  const { entries } = useStudent();
  const stats = summarize(entries);
  const { done, read, latest } = stats;
  const next = resumePlace(stats) ?? (latest ? undefined : itinerary[0]);
  const title = next?.station
    ? book.find((s) => s.id === next.group)?.q
    : courses.find((c) => c.slug === next?.key)?.title;
  return (
    <>
      <a className="orbit-resume" href={next?.href ?? '/painel/'}>
        <small>
          {next ? (latest ? 'Próxima atividade do acervo' : 'Comece pelos exercícios') : 'Percurso concluído'}
        </small>
        <strong>{title ?? 'Rever meu progresso'} →</strong>
      </a>
      <nav className="orbit-stops" aria-label="Níveis de estudo">
        <svg viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 30 Q250 -18 500 30 T1000 30" fill="none" stroke="currentColor" />
        </svg>
        {levels.map((level, i) => (
          <a
            href={'#nivel-' + (i + 1)}
            key={level.name}
            aria-label={level.name}
            aria-current={courses.find((c) => c.slug === next?.key)?.level === i + 1 ? 'step' : undefined}
          >
            0{i + 1}
          </a>
        ))}
      </nav>
      <div className="level-grid">
        {levels.map((level, i) => {
          const list = courses.filter((c) => c.level === i + 1);
          return (
            <LevelCard
              key={level.name}
              i={i}
              progress={[list.filter((c) => done.has(c.slug) || read.has(c.slug)).length, list.length]}
            />
          );
        })}
      </div>
    </>
  );
}
export function LevelCard({ i, progress }: { i: number; progress?: [number, number] }) {
  const l = levels[i];
  return (
    <a id={'nivel-' + (i + 1)} className="level-card" href={'/niveis/' + (i + 1) + '/'}>
      <div className="card-art">
        <CourseImage
          file={l.image}
          sizes="(max-width: 680px) calc(100vw - 36px), (max-width: 1079px) 45vw, (max-width: 1300px) 40vw, 510px"
          alt={
            i === 2
              ? 'Fotografia de M51 e sua companheira, Hubble'
              : i === 4
                ? 'Mapa de temperatura do céu observado pelo Planck'
                : ''
          }
        />
        <span className="level-index">Nível {String(i + 1).padStart(2, '0')}</span>
      </div>
      <div className="card-copy">
        <h3>{l.name}</h3>
        <p>{l.blurb}</p>
        {progress && (
          <div className="orbit-progress">
            <progress value={progress[0]} max={progress[1]} aria-label={l.name} />
            <span>
              {progress[0]} / {progress[1]} aulas
            </span>
          </div>
        )}
      </div>
    </a>
  );
}
export function LessonList({ items }: { items: Card[] }) {
  return (
    <ol className="lesson-list">
      {items.map((l) => (
        <li key={l.slug}>
          <a href={'/aulas/' + l.slug + '/'}>
            <div>
              <small>
                Aula {byKey.get(l.slug)?.number} · {l.subject}
              </small>
              <strong>{l.title}</strong>
            </div>
            <span aria-hidden="true">›</span>
          </a>
        </li>
      ))}
    </ol>
  );
}
export function LibrarySearch({ all, heading }: { all: Card[]; heading?: React.ReactNode }) {
  const [s, setS] = useState(''),
    [lvl, setLvl] = useState(0);
  const q = terms(s);
  const items = all
    .filter(
      (l) =>
        (!lvl || l.level === lvl) &&
        (matchesLesson(l, s) || score(byKey.get(l.slug)?.number || 0, [l.title, l.subject, l.objective], q)),
    )
    .sort((a, b) => byKey.get(a.slug)!.number - byKey.get(b.slug)!.number);
  const stations = lvl
    ? []
    : book.filter(
        (stop) =>
          matchesText([stop.q, stop.name, stop.observe, stop.predict, chapters[stop.ch - 1]], s) ||
          score(byKey.get('viagem-' + stop.id)?.number || 0, [stop.q, stop.name, stop.observe], q),
      );
  const total = stations.length + items.length;
  const extra = usePublished().filter(
    (e) => (!lvl || e.payload.level === lvl) && matchesText([e.payload.title, e.payload.subject], s),
  );
  return (
    <section className="wrap block">
      <div className="section-title">
        <div>
          <p className="kicker">Catálogo</p>
          <h2>Encontre uma aula</h2>
        </div>
      </div>
      <div className="search-row">
        <label>
          Buscar por tema
          <input
            className="field"
            type="search"
            placeholder="Robô, paralaxe, luz…"
            value={s}
            onChange={(e) => setS(e.target.value)}
          />
        </label>
        <label>
          Nível
          <select className="field" value={lvl} onChange={(e) => setLvl(+e.target.value)}>
            <option value="0">Todos os níveis</option>
            {levels.map((l, i) => (
              <option key={l.name} value={i + 1}>
                {l.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p role="status">
        {total} {total === 1 ? 'aula' : 'aulas'} no currículo
        {extra.length
          ? ' e ' + extra.length + (extra.length === 1 ? ' publicação editorial' : ' publicações editoriais')
          : ''}
        .
      </p>
      {!s && !lvl && heading}
      {stations.length > 0 && (
        <>
          <h3>{stations.length === 1 ? 'Estação da viagem' : 'Estações da viagem'}</h3>
          <ol className="lesson-list">
            {stations.map((stop) => (
              <li key={stop.id}>
                <a href={route(stop.id)}>
                  <div>
                    <small>
                      Aula {byKey.get('viagem-' + stop.id)?.number} · {stop.name}
                    </small>
                    <strong>{stop.q}</strong>
                  </div>
                  <span aria-hidden="true">›</span>
                </a>
              </li>
            ))}
          </ol>
        </>
      )}
      {items.length > 0 && <h3>{items.length === 1 ? 'Aprofundamento' : 'Aprofundamentos'}</h3>}
      <LessonList items={items} />
      {extra.map((e) => (
        <p key={e.key}>
          <a href={'/leitura/?id=' + e.key}>{e.payload.title}</a> · {e.payload.type}
        </p>
      ))}
      {!items.length && !stations.length && !extra.length && (
        <p>Experimente pesquisar pela disciplina ou escolher outro nível.</p>
      )}
    </section>
  );
}
