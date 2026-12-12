// Run against either distribution after building it. No student account required.
import { chromium, webkit } from '@playwright/test';
import { book } from '../src/journey/book.ts';
import { observations } from '../src/journey/experiments.ts';
import { readFileSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const mobile = process.argv[2] === 'webkit';
const browser = mobile
  ? await webkit.launch({ executablePath: webkit.executablePath() })
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
      args: process.env.COSMOS_BROWSER_ARGS
        ? JSON.parse(readFileSync(process.env.COSMOS_BROWSER_ARGS, 'utf8'))
        : [],
    });
const base = process.env.BASE_URL || 'http://127.0.0.1:4173';
const path = process.env.JOURNEY_REPORT || 'test-results/predictions';
mkdirSync(path, { recursive: true });
const page = await browser.newPage({
  viewport: mobile ? { width: 390, height: 844 } : { width: 1363, height: 936 },
  hasTouch: mobile,
  isMobile: mobile,
  reducedMotion: 'reduce',
});
const issues = [];
page.on('pageerror', (e) => issues.push(e.message));
page.setDefaultTimeout(30000);
const cue = page.locator('.jr-predict p');
const metric = page.locator('.jr-metric');
const stage = page.locator('.jr-stage[data-ready="true"]');
const capture = async (name) => {
  const clip = await stage.evaluate((node) => {
    const r = node.getBoundingClientRect();
    return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height };
  });
  await page.screenshot({ fullPage: true, clip, path: path + '/' + name + '.png', scale: 'css' });
};
const tap = async (b) => (mobile ? b.tap() : b.click());
const button = (name) => page.getByRole('button', { name, exact: true });
try {
  for (const s of book) {
    await page.goto(base + '/viagem/' + s.id + '/', { waitUntil: 'domcontentloaded' });
    await stage.waitFor();
    const free = stage.locator('.jr-trial button').first();
    await tap(free);
    assert.equal(await free.getAttribute('aria-pressed'), 'true', s.id);
    assert.equal(await stage.locator('.jr-trial button svg').count(), 0, s.id);
    await tap(stage.getByRole('button', { name: 'Reiniciar', exact: true }));
    await tap(page.locator('.jr-predict summary'));
    for (const right of [true, false]) {
      const answer = right ? s.yes : s.no;
      await tap(button(answer));
      await tap(button('Aumentar zoom'));
      assert((await cue.textContent()).includes('Para conferir'), s.id);
      await tap(button('Diminuir zoom'));
      if (s.id === 'endereco' && right) {
        assert((await metric.innerText()).includes('Gota'));
        await stage.locator('.jr-knob select').selectOption('3');
        await tap(button('Avançar'));
        assert((await metric.innerText()).includes('Terra'));
        assert((await cue.textContent()).includes('Para conferir'));
        await page.reload();
        await stage.waitFor();
        assert.equal(await button(s.yes).getAttribute('aria-pressed'), 'true');
        assert((await cue.innerText()).includes('Para conferir'));
        assert((await metric.innerText()).includes('Terra'));
        await stage.locator('.jr-knob select').selectOption('6');
        await page.waitForFunction(() => document.querySelector('.jr-trial button svg') !== null);
        if (process.env.SAVE_TRIALS) await capture('endereco-0');
      } else {
        const visits = right ? [...observations[s.id]] : [...observations[s.id]].reverse();
        for (const [j, visit] of visits.entries()) {
          await tap(stage.locator('.jr-trial').getByRole('button', { name: visit.label, exact: true }));
          await page.waitForFunction(
            (n) => document.querySelectorAll('.jr-trial button svg').length === n,
            j + 1,
          );
          if (j + 1 < visits.length) assert((await cue.textContent()).includes('Para conferir'), s.id);
          if (right && process.env.SAVE_TRIALS) await capture(s.id + '-' + j);
        }
      }
      const result = await cue.innerText();
      assert(
        result.startsWith(right ? 'Sua previsão coincide' : 'Compare sua previsão'),
        s.id + ' ' + result,
      );
      assert(result.includes(s.reason), s.id);
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        s.id + ' largura',
      );
    }
    if (s.id === 'vida' || s.id === 'hubble') {
      await tap(button('Entender a experiência'));
      await page.reload();
      await stage.waitFor();
      assert((await cue.innerText()).includes(s.reason));
      assert(await page.locator('.jr-story').isVisible());
    }
    console.log(s.id, 'ok');
  }
  assert.deepEqual(issues, []);
  console.log('36 estações · 72 respostas verificadas · ' + browser.version());
} finally {
  await browser.close();
}
