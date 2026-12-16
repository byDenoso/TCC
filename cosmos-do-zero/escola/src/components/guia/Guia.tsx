import { Highlights, Invitation, Icon } from '../../journey/navigation';
import HeroSky from '../hero/HeroSky';
import Film, { type Handle } from '../../film/Film';
import { bookmark } from '../../film/drive';
import type { Cut } from '../../film/cut';
import { useEffect, useState, useRef, type ComponentType } from 'react';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import CosmosHeader from '../CosmosHeader';
import { acts, scenes, ui, type SceneId } from './copy';
import type { Lang } from './shared';

const box = (ratio: string) =>
  function Placeholder() {
    return <div className="gx-toy-loading" style={{ aspectRatio: ratio }} aria-hidden="true" />;
  };

// Cada brinquedo é carregado só no navegador; o texto da página chega pronto no HTML.
const toys: Record<SceneId, ComponentType<{ lang: Lang }>> = {
  'terra-lua': dynamic(() => import('./toys/TerraLua'), { ssr: false, loading: box('1012 / 470') }),
  sol: dynamic(() => import('./toys/Sol'), { ssr: false, loading: box('1 / 1') }),
  'luz-do-sol': dynamic(() => import('./toys/LuzDoSol'), { ssr: false, loading: box('1000 / 400') }),
  'sistema-solar': dynamic(() => import('./toys/RaioDeLuz'), { ssr: false, loading: box('16 / 7') }),
  'proxima-centauri': dynamic(() => import('./toys/Moeda'), { ssr: false, loading: box('16 / 9') }),
  'buraco-negro': dynamic(() => import('./toys/BuracoNegro'), { ssr: false, loading: box('16 / 9') }),
  'via-lactea': dynamic(() => import('./toys/ViaLactea'), { ssr: false, loading: box('1536 / 876') }),
  'teia-cosmica': dynamic(() => import('./toys/Teia'), { ssr: false, loading: box('16 / 9') }),
  expansao: dynamic(() => import('./toys/Expansao'), { ssr: false, loading: box('1000 / 560') }),
  'luz-fossil': dynamic(() => import('./toys/OlharLonge'), { ssr: false, loading: box('16 / 9') }),
  'como-medimos': dynamic(() => import('./toys/Lampadas'), { ssr: false, loading: box('16 / 8') }),
};

function useActiveScene() {
  const [active, setActive] = useState<string>('');
  useEffect(() => {
    const els = scenes.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

export default function Guia({ cuts }: { cuts: Cut[] }) {
  const engine = useRef<Handle | null>(null);
  const [guide, expand] = useState(false);
  const [resume, restore] = useState(0);
  useEffect(() => {
    const latest = () => {
      try {
        const [id] = JSON.parse(localStorage.getItem(bookmark) ?? '[]');
        restore(cuts.find((c) => c.id === id)?.n ?? 0);
      } catch {}
    };
    latest();
    const observer = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) latest();
    });
    observer.observe(document.querySelector('.gx-hero')!);
    return () => observer.disconnect();
  }, [cuts]);

  const [lang, setLang] = useState<Lang>(0);
  const active = useActiveScene();
  const t = (pair: [string, string]) => pair[lang];

  useEffect(() => {
    document.documentElement.dataset.ready = 'true';
    try {
      if (localStorage.getItem('cosmos-museum-lang') === 'en') setLang(1);
    } catch {}
    // Endereços antigos do museu (#voce, #sol, #buraco-negro…) caem na parada mais próxima.
    function follow() {
      const hash = decodeURIComponent(location.hash.slice(1));
      if (!hash) return;
      if (hash === 'programa') {
        location.replace('/programa/#programa');
        return;
      }
      const scene = scenes.find((s) => s.id === hash || s.aliases.includes(hash));
      if (scene) {
        expand(true);
        requestAnimationFrame(() => document.getElementById(scene.id)?.scrollIntoView({ behavior: 'instant' }));
      }
      if (scene && scene.id !== hash) {
        history.replaceState(history.state, '', '#' + scene.id);
        document.getElementById(scene.id)?.scrollIntoView();
      }
    }
    follow();
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang ? 'en' : 'pt-BR';
  }, [lang]);
  function switchLang(next: Lang) {
    setLang(next);
    try {
      localStorage.setItem('cosmos-museum-lang', next ? 'en' : 'pt');
    } catch {}
  }

  return (
    <div id="cosmos-guia" className="film-home" lang={lang ? 'en' : 'pt-BR'}>
      <Head>
        <title>{t(ui.title)}</title>
        <meta name="description" content={t(ui.description)} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#070e1a" />
        <link rel="icon" href="/simbolo.svg" />
        <link rel="canonical" href="https://cosmos.denerpereira.com.br/" />
      </Head>
      <a href="#guia-main" className="gx-skip">
        {t(ui.skip)}
      </a>
      <CosmosHeader section="museum" lang={lang} onLanguageChange={switchLang} />

      <nav
        className="gx-rail"
        hidden={!active}
        aria-label={lang ? 'Stops on the journey' : 'Paradas da viagem'}
      >
        <ol>
          {scenes.map((s) => (
            <li key={s.id}>
              <a href={'#' + s.id} aria-current={active === s.id ? 'step' : undefined}>
                <span>{t(s.short)}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <main id="guia-main" className="gx-main">
        <section className="gx-hero" aria-labelledby="gx-hero-title">
          <HeroSky en={!!lang} />
          <div className="gx-hero-copy">
            <p className="jr-eyebrow jr-sign">
              <svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24">
                <path d="M12 0Q13 11 24 12Q13 13 12 24Q11 13 0 12Q11 11 12 0" fill="currentColor" />
              </svg>
              {lang ? 'Interactive astronomy school' : 'Escola interativa de astronomia'}
            </p>
            <h1 id="gx-hero-title">
              <span>{lang ? 'The Universe,' : 'O Universo,'}</span>{' '}
              <em>{lang ? 'without formulas' : 'sem fórmulas.'}</em>
            </h1>
            <p className="gx-hero-lead">
              {lang
                ? 'A journey from home to the edge of what we know.'
                : 'Uma viagem da sua casa às fronteiras do que conhecemos.'}
            </p>
            <div className="film-start">
              <a
                className="film-primary"
                href={resume ? '#retomar-filme' : '#capitulo-1'}
                onClick={(e) => {
                  if (engine.current) {
                    e.preventDefault();
                    if (resume) engine.current.resume();
                    else engine.current.seek(0, 0.42, true);
                  }
                }}
              >
                <Icon n="down" />
                {resume
                  ? lang
                    ? 'Resume at lesson ' + resume
                    : 'Retomar na aula ' + resume
                  : lang
                    ? 'Scroll the journey (PT)'
                    : 'Começar a viagem'}
              </a>
              <button type="button" onClick={() => engine.current?.start()}>
                <Icon n="play" />
                {lang ? 'Autoplay' : 'Reproduzir'}
              </button>
            </div>
            <Invitation en={!!lang} film />
          </div>
          <a className="jr-hero-link" href="#capitulo-1">
            <Icon n="down" />
            <span>{lang ? 'Scroll' : 'Role para viajar'}</span>
            <span>{lang ? '10 chapters in Portuguese' : '10 capítulos · 118 aulas'}</span>
          </a>
        </section>
        <Film cuts={cuts} handle={engine} />
        <section className="film-finale" id="fim-da-viagem">
          <p className="film-kicker">{lang ? 'The view from home' : 'De volta à janela'}</p>
          <h2>{lang ? 'What might they see?' : 'E se alguém olhasse para cá?'}</h2>
          <p>
            {lang
              ? 'From far away, Earth too can leave a faint signal in the light of its star.'
              : 'A Terra também pode deixar um sinal discreto na luz de sua estrela. De um lugar distante, alguém poderia estar tentando distinguir esse pequeno sinal do acaso.'}
          </p>
          <a href="/painel/">{lang ? 'My discoveries (PT)' : 'Minhas descobertas'} ↗</a>
          <a href="#guia-main">{lang ? 'Return to Saturn' : 'Voltar a Saturno'} ↑</a>
        </section>
        <div id="destaques">
          <Highlights en={!!lang} />
        </div>
        <section className="jr-guide">
          <div>
            <p className="jr-eyebrow">{lang ? 'Visual guide · 11 stops' : 'Guia visual · 11 paradas'}</p>
            <h2>{lang ? 'A closer look' : 'Uma pausa para observar'}</h2>
          </div>
          <a className="jr-free" onClick={() => expand(true)} href="#terra-lua">
            {t(ui.start)}
            <Icon n="down" />
          </a>
        </section>

        <div hidden={!guide}>
          {scenes.map((s, i) => {
            const Toy = toys[s.id];
            const act = acts.find((a) => a.id === s.act)!;
            const firstOfAct = i === 0 || scenes[i - 1].act !== s.act;
            const next = scenes[i + 1];
            return (
              <section key={s.id} id={s.id} className="gx-scene" aria-labelledby={s.id + '-q'} data-act={s.act}>
                {firstOfAct && (
                  <p className="gx-act-title">
                    <span>{t(act.name)}</span>
                  </p>
                )}
                <div className="gx-scene-grid">
                  <header className="gx-scene-head">
                    <p className="gx-stop">{t(s.short)}</p>
                    <h2 id={s.id + '-q'}>{t(s.question)}</h2>
                    <p className="gx-lead">{t(s.lead)}</p>
                  </header>
                  <div className="gx-stagewrap">{guide && <Toy lang={lang} />}</div>
                  <aside className="gx-idea">
                    <h3>{t(ui.idea)}</h3>
                    <p>{t(s.takeaway)}</p>
                    {s.id === 'expansao' && (
                      <a className="orbit-lab-link" href="/laboratorios/expansao/">
                        {lang ? 'Try the expansion lab (PT)' : 'Testar a expansão'} →
                      </a>
                    )}
                    {s.credit && (
                      <p className="gx-credit">
                        {s.credit.href ? <a href={s.credit.href}>{t(s.credit.text)}</a> : t(s.credit.text)}
                      </p>
                    )}
                  </aside>
                </div>
                {next && (
                  <a className="gx-next" href={'#' + next.id}>
                    <span>{t(ui.next)}</span> {t(next.short)} <span aria-hidden="true">↓</span>
                  </a>
                )}
              </section>
            );
          })}
        </div>
        <section className="gx-end" hidden={!guide} aria-labelledby="gx-end-title">
          <h2 id="gx-end-title">{t(ui.endTitle)}</h2>
          <p>{t(ui.endLead)}</p>
          <div className="gx-end-links">
            <a className="gx-btn" href="#guia-main" onClick={() => window.scrollTo({ top: 0 })}>
              {t(ui.endAgain)}
            </a>
            <a className="gx-btn gx-btn-quiet" href="/programa/">
              {t(ui.endSchool)}
            </a>
            <a className="gx-link" href="/fontes/">
              {t(ui.endSources)}
            </a>
          </div>
        </section>
      </main>
      <footer className="gx-footer">
        <span>Cosmos do Zero · Dener Pereira</span>
        <a href="/escala/">
          {lang ? 'The scale of the Universe, with measurements' : 'A régua do Universo, com medidas'}
        </a>
        <a href="/fontes/">{t(ui.endSources)}</a>
      </footer>
    </div>
  );
}
