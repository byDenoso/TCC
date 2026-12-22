import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
const url = process.env.BASE_URL || 'http://127.0.0.1:4196';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: ['--disable-dev-shm-usage', '--no-zygote'],
});
const width = Number(process.argv[2] || 390);
const height = { 360: 740, 390: 844, 430: 932 }[width];
const posters = process.argv.includes('--posters');
try {
  const p = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  const problems = [];
  p.on('pageerror', (e) => problems.push(e.message));
  p.on('response', (r) => {
    if (r.status() >= 400) problems.push(r.url());
  });
  await p.goto(url);
  await p.waitForSelector('.finder');
  await p.evaluate(() => document.fonts.ready);
  assert.equal(await p.locator('[data-lesson]').count(), 118);
  let count = 0;
  for (let n = 1; n <= 118; n++) {
    const a = p.locator('#aula-' + n);
    const panel = a.locator('.ex-window');
    await p.evaluate((n) => (location.hash = 'aula-' + n), n);
    // O primeiro toque monta a cena e o segundo cancela o movimento de abertura.
    // Assim o pôster sai sempre da posição inicial.
    for (let i = 0; i < 2; i++) await a.locator('.ex-view > figcaption').dispatchEvent('keydown', { key: 'Shift' });
    await panel.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const issue = await a.evaluate((el) => {
      const errors = [];
      if (document.documentElement.scrollWidth > innerWidth) errors.push('overflow');
      const buttons = [...el.querySelectorAll('.lens button')].filter(
        (x) => x.getBoundingClientRect().width && getComputedStyle(x).visibility === 'visible',
      );
      buttons.forEach((button, i) => {
        const b = button.getBoundingClientRect();
        if (b.width < 43.9 || b.height < 43.9 || b.left < -0.5 || b.right > innerWidth + 0.5)
          errors.push([button.className, b.width, b.height]);
        for (const other of buttons.slice(i + 1)) {
          const d = other.getBoundingClientRect();
          if (
            Math.min(d.right, b.right) - Math.max(d.left, b.left) > 1 &&
            Math.min(d.bottom, b.bottom) - Math.max(d.top, b.top) > 1
          )
            errors.push([button.className, other.className]);
        }
      });
      return errors;
    });
    if (issue.length) problems.push([n, issue]);
    if (n === 50) {
      const ray = a.locator('.mission');
      await ray.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await ray.tap();
      await a.locator('.ray').waitFor({ state: 'visible', timeout: 3000 });
      assert.equal(await a.locator('.ray').count(), 1);
      continue;
    }
    const video = await panel.locator('video').count();
    if (video) {
      assert.ok(await panel.locator('video').evaluate((v) => v.paused));
      await a.locator('.play-lab').tap();
    }
    const canvas = panel.locator('canvas[data-drawn]');
    await canvas.waitFor({ state: 'attached', timeout: 6000 });
    if (posters && !video) {
      assert.equal(await a.locator('.ex-window.reveal').count(), 0, 'Pôster antes de qualquer movimento');
      const data = await canvas.evaluate((c) => c.toDataURL('image/webp', 0.82).split(',')[1]);
      await writeFile('out/observatorio/' + n + '.webp', Buffer.from(data, 'base64'));
      count++;
    }
    const r = await panel.boundingBox();
    await p.touchscreen.tap(r.x + r.width * 0.67, r.y + r.height * 0.54);
    await a.locator('.ex-tools input').evaluate((e) => {
      e.value = '100';
      e.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await panel.locator('canvas[data-drawn="100"]').waitFor({ state: 'attached', timeout: 5000 });
    if (n % 30 === 0) console.log(width, n, problems.slice(-3));
  }
  assert.equal(await p.locator('#aula-50 .mission').getAttribute('aria-pressed'), 'true');
  if (posters) assert.equal(count, 112);
  console.log(width, 118, 'aulas', count, 'pôsteres', problems.slice(0, 10));
  assert.deepEqual(problems, []);
} finally {
  await browser.close();
}
