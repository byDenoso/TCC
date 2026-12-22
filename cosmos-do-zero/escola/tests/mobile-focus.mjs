// BASE_URL=http://127.0.0.1:4173 node tests/mobile-focus.mjs 390 [primeira] [última]
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { instantes } from '../src/observatorio/instantes.ts';
const width = Number(process.argv[2] || 390),
  height = { 320: 568, 360: 740, 390: 844, 430: 932 }[width] || 844;
const first = Number(process.argv[3] || 1),
  last = Number(process.argv[4] || 118);
assert.ok(1 <= first && first <= last && last <= 118);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: ['--disable-dev-shm-usage', '--no-zygote'],
});
const errors = [];
try {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(process.env.BASE_URL || 'http://127.0.0.1:4173/');
  await page.waitForSelector('.finder');
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('[data-lesson]').count(), 118);
  async function tap(control) {
    await control.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await control.tap();
  }
  for (let n = first; n <= last; n++) {
    const a = page.locator('#aula-' + n),
      find = (sel) => a.locator(sel);
    await page.evaluate((n) => (location.hash = 'aula-' + n), n);
    await a.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    if (n === 50) {
      await tap(find('.mission'));
      await find('.ray').waitFor();
      assert.equal(await find('figcaption .readout').innerText(), instantes[n][1]);
    } else {
      await tap(find('.guide-start, .play-lab').first());
      await find('canvas[data-drawn]').waitFor({ state: 'attached' });
      const bar = find('.ex-tools input');
      const checkpoint = find('.watch-point');
      const [at, text] = instantes[n];
      await tap(checkpoint);
      await find('canvas[data-drawn="' + at + '"]').waitFor({ state: 'attached' });
      assert.equal(await find('figcaption .readout').innerText(), text);
      assert.ok((await checkpoint.boundingBox()).height >= 44);
      await tap(checkpoint);
      if (n === 26 || n === 30) {
        await tap(find('.vary'));
        assert.ok(await find('.outcome').textContent());
      }
      await bar.evaluate((e) => {
        e.value = e.value === '100' ? '0' : '100';
        e.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await find('canvas[data-drawn="' + (await bar.inputValue()) + '"]').waitFor({ state: 'attached' });
      if (n === 26 || n === 30) assert.equal(await find('.outcome').textContent(), '');
    }
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
      'Largura na aula ' + n,
    );
    assert.deepEqual(errors, []);
    console.log('Aula', n, 'OK');
  }
} finally {
  await browser.close();
}
