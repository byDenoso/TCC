import { useEffect, useState, type CSSProperties } from 'react';
import { chapters } from '../journey/book';
import { completed, itinerary } from '../journey/bridges';
import type { Destination } from '../journey/thread';
import { summarize } from '../lib/records';
import { useStudent } from '../lib/student';
import { openings } from '../observatorio/capitulos';
import { read, useScene } from '../observatorio/memoria';
import { Thumb } from '../observatorio/Quadro';

const ways = [
  ['/mapa/', 'Por capítulo'],
  ['/trilhas/', 'Por matéria'],
  ['/programa/', 'Por tamanho'],
] as const;

// Abre a cena em que a pessoa parou. Quem chega pela primeira vez começa pela primeira.
export function Resume({ titles }: { titles: string[] }) {
  const scene = useScene(itinerary);
  const n = scene || 1;
  return (
    <a className="nx-resume" href={'/#aula-' + n}>
      <Thumb n={n} />
      <span>
        <small>{scene ? 'Continuar de onde parei' : 'Comece por aqui'}</small>
        <strong>{titles[n - 1]}</strong>
      </span>
    </a>
  );
}

// As três listas de aulas dividem o mesmo topo. Só a ordem muda.
export function LessonsHead({
  here,
  title,
  text,
  titles,
}: {
  here: (typeof ways)[number][0];
  title: string;
  text: string;
  titles: string[];
}) {
  return (
    <header className="nx-head wrap">
      <div className="nx-head-row">
        <div>
          <h1>{title}</h1>
          <p className="deck">{text}</p>
        </div>
        <Resume titles={titles} />
      </div>
      <nav className="nx-ways" aria-label="Ordem das aulas">
        {ways.map(([href, name]) => (
          <a key={href} href={href} aria-current={href === here ? 'page' : undefined}>
            {name}
          </a>
        ))}
      </nav>
    </header>
  );
}

// O aro da lente fecha conforme as aulas do capítulo são vistas.
export function Ring({ n, part }: { n: number; part: number }) {
  return (
    <span className="nx-ring" style={{ '--part': part } as CSSProperties} aria-hidden="true">
      <Thumb n={n} />
    </span>
  );
}

export function ChapterList({ places }: { places: Destination[] }) {
  const { entries } = useStudent();
  const stats = summarize(entries);
  const scene = useScene(itinerary);
  const [open, setOpen] = useState(1);
  const [lit, setLit] = useState<number[]>([]);
  useEffect(() => {
    const sync = () => setLit(read<number[]>('cosmos:estrelas:1', []));
    sync();
    window.addEventListener('pageshow', sync);
    return () => window.removeEventListener('pageshow', sync);
  }, []);
  useEffect(() => {
    const follow = () => {
      const i = Number(location.hash.slice(1).replace(/^capitulo-/, ''));
      if (Number.isInteger(i) && i >= 1 && i <= chapters.length) {
        setOpen(i);
        requestAnimationFrame(() => document.getElementById('capitulo-' + i)?.scrollIntoView());
      } else if (scene) setOpen(itinerary[scene - 1].chapter);
    };
    follow();
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, [scene]);
  const seen = (p: Destination) => lit.includes(p.number) || completed(p, stats);
  return (
    <div className="nx-chapters wrap" id="jornada">
      {chapters.map((name, i) => {
        const list = places.filter((p) => p.chapter === i + 1);
        const count = list.filter(seen).length;
        return (
          <details id={'capitulo-' + (i + 1)} key={name} open={open === i + 1}>
            <summary
              onClick={(e) => {
                e.preventDefault();
                setOpen(open === i + 1 ? 0 : i + 1);
              }}
            >
              <Ring n={openings[i].art} part={count / list.length} />
              <span className="nx-chapter-name">
                <strong>{name}</strong>
                <span>{openings[i].line}</span>
              </span>
              <span className="nx-chapter-count">
                {count ? count + ' de ' + list.length : list.length + ' aulas'}
              </span>
              <i className="nx-chevron" aria-hidden="true" />
            </summary>
            <ol className="nx-lessons">
              {list.map((p) => (
                <li key={p.key} data-seen={seen(p) || undefined}>
                  <a href={'/#aula-' + p.number}>
                    <Thumb n={p.number} />
                    <strong>{p.question}</strong>
                    {seen(p) && <span className="nx-seen">Vista</span>}
                  </a>
                  <a className="nx-deep" href={p.href} aria-label={'Leitura e contas: ' + p.question}>
                    Leitura e contas
                  </a>
                </li>
              ))}
            </ol>
          </details>
        );
      })}
    </div>
  );
}
