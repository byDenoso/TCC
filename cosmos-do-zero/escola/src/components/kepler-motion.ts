import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { keplerFrame, percent } from '../lib/kepler-clock';

export function mountKepler(node: HTMLElement) {
  const face = node.querySelector('svg')!;
  const hands = (['inner', 'outer'] as const).map(name => ({
    name,
    body: node.querySelector('[data-body="' + name + '"]')!,
    arc: node.querySelector('[data-arc="' + name + '"]')!,
    number: node.querySelector('[data-read="' + name + '"]')!,
  }));
  const clock = { time: 0 };
  const draw = (t: number) => {
    const frame = keplerFrame(t);
    for (const { name, body, arc, number } of hands) {
      const part = frame[name];
      body.setAttribute('transform', 'rotate(' + 360 * part + ')');
      arc.setAttribute('stroke-dashoffset', String(1 - part));
      const value = percent(part);
      if (number.textContent !== value) number.textContent = value;
    }
  };

  gsap.registerPlugin(ScrollTrigger);
  const ctx = gsap.context(() => {}, node);
  let resize: ResizeObserver | undefined;
  const stop = () => {
    resize?.disconnect();
    ctx.revert();
    delete node.dataset.keplerActive;
    draw(1);
  };

  try {
    ctx.add(() => {
      const motion = gsap.to(clock, {
        time: 1, duration: 1, ease: 'none',
        scrollTrigger: { trigger: face, start: 'center 74%', end: 'center 30%', scrub: true },
        onUpdate: () => draw(clock.time),
      });
      // Answer feedback, expanded graph or WebGL fallback can move the diagram.
      const upstream = node.closest('article')?.querySelector('#visual');
      if (upstream && window.ResizeObserver) {
        resize = new ResizeObserver(() => motion.scrollTrigger?.refresh());
        resize.observe(upstream);
      }
      draw(clock.time);
      node.dataset.keplerActive = 'true';
    });
  } catch (error) {
    stop();
    throw error;
  }
  return stop;
}
