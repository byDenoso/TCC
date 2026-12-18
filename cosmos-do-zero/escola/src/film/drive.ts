import { bound, anchor, type Cut } from './cut';
import type { camera } from './projection';
export const bookmark = 'cosmos:cinema:1';
export function drive(
  root: HTMLElement,
  cuts: Cut[],
  update: (i: number) => void,
  onPlay: (run: boolean) => void,
) {
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const items = [...root.querySelectorAll<HTMLElement>('.film-item')];
  const controls = root.querySelector<HTMLElement>('.film-controls')!,
    screen = root.querySelector<HTMLElement>('.film-screen')!,
    progress = root.querySelector<HTMLInputElement>('.film-scrub')!;
  const hero = document.querySelector<HTMLElement>('.gx-hero')!;
  const art = hero.querySelector<HTMLElement>('.cosmos-sky__world')!;
  let starts: number[] = [],
    at = -1,
    focus = 0,
    dirty = true,
    loaded = false,
    alive = true,
    active = false,
    queued = 0,
    save = 0;
  let cam: ReturnType<typeof camera> | undefined;
  let running = false,
    rate = 1,
    stamp = 0,
    desired = 0,
    suspended = 0,
    lastSave = 0;
  const stop = () => {
    if (running) {
      running = false;
      onPlay(false);
      stamp = 0;
    }
  };
  function request() {
    if (!queued && alive && !document.hidden) queued = requestAnimationFrame(draw);
  }
  function load() {
    if (loaded || !alive) return;
    loaded = true;
    import('./projection')
      .then(({ camera }) => {
        if (!alive) return;
        cam = camera(screen, () => {
          cam?.invalidate();
          request();
        });
        cam.prepare(cuts[Math.max(at, 0)]);
        request();
      })
      .catch(() => {
        loaded = false;
        screen.dataset.unavailable = 'true';
      });
  }
  function position(i: number, p: number) {
    return starts[i] + p * (starts[i + 1] - starts[i]) - focus;
  }
  function locate(y: number) {
    let left = 0,
      right = cuts.length - 1;
    while (left < right) {
      const m = (left + right + 1) >> 1;
      if (starts[m] <= y) left = m;
      else right = m - 1;
    }
    return left;
  }
  function measure() {
    const y = window.scrollY;
    starts = items.map((n) => n.getBoundingClientRect().top + y);
    starts.push(starts.at(-1)! + items.at(-1)!.offsetHeight);
    const h = screen.offsetHeight;
    focus = h * (screen.clientWidth <= 760 ? 0.675 : 0.49);
    cam?.resize();
    dirty = false;
  }
  function draw(now: number) {
    queued = 0;
    if (!alive || document.hidden) return;
    if (dirty) measure();
    const height = screen.offsetHeight;
    const start = starts[0],
      end = starts.at(-1)!;
    if (running) {
      const i = locate(desired + focus),
        speed = (starts[i + 1] - starts[i]) / (cuts[i].n ? 24500 : 10300);
      if (stamp) desired += Math.min(70, now - stamp) * speed * rate;
      stamp = now;
      window.scrollTo({ top: desired, behavior: 'instant' });
      if (desired + focus >= end - 1) {
        stop();
        history.replaceState(history.state, '', '#fim-da-viagem');
        document.getElementById('fim-da-viagem')?.scrollIntoView({
          behavior: media.matches ? 'instant' : 'smooth',
          block: 'center',
        });
      } else request();
    }
    const y = window.scrollY,
      pointer = y + focus;
    if (y < start + height && art) {
      const u = media.matches ? 0 : bound(y / start);
      art.style.setProperty('scale', String(1 + 0.44 * u));
      art.style.setProperty('translate', -6 * u + '% ' + 12 * u + '%');
      art.style.opacity = String(1 - u * u);
    }
    if (y > start - focus - height * 1.04 && y < end + height) load();
    // Let Earth's limb rise into view while Saturn is still leaving the viewport.
    // Use the same position before and after the first chapter crosses the focus line.
    if (pointer < start && pointer > start - height && !media.matches) {
      cam?.paint(cuts[0], cuts[1], 0, -(start - pointer) / height, false);
    }
    // The sticky canvas can outlive its last section on a short epilogue.
    if (screen.hasAttribute('data-ended') !== (pointer >= end))
      screen.toggleAttribute('data-ended', pointer >= end);
    const inside = pointer >= start && pointer < end;
    if (inside !== active) {
      active = inside;
      root.toggleAttribute('data-in-view', active);
      controls.inert = !active;
      if (!active) {
        stop();
        clearTimeout(save);
      }
    }
    if (!inside) {
      if (cam && !suspended && (pointer <= start - height || pointer >= end)) {
        suspended = window.setTimeout(() => {
          suspended = 0;
          if (!active) {
            cam?.suspend();
            dirty = true;
          }
        }, 30000);
      }
      return;
    }
    if (suspended) {
      clearTimeout(suspended);
      suspended = 0;
    }
    const i = locate(pointer),
      c = cuts[i],
      p = bound((pointer - starts[i]) / (starts[i + 1] - starts[i]));
    if (i !== at) {
      at = i;
      update(i);
      progress.setAttribute('aria-valuetext', (c.n ? 'Aula ' + c.n : 'Capítulo ' + c.ch) + ' · ' + c.title);
    }
    const pct = (i + p) / cuts.length;
    progress.value = String(pct * 1000);
    progress.style.setProperty('--elapsed', pct * 100 + '%');
    const slider = running ? null : items[i].querySelector<HTMLInputElement>('.film-details[open] input');
    cam?.paint(c, cuts[i + 1], i, p, media.matches, slider ? slider.valueAsNumber / 1000 : undefined);
    if (slider)
      slider.setAttribute(
        'aria-valuetext',
        screen.querySelector('.film-sight')!.getAttribute('aria-label') || '',
      );
    if (c.n && (!running || now - lastSave > 1800)) {
      if (!running) {
        clearTimeout(save);
        save = window.setTimeout(() => remember(i, p), 450);
      } else {
        clearTimeout(save);
        remember(i, p);
        lastSave = now;
      }
    }
  }
  function remember(i: number, p: number) {
    try {
      localStorage.setItem(bookmark, JSON.stringify([cuts[i].id, Math.round(p * 1000) / 1000]));
    } catch {}
  }
  function seek(i: number, p?: number, historyEntry = false) {
    if (dirty) measure();
    stop();
    clearTimeout(save);
    if (i < 0) {
      history.replaceState(history.state, '', location.pathname + location.search);
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    if (i >= cuts.length) {
      history.replaceState(history.state, '', '#fim-da-viagem');
      document.getElementById('fim-da-viagem')?.scrollIntoView({ behavior: 'instant' });
      return;
    }
    if (historyEntry) history.replaceState(history.state, '', '#' + anchor(cuts[i]));
    desired = position(i, p ?? (cuts[i].n ? 0.245 : 0.47));
    // Explicit jumps must show the whole question below the sticky image.
    // Scrubbing and saved positions deliberately preserve the exact frame.
    if (p === undefined && screen.clientWidth <= 760) {
      const band = parseFloat(getComputedStyle(screen, '::before').height);
      const first = items[i].querySelector('.film-kicker')!.getBoundingClientRect().top + scrollY;
      const limit = first - band - 12;
      if (Number.isFinite(limit)) desired = Math.max(position(i, 0.09), Math.min(desired, limit));
    }
    window.scrollTo({ top: desired, behavior: 'instant' });
    request();
  }
  function hash() {
    const t = location.hash.slice(1);
    if (t === 'retomar-filme') {
      resume();
      return;
    }
    const i = cuts.findIndex((c) => anchor(c) === t);
    if (i >= 0) seek(i);
  }
  const resize = () => {
    dirty = true;
    request();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  observer.observe(screen);
  const visibility = () => {
    if (document.hidden) {
      stop();
      cancelAnimationFrame(queued);
      queued = 0;
    } else request();
  };
  const interrupt = (e: Event) => {
    if (!(e.target instanceof Element && e.target.closest('.film-controls,.film-start'))) stop();
  };
  const key = (ev: KeyboardEvent) => {
    if (
      !active ||
      ev.metaKey ||
      ev.altKey ||
      ev.ctrlKey ||
      (ev.target instanceof Element && ev.target.closest('dialog,input,button,a,select,textarea,summary'))
    )
      return;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
      ev.preventDefault();
      seek(at + (ev.key === 'ArrowRight' ? 1 : -1), undefined, true);
    } else if (ev.key === ' ') {
      ev.preventDefault();
      toggle();
    } else stop();
  };
  function resume() {
    try {
      const [id, p] = JSON.parse(localStorage.getItem(bookmark) ?? '[]');
      const i = cuts.findIndex((c) => c.id === id);
      if (i >= 0 && Number.isFinite(p)) {
        seek(i, bound(p), true);
        return;
      }
    } catch {}
    seek(0);
  }
  function play() {
    desired = window.scrollY;
    stamp = 0;
    running = true;
    onPlay(true);
    request();
  }
  function toggle() {
    if (running) stop();
    else play();
  }
  function motion() {
    stop();
    request();
  }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('hashchange', hash);
  window.addEventListener('keydown', key);
  window.addEventListener('resize', resize);
  window.addEventListener('wheel', stop, { passive: true });
  window.addEventListener('pointerdown', interrupt, { passive: true });
  window.addEventListener('touchstart', interrupt, { passive: true });
  document.addEventListener('visibilitychange', visibility);
  media.addEventListener('change', motion);
  controls.inert = true;
  measure();
  request();
  const init = requestAnimationFrame(() => {
    if (
      performance
        .getEntriesByType('navigation')
        .some((e) => (e as PerformanceNavigationTiming).type === 'back_forward') &&
      scrollY > 0
    )
      return;
    hash();
  });
  return {
    seek,
    stop,
    toggle,
    resume,
    inspect() {
      stop();
      request();
    },
    rate(s: number) {
      rate = s;
    },
    start() {
      seek(0, 0.16);
      play();
    },
    destroy() {
      alive = false;
      cancelAnimationFrame(init);
      cancelAnimationFrame(queued);
      observer.disconnect();
      clearTimeout(save);
      clearTimeout(suspended);
      window.removeEventListener('scroll', request);
      window.removeEventListener('hashchange', hash);
      window.removeEventListener('keydown', key);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', interrupt);
      window.removeEventListener('touchstart', interrupt);
      window.removeEventListener('wheel', stop);
      media.removeEventListener('change', motion);
      document.removeEventListener('visibilitychange', visibility);
      cam?.dispose();
    },
  };
}
