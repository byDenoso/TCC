import { useState } from 'react';
import { CourseImage } from './CourseImage';
import { canon, levels, type Card } from '../lib/school';
import { summarize } from '../lib/records';
import { usePublished, useStudent } from '../lib/student';
export function Journey({ courses }: { courses: Pick<Card, 'level' | 'slug' | 'title'>[] }) {
  const { entries } = useStudent();
  const { done, latest } = summarize(entries);
  const next = courses.find(c => c.slug === latest && !done.has(c.slug)) ?? courses.find(c => !done.has(c.slug));
  return <>
    <a className="orbit-resume" href={next ? '/aulas/' + next.slug + '/' : '/painel/'}>
      <small>{next ? (latest ? 'Continuar estudando' : 'Primeira aula') : 'Percurso concluído'}</small>
      <strong>{next?.title ?? 'Rever meu progresso'} →</strong>
    </a>
    <nav className="orbit-stops" aria-label="Níveis de estudo">
      <svg viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 30 Q250 -18 500 30 T1000 30" fill="none" stroke="currentColor" />
      </svg>
      {levels.map((level, i) => <a href={'#nivel-' + (i+1)} key={level.name}
        aria-label={level.name} aria-current={next?.level === i+1 ? 'step' : undefined}>0{i+1}</a>)}
    </nav>
    <div className="level-grid">
      {levels.map((level, i) => {
        const list = courses.filter(c => c.level === i+1);
        return <LevelCard key={level.name} i={i} progress={[list.filter(c => done.has(c.slug)).length, list.length]} />;
      })}
    </div>
  </>;
}
export function LevelCard({ i, progress }: { i: number; progress?: [number, number] }) {
  const l = levels[i];
  return (
    <a id={'nivel-' + (i+1)} className="level-card" href={'/niveis/' + (i + 1) + '/'}>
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
        {progress && <div className="orbit-progress">
          <progress value={progress[0]} max={progress[1]} aria-label={l.name} />
          <span>{progress[0]} / {progress[1]} aulas</span>
        </div>}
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
                {l.subject} · Aula {l.order}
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
export function LibrarySearch({ all }: { all: Card[] }) {
  const [s, setS] = useState(''),
    [lvl, setLvl] = useState(0);
  const items = all.filter(
    (l) => (!lvl || l.level === lvl) && canon(l.title + l.subject + l.objective).includes(canon(s))
  );
  const extra = usePublished().filter(
    (e) =>
      (!lvl || e.payload.level === lvl) && canon(e.payload.title + e.payload.subject).includes(canon(s))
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
            placeholder="Ex.: gravitação, galáxias, energia"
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
        {items.length} aulas no currículo
        {extra.length ? ' e ' + extra.length + ' publicações editoriais' : ''}.
      </p>
      <LessonList items={items} />
      {extra.map((e) => (
        <p key={e.key}>
          <a href={'/leitura/?id=' + e.key}>{e.payload.title}</a> · {e.payload.type}
        </p>
      ))}
      {!items.length && !extra.length && (
        <p>Experimente pesquisar pela disciplina ou escolher outro nível.</p>
      )}
    </section>
  );
}
