import { useEffect } from 'react';

const cards = '.level-card, .feature, .index-card';
const existing = '.section-title, .level-card, .feature, .index-card, .research-grid';
// Keep motion on finite, lightweight surfaces. Never transform a scene, sticky panel, or
// scrolling canvas; charts use only a short, one-time opacity entrance, not data interpolation.
const entrances = [
  '.editorial-opening h1', '.editorial-opening .deck',
  '.lead h1', '.lead .deck',
  '.wrap.reading > h2', '.wrap.reading > h3',
  '.module > h3', '.lab-group > h2', '.lesson-list > li',
  '.home-atlas-card', '.viagem-painel > h3', '.viagem-aprofundar',
  '.lesson > header', '.lesson .prose > h2', '.lesson .prose > h3',
  '.lesson #grafico > h2', '.lesson .related', '.lesson-next',
  '.account-box > h2', '.panel-grid h2', '.progress-list > div',
  '.editor-grid h2', '.exam-question > legend',
  '.atlas-heading h1', '.atlas-heading > p', '.atlas-chapter-heading',
  '.atlas-next h2', '.atlas-next-links > a',
].join(',');
const fades = [
  '.plot', '.metric', '.viagem-leituras', '.lesson-scene-legenda',
  '.exercise', '.challenge', '.atlas-reading', '.atlas-measure', '.feedback',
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
    // A parent entrance already covers its descendants. Avoid nested composited animations.
    const candidates = Array.from(main.querySelectorAll<HTMLElement>(reveals));
    const selected = new Set(candidates);
    const nodes = candidates.filter(el => {
      for (let parent = el.parentElement; parent && parent !== main; parent = parent.parentElement) {
        if (selected.has(parent)) return false;
      }
      return true;
    });
    const seen = new WeakSet<HTMLElement>();
    let observer: IntersectionObserver | undefined;
    let active: HTMLElement | null = null;
    let activeRect: DOMRect | null = null;
    let frame = 0;
    let x = 0, y = 0;
    let tracking = false;

    const clearSpot = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      if (!active) return;
      active.style.removeProperty('--cosmos-spot-x');
      active.style.removeProperty('--cosmos-spot-y');
      delete active.dataset.cosmosSpotlight;
      active = null;
      activeRect = null;
    };
    const paint = () => {
      frame = 0;
      if (!active || !activeRect || reduced.matches || !fine.matches || document.hidden) return;
      active.style.setProperty('--cosmos-spot-x', (x - activeRect.left) + 'px');
      active.style.setProperty('--cosmos-spot-y', (y - activeRect.top) + 'px');
      active.dataset.cosmosSpotlight = 'active';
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
        main.addEventListener('pointerleave', clearSpot);
        window.addEventListener('resize', clearSpot, { passive: true });
        window.addEventListener('scroll', clearSpot, { passive: true, capture: true });
      } else {
        main.removeEventListener('pointermove', pointer);
        main.removeEventListener('pointerleave', clearSpot);
        window.removeEventListener('resize', clearSpot);
        window.removeEventListener('scroll', clearSpot, true);
        clearSpot();
      }
    };
    const clearEntrance = (el: HTMLElement) => {
      delete el.dataset.cosmosEnter;
      delete el.dataset.cosmosMotionKind;
      el.style.removeProperty('--cosmos-stagger');
    };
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
      syncPointer(false);
      reduced.removeEventListener('change', sync);
      fine.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      nodes.forEach(clearEntrance);
      delete document.documentElement.dataset.cosmosMotionPaused;
    };
  }, [route]);
}
