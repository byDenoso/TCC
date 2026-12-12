import Link from 'next/link';
import type { Thread } from './thread';
import { book, chapters, code, route } from './book';

export function Position({ path }: { path: Thread }) {
  const { here, total } = path;
  return (
    <a className="path-position" href={'/mapa/#capitulo-' + here.chapter}>
      <span>
        {code(here.chapter)} · {chapters[here.chapter - 1]}
      </span>
      <span>
        Aula {here.number} de {total}
      </span>
    </a>
  );
}

export function Passage({ path }: { path: Thread }) {
  const { previous, here, next, lessons, transition, total } = path;
  const at = book.findIndex((s) => s.id === here.group);
  const skip = book[at + 1];
  return (
    <nav className="path-passage" aria-label="Jornada completa" data-step={here.number}>
      <div className="path-count">
        <span>
          {here.number} / {total}
        </span>
        <span aria-hidden="true">
          <i style={{ width: (100 * here.number) / total + '%' }} />
        </span>
        <a href={'/mapa/#capitulo-' + here.chapter}>Ver capítulo</a>
      </div>
      {here.key === 'quando-o-atrito-cede' && (
        <p className="path-balance">
          Na caixa, o atrito equilibra o puxão. No Sol, a diferença de pressão equilibra o peso das camadas. A
          estrela se sustenta sem uma superfície de apoio.
        </p>
      )}
      <p>{transition}</p>
      {next ? (
        <Link className="path-next" rel="next" prefetch={false} href={next.href}>
          <span>
            Próxima aula · {next.number} de {total}
          </span>
          <strong>{next.question}</strong>
          <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <a className="path-next" href="/painel/">
          <span>Fim da jornada</span>
          <strong>Revisitar minhas descobertas</strong>
          <span aria-hidden="true">→</span>
        </a>
      )}
      {lessons.length > 1 && (
        <details className="path-topics">
          <summary>Outras perguntas desta estação</summary>
          {lessons.slice(1).map((l) => (
            <a key={l.key} href={l.href}>
              <span>{l.number}</span>
              {l.question}
            </a>
          ))}
        </details>
      )}
      <div className="path-return">
        {previous ? (
          <Link
            rel="prev"
            prefetch={false}
            href={previous.href}
            aria-label={'Aula anterior · ' + previous.question}
          >
            ← Aula anterior
          </Link>
        ) : (
          <a href="/mapa/">Mapa da viagem</a>
        )}
        {here.station && skip && <a href={route(skip.id)}>Só estações · {skip.name} →</a>}
        {!here.station && (
          <a className="path-station" href={route(here.group)}>
            Estação · {book[at].name}
          </a>
        )}
      </div>
    </nav>
  );
}
