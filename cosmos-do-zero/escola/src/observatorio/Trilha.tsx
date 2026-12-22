import { useState, useEffect, useRef } from 'react';
import { asset } from './assets';
import { specials } from './Imersao';
import { narrationPreference } from './memoria';
export const stops = [
  ['Saia de casa', 'Gire a Terra até encontrar o Brasil.', 'earth', 1],
  ['Dobre a luz', 'Faça uma galáxia virar um anel.', 'hubble-lens', 37],
  ['Atrás do buraco negro', 'Siga a luz que faz a curva.', 'hero-eclipse', 50],
  ['Crie um eclipse', 'Do eclipse à busca de outro planeta.', 'hero-eclipse', 75],
  ['Um novo mundo', 'Encontre o planeta pela luz que falta.', 'mundo-m', 117],
] as const;
export function Shortcuts({ map = false }: { map?: boolean } = {}) {
  const [narrated, setVoice] = useState(true);
  useEffect(() => {
    const sync = () => setVoice(narrationPreference(true));
    sync();
    window.addEventListener('cosmos:voz', sync);
    return () => window.removeEventListener('cosmos:voz', sync);
  }, []);
  return (
    <section className="shortcut" id="atalhos" tabIndex={-1}>
      <div>
        <span className="kicker">Escolha uma experiência</span>
        <h2>Por onde você quer começar?</h2>
        <p>
          {map
            ? 'Escolha um destino ou explore os capítulos abaixo.'
            : 'Toque em uma cena ou continue rolando para fazer a viagem inteira.'}
        </p>
        {!map && (
          <button className="narrated-trip" data-screen="origem" data-narrated={narrated}>
            <span aria-hidden="true" className="play-shape" /> Ouvir as aulas em sequência, saindo da sua cidade
          </button>
        )}
        {!map && (
          <details className="more-scenes">
            <summary>Mais {Object.keys(specials).length} cenas para mexer</summary>
          <div className="reel">
            {Object.entries(specials).map(([k, v]) => (
              <button key={k} data-screen={k}>
                <span aria-hidden="true" className="play-shape" /> {v}
              </button>
            ))}
          </div>
          </details>
        )}
        <div className="shortlist">
          {stops.map(([title, description, file, n]) => (
            <a key={n} href={(map ? '/' : '') + '#aula-' + n}>
              <img
                loading="lazy"
                src={map ? asset(n === 50 ? '/luz/queda-m.webp' : '/luz/' + file + '.webp') : undefined}
                data-defer={
                  map ? undefined : asset(n === 50 ? '/luz/queda-m.webp' : '/luz/' + file + '.webp')
                }
                alt=""
              />
              <strong>{title}</strong>
              <span>{description}</span>
              <i aria-hidden="true">→</i>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

const storage = 'cosmos:salvas';
export function saved(): number[] {
  try {
    return JSON.parse(localStorage.getItem(storage) || '[]');
  } catch {
    return [];
  }
}
export function Pocket({ now, title }: { now: number; title: string }) {
  const [marked, mark] = useState(false),
    [msg, say] = useState('');
  const timer = useRef(0);
  useEffect(() => {
    mark(saved().includes(now));
    return () => clearTimeout(timer.current);
  }, [now]);
  function tell(t: string) {
    say(t);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => say(''), 2400);
  }

  function save() {
    const pins = saved();
    const ns = marked ? pins.filter((n) => n !== now) : [now, ...pins];

    try {
      localStorage.setItem(storage, JSON.stringify(ns));
      mark(!marked);
      tell(marked ? 'Removida das salvas' : 'Guardada em Explorar › Salvas');
    } catch {
      tell('Seu navegador bloqueou o armazenamento');
    }
  }
  async function picture() {
    try {
      const { postcard } = await import('./Descoberta');
      await postcard(now, title);
      tell('Cartão pronto para salvar');
    } catch {
      tell('A imagem ainda não carregou. Tente outra vez.');
    }
  }
  async function share() {
    const el = document.getElementById('aula-' + now)!;
    const pos = el.querySelector<HTMLInputElement>('input[type=range]')?.value;
    const url = new URL(location.href);
    url.hash = 'aula-' + now;
    if (pos != null && now !== 50) url.searchParams.set('cena', pos);
    else url.searchParams.delete('cena');
    if (url.protocol === 'file:') {
      return picture();
    }
    try {
      if (navigator.share) await navigator.share({ title, url: url.href });
      else {
        await navigator.clipboard.writeText(url.href);
        tell('Link da cena copiado');
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') window.prompt('Copie o link da aula', url.href);
    }
  }
  return (
    <aside className="pocket" aria-label="Atalhos da aula">
      <button
        aria-label={marked ? 'Remover aula das salvas' : 'Salvar aula neste aparelho'}
        aria-pressed={marked}
        onClick={save}
      >
        <i className="ribbon" />
      </button>
      <button aria-label="Baixar cartão vertical" onClick={picture}>
        <i className="photo-icon" />
      </button>
      <button aria-label="Compartilhar esta aula" onClick={share}>
        <i className="share-symbol" />
      </button>
      <span role="status">{msg}</span>
    </aside>
  );
}
