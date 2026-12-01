import { useEffect, useRef, useState } from 'react';

const clamp = (value: number) => Math.max(-1, Math.min(1, value));
const preferenceKey = 'cosmos-museum-pause';

export function useMuseumMotion() {
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    try {
      setPaused(localStorage.getItem(preferenceKey) === '1');
    } catch {}
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  function toggle() {
    const next = !paused;
    setPaused(next);
    try {
      localStorage.setItem(preferenceKey, next ? '1' : '0');
    } catch {}
  }
  return { enabled: !paused && !reduced, reduced, toggle };
}

/** Damped camera rig. Only runs while moving. One set of compositor inputs drives all depth planes. */
export function useStageCamera(enabled: boolean, live: boolean) {
  const stage = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let intersects = true;
    const update = () => setVisible(intersects && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      intersects = entry.isIntersecting;
      update();
    });
    observer.observe(el);
    document.addEventListener('visibilitychange', update);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const pad = el.querySelector<HTMLElement>('.mu-camera-pad');
    if (!pad) return;
    if (!enabled || !visible || live) {
      el.style.removeProperty('--mu-camera-x');
      el.style.removeProperty('--mu-camera-y');
      el.style.removeProperty('--mu-scroll');
      return;
    }

    // Native scroll timelines are sampled by the compositor, including inertial scrolling.
    // Older engines get the same displacement from a single passive scroll listener.
    const nativeScroll = CSS.supports('view-timeline-name: --mu-passage') && CSS.supports('animation-timeline: --mu-passage');
    let width = 0, height = 0;
    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width; height = entry.contentRect.height;
    });
    resize.observe(pad);
    let x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      tx = 0,
      ty = 0;
    let frame = 0,
      last = 0,
      readScroll = !nativeScroll;
    let drag: { id: number; x: number; y: number } | null = null;
    function animate(now: number) {
      if (readScroll) {
        const rect = el!.getBoundingClientRect();
        // A short vertical dolly over the full passage of the stage through the viewport.
        const scroll = clamp((innerHeight / 2 - rect.top - rect.height / 2) / ((innerHeight + rect.height) / 2));
        el!.style.setProperty('--mu-scroll', scroll.toFixed(3));
        readScroll = false;
      }
      const dt = Math.min(0.04, (now - (last || now - 16)) / 1000);
      last = now;
      // Exact step of x'' + 2ωx' + ω²(x-target) = 0 at constant target.
      const omega = 16,
        decay = Math.exp(-omega * dt),
        ax = vx + omega * (x - tx),
        ay = vy + omega * (y - ty);
      x = tx + (x - tx + ax * dt) * decay;
      y = ty + (y - ty + ay * dt) * decay;
      vx = (vx - omega * ax * dt) * decay;
      vy = (vy - omega * ay * dt) * decay;
      el!.style.setProperty('--mu-camera-x', x.toFixed(3));
      el!.style.setProperty('--mu-camera-y', y.toFixed(3));
      if (Math.abs(x - tx) + Math.abs(y - ty) + 0.05 * (Math.abs(vx) + Math.abs(vy)) > 0.002) {
        frame = requestAnimationFrame(animate);
      } else {
        frame = 0;
        last = 0;
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(animate);
    }
    function move(event: PointerEvent) {
      if (!width || !height) return;
      if (event.pointerType === 'touch') {
        if (drag?.id !== event.pointerId) return;
        tx = clamp((event.clientX - drag.x) / Math.max(45, width * 0.23));
        ty = clamp((event.clientY - drag.y) / Math.max(45, height * 0.3));
      } else {
        tx = clamp(2 * event.offsetX / width - 1);
        ty = clamp(2 * event.offsetY / height - 1);
      }
      schedule();
    }
    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.pointerType !== 'touch') return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    };
    const reset = () => {
      drag = null;
      tx = 0;
      ty = 0;
      schedule();
    };
    const key = (event: KeyboardEvent) => {
      switch (event.key) {
        case 'ArrowRight':
          tx = clamp(tx + 0.4);
          break;
        case 'ArrowLeft':
          tx = clamp(tx - 0.4);
          break;
        case 'ArrowUp':
          ty = clamp(ty - 0.4);
          break;
        case 'ArrowDown':
          ty = clamp(ty + 0.4);
          break;
        case 'Home':
        case 'Escape':
          tx = ty = 0;
          break;
        default:
          return;
      }
      event.preventDefault();
      schedule();
    };
    const scrolled = () => {
      readScroll = true;
      schedule();
    };
    pad.addEventListener('pointerdown', down, { passive: true });
    pad.addEventListener('pointermove', move, { passive: true });
    pad.addEventListener('pointerleave', reset);
    pad.addEventListener('pointerup', reset);
    pad.addEventListener('pointercancel', reset);
    pad.addEventListener('blur', reset);
    pad.addEventListener('keydown', key);
    if (!nativeScroll) {
      window.addEventListener('scroll', scrolled, { passive: true });
      window.addEventListener('resize', scrolled, { passive: true });
      if (window.scrollY > 0) schedule();
    }
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('scroll', scrolled);
      window.removeEventListener('resize', scrolled);
      pad.removeEventListener('pointerdown', down);
      pad.removeEventListener('pointermove', move);
      pad.removeEventListener('pointerleave', reset);
      pad.removeEventListener('pointerup', reset);
      pad.removeEventListener('pointercancel', reset);
      pad.removeEventListener('blur', reset);
      pad.removeEventListener('keydown', key);
    };
  }, [enabled, visible, live]);
  return { stage, visible };
}
