import { Sound } from '../journey/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { useRouter } from 'next/router';

export function OrbitMark() {
  return (
    <svg viewBox="0 0 48 42" fill="none" aria-hidden="true">
      <circle cx="24" cy="21" r="11" stroke="currentColor" strokeWidth="1.7" />
      <ellipse
        cx="24"
        cy="21"
        rx="22"
        ry="6.7"
        transform="rotate(-31 24 21)"
        stroke="currentColor"
        strokeWidth="1.65"
      />
      <circle cx="41.3" cy="9.8" r="2.5" fill="currentColor" />
    </svg>
  );
}

type Props = {
  section: 'museum' | 'school';
  lang?: 0 | 1;
  onLanguageChange?: (lang: 0 | 1) => void;
  children?: ReactNode;
};

const destinations = [
  ['/', 'Início', 'Home'],
  ['/mapa/', 'Mapa da viagem', 'Journey map (PT)'],
  ['/programa/', 'Escola', 'School (PT)'],
  ['/universo/', 'História do Universo', 'History of the Universe (PT)'],
  ['/escala/', 'Régua do Universo', 'Scale of the Universe'],
  ['/trilhas/', 'Trilhas', 'Courses (PT)'],
  ['/laboratorios/', 'Laboratórios', 'Labs (PT)'],
  ['/explorador/', 'Explorador', 'Explorer (PT)'],
  ['/painel/', 'Meu espaço', 'My space (PT)'],
  ['/fontes/', 'Fontes', 'Sources (PT)'],
] as const;

export default function CosmosHeader({ section, lang = 0, onLanguageChange, children }: Props) {
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const sync = () => header.current?.toggleAttribute('data-scrolled', window.scrollY > 16);
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    return () => window.removeEventListener('scroll', sync);
  }, []);
  const menu = useRef<HTMLDetailsElement>(null);
  const router = useRouter();
  const path = (router.asPath.split(/[?#]/)[0] || '/').replace(/\/?$/, '/');
  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [router.asPath]);
  useEffect(() => {
    const close = (event: PointerEvent) => {
      const current = menu.current;
      if (current?.open && !current.contains(event.target as Node)) current.open = false;
    };
    document.addEventListener('pointerdown', close, { passive: true });
    return () => document.removeEventListener('pointerdown', close);
  }, []);
  const langControls = () => onLanguageChange && (
    <div className="cz-languages" role="group" aria-label={lang ? 'Museum language' : 'Idioma do Museu'}>
      {(['PT', 'EN'] as const).map((label, i) => (
        <button type="button" key={label} lang={i ? 'en' : 'pt-BR'}
          aria-pressed={i === lang} onClick={() => onLanguageChange(i as 0 | 1)}>{label}</button>
      ))}
    </div>
  );
  return (
    <header ref={header} className="cz-header" data-section={section}>
      <div className="cz-header-inner">
        <a className="cz-brand" href="/" aria-label={lang ? 'Cosmos do Zero, home' : 'Cosmos do Zero, início'}>
          <OrbitMark /><span>Cosmos<span className="cz-brand-end"> do Zero</span></span>
        </a>
        <nav className="cz-primary" aria-label={lang ? 'Primary navigation' : 'Navegação principal'}>
          {destinations.slice(0, 2).map(([url, pt, en]) => (
            <a key={url} href={url} aria-current={path === url ? 'page' : undefined}
              data-active={path === url || (url==='/mapa/' && path.startsWith('/viagem/'))}>{lang ? en : pt}</a>
          ))}
          <a className="orbit-nav" href="/programa/">{lang ? 'School (PT)' : 'Escola'}</a>
          <a className="orbit-nav" href="/laboratorios/">{lang ? 'Labs (PT)' : 'Laboratórios'}</a>
          <a className="orbit-nav" href="/painel/">{lang ? 'My space (PT)' : 'Meu espaço'}</a>
          {children}
        </nav>
        <Sound en={!!lang}/>
        {onLanguageChange && <div className="cz-desktop-languages">{langControls()}</div>}
        <details className="mobile-disclosure cz-disclosure" ref={menu} onKeyDown={event => {
          if (event.key === 'Escape' && menu.current?.open) {
            menu.current.open = false;
            menu.current.querySelector('summary')?.focus();
          }
        }}>
          <summary role="button" aria-controls="mobile-menu">
            <span aria-hidden="true" className="cz-menu-bars"><i/><i/><i/></span>
            <span className="cz-desktop-menu" aria-hidden="true">Menu</span>
            <span className="screen-reader-only menu-collapsed">{lang ? 'Open menu' : 'Abrir menu'}</span>
            <span className="screen-reader-only menu-expanded">{lang ? 'Close menu' : 'Fechar menu'}</span>
          </summary>
          <nav id="mobile-menu" className="cz-menu" aria-label={lang ? 'All sections' : 'Todas as seções'}>
            {destinations.map(([url, pt, en]) => (
              <a key={url} href={url} hrefLang={url==='/'?undefined:'pt-BR'} aria-current={path === url ? 'page' : undefined}>
                {lang ? en : pt}
              </a>
            ))}
            {onLanguageChange && <div className="cz-mobile-languages">{langControls()}</div>}
          </nav>
        </details>
      </div>
    </header>
  );
}
