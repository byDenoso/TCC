import { useEffect } from 'react';

const cards = '.level-card, .feature, .index-card';
const existing = '.section-title, .level-card, .feature, .index-card, .research-grid';
// Keep motion on finite, lightweight surfaces. Never transform a scene, sticky panel, or
// scrolling canvas; charts use only a short, one-time opacity entrance, not data interpolation.
const entrances = [
  '.editorial-opening h1', '.editorial-opening .deck',
  '.editorial-opening > div > .kicker', '.editorial-actions', '.editorial-continue',
  '.lead h1', '.lead .deck',
  '.wrap.reading > h2', '.wrap.reading > h3',
  '.module > h3', '.lab-group > h2', '.lesson-list > li',
  '.home-atlas-card', '.viagem-painel > h3', '.viagem-aprofundar',
  '.lesson > header', '.lesson .prose > h2', '.lesson .prose > h3',
  '.lesson #grafico > h2', '.lesson .related', '.lesson-next',
  '.account-box > h2', '.panel-grid h2', '.progress-list > div',
  '.editor-grid h2', '.exam-question > legend',
  '.atlas-heading h1', '.atlas-heading > p', '.atlas-chapter-heading',
  '.atlas-next h2', '.atlas-next-links > a', '.atlas-guide', '.atlas-guide-start',
  '.viagem-acoes', '.lesson-aside', '.row-actions', '.foot',
].join(',');
const fades = [
  '.plot', '.metric', '.viagem-leituras', '.lesson-scene-legenda',
  '.exercise', '.challenge', '.atlas-reading', '.atlas-measure', '.feedback',
  '.viagem-nota', '.atlas-note', '.atlas-credit', '.atlas-model-tools',
  '.atlas-photo-controls', '.atlas-modes', '.plot-reader', '.result', '.notice',
  '.lesson .prose > p:first-of-type', '.lesson .prose > blockquote',
  '.activity', '.login-form', '.account-box > p', '.review-item',
].join(',');
const reveals = [existing, entrances, fades].join(',');

/** Progressive enhancement: one observer, finite entrance, no hidden content or polling. */
export function usePremiumMotion(path: string) {
  // Scrolling to a chapter or changing a query must not restart every animation.
  const route = path.split(/[?#]/)[0];
  useEffect(() => {
    const main = document.querySelector('main');
    if (!main) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    // A parent entrance covers descendants; dynamically mounted guide/readout elements
    // still need registration. Do not observe text nodes or redraw-driven SVG mutations.
    const nodes = new Set<HTMLElement>();
    const seen = new WeakSet<HTMLElement>();
    let observer: IntersectionObserver | undefined;
    let active: HTMLElement | null = null;
    let activeRect: DOMRect | null = null;
    let frame = 0;
    let x = 0, y = 0;
    let tracking = false;
    let refreshRect = false;

    const clearSpot = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      if (!active) return;
      active.style.removeProperty('--cosmos-spot-x');
      active.style.removeProperty('--cosmos-spot-y');
      delete active.dataset.cosmosSpotlight;
      active = null;
      activeRect = null;
      refreshRect = false;
    };
    const paint = () => {
      frame = 0;
      if (!active || !activeRect || reduced.matches || !fine.matches || document.hidden) return;
      if (refreshRect) {
        refreshRect = false;
        // Scrolling may keep a stationary pointer over this card. Preserve
        // the highlight only while the hit test still identifies that card.
        if (document.elementFromPoint(x,y)?.closest(cards) !== active) { clearSpot(); return; }
        activeRect = active.getBoundingClientRect();
      }
      active.style.setProperty('--cosmos-spot-x', (x - activeRect.left) + 'px');
      active.style.setProperty('--cosmos-spot-y', (y - activeRect.top) + 'px');
      active.dataset.cosmosSpotlight = 'active';
    };
    const refreshSpot = () => {
      if (!active) return;
      refreshRect = true;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const pointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const next = event.target instanceof Element ? event.target.closest<HTMLElement>(cards) : null;
      if (active !== next) {
        clearSpot();
        active = next;
        // One layout read when entering a card, not on every pointer frame.
        activeRect = next?.getBoundingClientRect() ?? null;
      }
      if (!active) return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const syncPointer = (enabled: boolean) => {
      if (enabled === tracking) return;
      tracking = enabled;
      if (enabled) {
        main.addEventListener('pointermove', pointer, { passive: true });
        main.addEventListener('pointerover', pointer, { passive: true });
        main.addEventListener('pointerleave', clearSpot);
        window.addEventListener('resize', refreshSpot, { passive: true });
        window.addEventListener('scroll', refreshSpot, { passive: true, capture: true });
      } else {
        main.removeEventListener('pointermove', pointer);
        main.removeEventListener('pointerover', pointer);
        main.removeEventListener('pointerleave', clearSpot);
        window.removeEventListener('resize', refreshSpot);
        window.removeEventListener('scroll', refreshSpot, true);
        clearSpot();
      }
    };
    const clearEntrance = (el: HTMLElement) => {
      delete el.dataset.cosmosEnter;
      delete el.dataset.cosmosMotionKind;
      el.style.removeProperty('--cosmos-stagger');
    };
    const register = (root: HTMLElement) => {
      const candidates = [...(root.matches(reveals) ? [root] : []), ...root.querySelectorAll<HTMLElement>(reveals)];
      for (const el of candidates) {
        if (nodes.has(el) || seen.has(el) || el.parentElement?.closest(reveals)) continue;
        nodes.add(el);
        if (!reduced.matches && !document.hidden) observer?.observe(el);
      }
    };
    register(main);
    const footer = document.querySelector<HTMLElement>('footer');
    if (footer) register(footer);
    const mutations = new MutationObserver(records => {
      let removed = false;
      for (const record of records) {
        // Scientific chart updates only change SVG nodes or text, never re-register them.
        if (!(record.target instanceof HTMLElement)) continue;
        for (const node of record.addedNodes) {
          if (node instanceof HTMLElement) register(node);
        }
        for (const node of record.removedNodes) {
          if (node instanceof HTMLElement) removed = true;
        }
      }
      if (removed) for (const el of nodes) {
        if (el.isConnected) continue;
        observer?.unobserve(el);
        nodes.delete(el);
      }
    });
    mutations.observe(main, { childList: true, subtree: true });
    const sync = () => {
      observer?.disconnect();
      observer = undefined;
      syncPointer(!reduced.matches && fine.matches && !document.hidden);
      if (document.hidden) document.documentElement.dataset.cosmosMotionPaused = 'true';
      else delete document.documentElement.dataset.cosmosMotionPaused;
      if (reduced.matches) {
        nodes.forEach(clearEntrance);
        return;
      }
      if (document.hidden || !('IntersectionObserver' in window)) return;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting || document.hidden || reduced.matches) continue;
          const el = entry.target as HTMLElement;
          if (seen.has(el)) continue;
          seen.add(el);
          if (el.matches(cards)) {
            const siblings = el.parentElement ? Array.from(el.parentElement.children).filter(child => child.matches(cards)) : [];
            const index = Math.max(0, siblings.indexOf(el));
            el.style.setProperty('--cosmos-stagger', Math.min(index % 3, 2) * 65 + 'ms');
          }
          if (el.matches(fades)) el.dataset.cosmosMotionKind = 'fade';
          else if (!el.matches(existing)) el.dataset.cosmosMotionKind = 'entry';
          el.dataset.cosmosEnter = 'shown';
          observer?.unobserve(el);
        }
      }, { threshold: .12 });
      nodes.forEach(el => {
        if (!seen.has(el)) observer?.observe(el);
      });
    };
    sync();
    reduced.addEventListener('change', sync);
    fine.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer?.disconnect();
      mutations.disconnect();
      syncPointer(false);
      reduced.removeEventListener('change', sync);
      fine.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      nodes.forEach(clearEntrance);
      delete document.documentElement.dataset.cosmosMotionPaused;
    };
  }, [route]);
}
