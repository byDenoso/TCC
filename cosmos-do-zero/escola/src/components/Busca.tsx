import { useEffect, useRef, useState } from 'react';
import { bridge, score, terms } from '../observatorio/busca';
import { mysteries, routeFor } from '../observatorio/misterios';
import { Thumb } from '../observatorio/Quadro';
import { saved } from '../observatorio/memoria';
import { rooms } from './lugares';

export type Topic = { number: number; copy: string[]; chapter: number; question: string; invite: string };
type Lab = { id: string; title: string };
type Hit = { href: string; title: string; n?: number; note?: string };

// O que as pessoas perguntam primeiro. Cada pergunta abre a cena que a responde.
const first: [string, number][] = [
  ['E se o Sol apagasse agora?', 9],
  ['Por que a Lua não cai na Terra?', 26],
  ['Como é a borda de um buraco negro?', 50],
  ['O tempo passa igual para todo mundo?', 21],
  ['Como achar um planeta em outra estrela?', 117],
  ['Como o Universo vai acabar?', 112],
];
// Nem toda frase da busca corresponde a um mistério de três cenas.
const cases: [RegExp, number][] = [
  [/gps|rua errada/i, 1],
  [/cair.*buraco/i, 0],
  [/planeta escondido|trânsito de planeta/i, 2],
  [/sol.*apag/i, 3],
  [/composi.+sol/i, 4],
];

function find(search: string, lessons: Topic[], labs: Lab[], base: string) {
  const q = terms(search);
  const words = search.trim().toLowerCase();
  const to = (n: number) => base + '#aula-' + n;
  const hit = (l: Topic): Hit => ({ href: to(l.number), title: l.copy[0], n: l.number });
  const found = lessons
    .map((l) => ({ l, rank: score(l.number, [...l.copy, l.invite, l.question], q) }))
    .filter((r) => r.rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .map(({ l }) => hit(l));
  const exact = lessons.find((l) => l.copy[0].toLowerCase() === words);
  const lead = exact ? undefined : bridge(search);
  const target = exact ?? (lead && lessons[lead[1] - 1]);
  if (target) {
    const rest = found.filter((h) => h.n !== target.number);
    found.splice(0, found.length, { ...hit(target), note: lead?.[2] }, ...rest);
  }
  const named = mysteries.findIndex((m) => m.title.toLowerCase() === words);
  const story = exact ? -1 : named >= 0 ? named : lead ? (cases.find(([test]) => test.test(search))?.[1] ?? -1) : -1;
  if (story >= 0)
    found.unshift({
      href: base + routeFor(story),
      title: mysteries[story].title,
      n: mysteries[story].art,
      note: 'Mistério em três cenas',
    });
  const places: Hit[] = [
    ...rooms.map((r) => ({ ...r, note: r.about, rank: score(0, [r.title, r.also + ' ' + r.about], q) })),
    ...labs.map((l) => ({
      href: '/laboratorios/' + l.id + '/',
      title: l.title,
      note: 'Simulador com medidas',
      rank: score(0, [l.title], q),
    })),
  ]
    .filter((r) => r.rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .slice(0, 4)
    .map(({ href, title, note }) => ({ href, title, note }));
  return { found: found.slice(0, 24), total: found.length, places };
}

export function Search({ path, lessons }: { path: string; lessons?: Topic[] }) {
  const box = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [index, setIndex] = useState<{ lessons: Topic[]; labs: Lab[] }>({ lessons: lessons ?? [], labs: [] });
  const [failed, fail] = useState(false);
  const [pins, setPins] = useState<number[]>([]);
  const asked = useRef(false);
  const base = path === '/' ? '' : '/';

  function show() {
    box.current?.showModal();
    field.current?.focus();
    setPins(saved());
    setOpen(true);
    if (asked.current) return;
    asked.current = true;
    fetch('/busca.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(Error(String(r.status)))))
      .then(setIndex)
      .catch(() => {
        asked.current = false;
        // A página inicial já traz as aulas e continua buscando sem a rede.
        fail(!lessons);
      });
  }
  const close = () => box.current?.close();
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as Element).closest?.('input,textarea,select,[contenteditable],dialog')) return;
      if (document.querySelector('dialog[open]')) return;
      e.preventDefault();
      show();
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);

  const searching = !!text.trim();
  const { found, total, places } = searching ? find(text, index.lessons, index.labs, base) : { found: [], total: 0, places: [] };
  const row = ({ href, title, n, note }: Hit) => (
    <li key={href + title}>
      <a href={href} onClick={close}>
        {n ? <Thumb n={n} /> : <i className="nx-thumb nx-thumb-place" aria-hidden="true" />}
        <span>
          <strong>{title}</strong>
          {note && <small>{note}</small>}
        </span>
      </a>
    </li>
  );
  const nothing = searching && !found.length && !places.length;
  return (
    <>
      <button type="button" className="nx-search" aria-haspopup="dialog" aria-label="Buscar no site" onClick={show}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        </svg>
        <span aria-hidden="true">O que você quer entender?</span>
      </button>
      <dialog
        ref={box}
        className="nx-finder"
        aria-label="Busca"
        onClose={() => {
          setText('');
          setOpen(false);
        }}
        onClick={(e) => {
          if (e.target === box.current) close();
        }}
      >
        {open && (
          <div className="nx-finder-body">
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                box.current?.querySelector<HTMLAnchorElement>('.nx-finder-list a')?.click();
              }}
            >
              <input
                ref={(el) => {
                  field.current = el;
                  if (el && document.activeElement !== el) el.focus({ preventScroll: true });
                }}
                type="search"
                enterKeyHint="go"
                autoComplete="off"
                placeholder="O que você quer entender?"
                aria-label="O que você quer entender?"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  // O campo de busca gasta o primeiro Esc para se limpar. Aqui ele fecha.
                  if (e.key === 'Escape') close();
                }}
              />
              <button type="button" className="nx-finder-close" onClick={close}>
                Fechar
              </button>
            </form>
            <p role="status" className={searching ? 'nx-finder-count' : 'screen-reader-only'}>
              {!searching
                ? ''
                : nothing
                  ? 'Nada com essas palavras. Tente uma destas perguntas.'
                  : total === 1
                    ? 'Uma aula'
                    : total + ' aulas'}
            </p>
            <div className="nx-finder-list">
              {failed && <p>A busca não carregou. Confira sua conexão e abra de novo.</p>}
              {!!found.length && <ul>{found.map(row)}</ul>}
              {!!places.length && (
                <>
                  <h2>Outros lugares do site</h2>
                  <ul>{places.map(row)}</ul>
                </>
              )}
              {(!searching || nothing) && (
                <>
                  <h2>{nothing ? 'Comece por aqui' : 'Perguntas para começar'}</h2>
                  <ul>{first.map(([title, n]) => row({ title, n, href: base + '#aula-' + n }))}</ul>
                </>
              )}
              {!searching && !!pins.length && !!index.lessons.length && (
                <>
                  <h2>Suas aulas salvas</h2>
                  <ul>
                    {pins
                      .filter((n) => index.lessons[n - 1])
                      .map((n) => row({ title: index.lessons[n - 1].copy[0], n, href: base + '#aula-' + n }))}
                  </ul>
                </>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
