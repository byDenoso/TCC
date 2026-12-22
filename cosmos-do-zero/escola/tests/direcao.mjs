import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';
import { mkdirSync } from 'node:fs';
const width = Number(process.argv[2] || 390),
  wk = process.argv[3] === 'webkit';
const b = wk
  ? await webkit.launch({ executablePath: webkit.executablePath() })
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_EXECUTABLE,
      args: ['--no-zygote', '--disable-dev-shm-usage'],
    });
const p = await b.newPage({
  isMobile: true,
  hasTouch: true,
  viewport: { width, height: width === 360 ? 740 : 844 },
  reducedMotion: 'reduce',
  locale: 'pt-BR',
});
const errors = [],
  dir = 'test-results/direcao/' + width + (wk ? '-wk' : '');
mkdirSync(dir, { recursive: true });
const shot = async (name) => p.screenshot({ path: dir + '/' + name + '.jpg', quality: 85 });
p.on('pageerror', (e) => {
  errors.push(e.message);
  console.log(e.message);
});
p.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.url());
});
p.setDefaultTimeout(8500);
const $ = (s) => p.locator(s);
const ready = async () => p.waitForFunction(() => document.documentElement.dataset.ready === 'true');
const visit = async (n) => {
  await p.evaluate((n) => (location.hash = 'aula-' + n), n);
  const f = $('#aula-' + n);
  await f.locator('.ex-window').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  return f;
};
const turn = async (n) => {
  const f = await visit(n);
  await f.locator('[data-screen]').tap();
  await p.waitForFunction((n) => document.querySelector('.projection canvas')?.dataset.frame == n, n);
};
const close = () => $('.theater [aria-label="Fechar cinema"]').tap();
const seek = async (val) =>
  $('.transport input').evaluate((el, v) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, val);
try {
  await p.goto(process.env.BASE_URL || 'http://127.0.0.1:4173');
  await ready();
  await shot('start');
  await $('.narrated-trip').tap();
  await $('.origin input').fill('Barra Mansa');
  await $('.origin button.primary').tap();
  await $('.projection canvas[data-frame="0"]').waitFor();
  assert.equal(await $('.transport [aria-label="Narrado"]').getAttribute('aria-pressed'), 'true');
  await seek(512);
  await close();
  await p.reload();
  await ready();
  await $('.narrated-trip').tap();
  await $('.origin button.primary').tap();
  assert.equal(await $('.transport input').inputValue(), '512');
  await close();
  let count = 0;
  for (const n of await p
    .locator('article:has(.takes)')
    .evaluateAll((nodes) => nodes.map((el) => +el.dataset.lesson))) {
    const f = await visit(n);
    for (const el of await f.locator('.takes button').all()) {
      await el.tap();
      await f.locator('canvas.optics[data-drawn]').waitFor({ state: 'attached' });
      const issue = await el.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return [
          box.height < 44,
          box.width < 44,
          box.right > innerWidth + 0.1,
          document.documentElement.scrollWidth > innerWidth,
        ];
      });
      if (issue.some(Boolean)) errors.push([n, issue]);
      count++;
    }
    if ([4, 26, 43, 62, 79, 90, 106, 111, 117].includes(n)) await shot(n + '-take');
  }
  console.log('controles', count, errors.slice(0, 4));
  assert.ok(count >= 90);
  for (const n of [20, 22, 47, 68, 104]) {
    await turn(n);
    if (n === 20) await $('.transport [aria-label="Reproduzir filme"]').tap();
    await $('.cue-actions button').first().waitFor();
    await shot(n + '-cue');
    const opt = $('.cue-actions button');
    assert.ok(await opt.count());
    await opt.first().tap();
    if (n === 47)
      await p.waitForFunction(
        () =>
          document.querySelector('.theater audio').src.includes('47-b') ||
          document.querySelector('.theater audio').src.startsWith('blob:'),
      );
    await close();
  }
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  for (const n of [9, 21, 117]) {
    await turn(n);
    await $('.cue-actions button').first().waitFor({ timeout: 15000 });
    await shot(n + '-stop');
    if (n === 117) await seek(420);
    await $('.cue-actions button').first().tap();
    await p.waitForFunction(() => !document.querySelector('.theater audio').paused);
    await close();
  }
  assert.equal(await p.evaluate(() => localStorage.getItem('cosmos:palpite-transito')), '0.42');
  console.log('pausas, retomada, controles e palpite', width, wk, errors);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
