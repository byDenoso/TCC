import { useEffect, useRef } from 'react';
import { Atmosphere } from '../observatorio/Travessia';
import { Search, type Topic } from './Busca';
import { Lens } from './Marca';
import { places, section } from './lugares';

type ThemeMode = 'light' | 'dark' | 'system';

function ReadingTheme({ en }: { en: boolean }) {
  const select = useRef<HTMLSelectElement>(null);
  function apply(mode: ThemeMode) {
    const root = document.documentElement;
    root.dataset.themeMode = mode;
    const dark = mode === 'system' ? window.matchMedia('(prefers-color-scheme: dark)').matches : mode === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    root.style.colorScheme = root.dataset.theme;
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', dark ? '#02050b' : '#ffffff');
    if (select.current) select.current.value = mode;
  }
  useEffect(() => {
    const preference = window.matchMedia('(prefers-color-scheme: dark)');
    const read = (value?: string | null): ThemeMode => value === 'light' || value === 'dark' ? value : 'system';
    function sync() {
      apply(read(document.documentElement.dataset.themeMode));
    }
    function storage(event: StorageEvent) {
      if (event.key === 'cosmos:theme' || event.key === null) apply(read(event.newValue));
    }
    sync();
    preference.addEventListener('change', sync);
    window.addEventListener('storage', storage);
    return () => {
      preference.removeEventListener('change', sync);
      window.removeEventListener('storage', storage);
    };
  }, []);
  const label = en ? 'Theme' : 'Tema';
  return (
    <label className="cz-theme" title={label}>
      <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" stroke="currentColor"
        strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <g data-mode="system">
          <circle cx="12" cy="12" r="8.5"/>
          <path fill="currentColor" d="M12 3.5a8.5 8.5 0 0 1 0 17Z"/>
        </g>
        <g data-mode="light">
          <circle cx="12" cy="12" r="4.5"/>
          <path d="M12 1.5V4m0 16v2.5M1.5 12H4m16 0h2.5M4.6 4.6l1.8 1.8m11.2 11.2 1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/>
        </g>
        <path data-mode="dark" d="M20.6 14.4A9 9 0 0 1 9.6 3.4a8.9 8.9 0 1 0 11 11Z"/>
      </svg>
      <span aria-hidden="true">{label}</span>
      <select ref={select} aria-label={label} defaultValue="system" onChange={event => {
        const mode = event.currentTarget.value as ThemeMode;
        apply(mode);
        try { localStorage.setItem('cosmos:theme', mode); } catch { /* Private browsing: keep the tab's choice. */ }
      }}>
        <option value="system">{en ? 'System' : 'Sistema'}</option>
        <option value="light">{en ? 'Light' : 'Claro'}</option>
        <option value="dark">{en ? 'Dark' : 'Escuro'}</option>
      </select>
    </label>
  );
}

type Props = {
  path: string;
  lang?: 0 | 1;
  onLanguageChange?: (lang: 0 | 1) => void;
  // A página inicial entrega as aulas que já carregou.
  lessons?: Topic[];
};

export default function CosmosHeader({ path, lang = 0, onLanguageChange, lessons }: Props) {
  const header = useRef<HTMLElement>(null);
  const here = section(path);
  useEffect(() => {
    const sync = () => header.current?.toggleAttribute('data-scrolled', window.scrollY > 8);
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    return () => window.removeEventListener('scroll', sync);
  }, []);
  const links = (icons: boolean) =>
    places.map(({ href, pt, en, icon }) => (
      <a
        key={href}
        href={href}
        hrefLang={lang && href !== '/' ? 'pt-BR' : undefined}
        aria-current={here === href ? (path === href ? 'page' : 'true') : undefined}
      >
        {icons && (
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={icon} />
          </svg>
        )}
        {lang ? en : pt}
      </a>
    ));
  return (
    <>
      <header ref={header} className="cz-header" data-over={path === '/' || undefined}>
        <div className="cz-header-inner">
          <a className="cz-brand" href="/" aria-label={lang ? 'NEXO, Cosmos do Zero, home' : 'NEXO, Cosmos do Zero, início'}>
            <Lens />
            <strong>NEXO</strong>
            <span>Cosmos do Zero</span>
          </a>
          <nav className="cz-primary" aria-label={lang ? 'Primary navigation' : 'Navegação principal'}>
            {links(false)}
          </nav>
          <div className="cz-tools">
            <Search path={path} lessons={lessons} />
            <Atmosphere en={!!lang} />
            <ReadingTheme en={!!lang} />
            {onLanguageChange && (
              <div className="cz-languages" role="group" aria-label={lang ? 'Language' : 'Idioma'}>
                {(['PT', 'EN'] as const).map((label, i) => (
                  <button
                    type="button"
                    key={label}
                    lang={i ? 'en' : 'pt-BR'}
                    aria-pressed={i === lang}
                    onClick={() => onLanguageChange(i as 0 | 1)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>
      <nav className="nx-tabs" aria-label={lang ? 'Sections' : 'Seções'}>
        {links(true)}
      </nav>
    </>
  );
}
