import assert from 'node:assert/strict';
import { journey } from '../src/components/museu/catalog.ts';

/** Mobile reflow and touch contracts; scientific values and desktop axes remain unchanged. */
export async function verifyMobileUsability(browser, base) {
  const mobile = await browser.newContext({
    viewport: { width: 320, height: 740 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  // Layout checks do not need WebGL; exercise the same controls on the SVG fallback.
  await mobile.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith('webgl') || type === 'webgpu' ? null : original.apply(this, [type, ...args]);
    };
  });
  const page = await mobile.newPage();
  const ready = async (route) => {
    await page.goto(base + route, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
  };
  const reflow = async () =>
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      true,
      page.url(),
    );
  try {
    await ready('/programa/');
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 740 });
      await reflow();
      const links = page.locator('.school-catalog li a');
      const heights = await links.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().height));
      assert.equal(heights.length, journey.length * 2, 'Duas ações por estação');
      assert(heights.every(height => height >= 44), 'Escola: links móveis de ao menos 44 px');
    }
    await page.setViewportSize({ width: 390, height: 740 });
    await ready('/trilhas/');
    await page.getByRole('button', { name: 'Abrir menu' }).tap();
    const disclosure = page.locator('.mobile-disclosure');
    assert.equal(await disclosure.evaluate((element) => element.open), true);
    const menu = await page.locator('#mobile-menu').boundingBox();
    assert(menu);
    await page.touchscreen.tap(8, Math.ceil(menu.y + menu.height + 10));
    await page.waitForFunction(() => !document.querySelector('.mobile-disclosure').open);

    for (const route of ['/laboratorios/orbitas/', '/aulas/curvatura-e-distancia-transversal/']) {
      await page.setViewportSize({ width: 320, height: 740 });
      await ready(route);
      for (const width of [320, 390, 768]) {
        await page.setViewportSize({ width, height: 740 });
        await reflow();
        const plot = page.locator('.plot').last();
        const slider = plot.getByRole('slider', { name: 'Selecionar ponto no gráfico' });
        assert(await plot.locator('.plot-mobile-title').first().isVisible(), route + ' mobile title');
        const box = await slider.boundingBox();
        const plotBox = await plot.boundingBox();
        assert(box && plotBox && box.height >= 44 && box.width >= plotBox.width * .75, route + ' full width slider');
        const sizes = await plot.locator('.plot-y-tick text, .plot-x-tick text').evaluateAll((ticks) =>
          ticks.map((tick) => Number.parseFloat(getComputedStyle(tick).fontSize) * tick.getScreenCTM().a),
        );
        assert(sizes.length > 0 && Math.min(...sizes) >= 10, route + ' legible chart tick');
        if (width === 320) {
          await slider.scrollIntoViewIfNeeded();
          const previous = await slider.inputValue();
          const target = await slider.boundingBox();
          assert(target);
          await page.touchscreen.tap(target.x + target.width * .85, target.y + target.height * .5);
          assert.notEqual(await slider.inputValue(), previous, route + ' touch changes graph point');
        }
      }
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    const plot = page.locator('.plot').last();
    assert.equal(await plot.locator('.plot-mobile-title').first().isVisible(), false);
    assert(await plot.locator('.plot-axis-title').first().isVisible());
  } finally {
    await mobile.close();
  }
}
