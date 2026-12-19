import { useEffect, useRef, useState } from 'react';
import { mysteries, mysteryKey, pauseKey, routeFor, storyRoute, type Checkpoint } from './misterios';
import { read, keep } from './memoria';
import { Still } from './Quadro';

// Estrelas em perspectiva. A posição ao longo da profundidade independe da taxa de quadros.
export function Voo({ burst = false }: { burst?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const count = burst ? 112 : 74;
    const stars = Array.from({ length: count }, (_, i) => {
      const angle = i * 2.39996,
        r = 0.03 + ((i * 37) % 109) / 112;
      return [Math.cos(angle) * r, Math.sin(angle) * r, ((i * 73) % 139) / 139];
    });
    let raf = 0,
      last = 0,
      time = 0,
      visible = false;
    const draw = (stamp: number) => {
      raf = 0;
      const motion =
        visible &&
        !document.hidden &&
        !reduced.matches &&
        (burst || !document.querySelector('.theater[open]')) &&
        time < (burst ? 1050 : 4800);
      if (motion) raf = requestAnimationFrame(draw);
      if (last && stamp - last < 32 && motion) return;
      if (motion && last) time += Math.min(62, stamp - last);
      last = stamp;
      const w = canvas.width,
        h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const t = Math.min(1, time / (burst ? 1050 : 4800));
      const advance = burst ? 1 - (1 - t) ** 3 : 0.16 * (1 - (1 - t) ** 2);
      if (burst && (reduced.matches || !motion)) return;
      ctx.lineCap = 'round';
      for (const [u, v, d] of stars) {
        const z = 0.18 + ((d + 1 - advance) % 1);
        const x = u * w * 0.49,
          y = v * h * 0.47,
          center = h * (burst ? 0.5 : 0.79);
        const trail = z + (burst ? 0.115 * (1 - t) ** 2 : 0.0018);
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + x / trail, center + y / trail);
        ctx.lineTo(w * 0.5 + x / z, center + y / z);
        ctx.strokeStyle = d < 0.23 ? '#ffd49c' : '#d7eaff';
        ctx.lineWidth = Math.min(3, 1 / z);
        ctx.globalAlpha = (burst ? 0.84 * (1 - t) : 0.68) * Math.min(1, (1.18 - z) * 4);
        ctx.stroke();
      }
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (visible && !document.hidden) draw(performance.now());
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(canvas);
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      reduced.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [burst]);
  return (
    <canvas
      ref={ref}
      className={'voo' + (burst ? ' burst' : '')}
      width={880}
      height={620}
      aria-hidden="true"
    />
  );
}

export function Mysteries() {
  const [i, select] = useState(0);
  const [resume, restore] = useState<Checkpoint | null>(null);
  function pick(index: number) {
    select(index);
    keep('cosmos:poster', index);
    history.replaceState(history.state, '', routeFor(index));
  }
  useEffect(() => {
    const sync = () => {
      const r = storyRoute(location.hash);
      const index = r?.i ?? read('cosmos:poster', 0);
      if (Number.isInteger(index) && mysteries[index]) select(index);
      if (r && r.scene < 0) document.getElementById('misterios')?.scrollIntoView({ behavior: 'instant' });
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  useEffect(() => {
    const sync = () => restore(read<Checkpoint | null>(pauseKey(i), null));
    sync();
    window.addEventListener('cosmos:pista', sync);
    return () => window.removeEventListener('cosmos:pista', sync);
  }, [i]);
  const [done, seen] = useState<number[]>([]);
  const ref = useRef<HTMLElement>(null);
  const [near, show] = useState(false);
  const finger = useRef<[number, number] | null>(null);
  useEffect(() => {
    const update = () => seen(read<number[]>(mysteryKey, []));
    update();
    window.addEventListener('cosmos:enigma', update);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          show(true);
          io.disconnect();
        }
      },
      { rootMargin: '320px' },
    );
    io.observe(ref.current!);
    return () => {
      io.disconnect();
      window.removeEventListener('cosmos:enigma', update);
    };
  }, []);
  const item = mysteries[i];
  const pending =
    resume && !resume.solved && Number.isInteger(resume.scene) && item.steps[resume.scene] != null
      ? resume.scene
      : -1;
  const step = (direction: number) => pick((i + direction + mysteries.length) % mysteries.length);
  return (
    <section className="mysteries" ref={ref} id="misterios" tabIndex={-1} aria-labelledby="mystery-title">
      <div
        className="mystery-image"
        key={i}
        onTouchStart={(e) => {
          finger.current = [e.touches[0].clientX, e.touches[0].clientY];
        }}
        onTouchEnd={(e) => {
          if (!finger.current) return;
          const dx = e.changedTouches[0].clientX - finger.current[0],
            dy = e.changedTouches[0].clientY - finger.current[1];
          finger.current = null;
          if (Math.abs(dx) > 48 && Math.abs(dx) > 1.6 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
        }}
      >
        {near && <Still n={item.art} alt="" />}
      </div>
      <div className="mystery-copy">
        <div className="mystery-controls">
          <button aria-label="Mistério anterior" onClick={() => step(-1)}>
            ‹
          </button>
          <span>
            {' '}
            Mistério {i + 1} de {mysteries.length}{' '}
          </span>
          <button aria-label="Próximo mistério" onClick={() => step(1)}>
            ›
          </button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <h2 id="mystery-title">{item.title}</h2>
          <p>{item.hook}</p>
        </div>
        <button
          type="button"
          className="enter-story"
          data-screen={item.steps[Math.max(0, pending)]}
          data-continue={pending >= 0}
          data-mystery={i}
        >
          <i className="play-shape" aria-hidden />
          {pending >= 0
            ? 'Continuar na cena ' + (pending + 1) + ' de 3'
            : done.includes(i)
              ? 'Rever o mistério'
              : 'Investigar em três cenas'}
        </button>
        {pending >= 0 && (
          <button className="rewind-story" data-screen={item.steps[0]} data-mystery={i}>
            Voltar ao começo
          </button>
        )}
        <div className="story-list" aria-label="Escolher mistério">
          {mysteries.map((m, j) => (
            <button
              type="button"
              key={m.art}
              aria-label={m.title + (done.includes(j) ? ' · resolvido' : '')}
              onClick={() => pick(j)}
              aria-pressed={i === j}
              className={done.includes(j) ? 'solved' : ''}
            >
              {near && <Still n={m.art} alt="" />}
            </button>
          ))}
        </div>
        <a className="to-course" href="#capitulo-1">
          Seguir pelas 118 aulas ↓
        </a>
      </div>
    </section>
  );
}

// Pequenos símbolos de conclusão. A ordem é a mesma dos cinco roteiros.
const signatures = [
  'M4 25 Q45 25 62 13 C75 1 101 1 114 13 Q130 25 172 25 M59 24 Q88 59 117 24 M4 25 H172',
  'M5 30 L48 30 72 11 111 30 171 30 M106 16 C106 -3 135 -3 135 16 Q135 21 121 39 Q106 21 106 16 Z',
  'M5 9 H57 C74 9 68 32 84 32 H92 C108 32 102 9 119 9 H171',
  'M5 22 H23 M29 22 H44 M50 22 H65 M67 22 A21 20 0 1 1 109 22 A21 20 0 1 1 67 22 M115 22 H130 M136 22 H150 M156 22 H171',
  'M6 22 H38 V9 H43 V22 H60 V34 H66 V22 H72 V34 H78 V22 H114 V8 H119 V22 H150 V34 H155 V22 H170',
];
export function Signature({ id }: { id: number }) {
  return (
    <div className="signature" aria-hidden="true">
      <svg viewBox="0 0 176 44">
        <path d={signatures[id]} pathLength="1" />
      </svg>
    </div>
  );
}
