// Run against the local Pages export or local Next server, never production.
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:4173/');
assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname));
const target = new URL('/aulas/o-periodo-revela-a-orbita/', base).href;
const browser = await chromium.launch({
  executablePath: process.env.COSMOS_BROWSER_EXECUTABLE || undefined,
  args: process.env.COSMOS_BROWSER_ARGS ? JSON.parse(await readFile(process.env.COSMOS_BROWSER_ARGS, 'utf8')) : [],
});

async function visit(opts) {
  const page = await browser.newPage(opts);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(target, { waitUntil: 'domcontentloaded' });
  const panel = page.locator('[data-kepler]');
  assert.equal(await panel.count(), 1);
  await panel.scrollIntoViewIfNeeded();
  assert.ok(await panel.locator('figcaption').isVisible());
  assert.match(await panel.locator('figcaption').innerText(), /35,4%/);
  assert.match(await panel.locator('figcaption').innerText(), /2,83 anos terrestres/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  return { page, panel, errors };
}

async function readAt(page, t) {
  await page.locator('[data-kepler] svg').evaluate((svg, p) => {
    const rect = svg.getBoundingClientRect();
    window.scrollBy({ top: rect.top + rect.height / 2 - innerHeight * (.74 - .44 * p), behavior: 'instant' });
  }, t);
  await page.waitForFunction(progress => {
    const arc = document.querySelector('[data-arc="inner"]');
    return Math.abs(1 - Number(arc.getAttribute('stroke-dashoffset')) - progress) < .012;
  }, t, { timeout: 5000 });
  const state = await page.locator('[data-kepler]').evaluate(el =>
    ['inner','outer'].map(name => {
      const rotation = el.querySelector('[data-body="' + name + '"]').getAttribute('transform');
      return Number(rotation.slice(7, -1)) / 360;
    }));
  assert.ok(Math.abs(state[0] - t) < .012, 'inner fraction ' + state[0]);
  assert.ok(Math.abs(state[1] - state[0] / Math.sqrt(8)) < 1e-8);
  return state;
}

try {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 900 }]) {
    const { page, panel, errors } = await visit({ viewport, reducedMotion: 'no-preference' });
    await page.waitForSelector('[data-kepler-active="true"]');
    await readAt(page, 0);
    const half = await readAt(page, .5);
    await readAt(page, 1);
    const back = await readAt(page, .5);
    assert.ok(Math.abs(back[0] - half[0]) <= .01);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForSelector('[data-kepler-active]', { state: 'detached' });
    assert.equal(await panel.locator('[data-read="outer"]').innerText(), '35,4%');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.waitForSelector('[data-kepler-active="true"]');
    await readAt(page, .25);
    await page.locator('#grafico .first-skip').focus();
    await page.keyboard.press('Enter');
    assert.match(await page.locator('#grafico .first-reply').innerText(), /Mais que o dobro/);
    await page.goto(new URL('/aulas/medir-com-a-luz/', base).href);
    assert.equal(await page.locator('[data-kepler]').count(), 0);
    assert.deepEqual(errors, []);
    await page.close();
  }
  for (const mode of [{ javaScriptEnabled: false }, { reducedMotion: 'reduce' }]) {
    const { page, panel, errors } = await visit({ ...mode, viewport: { width: 320, height: 650 } });
    assert.equal(await panel.getAttribute('data-kepler-active'), null);
    assert.equal(await panel.locator('[data-read="inner"]').innerText(), '100,0%');
    assert.equal(await panel.locator('[data-read="outer"]').innerText(), '35,4%');
    assert.deepEqual(errors, []);
    await page.close();
  }
  console.log('Kepler: desktop, mobile, rewind, keyboard, reduced motion and static HTML OK');
} finally {
  await browser.close();
}
