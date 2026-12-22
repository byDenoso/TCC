import { terms, score } from '../observatorio/busca';
import { book, route, chapters } from '../journey/book';
import { byKey } from '../journey/bridges';
import { useState } from 'react';
import { Picture, Thumb } from '../observatorio/Quadro';
import { matchesText, matchesLesson, levels, type Card } from '../lib/school';
import { summarize } from '../lib/records';
import { usePublished, useStudent } from '../lib/student';
// Uma ilustração do próprio Cosmos para cada nível.
const levelArt = [27, 28, 98, 17, 58, 107];
function LevelCard({ i, seen, total }: { i: number; seen: number; total: number }) {
  const l = levels[i];
  return (
    <a id={'nivel-' + (i + 1)} className="level-card" href={'/niveis/' + (i + 1) + '/'}>
      <Picture n={levelArt[i]} />
      <div className="card-copy">
        <h2>{l.name}</h2>
        <p>{l.blurb}</p>
        <div className="orbit-progress">
          <progress value={seen} max={total} aria-label={l.name} />
          <span>{seen ? seen + ' de ' + total + ' aulas' : total + ' aulas'}</span>
        </div>
      </div>
    </a>
  );
}
function Row({ href, n, title, about }: { href: string; n: number; title: string; about?: string }) {
  return (
    <li>
      <a href={href}>
        <Thumb n={n} />
        <div>
          <strong>{title}</strong>
          {about && <small>{about}</small>}
        </div>
      </a>
    </li>
  );
}
// Sob o título de uma disciplina, repetir o nome dela em cada aula não ajuda.
export function LessonList({ items, grouped = false }: { items: Card[]; grouped?: boolean }) {
  return (
    <ol className="lesson-list">
      {items.map((l) => (
        <Row
          key={l.slug}
          href={'/aulas/' + l.slug + '/'}
          n={byKey.get(l.slug)!.number}
          title={l.title}
          about={grouped ? undefined : l.subject}
        />
      ))}
    </ol>
  );
}
export function LibrarySearch({ all }: { all: Card[] }) {
  const { done, read } = summarize(useStudent().entries);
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
    <section className="wrap nx-library">
      <div className="search-row">
        <label>
          Assunto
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
      {!s && !lvl && (
        <div className="level-grid">
          {levels.map((l, i) => {
            const list = all.filter((c) => c.level === i + 1);
            return (
              <LevelCard
                key={l.name}
                i={i}
                total={list.length}
                seen={list.filter((c) => done.has(c.slug) || read.has(c.slug)).length}
              />
            );
          })}
        </div>
      )}
      {stations.length > 0 && (
        <>
          <h2>Cenas para mexer</h2>
          <ol className="lesson-list">
            {stations.map((stop) => (
              <Row
                key={stop.id}
                href={route(stop.id)}
                n={byKey.get('viagem-' + stop.id)!.number}
                title={stop.q}
                about={stop.name}
              />
            ))}
          </ol>
        </>
      )}
      {items.length > 0 && <h2>Leitura e contas</h2>}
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
