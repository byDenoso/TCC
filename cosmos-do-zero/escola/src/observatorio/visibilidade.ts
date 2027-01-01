// Compartilha os observadores de cada distância, inclusive depois de percorrer todo o curso.
type Notify = (entry: IntersectionObserverEntry) => void;
type Pool = { observer: IntersectionObserver; callbacks: Map<Element, Notify> };
const pools = new Map<string, Pool>();
export function watchScene(
  target: Element,
  notify: Notify,
  rootMargin = '0px',
  threshold = 0,
) {
  const key = rootMargin + ':' + threshold;
  let pool = pools.get(key);
  if (!pool) {
    const callbacks = new Map<Element, Notify>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) callbacks.get(entry.target)?.(entry);
    }, { rootMargin, threshold });
    pool = { observer, callbacks };
    pools.set(key, pool);
  }
  const { observer, callbacks } = pool;
  callbacks.set(target, notify);
  observer.observe(target);
  return () => {
    if (callbacks.get(target) !== notify) return;
    callbacks.delete(target);
    observer.unobserve(target);
    if (!callbacks.size) {
      observer.disconnect();
      pools.delete(key);
    }
  };
}

// A captura no documento também recebe eventos sintéticos que não borbulham,
// como a restauração da posição. A primeira interação já encontra os controles ligados.
const waiting = new Map<Element, () => void>();
const events = ['pointerdown', 'click', 'focusin', 'input', 'change', 'experiment', 'keydown'];
function activate(event: Event) {
  if (!(event.target instanceof Element)) return;
  const figure = event.target.closest('figure.ex-view') ??
    event.target.closest('.guess')?.closest('article')?.querySelector('figure.ex-view');
  if (figure) waiting.get(figure)?.();
}
export function deferStage(host: HTMLElement, start: () => () => void) {
  let dispose: (() => void) | undefined;
  const release = () => {
    if (!waiting.delete(host)) return;
    stopWatching();
    if (!waiting.size)
      for (const name of events) document.removeEventListener(name, activate, true);
  };
  const mount = () => {
    if (!waiting.has(host)) return;
    release();
    dispose = start();
  };
  const stopWatching = watchScene(host, (entry) => {
    if (entry.isIntersecting) mount();
  }, '600px 0px');
  if (!waiting.size)
    for (const name of events) document.addEventListener(name, activate, true);
  waiting.set(host, mount);
  return () => {
    release();
    dispose?.();
  };
}
