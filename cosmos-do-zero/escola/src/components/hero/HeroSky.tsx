'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import type { SaturnPaint } from './saturn-gl';

const initialAngle = 24;
const snapAngle = (degrees: number) => Math.max(12, Math.min(44, Math.round(degrees / 4) * 4));

export default function HeroSky({
  en = false,
  assetRoot = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/cosmos-hero`,
}: {
  en?: boolean;
  assetRoot?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef<SaturnPaint | null>(null);
  const mode = useRef<'idle' | 'pending' | 'static' | 'live'>('idle');
  const mounted = useRef(false);
  const target = useRef(initialAngle);
  const displayed = useRef(initialAngle);
  const frame = useRef(0);
  const dragging = useRef<{ id: number; x: number; degrees: number } | null>(null);
  const updateView = useRef<() => void>(() => {});
  const id = useId();
  const [degrees, setDegrees] = useState(initialAngle);
  const [ready, setReady] = useState(true);
  const [orbit, setOrbit] = useState(false);
  const [live, setLive] = useState(false);
  const [posterDegrees, setPosterDegrees] = useState(initialAngle);

  useEffect(() => {
    mounted.current = true;
    setReady(true);
    const surface = canvas.current;
    if (!surface) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const size = () => {
      if (!drawing.current) return;
      const width = Math.max(
        1,
        Math.min(
          navigator.hardwareConcurrency <= 4 ? 1024 : 1900,
          Math.round(surface.clientWidth * Math.min(1.4, window.devicePixelRatio || 1)),
        ),
      );
      surface.width = width;
      surface.height = Math.round(width * 0.56);
      drawing.current.paint(displayed.current);
    };
    const render = () => {
      const renderer = drawing.current;
      if (!renderer) return;
      if (frame.current) cancelAnimationFrame(frame.current);
      // Ray tracing runs on demand. The poster covers idle and reduced-motion views.
      const start = performance.now();
      const from = displayed.current;
      const until = target.current;
      const tick = (now: number) => {
        const elapsed = Math.min(1, (now - start) / 220);
        const eased = 1 - Math.pow(1 - elapsed, 3);
        displayed.current = from + (until - from) * eased;
        renderer.paint(displayed.current);
        if (elapsed < 1) frame.current = requestAnimationFrame(tick);
        else frame.current = 0;
      };
      if (reduced.matches || from === until) {
        displayed.current = until;
        renderer.paint(until);
        frame.current = 0;
      } else frame.current = requestAnimationFrame(tick);
    };
    updateView.current = () => {
      if (drawing.current) {
        render();
        return;
      }
      if (mode.current === 'pending') return;
      const usePosters = () => {
        mode.current = 'static';
        setLive(false);
        setPosterDegrees(target.current);
      };
      if (mode.current === 'static' || reduced.matches || navigator.hardwareConcurrency <= 2) {
        usePosters();
        return;
      }
      const gl = surface.getContext('webgl', {
        alpha: true,
        antialias: false,
        premultipliedAlpha: false,
        powerPreference: 'low-power',
      });
      if (!gl) {
        usePosters();
        return;
      }
      mode.current = 'pending';
      import('./saturn-gl')
        .then(async ({ mountSaturn }) => {
          const scene = await mountSaturn(surface, gl, '/filme/saturno.webp', '/filme/aneis.webp');
          if (!mounted.current || mode.current !== 'pending') {
            scene?.dispose();
            return;
          }
          if (!scene) {
            usePosters();
            return;
          }
          drawing.current = scene;
          displayed.current = target.current;
          size();
          mode.current = 'live';
          setLive(true);
          // Let the reader start the rotation. Changing the viewing angle never starts it.
        })
        .catch(() => {
          if (mounted.current) usePosters();
        });
    };
    let timer = 0;
    if (!reduced.matches && navigator.hardwareConcurrency > 4)
      timer = window.setTimeout(() => updateView.current(), 1250);
    // The page may stay open for a whole class as a device preference changes.
    const settle = () => {
      if (!reduced.matches) return;
      window.clearTimeout(timer);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      setOrbit(false);
      displayed.current = target.current;
      drawing.current?.paint(target.current);
    };
    reduced.addEventListener('change', settle);
    const observer = new ResizeObserver(size);
    observer.observe(surface);
    const lost = () => {
      setOrbit(false);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      drawing.current = null;
      mode.current = 'static';
      setPosterDegrees(target.current);
      setLive(false);
    };
    surface.addEventListener('webglcontextlost', lost);
    return () => {
      window.clearTimeout(timer);
      mounted.current = false;
      reduced.removeEventListener('change', settle);
      observer.disconnect();
      surface.removeEventListener('webglcontextlost', lost);
      cancelAnimationFrame(frame.current);
      drawing.current?.dispose();
      drawing.current = null;
      mode.current = 'idle';
      updateView.current = () => {};
    };
  }, [assetRoot]);

  useEffect(() => {
    if (!orbit) return;
    let raf = 0,
      active = false,
      start = 0,
      last = 0;
    const run = (now: number) => {
      if (!active || document.hidden) return;
      if (!start) start = now;
      if (now - last > 31 && !frame.current) {
        const time = (now - start) / 1000;
        drawing.current?.paint(displayed.current + Math.sin(time * 0.21) * 0.55, 0.45 + time * 0.02);
        last = now;
      }
      raf = requestAnimationFrame(run);
    };
    const wake = () => {
      cancelAnimationFrame(raf);
      if (active && !document.hidden) raf = requestAnimationFrame(run);
    };
    const io = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      wake();
    });
    io.observe(panel.current!);
    document.addEventListener('visibilitychange', wake);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', wake);
      cancelAnimationFrame(raf);
      drawing.current?.paint(target.current);
    };
  }, [orbit]);
  function change(deg: number) {
    setOrbit(false);
    const next = snapAngle(deg);
    if (next === target.current) return;
    target.current = next;
    setDegrees(next);
    updateView.current();
  }
  function move(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragging.current;
    if (drag?.id === event.pointerId) {
      change(drag.degrees + (event.clientX - drag.x) * 0.14);
      return;
    }
    if (event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    panel.current?.style.setProperty(
      '--sky-x',
      `${(event.clientX - bounds.left - bounds.width * 0.5) * 0.012}px`,
    );
    panel.current?.style.setProperty(
      '--sky-y',
      `${(event.clientY - bounds.top - bounds.height * 0.5) * 0.012}px`,
    );
  }
  function down(event: ReactPointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    dragging.current = { id: event.pointerId, x: event.clientX, degrees: target.current };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  const flattening = Math.sin(degrees * Math.PI / 180);
  const projected = Math.round(100 * flattening);
  const poster = `${assetRoot}/saturno-${posterDegrees}.webp`;
  return (
    <div ref={panel} className="cosmos-sky" data-view={degrees}>
      <div
        className="cosmos-sky__stars"
        aria-hidden="true"
        style={{ backgroundImage: `url("${assetRoot}/campo-estelar.webp")` }}
      />
      <div
        className="cosmos-sky__world"
        onPointerDown={down}
        onPointerMove={move}
        onPointerLeave={() => {
          panel.current?.style.removeProperty('--sky-x');
          panel.current?.style.removeProperty('--sky-y');
        }}
        onPointerUp={() => {
          dragging.current = null;
        }}
        onPointerCancel={() => {
          dragging.current = null;
        }}
      >
        <picture>
          {posterDegrees === initialAngle && (
            <source media="(max-width: 700px)" srcSet={`${assetRoot}/saturno-24-small.webp`} />
          )}
          <img
            src={poster}
            alt={
              en
                ? 'Illustration of Saturn with its rings tilted towards the viewer.'
                : 'Ilustração de Saturno com os anéis inclinados em relação à linha de visão.'
            }
            width={1440}
            height={806}
            fetchPriority="high"
            decoding="async"
            draggable={false}
          />
        </picture>
        <canvas
          ref={canvas}
          className={live ? 'cosmos-sky__canvas cosmos-sky__canvas--live' : 'cosmos-sky__canvas'}
          aria-hidden="true"
        />
      </div>
      {ready && (
        <div className="cosmos-sky__instrument">
          <span className="cosmos-sky__gauge" aria-hidden="true">
            {/* Isolated orthographic projection of one circular ring, not an extra orbit. */}
            <svg width="70" height="44" viewBox="0 0 70 44" fill="none" stroke="currentColor">
              <path d="M5 22H65" strokeDasharray="2 3" opacity=".7"/>
              <ellipse cx="35" cy="22" rx="29" ry={29 * flattening} />
              <path strokeWidth="2" d={`M35 22v${-29 * flattening}M35 22v${29 * flattening}`}/>
            </svg>
            <span>{en ? 'Projected ring' : 'Anel em projeção'}<strong>
              {en ? 'Height' : 'Altura'} ≈ {projected}% {en ? 'of the width' : 'da largura'}
            </strong></span>
          </span>
          <div className="jr-sat">
            <strong>{en ? 'Saturn' : 'Saturno'}</strong>
            <span>{en ? 'Interactive model' : 'Modelo interativo'}</span>
          </div>
          <label
            htmlFor={id}
            title={en ? 'Drag Saturn or use the arrow keys' : 'Arraste Saturno ou use as setas no controle'}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="5.2" />
              <ellipse
                cx="12"
                cy="12"
                rx="10.5"
                ry={Number((10.5 * Math.sin((degrees * Math.PI) / 180)).toFixed(3))}
                transform="rotate(-25 12 12)"
              />
            </svg>
            <span>{en ? 'Ring tilt' : 'Inclinação dos anéis'}</span>
          </label>
          <input
            id={id}
            type="range"
            aria-valuetext={
              en
                ? `${degrees} degrees from the ring plane, projected height about ${projected}% of width`
                : `${degrees} graus em relação ao plano dos anéis, altura projetada de cerca de ${projected}% da largura`
            }
            min="12"
            max="44"
            step="4"
            value={degrees}
            style={{ '--tilt': ((degrees - 12) / 32) * 100 + '%' } as CSSProperties}
            onChange={(e) => change(Number(e.target.value))}
          />
          <output htmlFor={id}>{degrees}°</output>
          {live && (
            <button type="button" className="jr-rotate" aria-pressed={orbit} onClick={() => setOrbit(!orbit)}>
              {orbit ? (en ? 'Pause' : 'Pausar') : en ? 'Rotate' : 'Girar'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
