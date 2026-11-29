import assert from 'node:assert/strict';

export async function verifyLessonScenes(browser, base) {
  const context = await browser.newContext({ viewport: { width: 780, height: 840 }, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    for (const [slug, id, labels] of [
      ['pressao-volume-temperatura', 'termo-gas', /300 K e 100 kPa.*450 K e 150 kPa/],
      ['balanco-de-calor-e-trabalho', 'termo-pistao', /250 J.*90 J.*160 J/],
    ]) {
      const response = await page.goto(base + '/aulas/' + slug + '/', { waitUntil: 'domcontentloaded' });
      assert.equal(response.status(), 200);
      const panel = page.locator('#visual[data-lesson-visual="thermo"][data-lesson-lab="' + id + '"]');
      await panel.scrollIntoViewIfNeeded();
      await panel.locator('canvas').waitFor({ timeout: 30000 });
      assert.match(await panel.innerText(), labels);
      assert.equal(await panel.getByRole('link', { name: 'Explorar o gráfico' }).getAttribute('href'), '#grafico');
    }
    await page.goto(base + '/aulas/prior-e-verossimilhanca/', { waitUntil: 'domcontentloaded' });
    const graph = page.locator('#visual[data-lesson-visual="graph"]');
    assert.equal(await graph.getByRole('img').count(), 1);
    assert.equal(await graph.locator('canvas').count(), 0);
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        if (type.startsWith('webgl')) return null;
        return get.call(this, type, ...args);
      };
    });
    await page.goto(base + '/aulas/pressao-volume-temperatura/', { waitUntil: 'domcontentloaded' });
    const fallback = page.locator('#visual[data-lesson-visual="thermo"][data-visual-mode="graph"]');
    await fallback.getByRole('img').waitFor();
    assert.equal(await fallback.locator('canvas').count(), 0);
    assert.match(await fallback.innerText(), /Gás ideal com massa e volume fixos/);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}
