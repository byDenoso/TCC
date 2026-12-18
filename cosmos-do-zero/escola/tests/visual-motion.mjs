// Run alongside tests/film.mjs against the static export.
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
const base = process.env.BASE_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: process.env.COSMOS_BROWSER_ARGS ? JSON.parse(readFileSync(process.env.COSMOS_BROWSER_ARGS, 'utf8')) : [],
});
const issues = [];
try {
  for (const [width, height] of [[1886,970],[1363,936],[1024,768],[768,1024],[390,844],[320,680]]) {
    const page = await browser.newPage({
      viewport: { width, height }, colorScheme: 'light',
      reducedMotion: width === 1363 ? 'no-preference' : 'reduce',
      isMobile: width <= 500, hasTouch: width <= 500,
    });
    page.setDefaultTimeout(8000);
    page.on('pageerror', e => issues.push(e.message));
    await page.goto(base + '/');
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
    await page.evaluate(() => document.fonts.ready);
    const theme = page.getByRole('combobox', {name:'Tema', exact:true});
    if (!(await theme.count())) issues.push('Seletor de tema ausente ' + width);
    else {
      assert.equal(await theme.inputValue(), 'system');
      const scheme = () => page.locator('html').getAttribute('data-theme');
      assert.equal(await scheme(), 'light');
      await theme.focus();
      await theme.press('End');
      assert.equal(await scheme(), 'dark');
      await page.reload();
      await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
      assert.equal(await scheme(), 'dark');
      assert.equal(await theme.inputValue(), 'dark');
      await theme.selectOption('system');
      await page.emulateMedia({colorScheme:'dark'});
      await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
      await page.emulateMedia({colorScheme:'light'});
      await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    }
    await page.locator('.film-primary').click();
    await page.waitForSelector('.film-screen[data-scene="capitulo-1"]');
    const box = await page.locator('.film-controls').boundingBox();
    const text = await page.locator('.film-title > div').first().boundingBox();
    if (width >= 1024 && text.x + text.width > box.x) issues.push('Barra atravessa a coluna de leitura ' + width);
    if (box.x + box.width > width + 1 || box.y + box.height > height + 1) issues.push('Barra cortada ' + width);
    await page.locator('.film-scrub').press('ArrowRight');
    await page.waitForSelector('.film-screen[data-scene="viagem-endereco"]');
    if (width === 1886 || width === 390) {
      for (const [n, value, reading] of [[8,250,'871,04'],[14,30,'1,12551'],[20,1000,'Luz no vácuo'],[34,750,'Maré']]) {
        await page.evaluate(k => { location.hash = 'aula-' + k; }, n);
        await page.waitForFunction(k => document.querySelector('.film-count').textContent === 'Aula ' + k + ' / 118', n);
        const detail = page.locator('#aula-' + n + ' .film-details');
        await detail.evaluate(d => { d.open = true; d.scrollIntoView({block:'center',behavior:'instant'}); });
        const slider = detail.locator('input');
        await slider.evaluate((el, x) => {
          el.value = String(x);
          el.dispatchEvent(new Event('input', {bubbles:true}));
        }, value);
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
        await page.waitForFunction(k => document.querySelector('#aula-' + k + ' .film-details input').hasAttribute('aria-valuetext'), n);
        const text = await slider.getAttribute('aria-valuetext');
        if (!text.includes(reading)) issues.push([n,reading,text]);
      }
    }
    await page.close();
  }
  // Prove that theme bootstrapping does not depend on React's first paint.
  const bare = await browser.newPage({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await bare.addInitScript(() => { localStorage.setItem('cosmos:theme', 'light'); });
  await bare.route('**/_next/**/*.js', route => route.abort());
  await bare.goto(base + '/programa/');
  assert.equal(await bare.locator('html').getAttribute('data-theme'), 'light');
  assert.equal(await bare.locator('html').getAttribute('data-theme-mode'), 'light');
  assert.equal(await bare.locator('html').evaluate(el => getComputedStyle(el).colorScheme), 'light');
  await bare.close();

  // The image remains usable when WebGL is unavailable; do not require a
  // working GPU or localStorage to teach a chapter. System change stays live.
  const limited = await browser.newPage({ colorScheme: 'light', reducedMotion: 'reduce' });
  limited.setDefaultTimeout(10000);
  limited.on('pageerror', error => issues.push(error.message));
  await limited.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(kind, ...args) {
      return kind.includes('webgl') ? null : original.call(this, kind, ...args);
    };
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage disabled', 'SecurityError'); }
    });
  });
  await limited.goto(base + '/');
  await limited.waitForFunction(() => document.documentElement.dataset.ready === 'true');
  const choose = limited.getByRole('combobox', { name: 'Tema', exact: true });
  await choose.selectOption('dark');
  assert.equal(await limited.locator('html').getAttribute('data-theme'), 'dark');
  await choose.selectOption('system');
  assert.equal(await limited.locator('html').getAttribute('data-theme'), 'light');
  await limited.locator('.film-primary').click();
  await limited.waitForFunction(() => {
    const img = document.querySelector('.film-plate img');
    return img?.naturalWidth > 0 && img.src.endsWith('/atlas/terra.webp') &&
      +getComputedStyle(img.parentElement).opacity > .95;
  });
  await limited.evaluate(() => { location.hash = 'aula-118'; });
  await limited.waitForFunction(() => document.querySelector('.film-count').textContent.includes('118 / 118'));
  await limited.locator('.film-keys button[aria-label="Próxima"]').click();
  await limited.waitForFunction(() => location.hash === '#fim-da-viagem' &&
      getComputedStyle(document.querySelector('.film-screen')).visibility === 'hidden');
  await limited.close();
} finally { await browser.close(); }
assert.deepEqual(issues, []);
console.log('Tema, teclado, barra e controles conferidos em seis tamanhos; quatro leituras em dois; abertura sem React, sem armazenamento, sem WebGL e epílogo validados.');
