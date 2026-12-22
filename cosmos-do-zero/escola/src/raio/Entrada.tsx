import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import { read } from '../observatorio/memoria';
import type { Lesson } from '../observatorio/Journey';
import type { FilmProps } from './Filme';
import { inProgress, progressKey, type Progress } from './memoria';

const route = '#filme';
const load = () => import('./Filme');
function address(change: () => void) {
  try {
    change();
    return true;
  } catch {
    return false;
  }
}
// Com o dedo ou o cursor no botão, o cenário começa a baixar.
const warm = () => void Promise.all([load(), import('./palco')]).catch(() => undefined);

export function FilmStart({ lessons }: { lessons: Lesson[] }) {
  const button = useRef<HTMLButtonElement>(null);
  const [Film, setFilm] = useState<ComponentType<FilmProps> | null>(null);
  const [open, setOpen] = useState<{ from?: Progress; armed: boolean } | null>(null);
  const [saved, setSaved] = useState<Progress | null>(null);
  const [failed, fail] = useState(false);
  const pushed = useRef(false);
  const start = useCallback((armed: boolean, fresh = false) => {
    const now = read<Progress | null>(progressKey, null);
    // Recomeçar guarda os caminhos já vistos.
    setOpen({ armed, from: now ? (fresh || !inProgress(now) ? { ...now, scene: '' } : now) : undefined });
    fail(false);
    load()
      .then((m) => setFilm(() => m.default))
      .catch(() => {
        fail(true);
        setOpen(null);
      });
  }, []);
  const press = (fresh = false) => {
    // Voltar do navegador fecha o filme. Sem histórico, como na cópia portátil, ele abre do mesmo jeito.
    pushed.current = address(() => history.pushState(history.state, '', route));
    start(true, fresh);
  };
  const close = useCallback((target?: string) => {
    setOpen(null);
    const clean = () => history.replaceState(history.state, '', location.pathname + location.search);
    if (target) {
      address(clean);
      location.hash = target;
    } else if (pushed.current) history.back();
    else address(clean);
    pushed.current = false;
  }, []);
  useEffect(() => {
    setSaved(read<Progress | null>(progressKey, null));
    if (!open) return;
    const back = button.current;
    return () => back?.focus({ preventScroll: true });
  }, [open]);
  useEffect(() => {
    const sync = () => {
      if (location.hash === route) {
        if (!document.querySelector('dialog.raio')) start(false);
      } else {
        pushed.current = false;
        setOpen(null);
      }
    };
    if (location.hash === route) start(false);
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, [start]);
  const going = inProgress(saved);
  return (
    <>
      <button
        type="button"
        ref={button}
        className="ray-start"
        onClick={() => press()}
        onPointerEnter={warm}
        onPointerDown={warm}
        onFocus={warm}
      >
        <i className="play-shape" aria-hidden="true" />
        {going ? 'Continuar o filme' : saved?.done ? 'Rever o filme' : 'Começar o filme'}
      </button>
      {going && (
        <button type="button" className="ray-again" onClick={() => press(true)}>
          Ver do início
        </button>
      )}
      {failed && (
        <p className="ray-failed" role="alert">
          O filme não carregou. Confira a conexão e tente de novo.
        </p>
      )}
      {open &&
        createPortal(
          Film ? (
            <Film lessons={lessons} from={open.from} armed={open.armed} close={close} />
          ) : (
            <div className="raio-waiting" role="status">
              Preparando o filme…
            </div>
          ),
          document.body,
        )}
    </>
  );
}
