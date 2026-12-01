import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const coverage = [
  ['/programa/', '.editorial-opening h1', 'cosmos-content-enter'],
  ['/niveis/1/', '.module h3', 'cosmos-content-enter'],
  ['/aulas/medir-com-a-luz/', '.lesson > header', 'cosmos-content-enter'],
  ['/laboratorios/ondas/', '.metric', 'cosmos-content-fade'],
  ['/explorador/', '.atlas-heading h1', 'cosmos-content-enter'],
  ['/painel/', '.lead h1', 'cosmos-content-enter'],
  ['/programa/', '.editorial-actions', 'cosmos-content-enter'],
  ['/programa/', '.foot', 'cosmos-content-enter'],
  ['/aulas/medir-com-a-luz/', '.lesson .prose > p:first-of-type', 'cosmos-content-fade'],
  ['/explorador/', '.atlas-guide-start', 'cosmos-content-enter'],
];

// Motion-only: check the HTML/SVG fallback, without requesting a GPU context.
async function withoutWebGL(context) {
  await context.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type.startsWith('webgl')) return null;
      return original.call(this, type, ...args);
    };
  });
}

export async function verifySiteMotion(browser, base) {
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'no-preference',
  });
  const results = [];
  try {
    await withoutWebGL(mobile);
    for (const [path, selector, animation] of coverage) {
      const page = await mobile.newPage();
      try {
        await page.goto(base + path, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
        const target = page.locator(selector).first();
        await target.scrollIntoViewIfNeeded();
        await page.waitForFunction(sel => document.querySelector(sel)?.dataset.cosmosEnter === 'shown', selector);
        const status = await target.evaluate(el => {
          const style = getComputedStyle(el);
          return { name: style.animationName, duration: parseFloat(style.animationDuration),
            iteration: style.animationIterationCount, visibility: style.visibility,
            opacity: +style.opacity };
        });
        assert.equal(status.name, animation, path);
        assert(status.duration > 0 && status.duration <= .38, path + ' duration');
        assert.equal(status.iteration, '1', path);
        assert.equal(status.visibility, 'visible', path);
        assert(status.opacity >= .88, path + ' must stay readable');
        await target.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished.catch(() => {}))));
        assert.equal(await target.evaluate(el => +getComputedStyle(el).opacity), 1, path + ' settled');
        results.push({ path, selector, ...status });
        if (path === '/programa/') {
          await page.evaluate(sel => {
            const el = document.querySelector(sel);
            window.cosmosTestStarts = 0;
            el.addEventListener('animationstart', () => window.cosmosTestStarts++);
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
          }, selector);
          await target.scrollIntoViewIfNeeded();
          await page.waitForTimeout(200);
          assert.equal(await page.evaluate(() => window.cosmosTestStarts), 0, 'No entrance on repeated scroll');
          // Deterministic check of the visibility event contract (not a physical-device power test).
          await page.evaluate(() => {
            Object.defineProperty(document, 'hidden', { configurable: true, value: true });
            document.dispatchEvent(new Event('visibilitychange'));
          });
          assert.equal(await page.locator('html').getAttribute('data-cosmos-motion-paused'), 'true');
          assert.equal(await target.evaluate(el => getComputedStyle(el).animationPlayState), 'paused');
          await page.evaluate(() => {
            Object.defineProperty(document, 'hidden', { configurable: true, value: false });
            document.dispatchEvent(new Event('visibilitychange'));
            delete document.hidden;
          });
          assert.equal(await page.locator('html').getAttribute('data-cosmos-motion-paused'), null);
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
          await page.getByRole('button', { name: 'Abrir menu' }).click();
          assert.equal(await page.locator('#mobile-menu').evaluate(el => getComputedStyle(el).animationName), 'cosmos-menu-enter');
          await page.getByRole('button', { name: 'Fechar menu' }).click();

        }
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.waitForFunction(() => !document.querySelector('[data-cosmos-enter], [data-cosmos-spotlight]'));
        assert.equal(await target.evaluate(el => getComputedStyle(el).animationName), 'none');
        assert.equal(await target.evaluate(el => getComputedStyle(el).opacity), '1');
      } finally { await page.close(); }
    }
  } finally { await mobile.close(); }

  const graphics = await browser.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true, reducedMotion: 'no-preference'});
  try {
    await withoutWebGL(graphics);
    const page = await graphics.newPage();
    await page.goto(base + '/aulas/medir-com-a-luz/', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
    const chart = page.locator('#grafico .plot:not([data-selection])').first();
    const line = chart.locator('.plotline');
    const coordinates = await line.getAttribute('d');
    await chart.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('#grafico .plot')?.dataset.cosmosEnter === 'shown');
    assert.equal(await line.evaluate(el => getComputedStyle(el).animationName), 'cosmos-curve-ink');
    assert.equal(await line.getAttribute('pathLength'), '1');
    await line.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished.catch(() => {}))));
    assert.equal(await line.getAttribute('d'), coordinates, 'Curve animation cannot change scientific data');
    assert.equal(await line.evaluate(el => getComputedStyle(el).strokeDasharray), 'none', 'Final curve keeps its solid stroke');
    await page.goto(base + '/explorador/', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
    await page.getByRole('button', { name: 'Iniciar viagem guiada' }).click();
    const guide = page.locator('.atlas-guide');
    await guide.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('.atlas-guide')?.dataset.cosmosEnter === 'shown');
    assert.equal(await guide.evaluate(el => getComputedStyle(el).animationName), 'cosmos-content-enter', 'Dynamically mounted guide animates');
    await page.getByRole('button', { name: 'Próxima parada' }).click();
    await guide.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('.atlas-guide')?.dataset.cosmosEnter === 'shown');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(() => !document.querySelector('[data-cosmos-enter]'));
    assert.equal(await guide.evaluate(el => getComputedStyle(el).animationName), 'none');
  } finally { await graphics.close(); }

  // Native disclosure and keyboard graph controls are still useful without scripted motion.
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 850 }, reducedMotion: 'no-preference' });
  try {
    await withoutWebGL(desktop);
    const page = await desktop.newPage();
    await page.goto(base + '/aulas/medir-com-a-luz/', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
    const reader = page.locator('#grafico .plot-reader input').first();
    const cursor = page.locator('#grafico .plot .cursorpoint').first();
    const before = await cursor.evaluate(el => [el.getAttribute('cx'), el.getAttribute('cy')]);
    await reader.focus();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#grafico .plot .cursorpoint')).transform !== 'none');
    assert.deepEqual(await cursor.evaluate(el => [el.getAttribute('cx'), el.getAttribute('cy')]), before, 'Focus must not change numeric data');
  } finally { await desktop.close(); }

  const staticContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, javaScriptEnabled: false });
  try {
    const page = await staticContext.newPage();
    await page.goto(base + '/programa/', { waitUntil: 'domcontentloaded' });
    assert.equal(await page.locator('.editorial-opening h1').evaluate(el => getComputedStyle(el).opacity), '1');
    await page.getByRole('button', { name: 'Abrir menu' }).click();
    assert(await page.locator('#mobile-menu').isVisible());
    assert(await page.locator('#mobile-menu').getByRole('link', { name: 'Trilhas' }).isVisible());
    assert.equal(await page.locator('[data-cosmos-enter]').count(), 0);
  } finally { await staticContext.close(); }
  console.log(JSON.stringify({ tested: results.length, coverage: results, reduced: true, staticMenu: true, graphFocus: true }));
  return results;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE,
    args: ['--disable-dev-shm-usage', '--disable-gpu'],
  });
  try { await verifySiteMotion(browser, process.env.BASE_URL || 'http://127.0.0.1:4175'); }
  finally { await browser.close(); }
}
