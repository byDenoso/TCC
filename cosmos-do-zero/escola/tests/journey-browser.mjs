import { chromium, webkit } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { book } from '../src/journey/book.ts';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const base = process.env.BASE_URL || 'http://127.0.0.1:4173';
const path = process.env.JOURNEY_REPORT || 'test-results/journey';
mkdirSync(path, { recursive: true });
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
const context = await browser.newContext({
  viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
  reducedMotion: 'reduce',
  isMobile: mobile,
  hasTouch: mobile,
  deviceScaleFactor: mobile ? 2 : 1,
});
const page = await context.newPage();
page.setDefaultTimeout(30000);
const errors = [],
  results = [];
page.on('pageerror', (e) => errors.push([page.url(), e.message]));
page.on('response', (r) => {
  if (r.status() >= 400) errors.push([r.url(), r.status()]);
});
const go = async (url) => {
  const r = await page.goto(base + url, { waitUntil: 'domcontentloaded' });
  assert([200, 304].includes(r.status()), url);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
};
const setRange = async (el, v) =>
  el.evaluate((e, n) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, String(n));
    e.dispatchEvent(new Event('input', { bubbles: true }));
  }, v);
const widthOk = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const getButton = (name) => page.getByRole('button', { name, exact: true });
try {
  console.log(mode, browser.version());
  await go('/');
  await page.locator('.jr-invite .jr-action').click();
  await page.locator('.jr-stage[data-ready=true]').waitFor();
  await go('/mapa/');
  assert.equal(await page.locator('.jr-list details').count(), 10);
  if (mode !== 'webkit' && !process.env.QUICK) {
    const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    if (audit.violations.length)
      errors.push(['mapa', audit.violations.map((v) => [v.id, v.impact, v.nodes.map((n) => n.target)])]);
    console.log('axe mapa', audit.violations.length);
  }
  for (let i = 1; i <= 10; i++) {
    const a = page.locator('.jr-orbits a').nth(i - 1);
    await a.click();
    const first = book.find((s) => s.ch === i);
    await page.waitForFunction(
      (id) => document.querySelector('.jr-route>a').pathname === '/viagem/' + id + '/',
      first.id,
    );
  }
  for (const [i, s] of book.entries()) {
    await go('/viagem/' + s.id + '/');
    const stage = page.locator('.jr-stage[data-ready=true]'),
      canvas = stage.locator('canvas').first();
    await stage.waitFor();
    const time = stage.locator('input[aria-label="Linha do tempo"]');
    const status = stage.locator('.jr-metric');
    await stage.evaluate((node) =>
      window.scrollTo({ top: node.getBoundingClientRect().top + scrollY - 88, behavior: 'instant' }),
    );
    const frameSignature = () =>
      canvas.evaluate((cv) => {
        const sample = document.createElement('canvas');
        sample.width = 120;
        sample.height = 74;
        const ctx = sample.getContext('2d');
        ctx.drawImage(cv, 0, 0, 120, 74);
        return sample.toDataURL();
      });
    const resultsAtStart = await status.innerText();
    await page.waitForTimeout(90);
    if (mode !== 'webkit') {
      const box = await stage.evaluate((e) => {
        const r = e.getBoundingClientRect();
        return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height };
      });
      await page.screenshot({
        fullPage: true,
        clip: box,
        path: path + '/' + mode + '-' + String(i + 1).padStart(2, '0') + '-' + s.id + '.png',
        scale: 'css',
      });
    }
    if (!(await widthOk())) errors.push([s.id, 'width']);
    const firstImage = await frameSignature();
    const controls = stage.locator('.jr-knob select, .jr-knob input');
    for (const el of await controls.all()) {
      const tag = await el.evaluate((e) => e.tagName);
      if (tag === 'SELECT') {
        const len = await el.locator('option').count();
        await el.selectOption({ index: len - 1 });
        await el.selectOption({ index: 1 });
      } else {
        await setRange(el, await el.getAttribute('max'));
        await setRange(el, await el.getAttribute('min'));
      }
    }
    // After decoupling the BAO scale must stay fixed. Check the earlier acoustic wave as well.
    if (s.id === 'eco') {
      await setRange(time, 0.985);
      await page.waitForTimeout(80);
      assert.equal(await frameSignature(), firstImage, 'A régua deve ficar fixa depois do desacoplamento.');
    }
    await setRange(time, s.id === 'eco' ? 0.24 : 0.985);
    await page.waitForTimeout(60);
    const updated = await status.innerText();
    if (firstImage === (await frameSignature())) errors.push([s.id, 'Imagem não reagiu às mudanças']);
    if (updated === resultsAtStart || /NaN|undefined|Infinity/.test(updated)) errors.push([s.id, updated]);
    await getButton('Fixar referência').click();
    assert.equal(await stage.locator('canvas').count(), 2);
    await getButton('Reiniciar').click();
    assert.equal(await stage.locator('canvas').count(), 1);
    await getButton('Aumentar zoom').click();
    await getButton('Diminuir zoom').click();
    await getButton('Avançar').click();
    await getButton('Retroceder').click();
    await getButton('Entender a experiência').click();
    assert((await page.locator('.jr-story').innerText()).includes(s.key.slice(0, 12)));
    let violations = [];
    if (mode !== 'webkit' && !process.env.QUICK) {
      const a = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      violations = a.violations.map((v) => [v.id, v.impact, v.nodes.map((n) => n.target).slice(0, 3)]);
      if (violations.length) errors.push([s.id, violations]);
    }
    if (mode === 'mobile') {
      await page.setViewportSize({ width: 320, height: 740 });
      if (!(await widthOk())) errors.push([s.id, 'width320']);
      await page.setViewportSize({ width: 390, height: 844 });
    }
    results.push({ id: s.id, controls: await controls.count(), violations });
    console.log('pass', s.id);
  }
  await go('/viagem/orbita/');
  await getButton('Tela cheia').click();
  await page.locator('.jr-stage[data-full=true]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('.jr-stage[data-full=false]').waitFor();
  await page.locator('.jr-predict summary').click();
  await page.locator('.jr-predict button').first().click();
  await getButton('Escape').click();
  await page.locator('.jr-predict p').waitFor();
  await getButton('Favoritar').click();
  await getButton('Abrir caderno').click();
  await page.locator('.jr-notes textarea').fill('Uma queda que acompanha a Terra.');
  await getButton('Salvar anotação').click();
  // A explicação de órbita foi aberta na primeira visita e deve permanecer aberta.
  await getButton('Recolher explicação').waitFor();
  assert(await page.locator('.jr-story').isVisible());
  await getButton('Registrar descoberta').click();
  await page.locator('.jr-conclusion a').waitFor();
  await page.reload();
  await page.locator('.jr-stage[data-ready=true]').waitFor();
  assert.equal(await page.locator('.jr-notes textarea').inputValue(), 'Uma queda que acompanha a Terra.');
  assert.equal(await page.locator('.jr-knob input').inputValue(), '11');
  await getButton('Remover dos favoritos').waitFor();
  await go('/painel/');
  await getButton('Anotações').click();
  await page.locator('.activity a[href="/viagem/orbita/"]').waitFor();
  await go('/');
  await page.locator('.jr-invite a[href="/viagem/mares/"]').waitFor();
  assert.deepEqual(errors, []);
  console.log('Percurso, previsão, tela cheia, retomada, nota, favorito e descoberta verificados.');
} finally {
  writeFileSync(
    path + '/' + mode + '.json',
    JSON.stringify({ mode, version: browser.version(), results, errors }, null, 2),
  );
  await browser.close();
}
