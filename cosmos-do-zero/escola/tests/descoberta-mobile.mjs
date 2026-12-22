import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { challenges } from '../src/observatorio/desafios.ts';
import { mysteries, routeFor } from '../src/observatorio/misterios.ts';
const width = Number(process.argv[2] || 390),
  height = { 320: 568, 360: 740, 390: 844, 844: 390 }[width];
const root = process.env.BASE_URL || 'http://localhost:4173/';
const dir = process.env.AUDIT_DIR || 'test-results/descobertas';
mkdirSync(dir, { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: ['--no-zygote', '--disable-dev-shm-usage'],
});
const p = await b.newPage({
  viewport: { width, height },
  isMobile: true,
  hasTouch: true,
  locale: 'pt-BR',
  reducedMotion: width === 390 ? 'no-preference' : 'reduce',
});
const $ = (s) => p.locator(s);
const errs = [];
p.on('pageerror', (e) => {
  errs.push(e.message);
  console.warn(e.message);
});
p.on('response', (r) => {
  if (r.status() >= 400) errs.push([r.status(), r.url()]);
});
const snap = async (name) => p.screenshot({ path: dir + '/' + width + '-' + name + '.jpg', quality: 88 });
p.setDefaultTimeout(15000);
try {
  if (!process.argv.includes('--aulas')) {
    const scene = async (n) =>
      p.waitForFunction(
        (n) =>
          document.querySelector('dialog[open] .projection canvas[data-movie]')?.dataset.frame === String(n),
        n,
      );
    await p.goto(root);
    await $('.launch-links a').first().tap();
    for (const [i, m] of mysteries.entries()) {
      await $('.story-list button').nth(i).tap();
      await $('.enter-story').tap();
      for (const [j, n] of m.steps.entries()) {
        await scene(n);
        await p.waitForURL((url) => url.hash === routeFor(i, j));
        await $('.transport input').evaluate((x) => {
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(x, '391');
          x.dispatchEvent(new Event('input', { bubbles: true }));
        });
        await p.waitForTimeout(190);
        await p.reload();
        await scene(n);
        assert.equal(await $('.show-top strong').innerText(), m.title);
        assert(Math.abs(Number(await $('.transport input').inputValue()) - 391) < 10);
        if (j === 1) {
          await $('.destinations button').first().tap();
          await p.waitForURL((url) => !url.hash.includes('misterios'));
          await p.goBack();
          await scene(n);
          await $('.show-top button').first().tap();
          await $('.enter-story').tap();
          await scene(n);
        }
        if (j < 2) await $('.transport [aria-label="Próxima cena"]').tap();
      }
      await $('.transport [aria-label="Ver pergunta"]').tap();
      await $('.choices button').nth(m.correct).tap();
      await (i === 2 ? $('.tess-exhibit button') : $('.proof-actions button')).nth([1, 0, 1, 2, 0][i]).tap();
      await $('.signature').waitFor();
      await $('.destinations .primary').tap();
      await $('.back-to-clue').tap();
      await $('.signature').waitFor();
      await $('.destinations button').last().tap();
      console.log('retomada', i + 1, m.steps);
    }
    await p.evaluate(() => (location.hash = 'diario'));
    await $('.findings summary').tap();
    assert.equal(await $('.findings>div').count(), 5);
    await snap('diario');
  }
  if (!process.argv.includes('--rotas')) {
    await p.goto(root + '#aula-1');
    await $('.finder').waitFor();
    const sample = [1, 2, 8, 9, 17, 26, 31, 32, 37, 47, 50, 51, 62, 67, 75, 79, 103, 111, 117, 118];
    for (const [i, [q, right, wrong, hint]] of challenges.entries()) {
      const n = i + 1;
      if (process.argv.includes('--sample') && !sample.includes(n)) continue;
      await p.evaluate((n) => {
        location.hash = 'aula-' + n;
        document.querySelector('#aula-' + n + ' .after details').open = true;
      }, n);
      const a = $('#aula-' + n + ' .two-shots');
      await a.evaluate((e) => e.scrollIntoView({ behavior: 'instant', block: 'center' }));
      await a.tap();
      await $('.wipe[data-status="ready"]').waitFor();
      assert.equal(await $('.my-test p').first().innerText(), q);
      await $('.answer-options').getByText(wrong, { exact: true }).tap();
      assert.equal(await $('.retry').innerText(), hint);
      const status = await $('.comparison').evaluate((e) => [
        e.scrollWidth - e.clientWidth,
        e.scrollHeight - e.clientHeight,
      ]);
      if (status[0] > 1) errs.push([n, status]);
      if (status[1] > 1) console.log('vertical', n, status[1]);
      if (sample.includes(n)) await snap('antes' + n);
      await $('.answer-options').getByText(right, { exact: true }).tap();
      await $('.pair-foot').waitFor();
      if (width === 390) await $('.replay').waitFor({ state: 'visible' });
      else assert.equal(await $('.replay').count(), 0);
      if (sample.includes(n)) {
        await p.waitForTimeout(580);
        await snap('depois' + n);
      }
      await $('.pair-top button').tap();
      if (n % 10 === 0) console.log('desafios', n);
    }
    const count = await $('.findings>div a[href^="#aula-"]').count();
    assert.equal(count, process.argv.includes('--sample') ? sample.length : 118);
    console.log('diário', count);
  }
  assert.deepEqual(errs, []);
  console.log('ok', width);
} catch (e) {
  await snap('falha');
  console.log(p.url(), errs);
  throw e;
} finally {
  await b.close();
}
