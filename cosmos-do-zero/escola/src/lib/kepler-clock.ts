// The inner orbit is our clock. Both circles share one solar mass; the
// planets are test particles. Scroll changes elapsed time, never the radii.
export const outerPeriod = 2 ** 1.5;

export function keplerFrame(progress = 1) {
  const inner = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 1;
  const outer = inner / outerPeriod;
  return { inner, outer };
}

export const percent = (v: number) => (100 * v).toFixed(1).replace('.', ',') + '%';
