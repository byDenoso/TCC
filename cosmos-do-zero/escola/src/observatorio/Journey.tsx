import { ReturnToStory } from './Prova';
import { Mysteries } from './Voo';
import { Dock, Launch, SkyMap } from './Imersao';
import Cinema from './Cinema';
import { Atmosphere } from './Travessia';
import { Pocket, Shortcuts } from './Trilha';
import { Guess } from './Pistas';
import { layout } from './modos';
import { Banner, Find, Ocular } from './Ceu';
import Experimento from './Experimento';
import { asset } from './assets';
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { bookmark } from '../film/drive';
import { keep, read, position } from './memoria';
import { Logbook, Route } from './Diario';
import { Detective } from './Descoberta';
import { Pathway, guideLinks } from './Percurso';
export type Lesson = {
  number: number;
  key: string;
  chapter: number;
  href: string;
  copy: string[];
  act: string[];
  invite: string;
  question: string;
  turn: string[];
};
const Par = lazy(() => import('./Par'));
const old: Record<string, number> = {
  'terra-lua': 5,
  sol: 40,
  'luz-do-sol': 9,
  'sistema-solar': 11,
  'proxima-centauri': 93,
  'buraco-negro': 50,
  'via-lactea': 53,
  'teia-cosmica': 58,
  expansao: 65,
  'luz-fossil': 77,
  'como-medimos': 94,
  destaques: 1,
  voce: 1,
  humano: 1,
  'escala-humana': 1,
  cidade: 1,
  terra: 1,
  luz: 9,
  lua: 5,
  estrelas: 47,
  saturno: 7,
  'ano-luz': 11,
  proxima: 93,
  'sagitario-a': 50,
  'ngc-1300': 53,
  galaxias: 53,
  teia: 58,
  'universo-observavel': 65,
  cmb: 77,
  horizonte: 116,
  medidas: 94,
  'como-sabemos': 94,
  proton: 94,
  atomo: 94,
  celula: 94,
};
function players() {
  const videos = Array.from(document.querySelectorAll<HTMLVideoElement>('.ex-window video'));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let current: HTMLVideoElement | undefined,
    attempt = 0,
    scheduled = 0;
  function stop(v: HTMLVideoElement) {
    if (current === v) {
      current = undefined;
      attempt++;
    }
    v.pause();
  }
  function play(v: HTMLVideoElement) {
    if (current && current !== v) stop(current);
    current = v;
    const request = ++attempt;
    if (!v.src) v.src = v.dataset.src!;
    v.muted = true;
    v.play()
      .then(() => {
        if (current !== v) v.pause();
      })
      .catch(() => {
        // Uma tentativa anterior pode terminar depois de saltar de aula.
        if (request === attempt && current === v) {
          stop(v);
          v.dataset.manual = 'yes';
        }
      });
  }
  // Consulte a geometria atual. Uma fila de eventos de interseção pode
  // descrever posições que a rolagem rápida já deixou para trás.
  function update() {
    if (document.hidden || document.querySelector('dialog[open]')) {
      if (current) stop(current);
      return;
    }
    let best: HTMLVideoElement | undefined,
      nearest = Infinity;
    for (const v of videos) {
      const r = v.getBoundingClientRect();
      if (v.src && (r.bottom < -innerHeight || r.top > innerHeight * 2)) {
        stop(v);
        v.style.opacity = '0';
        v.removeAttribute('src');
        v.load();
      }
      const fraction = (Math.min(innerHeight, r.bottom) - Math.max(65, r.top)) / r.height;
      const distance = Math.abs(r.top + r.height / 2 - innerHeight / 2);
      if (r.height && fraction >= 0.35 && distance < nearest) {
        best = v;
        nearest = distance;
      }
    }
    if (current && current !== best) stop(current);
    if (best && current !== best && !reduce.matches && !best.dataset.manual) play(best);
  }
  const schedule = () => {
    if (!scheduled)
      scheduled = requestAnimationFrame(() => {
        scheduled = 0;
        update();
      });
  };
  const io = new IntersectionObserver(schedule, { threshold: [0, 0.35, 0.75] });
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  for (const v of videos) {
    const b = v.nextElementSibling as HTMLButtonElement;
    v.onplaying = () => {
      if (current !== v) {
        v.pause();
        return;
      }
      v.style.opacity = '1';
      b.textContent = 'Pausar';
    };
    v.onpause = () => {
      b.textContent = 'Reproduzir';
    };
    b.onclick = () => {
      v.dataset.manual = 'yes';
      if (v.paused) play(v);
      else stop(v);
    };
    io.observe(v);
  }
  const change = () => {
    if (reduce.matches && current) stop(current);
    update();
  };
  reduce.addEventListener('change', change);
  const dialogs = new MutationObserver(schedule);
  dialogs.observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true });
  document.addEventListener('visibilitychange', update);
  return () => {
    dialogs.disconnect();
    io.disconnect();
    cancelAnimationFrame(scheduled);
    removeEventListener('scroll', schedule);
    removeEventListener('resize', schedule);
    if (current) stop(current);
    reduce.removeEventListener('change', change);
    document.removeEventListener('visibilitychange', update);
  };
}
export default function Journey({ lessons, chapters }: { lessons: Lesson[]; chapters: string[] }) {
  const [compare, setPair] = useState(0);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [resume, setResume] = useState(0),
    hero = useRef<HTMLDivElement>(null);
  const [chapter, openChapter] = useState(1),
    [now, setNow] = useState(0);
  const shown = useRef(1),
    arrival = useRef<(() => void) | null>(null);
  // A posição só existe depois que o capítulo de destino está aberto.
  useLayoutEffect(() => {
    shown.current = chapter;
    arrival.current?.();
    arrival.current = null;
  }, [chapter]);
  useEffect(() => {
    document.documentElement.dataset.ready = 'true';
    const cleanup = players();
    const watchImages = (margin: string) =>
      new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const image = entry.target.matches('img')
              ? (entry.target as HTMLImageElement)
              : entry.target.querySelector<HTMLImageElement>('img')!;
            if (entry.isIntersecting) {
              if (!image.hasAttribute('src')) image.src = image.dataset.defer!;
            } else if (image.hasAttribute('src')) image.removeAttribute('src');
          }
        },
        { rootMargin: margin },
      );
    const preload = watchImages('520px 0px'),
      opening = watchImages('-4px 0px');
    document
      .querySelectorAll('[data-defer]')
      .forEach((el) =>
        (el.closest('[data-lesson]') ? preload : opening).observe(el.closest('.chapter-scene') || el),
      );
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-lesson]'));
    let saved = 0;
    try {
      const key = JSON.parse(localStorage.getItem(bookmark) || '[]')[0];
      saved = lessons.find((s) => s.key === key)?.number || 0;
      setResume(saved);
    } catch {}
    const watched = (e: Event) => {
      saved = (e as CustomEvent).detail;
      setResume(saved);
    };
    addEventListener('cosmos:filme', watched);
    const restored = new Set<number>();
    function restore(n: number) {
      if (restored.has(n)) return;
      restored.add(n);
      const article = sections[n - 1];
      if (!article) return;
      const bar = article.querySelector<HTMLInputElement>('.ex-rail input');
      const value = read<number | null>(position(n), null);
      // Só expanda a legenda quando a aula entrar em foco, preservando as âncoras abaixo.
      if (n === 50 && value === 1) article.querySelector('.ex-view')?.dispatchEvent(new Event('restore-ray'));
      if (bar && value !== null && Number.isFinite(value)) {
        const variant = read<string>('cosmos:vista:' + n, '');
        const view = article.querySelector<HTMLElement>('.ex-window');
        if (variant && view && (view.dataset.variant ?? 'no') !== variant)
          article.querySelector<HTMLButtonElement>('.vary')?.click();
        bar.value = String(value);
        bar.dispatchEvent(new Event('input'));
      }
    }
    function jump() {
      const h = location.hash.slice(1);
      if (h === 'programa') {
        location.replace('/programa/#programa');
        return;
      }
      const n = old[h] || (h === 'retomar-filme' ? saved || 1 : lessons.find((s) => s.key === h)?.number);
      const el = document.getElementById(n ? 'aula-' + n : h);
      if (el) {
        if (h === 'aula-117' && (window.history.state?.fromEclipse || read('cosmos:desvio', false)))
          document.getElementById('aula-117')?.classList.add('took-shortcut');
        if (h === 'aula-76') {
          keep('cosmos:desvio', false);
          document.getElementById('aula-117')?.classList.remove('took-shortcut');
        }
        const row = el.closest<HTMLElement>('[data-lesson]');
        if (row) restore(Number(row.dataset.lesson));
        setNow(Number(row?.dataset.lesson) || 0);
        // Perto do destino, quem desliza a página é o percurso.
        const gliding = document.documentElement.dataset.glide;
        const arrive = () => {
          if (!gliding) el.scrollIntoView({ behavior: 'instant' });
          if (location.hash && el.matches('article,#tess,#diario,.ex-ch,#atalhos,#meu-ceu,#orion,#misterios'))
            el.focus({ preventScroll: true });
        };
        const home = Number(el.closest('.ex-ch')?.id.slice(9)) || shown.current;
        if (home === shown.current) arrive();
        else {
          arrival.current = arrive;
          openChapter(home);
        }
      }
    }
    jump();
    // Com o arquivo portátil a primeira fonte pode alterar a altura acumulada de dezenas de aulas.
    let initial = location.hash;
    const cancelFirst = () => {
      initial = '';
    };
    const inputEvents = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    if (initial) {
      inputEvents.forEach((e) => window.addEventListener(e, cancelFirst, { once: true, passive: true }));
      requestAnimationFrame(() =>
        document.fonts.ready.then(() => {
          if (initial && initial === location.hash) jump();
          inputEvents.forEach((e) => window.removeEventListener(e, cancelFirst));
        }),
      );
    }
    const frame = location.hash.match(/^#aula-(\d+)$/);
    const value = new URLSearchParams(location.search).get('cena');
    if (frame && value && /^([0-9]{1,2}|100)$/.test(value)) {
      const slider = document.getElementById('mover-' + frame[1]) as HTMLInputElement | null;
      if (slider) {
        slider.value = value;
        slider.dispatchEvent(new Event('input'));
      }
    }
    addEventListener('hashchange', jump);
    const follow = (n: number) => {
      restore(n);
      if (n === saved) return;
      saved = n;
      keep(bookmark, [lessons[n - 1].key, 0]);
    };
    // A página pode ser fechada no mesmo quadro de um salto de rolagem.
    const saveCurrent = () => {
      if (document.documentElement.dataset.passing || document.querySelector('dialog[open]')) return;
      const article = document
        .elementFromPoint(innerWidth / 2, innerHeight * 0.43)
        ?.closest<HTMLElement>('[data-lesson]');
      setNow(Number(article?.dataset.lesson) || 0);
      if (!article) return;
      follow(Number(article.dataset.lesson));
    };
    addEventListener('pagehide', saveCurrent);
    let timer = 0;
    const schedule = () => {
      clearTimeout(timer);
      timer = window.setTimeout(saveCurrent, 100);
    };
    schedule();
    addEventListener('scroll', schedule, { passive: true });
    const head = document.querySelector('.ex header')!;
    const intro = new IntersectionObserver(
      ([entry]) => head.classList.toggle('in-space', entry.isIntersecting),
      { rootMargin: '-55px 0px 0px' },
    );
    intro.observe(hero.current!);
    const shot = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('in-focus');
          shot.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -18% 0px' },
    );
    document.querySelectorAll('.chapter-scene,[data-lesson]').forEach((el) => shot.observe(el));
    const openPair = (event: MouseEvent) => {
      const b = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-pair]');
      if (b) {
        trigger.current = b;
        setPair(Number(b.dataset.pair));
      }
    };
    document.addEventListener('click', openPair);
    const leaveGuide = guideLinks();
    let previous = -1;
    const progress = () => {
      if (scrollY < innerHeight && previous !== saved) {
        previous = saved;
        setResume(saved);
      }
      document
        .querySelector<HTMLElement>('.ex header')
        ?.style.setProperty(
          '--read',
          String(saved / lessons.length),
        );
    };
    progress();
    addEventListener('scroll', progress, { passive: true });
    return () => {
      cleanup();
      leaveGuide();
      preload.disconnect();
      opening.disconnect();
      removeEventListener('cosmos:filme', watched);
      cancelFirst();
      inputEvents.forEach((e) => window.removeEventListener(e, cancelFirst));
      removeEventListener('scroll', progress);
      clearTimeout(timer);
      removeEventListener('scroll', schedule);
      removeEventListener('pagehide', saveCurrent);
      removeEventListener('hashchange', jump);
      intro.disconnect();
      shot.disconnect();
      document.removeEventListener('click', openPair);
    };
  }, [lessons]);
  return (
    <>
      {' '}
      <div className="ex" lang="pt-BR">
        <header className="in-space">
          <a className="ex-brand" href="#guia-main">
            <i className="orbit-symbol" aria-hidden="true" />
            NEXO <span>Cosmos do Zero</span>
          </a>
          <nav aria-label="Navegação principal">
            <Atmosphere />
            <Find chapters={chapters} lessons={lessons} />
            <a className="ex-start" href="#atalhos">
              Viagem
            </a>
            <a className="space-link" aria-label="Meu espaço" href="/painel/">
              <i aria-hidden="true">☆</i>
              <span>Meu espaço</span>
            </a>
          </nav>
        </header>
        <main id="guia-main">
          <div className="ex-flight" ref={hero}>
            <Launch resume={resume} lessons={lessons} />
            <div className="ex-sticky" id="orion" tabIndex={-1}>
              <section className="ex-layer ex-hero">
                <img data-defer={asset('/observatorio/ceu.webp')} alt="" loading="lazy" decoding="async" />
                <div className="hero-copy">
                  <span className="ex-eyebrow">Cosmos do Zero</span>
                  <h1>
                    O que a poeira <em>esconde?</em>
                  </h1>
                  <p>
                    É o mesmo pedaço de céu. Troque a luz e procure uma estrela que quase desaparece. Arraste
                    a lente para explorar.
                  </p>
                  <div className="depart">
                    <a href="#aula-22">Investigar Órion →</a>
                    <a className="second" href="#aula-75">
                      Criar eclipse
                    </a>
                  </div>
                </div>
                <Ocular />
                <small>Órion · Webb / NIRCam</small>
              </section>
            </div>
          </div>
          <Mysteries />
          <Shortcuts />
          {chapters.map((name, i) => (
            <section
              key={name}
              className={chapter === i + 1 ? 'ex-ch' : 'ex-ch closed'}
              tabIndex={-1}
              id={'capitulo-' + (i + 1)}
            >
              <Banner i={i} name={name} count={lessons.filter((l) => l.chapter === i + 1).length} />
              <div className="chapter-lessons" hidden={chapter !== i + 1}>
              {lessons
                .filter((l) => l.chapter === i + 1)
                .map(
                  ({
                    number: n,
                    copy: [title, lead, example, why, limit],
                    act,
                    key,
                    href,
                    invite,
                    question,
                    turn,
                  }) => (
                    <article
                      tabIndex={-1}
                      key={key}
                      id={'aula-' + n}
                      data-lesson={n}
                      data-key={key}
                      className={layout(n)}
                    >
                      <div className="ex-copy">
                        <span className="kicker">{turn[0]}</span>
                        <h3>{title}</h3>
                        <p className="invitation">{invite}</p>
                        <Guess n={n} />
                      </div>
                      <Experimento cinema next={lessons[n]?.copy[0]} n={n} title={title} act={act} />
                      <div className="after">
                        <Pocket now={n} title={title} />
                        <details>
                          <summary>Mais detalhes</summary>
                          <div>
                            <p>
                              <strong>{lead}</strong> {example}
                              {n === 26 &&
                                ' A Lua também cai em direção à Terra enquanto avança de lado. É assim que ela se mantém em órbita.'}
                            </p>
                            <p>{why}</p>
                            <p>
                              <strong>Até onde vale</strong> {limit}
                            </p>
                            <a href={href}>No acervo · {question} →</a>
                            <button type="button" className="two-shots" data-pair={n} aria-haspopup="dialog">
                              <i aria-hidden="true" />
                              Comparar e descobrir
                            </button>
                          </div>
                        </details>
                      </div>
                      {n === 22 && (
                        <div className="shadow-route">
                          <a href="#orion">
                            <span>Rever meu ponto em Órion</span>
                            <b>↑</b>
                          </a>
                          <a href="#aula-23">Seguir em ordem ↓</a>
                        </div>
                      )}
                      {n !== 75 && <Route n={n} />}
                      {n === 117 && (
                        <>
                          <a className="resume-order" href="#aula-76">
                            Retomar a sequência na aula 76 →
                          </a>
                          <Detective />
                        </>
                      )}
                    </article>
                  ),
                )}
              </div>
            </section>
          ))}
          <div
            className="flight-cut"
            aria-hidden="true"
            onAnimationEnd={(e) => {
              if (e.animationName === 'crossfade') e.currentTarget.classList.remove('crossing');
            }}
          >
            <i />
          </div>
          <Logbook />
          <SkyMap />
          <footer id="fim-da-viagem">
            <h2>O que você vê em Órion agora?</h2>
            <p>
              Volte à primeira imagem. Escolha um ponto e mude a faixa de luz. A estrela sumiu ou foi a sua
              maneira de olhar que mudou?
            </p>
            <a href="#guia-main">Voltar ao início ↑</a> <a href="/guia/">Guia interativo →</a>{' '}
            <a href="/programa/">
              Escola<span aria-hidden="true"> →</span>
            </a>{' '}
            <a href="/fontes/">Fontes e créditos →</a>
            <small>
              Órion · NASA, ESA, CSA, M. McCaughrean e S. Pearson · Webb/NIRCam · CC BY-SA 3.0 IGO · recortes
              e redimensionamento.
            </small>
          </footer>
        </main>
        <Pathway now={now} lessons={lessons} chapters={chapters} />
      </div>
      {compare > 0 && (
        <Suspense
          fallback={
            <div role="status" className="pair-load">
              Abrindo a comparação…
            </div>
          }
        >
          <Par
            lesson={lessons[compare - 1]}
            onClose={() => {
              setPair(0);
              trigger.current?.focus({ preventScroll: true });
            }}
          />
        </Suspense>
      )}
      <Dock />
      <ReturnToStory />
      <Cinema lessons={lessons} chapters={chapters} />
    </>
  );
}
