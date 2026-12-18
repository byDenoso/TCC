import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { chromium, webkit } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const base = process.env.BASE_URL || 'http://127.0.0.1:4173';
const mode = process.argv[2] || 'desktop',
  mobile = mode !== 'desktop',
  path = process.env.JOURNEY_REPORT || 'test-results/film';
mkdirSync(path, { recursive: true });
const browser =
  mode === 'webkit'
    ? await webkit.launch({ executablePath: webkit.executablePath() })
    : await chromium.launch({
        executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
        args: process.env.COSMOS_BROWSER_ARGS
          ? JSON.parse(readFileSync(process.env.COSMOS_BROWSER_ARGS, 'utf8'))
          : [],
      });
const ctx = await browser.newContext({
  viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
  deviceScaleFactor: mobile ? 2 : 1,
  isMobile: mobile,
  hasTouch: mobile,
});
const page = await ctx.newPage();
page.setDefaultTimeout(10000);
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('response', (r) => {
  if (r.status() >= 400) errors.push([r.url(), r.status()]);
});
try {
  await page.goto(base + '/', { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
  await page.evaluate(() => document.fonts.ready);
  // The initial headline and Saturn control must both work without motion.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const tilt = page.locator('.gx-hero .cosmos-sky__instrument input');
  const shape = page.locator('.gx-hero .cosmos-sky__instrument label ellipse');
  const atRest = await shape.getAttribute('ry');
  await tilt.press('ArrowRight');
  assert.equal(await tilt.inputValue(), '28');
  assert.notEqual(await shape.getAttribute('ry'), atRest);
  await tilt.press('ArrowLeft');
  assert.equal(await tilt.inputValue(), '24');
  assert.equal(await shape.getAttribute('ry'), atRest);
  assert.equal(await page.locator('.film-start').evaluate((el) => getComputedStyle(el).animationName), 'none');
  assert.equal(await page.locator('.film-landmarks i').count(), 10);
  assert.equal(await page.locator('.film-landmarks').getAttribute('aria-hidden'), 'true');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
  const planet = await page.locator('.gx-hero .cosmos-sky__world').boundingBox();
  assert.ok(planet && planet.x >= -1 && planet.x + planet.width <= page.viewportSize().width + 1);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('.film-primary').click();
  await page.waitForSelector('.film[data-in-view] .film-screen[data-scene="capitulo-1"]');
  await page.locator('.film-keys button[aria-label="Reproduzir viagem"]').click();
  const before = await page.evaluate(() => scrollY);
  await page.waitForFunction((y) => scrollY > y + 8, before);
  await page.locator('.film-speed').click();
  assert.equal(await page.locator('.film-speed').innerText(), '1,5×');
  await page.locator('.film-keys button[aria-label="Pausar viagem"]').click();
  const after = await page.evaluate(() => scrollY);
  await page.waitForTimeout(160);
  assert.equal(await page.evaluate(() => scrollY), after);
  await page.locator('.film-contents').click();
  assert.equal(await page.locator('.film-menu a').count(), 128);
  await page.locator('.film-menu details:last-of-type summary').click();
  await page.locator('.film-menu a[href="#aula-118"]').click();
  await page.waitForSelector('.film-screen[data-shot=graph]');
  assert.equal(await page.locator('.film-count').innerText(), 'Aula 118 / 118');
  await page.locator('.film-contents').click();
  await page.waitForFunction(() => {
    const menu = document.querySelector('.film-menu[open]');
    const row = menu?.querySelector('a[aria-current="step"]')?.getBoundingClientRect();
    return row && row.top >= menu.querySelector('header').getBoundingClientRect().bottom &&
      row.bottom <= menu.getBoundingClientRect().bottom;
  });
  await page.keyboard.press('Escape');
  // A tap on play near the end should reach the epilogue, even without another scroll.
  await page.locator('#aula-118').evaluate((el) => {
    const h = document.querySelector('.film-screen').offsetHeight;
    scrollTo({
      top: scrollY + el.getBoundingClientRect().bottom - h * (innerWidth <= 760 ? 0.675 : 0.49) - 10,
      behavior: 'instant',
    });
  });
  await page.locator('.film-keys [aria-label="Reproduzir viagem"]').click();
  await page.waitForFunction(
    () =>
      location.hash === '#fim-da-viagem' &&
      document.getElementById('fim-da-viagem').getBoundingClientRect().top < innerHeight * 0.25,
  );
  await page.waitForFunction(
    () => document.getElementById('fim-da-viagem').getBoundingClientRect().top < innerHeight * 0.1,
  );
  await page.evaluate(() => (location.hash = 'aula-118'));
  await page.waitForSelector('.film[data-in-view]');
  await page.locator('.film-scrub').press('Home');
  await page.waitForSelector('.film-screen[data-scene="capitulo-1"]');
  const cuts = await page.evaluate(
    () => JSON.parse(document.querySelector('#__NEXT_DATA__').textContent).props.pageProps.cuts,
  );
  assert.equal(cuts.length, 128);
  const go = async (c, p) => {
    const id = c.n ? 'aula-' + c.n : 'capitulo-' + c.ch;
    await page.locator('#' + id).evaluate((el, p) => {
      const h = document.querySelector('.film-screen').offsetHeight;
      window.scrollTo({
        top:
          scrollY +
          el.getBoundingClientRect().top +
          p * el.offsetHeight -
          h * (innerWidth <= 760 ? 0.675 : 0.49),
        behavior: 'instant',
      });
    }, p);
    await page.waitForFunction((id) => document.querySelector('.film-screen').dataset.scene === id, c.id);
  };
  const list = [];
  for (const cut of cuts) {
    await go(cut, 0.25);
    if (!cut.n)
      await page.waitForFunction(() => {
        const img = document.querySelector('.film-plate img');
        return (
          document.querySelector('.film-earth').style.opacity === '1' ||
          (img?.naturalWidth && document.querySelector('.film-plate').style.opacity === '1')
        );
      });
    const inspect = () =>
      page.evaluate(() => {
        const screen = document.querySelector('.film-screen'),
          label = screen.querySelector('.film-sight').getAttribute('aria-label');
        const cv = screen.querySelector('.film-sight canvas:not([hidden])'),
          reading = screen.querySelector('.film-measure').textContent;
        if (document.documentElement.scrollWidth > innerWidth + 1)
          throw Error('Largura · ' + screen.dataset.scene);
        if (!cv) return { label, reading };
        const mini = document.createElement('canvas');
        mini.width = 96;
        mini.height = 60;
        const g = mini.getContext('2d');
        g.drawImage(cv, 0, 0, 96, 60);
        let lit = 0,
          hash = 1;
        const px = g.getImageData(0, 0, 96, 60).data;
        for (let j = 3; j < px.length; j += 4) {
          if (px[j] > 6) lit++;
          hash = (hash * 31 + px[j] + px[j - 2]) | 0;
        }
        return { label, reading, lit, hash };
      });
    const a = await inspect();
    if (cut.n) {
      await go(cut, 0.76);
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const b = await inspect();
      assert.ok(b.lit > 4, cut.id + ' sem quadro ' + JSON.stringify(b));
      assert.doesNotMatch(b.label, /NaN|undefined|Infinity/);
      list.push({ id: cut.id, lit: b.lit, changed: a.hash !== b.hash, label: b.label });
    } else assert.equal(a.reading, '', cut.id);
  }
  assert.equal(list.length, 118);
  assert.deepEqual(
    list.filter((a) => !a.changed).map((a) => a.id),
    [],
  );
  assert.equal(await page.locator('.film-save:disabled').count(), 0);
  await go(cuts[1], 0.25);
  await page.waitForTimeout(580);
  await page.locator('#aula-1 .film-choices button').first().click();
  await page.waitForSelector('#aula-1 .film-choices button[aria-pressed=true]');
  await go(cuts[1], 0.75);
  for (const c of [cuts[1], cuts[2]]) {
    await go(c, 0.745);
    const root = page.locator('#aula-' + c.n + ' details');
    await root.locator('summary').click();
    const slider = root.locator('input');
    await slider.press('Home');
    await page.waitForFunction(
      (id) =>
        document
          .querySelector('#aula-' + id + ' details input')
          ?.getAttribute('aria-valuetext')
          ?.includes(id === 1 ? 'Gota' : 'Tempo (s): 0 · Posição no chão (m): 0'),
      c.n,
    );
    const value = await slider.getAttribute('aria-valuetext');
    await slider.press('End');
    await page.waitForFunction(
      ([id, v]) =>
        document.querySelector('#aula-' + id + ' details input').getAttribute('aria-valuetext') !== v,
      [c.n, value],
    );
    if (c.n === 2) assert.match(await slider.getAttribute('aria-valuetext'), /Tempo \(s\): 3 · Posição no chão \(m\): 6$/);
    assert.ok((await root.locator('a').getAttribute('href')).startsWith('https://'));
    await root.locator('summary').click();
  }
  await go(cuts[1], 0.77);
  await page.locator('#aula-1 .film-save').click();
  await page.waitForSelector('#aula-1 .film-save:disabled');
  assert.equal(await page.locator('.film-save:disabled').count(), 1);
  await go(cuts[44], 0.28);
  await page.waitForTimeout(640);
  const saved = await page.evaluate(() => localStorage.getItem('cosmos:cinema:1'));
  assert.equal(JSON.parse(saved)[0], cuts[44].id);
  await page.goto(base + '/');
  await page.waitForSelector('.film-primary[href="#retomar-filme"]');
  await page.locator('.film-primary').click();
  await page.waitForFunction((id) => document.querySelector('.film-screen').dataset.scene === id, cuts[44].id);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => { location.hash = 'aula-2'; });
  await page.waitForSelector('.film-screen[data-scene="escolha-do-referencial"]');
  await page.locator('.film-keys button[aria-label="Próxima"]').click();
  await page.waitForSelector('.film-screen[data-scene="inclinacao-posicao-tempo"]');
  await page.waitForFunction(
    () => JSON.parse(localStorage.getItem('cosmos:cinema:1') || '[]')[0] === 'inclinacao-posicao-tempo',
  );
  await page.reload();
  await page.waitForSelector('.film-screen[data-scene="inclinacao-posicao-tempo"]');
  assert.equal(await page.locator('.film-count').innerText(), 'Aula 3 / 118');
  await page.locator('.film-contents').click();
  const violations = await new AxeBuilder({ page })
    .include('.film-menu')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const issues = violations.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]);
  await page.keyboard.press('Escape');
  assert.deepEqual(issues, []);
  assert.deepEqual(errors, []);
  const result = {
    mode,
    lessons: list.length,
    framesChanged: list.filter((a) => a.changed).length,
    chapters: cuts.length - list.length,
    issues,
    errors,
  };
  writeFileSync(path + '/film-' + mode + '.json', JSON.stringify({ ...result, list }, null, 2));
  console.log(JSON.stringify(result));
} finally {
  await browser.close();
}
