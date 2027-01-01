import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// BASE_URL=http://127.0.0.1:4173 node tests/retomada-cenas.mjs
const root = (process.env.BASE_URL || 'http://127.0.0.1:4173').replace(/\/$/, '');
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: ['--no-zygote', '--disable-dev-shm-usage'],
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const at = async (n) => {
    await page.evaluate((n) => { location.hash = 'aula-' + n; }, n);
    const article = page.locator('#aula-' + n);
    await article.locator('.ex-window').waitFor();
    return article;
  };
  const move = async (n, value) => {
    await page.locator('#mover-' + n).evaluate((bar, value) => {
      bar.value = String(value);
      bar.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
    await page.locator('#aula-' + n + ' canvas[data-drawn="' + value + '"]').waitFor({ state: 'attached' });
  };
  await page.goto(root + '/#aula-51');
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
  assert.equal(await page.locator('[data-lesson]').count(), 118);
  assert.equal(await page.locator('.story-list button').count(), 5);
  const gps = await at(51);
  for (const [mode, value] of [['yes', 37], ['no', 63], ['yes', 12]]) {
    if ((await gps.locator('.ex-window').getAttribute('data-variant')) !== mode)
      await gps.locator('.vary').tap();
    await move(51, value);
    // Recarregar antes do debounce força a gravação pendente em pagehide.
    await page.reload();
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
    await gps.locator('canvas[data-drawn="' + value + '"][data-variant="' + mode + '"]').waitFor();
    assert.equal(await gps.locator('.vary').innerText(), mode === 'yes' ? 'Comparar os relógios' : 'Ver erro no mapa');
  }
  const pump = await at(45);
  await pump.locator('.vary').tap();
  await move(45, 100);
  assert.match(await pump.locator('figcaption .readout').innerText(), /aquece menos/);
  await pump.locator('.vary').tap();
  await move(45, 100);
  assert.match(await pump.locator('figcaption .readout').innerText(), /depressa/);
  const scale = await at(105);
  await scale.getByRole('button', { name: 'Só a mala' }).tap();
  assert.match(await scale.locator('figcaption .readout').innerText(), /ponha o livro/);
  await scale.locator('.vary').tap();
  await move(105, 100);
  assert.equal(await scale.locator('.takes').isVisible(), false);
  assert.match(await scale.locator('figcaption .readout').innerText(), /uma só pesagem/);
  await scale.locator('.vary').tap();
  assert.equal(await scale.locator('.takes').isVisible(), true);
  assert.match(await scale.locator('figcaption .readout').innerText(), /diferença/);
  await scale.locator('.vary').tap();
  await scale.locator('.reset-lab').tap();
  assert.equal(await scale.locator('.takes').isVisible(), true);
  const eclipse = await at(75);
  await eclipse.locator('.next-discovery').tap();
  await page.waitForFunction(() => location.hash === '#aula-117' && !!document.querySelector('.transit-cut'));
  await page.evaluate(() => {
    for (let i = 0; i < 5; i++) dispatchEvent(new Event('cosmos:passagem'));
  });
  await page.waitForFunction(() => !!document.querySelector('.transit-cut'));
  assert.equal(await page.locator('.transit-cut').count(), 1);
  await page.locator('#aula-117 .ex-window').dispatchEvent('pointerdown');
  assert.equal(await page.locator('.transit-cut').count(), 0);
  await at(11);
  await page.waitForFunction(() => !!document.querySelector('#aula-11 video')?.src);
  await at(118);
  await page.waitForFunction(() => !document.querySelector('.ex-window video[src]'));
  assert.deepEqual(errors, []);
  console.log('GPS: três retomadas; ar, pesagem, trânsito e liberação de vídeo: OK');
} finally {
  await browser.close();
}
