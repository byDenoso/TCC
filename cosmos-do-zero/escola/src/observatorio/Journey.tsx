import { Scales, driveFlight, Atmosphere } from './Travessia';
import { Pocket, Shortcuts } from './Trilha';
import { Guess } from './Pistas';
import { layout, notes } from './modos';
import { Banner, Find, Ocular } from './Ceu';
import Experimento from './Experimento';
import { asset } from './assets';
import { useEffect, useRef, useState } from 'react';
import { bookmark } from '../film/drive';
type Lesson = { number: number; key: string; chapter: number; href: string; copy: string[]; act: string[] };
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
  const [resume, setResume] = useState(0),
    hero = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.documentElement.dataset.ready = 'true';
    const cleanup = players();
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-lesson]'));
    let saved = 0;
    try {
      const key = JSON.parse(localStorage.getItem(bookmark) || '[]')[0];
      saved = lessons.find((s) => s.key === key)?.number || 0;
      setResume(saved);
    } catch {}
    function jump() {
      const h = location.hash.slice(1);
      if (h === 'programa') {
        location.replace('/programa/#programa');
        return;
      }
      const n = old[h] || (h === 'retomar-filme' ? saved || 1 : lessons.find((s) => s.key === h)?.number);
      const el = document.getElementById(n ? 'aula-' + n : h);
      if (el) el.scrollIntoView({ behavior: 'instant' });
    }
    jump();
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
    // A página pode ser fechada no mesmo quadro de um salto de rolagem.
    const saveCurrent = () => {
      const article = document
        .elementFromPoint(innerWidth / 2, innerHeight * 0.43)
        ?.closest<HTMLElement>('[data-lesson]');
      if (!article) return;
      const n = Number(article.dataset.lesson);
      if (n !== saved) {
        saved = n;
        try {
          localStorage.setItem(bookmark, JSON.stringify([lessons[n - 1].key, 0]));
        } catch {}
      }
    };
    addEventListener('pagehide', saveCurrent);
    const near = new IntersectionObserver(saveCurrent, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach((a) => near.observe(a));
    const cleanupFlight = driveFlight(hero.current!);
    const progress = () => {
      document
        .querySelector<HTMLElement>('.ex header')
        ?.style.setProperty(
          '--read',
          String(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)),
        );
    };
    progress();
    addEventListener('scroll', progress, { passive: true });
    return () => {
      cleanup();
      removeEventListener('scroll', progress);
      near.disconnect();
      removeEventListener('pagehide', saveCurrent);
      removeEventListener('hashchange', jump);
      cleanupFlight();
    };
  }, [lessons]);
  return (
    <div className="ex" lang="pt-BR">
      <header className="in-space">
        <a className="ex-brand" href="#guia-main">
          <i className="orbit-symbol" aria-hidden="true" />
          NEXO <span>Cosmos do Zero</span>
        </a>
        <nav>
          <Atmosphere />
          <Find chapters={chapters} lessons={lessons} />
          <a className="ex-start" href="#aula-1">
            Começar do zero
          </a>
        </nav>
      </header>
      <main id="guia-main">
        <div className="ex-flight" ref={hero}>
          <div className="ex-sticky">
            <section className="ex-layer ex-hero">
              <img src={asset('/observatorio/ceu.webp')} alt="" fetchPriority="high" />
              <div className="hero-copy">
                <span className="ex-eyebrow">Cosmos do Zero</span>
                <h1>
                  Tudo o que você é veio das estrelas. <em>Quer entender como?</em>
                </h1>
                {resume > 0 ? (
                  <a className="ex-resume" href={'#aula-' + resume}>
                    Continuar de onde parei →
                  </a>
                ) : (
                  <a href="#atalhos">
                    Escolher uma experiência <b>↓</b>
                  </a>
                )}
              </div>
              <Ocular />
              <small>Órion · Webb / NIRCam</small>
            </section>
            <Scales />
          </div>
        </div>
        <Shortcuts />
        {chapters.map((chapter, i) => (
          <section key={chapter} className="ex-ch" id={'capitulo-' + (i + 1)}>
            <Banner i={i} name={chapter} />
            {lessons
              .filter((l) => l.chapter === i + 1)
              .map(({ number: n, copy: [title, lead, example, why, limit], act, key, href }) => (
                <article key={key} id={'aula-' + n} data-lesson={n} data-key={key} className={layout(n)}>
                  <div className="ex-copy">
                    {notes[n] && <span className="kicker">{notes[n]}</span>}
                    <h3>{title}</h3>
                    <p>{lead}</p>
                    {n === 117 && (
                      <button
                        className="mission"
                        onClick={() => {
                          const el = document.getElementById('tess');
                          el?.focus({ preventScroll: true });
                          el?.scrollIntoView({ block: 'start' });
                        }}
                      >
                        Investigar dados reais da TESS ↓
                      </button>
                    )}
                    <Guess n={n} />
                  </div>
                  <Experimento n={n} title={lead} act={act} />
                  <div className="after">
                    <Pocket now={n} title={title} />
                    <details>
                      <summary>Mais detalhes</summary>
                      <div>
                        <p>{example}</p>
                        <p>{why}</p>
                        <p>
                          <strong>Até onde vale</strong> {limit}
                        </p>
                        <a href={href}>Explorar no acervo →</a>
                      </div>
                    </details>
                  </div>
                </article>
              ))}
          </section>
        ))}
        <footer id="fim-da-viagem">
          <h2>Até onde a luz nos trouxe?</h2>
          <p>
            Você começou olhando estrelas. Agora sabe procurar o planeta que passa na frente delas e a galáxia
            que desvia sua luz. Volte a Órion. O que você vê desta vez?
          </p>
          <a href="#guia-main">Voltar ao céu ↑</a> <a href="/guia/">Guia interativo →</a>{' '}
          <a href="/programa/">
            Escola<span aria-hidden="true"> →</span>
          </a>{' '}
          <a href="/fontes/">Fontes e créditos →</a>
          <small>
            Órion · NASA, ESA, CSA, M. McCaughrean e S. Pearson · Webb/NIRCam · CC BY-SA 3.0 IGO · recortes e
            redimensionamento.
          </small>
        </footer>
      </main>
    </div>
  );
}
