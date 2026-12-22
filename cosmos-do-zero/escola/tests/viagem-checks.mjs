import assert from 'node:assert/strict';
import { journey as catalog } from '../src/components/museu/catalog.ts';

/** Static discovery and navigation between the museum stations and their school lessons. */
export async function verifyViagem(browser, base) {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 740 },
    reducedMotion: 'reduce',
  });
  try {
    const page = await context.newPage();
    await page.goto(base + '/programa/');
    const stations = page.locator('.school-catalog li');
    assert.equal(await stations.count(), catalog.length);
    assert.equal(await page.locator('.viagem-palco').count(), 0);
    for (const [index, chapter] of catalog.entries()) {
      const row = stations.nth(index);
      assert.equal(await row.getAttribute('data-station'), chapter.anchor);
      assert.equal(await row.locator('h2').innerText(), chapter.name[0]);
      assert.equal(await row.locator('.school-station-title span').innerText(), chapter.measure[0]);
      assert.equal(await row.locator('.school-stop-link').getAttribute('href'), '/#' + chapter.anchor);
      assert.equal(await row.locator('.school-station-title small').innerText(), chapter.subject[0]);
      assert.equal(await row.locator('.school-station-title p').innerText(), chapter.comparison[0]);
      const path = '/aulas/' + chapter.lesson + '/';
      assert.equal(await row.locator('.school-lesson').getAttribute('href'), path);
      const lesson = await context.newPage();
      try {
        assert.equal((await lesson.goto(base + path)).status(), 200);
        assert.equal(await lesson.locator('.school-museum-return').getAttribute('href'), '/#' + chapter.anchor);
      } finally { await lesson.close(); }
    }
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    // Sem JavaScript, a barra do celular continua levando aos outros lugares.
    await page.locator('.nx-tabs').getByRole('link', { name: 'Experimentos' }).click();
    assert.equal(new URL(page.url()).pathname, '/laboratorios/');
  } finally { await context.close(); }
}
