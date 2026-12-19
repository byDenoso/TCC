import { chromium } from 'playwright';
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE,
  args: ['--no-zygote', '--disable-dev-shm-usage'],
});
const p = await b.newPage({
  isMobile: true,
  hasTouch: true,
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
});
await p.goto(process.env.BASE_URL);
await p.waitForFunction(() => document.documentElement.dataset.ready === 'true');
await p.waitForTimeout(600);
console.log(
  await p.evaluate(() => [
    document.querySelectorAll('*').length,
    performance.getEntriesByType('resource').reduce((s, r) => s + r.encodedBodySize, 0),
  ]),
);
for (let n of [2, 37, 68, 79, 117, 118]) {
  await p.evaluate((n) => (location.hash = 'aula-' + n), n);
  await p.locator('#aula-' + n + ' [data-screen]').tap();
  await p.waitForFunction((n) => document.querySelector('.projection canvas')?.dataset.frame == n, n);
  if (await p.locator('.cue-actions button').count()) await p.locator('.cue-actions button').first().tap();
  await p.waitForTimeout(390);
  console.log(
    n,
    await p.evaluate(async () => {
      let painted = 0,
        attrs = 0,
        changes = 0,
        times = [],
        long = 0;
      const ctx = document.querySelector('.projection canvas').getContext('2d'),
        draw = ctx.setTransform;
      ctx.setTransform = function (...args) {
        painted++;
        return draw.apply(this, args);
      };
      const m = new MutationObserver((a) => {
        attrs += a.length;
        changes += a.filter((x) => x.target.closest?.('.transport')).length;
      });
      m.observe(document.querySelector('.theater'), { subtree: true, attributes: true, characterData: true });
      let t0 = performance.now(),
        last = t0;
      while (last - t0 < 2100) {
        let t = await new Promise(requestAnimationFrame);
        if (t - last > 48) long++;
        times.push(t - last);
        last = t;
      }
      m.disconnect();
      ctx.setTransform = draw;
      return [
        attrs,
        changes,
        times.length,
        Math.round(times.sort((a, b) => a - b)[Math.floor(times.length * 0.95)]),
        long,
        painted,
      ];
    }),
  );
  await p.locator('button[aria-label="Fechar cinema"]').tap();
}
await b.close();
