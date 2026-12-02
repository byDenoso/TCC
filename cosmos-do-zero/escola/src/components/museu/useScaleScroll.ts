import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { final, stops } from './catalog';

export const levels = stops.map((stop) => Math.log10(stop.meters));
export const minimum = levels[0];
export const maximum = levels[levels.length - 1];
// Document distance per decade is constant. The last screen lets the horizon rest before the epilogue.
export const pixelsPerDecade = 512;
export const travelPixels = (maximum - minimum) * pixelsPerDecade;

export function nearestLevel(value: number) {
  return levels.reduce(
    (best, level, index) => (Math.abs(level - value) < Math.abs(levels[best] - value) ? index : best),
    0,
  );
}

const useBrowserLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function useScaleScroll(destination: number, visit: number, reduced: boolean, showEnding: boolean) {
  const track = useRef<HTMLDivElement>(null);
  const ending = useRef<HTMLDivElement>(null);
  const origin = useRef(0);
  const finalTop = useRef(0);
  const [log, setLog] = useState(levels[destination]);
  const [inEnding, setInEnding] = useState(showEnding);
  const value = useRef(levels[destination]);
  const initial = useRef(true);
  const exact = useRef<{ y: number; log: number } | null>(null);
  const reducedRef = useRef(reduced);
  const endingActive = useRef(showEnding);
  const headerPx = useRef(0);

  const setValue = useCallback((next: number) => {
    value.current = next;
    setLog(next);
  }, []);
  const measure = useCallback(() => {
    if (!track.current) return;
    const header = track.current.closest('main')?.parentElement?.querySelector('.cz-header');
    headerPx.current = header?.getBoundingClientRect().height ?? 0;
    origin.current = window.scrollY + track.current.getBoundingClientRect().top - headerPx.current;
    track.current.style.setProperty('--mu-header-size', headerPx.current + 'px');
    finalTop.current = origin.current + track.current.offsetHeight;
  }, []);
  const move = useCallback(
    (next: number, animate = false) => {
      const bounded = Math.min(maximum, Math.max(minimum, next));
      const level = reducedRef.current ? levels[nearestLevel(bounded)] : bounded;
      const y = origin.current + (level - minimum) * pixelsPerDecade;
      exact.current = { y, log: level };
      if (!animate || reducedRef.current) setValue(level);
      window.scrollTo({ top: y, behavior: animate && !reducedRef.current ? 'smooth' : 'instant' });
    },
    [setValue],
  );
  const save = useCallback(() => {
    const anchor = endingActive.current ? final.anchor : stops[nearestLevel(value.current)].anchor;
    if (location.hash !== '#' + anchor) history.replaceState(null, '', '#' + anchor);
  }, []);
  useBrowserLayout(() => {
    reducedRef.current = reduced;
    if (reduced && !endingActive.current) setValue(levels[nearestLevel(value.current)]);
  }, [reduced, setValue]);
  useBrowserLayout(() => {
    measure();
    if (showEnding && ending.current) {
      window.scrollTo({
        top: window.scrollY + ending.current.getBoundingClientRect().top - headerPx.current,
        behavior: 'instant',
      });
      endingActive.current = true;
      setInEnding(true);
    } else {
      move(levels[destination], !initial.current);
      endingActive.current = false;
      setInEnding(false);
    }
    initial.current = false;
  }, [destination, visit, showEnding, move, measure]);

  useEffect(() => {
    let frame = 0;
    let timer = 0;
    function sample() {
      frame = 0;
      const position = window.scrollY - origin.current;
      const raw = Math.min(maximum, Math.max(minimum, minimum + position / pixelsPerDecade));
      // scrollY can round to a CSS pixel. Preserve the exact scientific landmark when a link or input lands.
      const target = exact.current;
      const next = target && Math.abs(window.scrollY - target.y) < 1 ? target.log : raw;
      setValue(reducedRef.current ? levels[nearestLevel(next)] : next);
      const isEnding = window.scrollY >= finalTop.current - Math.min(180, innerHeight * 0.22);
      if (isEnding !== endingActive.current) {
        endingActive.current = isEnding;
        setInEnding(isEnding);
      }
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(sample);
      window.clearTimeout(timer);
      timer = window.setTimeout(save, 180);
    }
    const header = track.current?.closest('main')?.parentElement?.querySelector('.cz-header');
    const observer = new ResizeObserver(measure);
    if (header) observer.observe(header);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', scroll);
    };
  }, [measure, save, setValue]);
  return { track, ending, log, inEnding, move, save };
}
