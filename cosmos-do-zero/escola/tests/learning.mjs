// Exercise the actual lesson pages, with the lightweight renderer on every device.
import { chromium, webkit } from '@playwright/test';
import { firstLook } from '../src/lib/firstLook.ts';
import { compact } from '../src/lib/school.ts';
import { readFileSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const mode = process.argv[2] || 'desktop';
const mobile = mode !== 'desktop';
const browser =
  mode === 'webkit'
    ? await webkit.launch({ executablePath: webkit.executablePath() })
    : await chromium.launch({
        executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
        args: process.env.COSMOS_BROWSER_ARGS
          ? JSON.parse(readFileSync(process.env.COSMOS_BROWSER_ARGS, 'utf8'))
          : [],
      });
const base = process.env.BASE_URL || 'http://127.0.0.1:4173';
const path = process.env.JOURNEY_REPORT || 'test-results/learning';
mkdirSync(path, { recursive: true });
const page = await browser.newPage({
  viewport: mobile ? { width: mode === 'narrow' ? 320 : 390, height: 844 } : { width: 1440, height: 940 },
  reducedMotion: 'reduce',
  isMobile: mobile,
  hasTouch: mobile,
});
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
// Keep local static runs independent of the optional public editorial feed.
// The real publishing endpoint is covered by account.mjs.
if (new URL(base).hostname === '127.0.0.1') {
  await page.route('https://cosmos-do-zero.vercel.app/api/school/?op=published', (route) =>
    route.fulfill({ json: { items: [] }, headers: { 'Access-Control-Allow-Origin': '*' } }),
  );
}
await page.addInitScript(() => {
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...args) {
    return type.startsWith('webgl') ? null : get.call(this, type, ...args);
  };
});
const tap = async (loc) => (mobile ? loc.tap() : loc.click());
const button = (name) => page.locator('#grafico').getByRole('button', { name, exact: true });
const go = async (path) => {
  const response = await page.goto(base + path, { waitUntil: 'domcontentloaded' });
  assert.equal(response.status(), 200, path);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
};
try {
  for (const [slug, g] of Object.entries(firstLook)) {
    const url = '/aulas/' + slug + '/';
    await go(url);
    assert.equal(await page.locator('article h1').textContent(), g.question, slug);
    assert.equal(await page.locator('.lesson .plot').count(), 1, slug);
    assert.equal(await page.locator('.lesson .katex:visible').count(), 0, slug);
    assert.equal(await page.locator('.first-pair-row b').last().textContent(), '?', slug);
    const output = page.locator('.plot-reader output b').first();
    assert.equal(await output.textContent(), compact(g.start), slug);
    if (['altura-pelo-angulo', 'prior-e-verossimilhanca', 'o-relogio-de-luz-do-sistema-solar'].includes(slug))
      await page.screenshot({ path: path + '/previsao-' + mode + '-' + slug + '.png' });
    await tap(button(mobile ? g.other : g.answer));
    const reply = await page.locator('.first-reply').textContent();
    assert(
      reply.startsWith(mobile ? 'Compare com sua previsão' : 'Sua previsão se confirmou') &&
        reply.includes(g.why),
      slug + ' ' + reply,
    );
    assert.equal(await output.textContent(), compact(g.end), slug);
    assert.equal(
      await page.locator('.first-pair-row b').last().textContent(),
      await page.locator('.plot-reader output b').last().textContent(),
      slug,
    );
    await tap(button('Referência'));
    assert.equal(await output.textContent(), compact(g.start), slug);
    await tap(button('Tentar de novo'));
    await tap(button('Ver sem responder'));
    assert((await page.locator('.first-reply').textContent()).startsWith('O que acontece'), slug);
    const problems = await page.evaluate(async () => {
      await document.fonts.ready;
      const issues = [];
      if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('largura');
      const ticks = Array.from(document.querySelectorAll('.plot-x-tick text'), (t) =>
        t.getBoundingClientRect(),
      );
      if (ticks.some((rect, i) => i && rect.left < ticks[i - 1].right - 1)) issues.push('eixo horizontal');
      if (
        Array.from(document.querySelectorAll('.plot-y-tick text')).some(
          (t) => t.getBoundingClientRect().left < 0,
        )
      )
        issues.push('eixo vertical');
      return issues;
    });
    if (problems.length) errors.push([slug, ...problems]);
    await tap(page.locator('.first-deeper>details:nth-child(2)>summary'));
    await tap(page.locator('.first-hint summary'));
    assert.equal(await page.locator('.first-hint p').textContent(), g.hint, slug);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), slug);
    if (slug === 'altura-pelo-angulo') {
      await page.evaluate(() => {
        location.hash = 'conceito';
      });
      await page.locator('#conceito').waitFor();
      await page.evaluate(() => {
        location.hash = 'exercicio';
      });
      await page.locator('#exercicio').waitFor();
      await tap(button('Comparar'));
      assert.equal(await output.textContent(), compact(g.end));
      const slider = page.locator('.plot-reader input');
      await slider.press('Home');
      assert.equal(await slider.inputValue(), '0');
      await slider.press('End');
      assert.equal(await slider.inputValue(), await slider.getAttribute('max'));
    }
    console.log(slug, 'ok', problems.join(', '));
  }
  assert.deepEqual(errors, []);
  console.log(Object.keys(firstLook).length, 'aulas ·', mode, browser.version());
} finally {
  await browser.close();
}
