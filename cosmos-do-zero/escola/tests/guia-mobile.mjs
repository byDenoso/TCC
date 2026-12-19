import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
const width = Number(process.argv[2] || 390),
  height = { 360: 740, 390: 844, 430: 932 }[width] || 900;
const url = process.env.BASE_URL || 'http://localhost:4225';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: ['--disable-dev-shm-usage', '--no-zygote'],
});
const log = [],
  errors = [],
  dir = process.env.AUDIT_DIR || '/tmp/cosmos';
mkdirSync(dir, { recursive: true });
try {
  const page = await browser.newPage({
    viewport: { width, height },
    reducedMotion: 'reduce',
    hasTouch: true,
    isMobile: true,
  });
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto(url);
  await page.waitForSelector('.finder');
  await page.evaluate(() => document.fonts.ready);
  const all = page.locator('[data-lesson]');
  assert.equal(await all.count(), 118);
  const focus = [1, 2, 3, 4, 6, 11, 12, 22, 26, 37, 45, 50, 57, 75, 79, 89, 102, 111, 117, 118];
  for (let n = 1; n <= 118; n++) {
    const item = all.nth(n - 1),
      q = (s) => item.locator(s);
    assert.equal(await item.getAttribute('id'), 'aula-' + n);
    await item.evaluate((a) => a.scrollIntoView({ block: 'start', behavior: 'instant' }));
    const go = q('.guide-start, .mission, .ex-window:has(video) + .ex-slot .play-lab').first();
    const start = await go.innerText();
    assert.ok(
      await go.evaluate((x) => x.scrollWidth <= x.clientWidth + 1 && x.scrollHeight <= x.clientHeight + 1),
      'Corte na entrada ' + n,
    );
    await go.tap({ timeout: 4600 });
    const line = q('figcaption .readout');
    await line.waitFor({ state: 'visible', timeout: 4000 });
    let a,
      b,
      edge = false;
    if (n === 50) {
      await q('.ray').waitFor();
      a = await line.innerText();
      await go.tap();
      assert.equal(await q('.ray').count(), 0);
      b = 'Raio desligado';
      await go.tap();
    } else {
      await q('.reveal .optics[data-drawn]').waitFor({ state: 'attached', timeout: 6500 });
      const step = async (v) => {
        const shortcut = q('[data-end="' + v + '"]');
        if (await shortcut.count()) {
          edge = true;
          await shortcut.tap({ timeout: 4000 });
        } else
          await q('.ex-rail input').evaluate((x, value) => {
            x.value = String(value);
            x.dispatchEvent(new Event('input', { bubbles: true }));
          }, v);
        await q('canvas[data-drawn="' + v + '"]').waitFor({ state: 'attached', timeout: 4000 });
        return line.innerText();
      };
      a = await step(0);
      b = await step(100);
      assert.notEqual(a, b, 'Sem mudança de leitura na aula ' + n);
    }
    const check = await item.evaluate((el) => {
      const rect = el.querySelector('figcaption .readout').getBoundingClientRect();
      const next = el.querySelector('a.next-topic');
      const wrong =
        next &&
        next.querySelector('span').textContent !==
          'Próxima aula' + document.querySelector(next.hash + ' h3').textContent;
      const buttons = [...el.querySelectorAll('.lens button')].filter(
        (b) => b.offsetWidth && getComputedStyle(b).visibility !== 'hidden',
      );
      const small = buttons.filter(
        (b) =>
          b.offsetWidth < 44 ||
          b.offsetHeight < 44 ||
          b.scrollHeight > b.clientHeight + 1 ||
          b.scrollWidth > b.clientWidth + 1,
      );
      return {
        wrong,
        small: small.map((b) => b.outerHTML.slice(0, 48)),
        bottom: Math.round(rect.bottom),
        over: Math.max(
          rect.right - innerWidth,
          -rect.left,
          document.documentElement.scrollWidth - innerWidth,
        ),
      };
    });
    if (check.wrong || check.small.length || check.over > 1) errors.push({ n, ...check });
    log.push({ n, start, a, b, edge, ...check });
    if (width === 390 && focus.includes(n))
      await page.screenshot({ path: dir + '/' + n + '.jpg', quality: 82 });
    if (n % 20 === 0) console.log(n, errors.slice(-2));
  }
  assert.equal(new Set(log.map((r) => r.a)).size, 118);
  assert.equal(new Set(log.map((r) => r.b)).size, 118);
  console.log({
    width,
    height,
    leituras: log.length,
    atalhos: log.filter((r) => r.edge).length,
    errors: errors.slice(0, 6),
  });
  assert.deepEqual(errors, []);
} finally {
  writeFileSync(dir + '/' + width + '.json', JSON.stringify(log, null, 2));
  await browser.close();
}
