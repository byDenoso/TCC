import type { Lesson } from './Journey';

// Leva o leitor de uma aula a outra. Perto, a página desliza. Longe, a imagem se dissolve.
export function guideLinks() {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const travel = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const href = link?.getAttribute('href') || '';
    if (!/^#(aula|capitulo)-\d+$/.test(href) || still.matches) return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    e.preventDefault();
    const oldURL = location.href;
    const go = () => {
      if (location.hash !== href) history.pushState(null, '', href);
      window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL, newURL: location.href }));
    };
    const box = target.getBoundingClientRect();
    const near = !target.matches('.closed') && box.height && Math.abs(box.top) < innerHeight * 2.5;
    if (near || !document.startViewTransition) {
      document.documentElement.dataset.glide = 'yes';
      go();
      delete document.documentElement.dataset.glide;
      return;
    }
    const root = document.documentElement;
    root.dataset.passing = 'yes';
    const cut = document.startViewTransition(
      () =>
        new Promise<void>((done) => {
          go();
          // Dois quadros bastam para abrir o capítulo e posicionar a aula.
          setTimeout(done, 34);
        }),
    );
    // Durante a passagem, a imagem congelada cobre a página e esconde a aula em foco.
    cut.finished.finally(() => {
      delete root.dataset.passing;
      window.dispatchEvent(new Event('scroll'));
    });
  };
  document.addEventListener('click', travel);
  return () => document.removeEventListener('click', travel);
}

export function Pathway({
  now,
  lessons,
  chapters,
}: {
  now: number;
  lessons: Lesson[];
  chapters: string[];
}) {
  const lesson = lessons[now - 1];
  const next = lessons[now];
  const group = lesson ? lessons.filter((l) => l.chapter === lesson.chapter) : [];
  const place = lesson ? group.indexOf(lesson) + 1 : 0;
  return (
    <nav className="pathway" aria-label="Percurso das aulas" data-on={!!lesson} inert={!lesson}>
      {lesson && (
        <>
          <a
            className="path-back"
            aria-label={now > 1 ? 'Aula anterior · ' + lessons[now - 2].copy[0] : 'Voltar às experiências'}
            href={now > 1 ? '#aula-' + (now - 1) : '#atalhos'}
          >
            ←
          </a>
          <a className="path-place" href={'#capitulo-' + lesson.chapter}>
            <strong>{chapters[lesson.chapter - 1]}</strong>
            <span>
              {place} de {group.length}
            </span>
            <i aria-hidden="true" style={{ transform: 'scaleX(' + place / group.length + ')' }} />
          </a>
          <a className="path-next" href={next ? '#aula-' + (now + 1) : '#diario'}>
            <span>{next ? 'Próxima' : 'Ver meu diário'}</span>
            <em>{next && next.copy[0]}</em>
            <b aria-hidden="true">→</b>
          </a>
        </>
      )}
    </nav>
  );
}
