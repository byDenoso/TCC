import { useState, useEffect, useRef } from 'react';
import { specials } from './capitulos';
import { keep, narrationPreference, read, saved, savedKey } from './memoria';
import { Picture } from './Quadro';
const stops: [title: string, about: string, n: number][] = [
  ['Saia de casa', 'Gire a Terra até encontrar o Brasil.', 1],
  ['Dobre a luz', 'Faça uma galáxia virar um anel.', 37],
  ['Atrás do buraco negro', 'Siga a luz que faz a curva.', 50],
  ['Crie um eclipse', 'Do eclipse à busca de outro planeta.', 75],
  ['Um novo mundo', 'Encontre o planeta pela luz que falta.', 117],
  ['Caia sem chegar ao chão', 'Lance a estação de lado e dê a volta na Terra.', 26],
];
export function Shortcuts() {
  const [narrated, setVoice] = useState(true);
  useEffect(() => {
    const sync = () => setVoice(narrationPreference(true));
    sync();
    window.addEventListener('cosmos:voz', sync);
    return () => window.removeEventListener('cosmos:voz', sync);
  }, []);
  // A surpresa prefere uma cena que a pessoa ainda não abriu.
  function surprise() {
    const all = Object.keys(specials).map(Number);
    const seen = read<number[]>('cosmos:estrelas:1', []);
    const fresh = all.filter((n) => !seen.includes(n));
    const pool = fresh.length ? fresh : all;
    location.hash = 'aula-' + pool[Math.floor(Math.random() * pool.length)];
  }
  return (
    <section className="nx-start" id="atalhos" tabIndex={-1} aria-labelledby="atalhos-titulo">
      <h2 id="atalhos-titulo">Por onde você quer começar?</h2>
      <p>Toque em uma cena. Você mexe, erra o palpite e descobre o porquê.</p>
      <div className="nx-tiles nx-tiles-wide">
        {stops.map(([title, about, n]) => (
          <a className="nx-tile" key={n} href={'#aula-' + n}>
            <Picture n={n} />
            <strong>{title}</strong>
            <span>{about}</span>
          </a>
        ))}
      </div>
      <div className="nx-start-more">
        <button type="button" className="narrated-trip" data-screen="origem" data-narrated={narrated}>
          <span aria-hidden="true" className="play-shape" />
          Ouvir as aulas em sequência
        </button>
        <button type="button" onClick={surprise}>
          Surpreenda-me
        </button>
        <a href="/laboratorios/">Ver todos os experimentos</a>
      </div>
    </section>
  );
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

    if (keep(savedKey, ns)) {
      mark(!marked);
      tell(marked ? 'Removida das salvas' : 'Guardada em Meu céu');
    } else tell('Seu navegador bloqueou o armazenamento');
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
        aria-label={marked ? 'Salva. Remover das salvas' : 'Salvar aula neste aparelho'}
        aria-pressed={marked}
        onClick={save}
      >
        <i className="ribbon" />
        {marked ? 'Salva' : 'Salvar'}
      </button>
      <button aria-label="Cartão vertical para baixar" onClick={picture}>
        <i className="photo-icon" />
        Cartão
      </button>
      <button aria-label="Compartilhar esta aula" onClick={share}>
        <i className="share-symbol" />
        Compartilhar
      </button>
      <span role="status">{msg}</span>
    </aside>
  );
}
