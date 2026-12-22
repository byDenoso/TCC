import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const dest = process.env.OUT || 'test-results/viagem';
mkdirSync(dest, { recursive: true });
const url = process.argv[2]
  ? pathToFileURL(process.argv[2]).href
  : process.env.BASE_URL || 'http://127.0.0.1:4196/';
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: ['--disable-gpu', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
});
const p = await b.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
});
p.setDefaultTimeout(12000);
const errors = [];
p.on('pageerror', (e) => errors.push(e.message.slice(0, 155)));
p.on('request', (r) => {
  if (url.startsWith('file:') && r.url().startsWith('http')) errors.push(r.url());
});
p.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.url());
});
const shot = async (f) => {
  await p.waitForTimeout(280);
  await p.screenshot({ path: dest + '/' + f + '.jpg', quality: 91 });
};
const row = (n) => p.locator('#aula-' + n);
const go = async (n) => {
  await row(n).evaluate((e) => e.scrollIntoView());
  await p.waitForTimeout(180);
};
const hit = async (n, selector) => row(n).locator(selector).first().click();
const overflow = [];
try {
  await p.goto(url);
  await p.waitForFunction(() => document.documentElement.dataset.ready === 'true');
  assert.equal(await p.locator('article').count(), 118);
  console.log('Alterar infravermelho e som');
  await p.locator('.scope-caption button').last().click();
  assert.match(await p.locator('.oculus').evaluate((e) => e.style.backgroundImage), /blob:|orion-visivel/);
  await p.locator('.sound').click();
  await p.waitForSelector('.sound[aria-pressed=true]');
  await p.locator('.sound').click();
  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [768, 1024],
    [1440, 900],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height });
    await shot('inicio-' + width);
    const result = await p.evaluate(() =>
      [...document.querySelectorAll('article')]
        .filter((a) => a.scrollWidth > a.clientWidth + 2)
        .map((a) => a.id),
    );
    console.log(width, result.length, result.slice(0, 3));
    if (result.length) overflow.push([width, result]);
    assert(await p.locator('.finder').isVisible());
  }
  for (let i = 1; i <= 7; i++) {
    await p.evaluate((i) => {
      const e = document.querySelector('.ex-flight');
      scrollTo(0, ((e.offsetHeight - e.firstElementChild.offsetHeight) * i) / 7.24);
    }, i);
    await p.waitForSelector('[data-stop="' + i + '"]:not([inert])');
    await shot('escala-' + i);
  }
  await p.locator('#atalhos').evaluate((e) => e.scrollIntoView());
  await shot('atalhos');
  await go(1);
  await hit(1, '[data-position="64"]');
  await row(1).locator('.optics[data-drawn="64"]').waitFor();
  await p.locator('#city').fill('Barra Mansa');
  const download = p.waitForEvent('download');
  await hit(1, '[aria-label="Baixar cartão vertical"]');
  await (await download).saveAs(dest + '/Cartao.png');
  console.log('Cartão e personalização ok');
  await hit(1, '.pocket button');
  await p.locator('nav summary').click();
  await p.locator('.tabs button').last().click();
  await p.locator('.catalog a[href="#aula-1"]').click();
  assert.equal(await row(1).locator('.pocket button').first().getAttribute('aria-pressed'), 'true');
  console.log('Salvas ok');
  await go(2);
  await hit(2, '[data-position="100"]');
  await row(2).locator('figcaption .reached').waitFor();
  await hit(2, '.guess button');
  assert.match(await row(2).locator('.guess [role=status]').innerText(), /pista/);
  await row(2).locator('.guess button').last().click();
  assert.match(await row(2).locator('.guess [role=status]').innerText(), /Isso/);
  console.log('Palpites', await p.locator('.guess').count());
  await go(6);
  await hit(6, '.adjust');
  await row(6).locator('input').press('Home');
  assert.equal(await row(6).locator('input').inputValue(), '0');
  await hit(6, '.adjust');
  await hit(6, '[data-position="35"]');
  await shot('torre');
  await go(26);
  await hit(26, '[data-position="100"]');
  await row(26).locator('.optics[data-fly="1"]').waitFor();
  await shot('orbita');
  await go(37);
  await hit(37, '[data-position="100"]');
  await row(37).locator('.optics[data-drawn="100"]').waitFor();
  await shot('anel');
  for (const n of [37, 50, 53, 58, 81, 89, 103, 108, 111]) {
    await go(n);
    await hit(n, '.observation');
    const photo = p.locator('dialog[open] .evidence-photo');
    await photo.locator('img').evaluate((img) => img.decode());
    await photo.click();
    assert.equal(await photo.getAttribute('aria-pressed'), 'true');
    if (n === 37 || n === 50) await shot('observacao-' + n);
    await p.keyboard.press('Escape');
  }
  console.log('Nove observações vistas e ampliadas');
  await go(50);
  await hit(50, '.ex-switch');
  const disc = row(50).locator('canvas');
  await disc.waitFor();
  await p.waitForFunction(() => document.querySelector('#aula-50 canvas')?.style.opacity === '1');
  const before = await disc.screenshot();
  await row(50).locator('input').first().press('End');
  await row(50).locator('input').last().press('End');
  await p.waitForTimeout(500);
  assert(!before.equals(await disc.screenshot()));
  await hit(50, '.larger-disc');
  await p.keyboard.press('Escape');
  await hit(50, '.ex-switch');
  for (const n of [51, 53, 65, 117, 118]) {
    await go(n);
    await hit(n, '.vary');
    await row(n).locator('canvas[data-drawn]').waitFor();
    assert((await row(n).locator('.outcome').innerText()).length > 8);
    await shot('variante-' + n);
  }
  console.log('Disco e controles adicionais ok');
  await go(117);
  await p.locator('.detective').evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await p.locator('.contrast').click();
  await p.locator('.contrast').click();
  await shot('tess');
  for (const i of [2, 1, 3]) {
    await p.locator('.lightbox button').nth(i).click();
    await p.locator('.again').waitFor();
    if (i === 3) await shot('tess-fim');
    await p.locator('.again').click();
  }
  console.log('Três trânsitos TESS ok');
  await p.goto(url + '?cena=100#aula-37');
  await p.waitForSelector('#aula-37 canvas[data-drawn="100"]');
  console.log('Link de cena ok');
  console.log('Erros', errors.slice(0, 5));
  assert.deepEqual(errors, []);
  assert.deepEqual(overflow, []);
} finally {
  await b.close();
}
