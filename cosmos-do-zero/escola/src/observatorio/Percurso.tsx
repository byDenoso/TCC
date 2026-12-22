import type { Lesson } from './Journey';

// Leva o leitor de uma aula a outra. Perto, a página desliza. Longe, a imagem se dissolve.
export function guideLinks() {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  let trip = 0,
    limit = 0,
    goal: HTMLElement | null = null;
  const distance = () =>
    goal ? goal.getBoundingClientRect().top - parseFloat(getComputedStyle(goal).scrollMarginTop) : 0;
  const far = (gap: number) => Math.abs(gap) > innerHeight / 2;
  // Durante o trajeto, a aula em foco é a de destino, e não as que passam pela tela.
  const depart = (target: HTMLElement) => {
    clearTimeout(limit);
    goal = target;
    root.dataset.passing = 'yes';
    return ++trip;
  };
  const land = (id: number) => {
    if (id !== trip) return;
    clearTimeout(limit);
    delete root.dataset.passing;
    // Uma cena que abre no meio do trajeto muda a altura da página: acerta a chegada.
    const gap = distance();
    if (Math.abs(gap) > 2) scrollBy({ top: gap, behavior: far(gap) ? 'instant' : 'smooth' });
    goal = null;
    window.dispatchEvent(new Event('scroll'));
  };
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
      try {
        if (location.hash !== href) history.pushState(null, '', href);
      } catch {
        // Uma página incorporada pode bloquear o histórico. O endereço comum continua valendo.
        location.hash = href;
        return;
      }
      window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL, newURL: location.href }));
    };
    const box = target.getBoundingClientRect();
    const near = !target.matches('.closed') && box.height && Math.abs(box.top) < innerHeight * 2.5;
    if (near || !document.startViewTransition) {
      const id = depart(target);
      root.dataset.glide = 'yes';
      go();
      delete root.dataset.glide;
      // O fim de uma rolagem anterior pode chegar agora. Só vale o que termina perto do destino.
      const settle = () => {
        if (id === trip && far(distance())) return;
        document.removeEventListener('scrollend', settle);
        land(id);
      };
      document.addEventListener('scrollend', settle);
      limit = window.setTimeout(() => land(id), 1500);
      return;
    }
    const id = depart(target);
    const cut = document.startViewTransition(
      () =>
        new Promise<void>((done) => {
          go();
          // Dois quadros bastam para abrir o capítulo e posicionar a aula.
          setTimeout(done, 34);
        }),
    );
    cut.finished.finally(() => land(id));
  };
  // Quem rola com a própria mão escolhe onde parar.
  const release = () => {
    goal = null;
  };
  document.addEventListener('click', travel);
  addEventListener('wheel', release, { passive: true });
  addEventListener('touchmove', release, { passive: true });
  return () => {
    release();
    land(trip);
    document.removeEventListener('click', travel);
    removeEventListener('wheel', release);
    removeEventListener('touchmove', release);
  };
}

export function Pathway({ now, lessons, chapters }: { now: number; lessons: Lesson[]; chapters: string[] }) {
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
