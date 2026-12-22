import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { mysteries, routeFor } from '../src/observatorio/misterios.ts';

const root = process.env.BASE_URL || 'http://127.0.0.1:4253/';
const width = Number(process.argv[2] || 390),
  height = { 320: 568, 360: 740, 390: 844, 430: 932, 844: 390 }[width] || 880;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: ['--no-zygote', '--disable-dev-shm-usage'],
});
const dir = process.env.AUDIT_DIR || 'test-results/misterios';
mkdirSync(dir, { recursive: true });
const err = [];
try {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: width < 1000,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const $ = (s) => page.locator(s);
  page.on('pageerror', (e) => err.push(e.message));
  page.on('response', (r) => {
    if (r.status() >= 400) err.push(r.url().slice(0, 180));
  });
  page.setDefaultTimeout(12000);
  const shot = async (id) => {
    await page.waitForTimeout(80);
    await page.screenshot({ path: dir + '/' + width + '-' + id + '.jpg', quality: 87 });
  };
  await page.goto(root, { timeout: 60000 });
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
  await page.evaluate(() => document.fonts.ready);
  await shot('hero');
  await $('.launch-links a').first().tap();
  await page.waitForTimeout(420);
  await shot('poster');
  const view = async (n) => {
    await page.waitForFunction((n) => document.querySelector('canvas[data-movie]')?.dataset.frame == n, n);
  };
  for (const [i, m] of mysteries.entries()) {
    await $('.story-list button').nth(i).tap();
    await $('.enter-story').tap();
    for (const [j, n] of m.steps.entries()) {
      await view(n);
      if (!j && i === 0) await shot('thread');
      if (j < 2) await $('.transport [aria-label="Próxima cena"]').tap();
      else await $('.transport [aria-label="Ver pergunta"]').tap();
    }
    await $('.choices button').first().waitFor();
    if (i === 0) await shot('quiz');
    await $('.choices button')
      .nth(1 - m.correct)
      .tap();
    assert.equal(await $('.subtitle p').innerText(), m.clues[2]);
    assert.equal(await $('.keep-hint').innerText(), m.hint);
    await shot('hint-' + i);
    await $('.choices button').nth(m.correct).tap();
    assert.equal(new URL(page.url()).hash, routeFor(i, 2));
    const surface = i === 2 ? $('.tess-exhibit button') : $('.proof-actions button');
    const goal = [1, 0, 1, 2, 0][i];
    await surface.nth((goal + 1) % 3).tap();
    await shot('trial-' + i);
    assert.equal(await $('.story-list button.solved').count(), i);
    const layout = async () =>
      $('.theater').evaluate((el) => [
        el.scrollWidth - el.clientWidth,
        el.scrollHeight - el.clientHeight,
        ...[...el.querySelectorAll('button')]
          .filter(
            (b) =>
              b.offsetWidth &&
              (b.getBoundingClientRect().bottom > innerHeight + 1 ||
                b.offsetWidth < 44 ||
                b.offsetHeight < 44),
          )
          .map((b) => b.innerText),
      ]);
    assert.deepEqual(await layout(), [0, 0], 'prova ' + m.title);
    await surface.nth(goal).tap();
    assert.equal(await $('.subtitle p').innerText(), m.end);
    await page.waitForTimeout(850);
    await shot('solved-' + i);
    assert.deepEqual(await layout(), [0, 0], 'solução ' + m.title);

    if (i === 0) await shot('solve');
    await $('.destinations button').last().tap();
    assert.equal(await $('.story-list button.solved').count(), i + 1);
  }
  assert.deepEqual(err, []);
  console.log(width, '5 histórias', err);
  await page.reload({ timeout: 60000 });
  await $('.story-list button.solved').first().waitFor();
  assert.equal(await $('.story-list button.solved').count(), 5);
  if (!process.argv.includes('--stories')) {
    await page.evaluate(() => (location.hash = 'capitulo-3'));
    await page.waitForTimeout(430);
    await shot('chapter');
    const jump = async (n) => {
      await page.evaluate((n) => (location.hash = 'aula-' + n), n);
      await $('#aula-' + n).evaluate((el) => {
        el.querySelector('.after details').open = true;
        el.scrollIntoView({ block: 'start', behavior: 'instant' });
      });
    };
    const count = process.argv.includes('--sample')
      ? [1, 2, 4, 15, 22, 26, 37, 47, 50, 51, 75, 79, 103, 117, 118]
      : Array.from({ length: 118 }, (_, i) => i + 1);
    for (const n of count) {
      await jump(n);
      let entry = $('#aula-' + n + ' .two-shots');
      await entry.evaluate((b) => b.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await entry.tap();
      await $('.wipe[data-status="ready"]').waitFor({ timeout: 15000 });
      const info = await $('.comparison').evaluate((el) => {
        const [a, b] = [...el.querySelectorAll('canvas')].map(
          (c) => c.getContext('2d').getImageData(0, 0, 960, 540).data,
        );
        let diff = 0;
        for (let i = 0; i < a.length; i += 40) if (Math.abs(a[i] - b[i]) > 6) diff++;
        return [
          diff,
          el.scrollWidth - el.clientWidth,
          el.scrollHeight - el.clientHeight,
          document.documentElement.scrollWidth - innerWidth,
        ];
      });
      if (info[0] < 5 || info[1] > 1 || info[3] > 1) err.push([n, info]);
      if ([2, 5, 20, 22, 37, 50, 51, 79, 103, 117, 118].includes(n)) await shot('pair' + n);
      if (n === 2) {
        const b = await $('.wipe input').boundingBox();
        await page.touchscreen.tap(b.x + b.width * 0.26, b.y + b.height * 0.41);
        await page.waitForTimeout(110);
        assert.ok(Math.abs(Number(await $('.wipe input').inputValue()) - 26) <= 3);
      }
      await $('.pair-buttons button').first().tap();
      assert.equal(await $('.wipe input').inputValue(), '100');
      await $('.pair-buttons button').last().tap();
      assert.equal(await $('.wipe input').inputValue(), '0');
      await $('.pair-top button').tap();
      if (n % 20 === 0) console.log(width, n, err.slice(-5));
    }
    await jump(118);
    await $('#aula-118 .vary').tap();
    await page.waitForTimeout(450);
    await shot('camera');
    await $('#aula-118 .decision button').nth(1).tap();
    assert.equal(await $('#aula-118 .ex-view.success').count(), 1);
    console.log(width, count.length + ' pares', err);
    assert.deepEqual(err, []);
  }
} finally {
  await browser.close();
}
