import type { Id } from '../journey/book';
import { observations } from '../journey/experiments.ts';
import { tools } from '../journey/instruments.ts';

export type Pair = [number, number];
export type Cut = {
  ch: number;
  title: string;
  lead: string;
  id: string;
  n: number;
  group: Id;
  kind: string;
  href: string;
  outcome: string;
  bridge: string;
  options: string[];
  answer: number;
  source?: readonly [string, string];
  series?: { caption?: string; labels: [string, string]; points: Pair[]; from: number; to: number; discrete: boolean };
};
// Transfer only literal exceptions to the defaults shared by 128 scenes.
// Preserve literal exceptions (including future new routes or bespoke legends).
export const diagramKind = 'Modelo · cena fora de escala';
type Defaults = 'kind' | 'href' | 'answer';
type PageCut = Omit<Cut, Defaults> & Partial<Pick<Cut, Defaults>>;
function defaultHref(data: PageCut) {
  if (!data.n) return '';
  return data.series ? '/aulas/' + data.id + '/' : '/viagem/' + data.group + '/';
}
export function toPageCut(cut: Cut): PageCut {
  const { href, kind, answer, ...fields } = cut;
  return {
    ...fields,
    ...(kind === diagramKind ? {} : { kind }),
    ...(href === defaultHref(cut) ? {} : { href }),
    ...(answer ? { answer } : {}),
  };
}
export function fromPageCut(data: PageCut): Cut {
  return { kind: diagramKind, href: defaultHref(data), answer: 0, ...data };
}
export const bound = (n: number) => Math.min(1, Math.max(0, n));
export function ease(a: number, b: number, p: number) {
  const s = bound((p - a) / (b - a));
  return s * s * (3 - 2 * s);
}
export function frame(id: Id, p: number) {
  const [a, b] = observations[id],
    u = bound(p);
  // Hold the endpoint settings for reading. Never interpolate a categorical control.
  const v = tools[id].map((k, i) => {
    const x = b ? a.v[i] : k.init,
      y = (b ?? a).v[i];
    return k.options || (k.step >= 1 && k.max < 10)
      ? u < 0.5
        ? x
        : y
      : Math.round((x + (y - x) * u) / k.step) * k.step;
  });
  let t = b ? a.t + (b.t - a.t) * u : a.t * u;
  switch (id) {
    case 'endereco': // Pause on the Sun marker, then pull back to the observable horizon.
      t = u < 0.58 ? ((u / 0.58) * 6) / 9 : u < 0.74 ? 6 / 9 : 6 / 9 + (u - 0.74) / 0.26 / 3;
      v[0] = Math.round(t * 9);
      break;
    case 'lua':
      t = 0.5 * u;
      v[0] = Math.round(t * 8);
      break;
    case 'pulso':
      v[0] = u < 0.5 ? 0 : 1;
      t = u < 0.5 ? Math.min(1, u * 2.5) : Math.min(1, (u - 0.5) * 2.5);
      break;
    case 'janelas':
      v[0] = Math.min(4, Math.floor(5 * u));
      t = (v[0] + 0.5) / 5;
      break;
    case 'assinatura':
      v[1] = 18 * (1 - ease(0, 0.36, u)) + 14 * (1 - ease(0.5, 0.91, u)) * Number(u >= 0.5);
      break;
    case 'curvatura':
    case 'encontro':
    case 'vida':
    case 'expansao':
    case 'estrela': // Compare two complete passages. Keep parameters fixed within an integration.
    {
      const o = u < 0.5 ? a : b;
      return { v: o.v, t: Math.min(1, (u < 0.5 ? u : u - 0.5) * 2.55) * o.t };
    }
    case 'orbita':
      t = u * 0.36;
      break;
    case 'abismo':
      return { v: a.v, t: u };
    case 'desvio':
      t = 0.15 + 0.85 * u;
      break;
    case 'escuro':
    case 'destinos':
    case 'aceleracao':
    case 'calendario':
    case 'halo':
      return { v: a.v, t: a.t * u };
    case 'sementes':
      v[0] = Math.round(u * 3);
      break;
  }
  return { v, t };
}
export const anchor = (c: Cut) => (c.n ? 'aula-' + c.n : 'capitulo-' + c.ch);

/** Landmarks use the same coordinate as the scrubber: one unit per cut,
 * including prologues. Actual chapter lengths vary. Never key these by pixels. */
export function chapterStops(cuts: readonly Pick<Cut, 'n' | 'ch'>[]) {
  return cuts.flatMap((item, index) => {
    if (item.n) return [];
    let end = index;
    while (end + 1 < cuts.length && cuts[end + 1].n) end++;
    if (end === index) return [];
    return [{
      ch: item.ch,
      at: (100 * index) / cuts.length,
      first: cuts[index + 1].n,
      last: cuts[end].n,
    }];
  });
}
