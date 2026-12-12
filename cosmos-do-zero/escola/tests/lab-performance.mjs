import assert from 'node:assert/strict';

// Render calls, not FPS estimates, are the invariant: an offscreen scene must not
// submit GPU work, independent of the machine running CI.
export async function verifyLabPerformance(browser, base) {
  const page = await browser.newPage({
    viewport: { width: 393, height: 852 }, deviceScaleFactor: 3,
    isMobile: true, hasTouch: true, reducedMotion: 'no-preference',
  });
  try {
    await page.addInitScript(() => {
      // Instrument the genuine compatibility renderer; the worker has its own WebGL realm.
      Object.defineProperty(HTMLCanvasElement.prototype, "transferControlToOffscreen", { value: undefined, configurable: true });
      window.__cosmosGpu = { draws: 0, created: 0 };
      const proto = WebGL2RenderingContext.prototype;
      for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'createBuffer']) {
        const fn = proto[name];
        if (!fn) continue;
        proto[name] = function (...args) {
          window.__cosmosGpu[name === 'createBuffer' ? 'created' : 'draws']++;
          return fn.apply(this, args);
        };
      }
    });
    const open = async path => {
      await page.goto(base + path, { waitUntil: 'domcontentloaded' });
      const canvas = page.locator('.lab-webgl canvas');
      if (path.startsWith('/aulas/')) {
        // The interactive graph precedes the 3D scene. Mount only on first view.
        await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
        assert.equal(await canvas.count(), 0, 'No 3D scene before the lesson viewport reaches it.');
        await page.locator('#cena').scrollIntoViewIfNeeded();
      }
      await canvas.waitFor({ timeout: 30000 });
      await canvas.scrollIntoViewIfNeeded();
      return canvas;
    };
    const counters = () => page.evaluate(() => ({ ...window.__cosmosGpu }));
    const canvas = await open('/laboratorios/rotacao/');
    await page.waitForFunction(() => window.__cosmosGpu.draws > 0);
    assert.equal(await canvas.evaluate(c => getComputedStyle(c).touchAction), 'pan-y', 'Mobile canvas allows vertical page scrolling.');
    const pixels = await canvas.evaluate(c => ({ display: c.clientWidth, backing: c.width }));
    assert(pixels.backing <= pixels.display * 1.5 + 2, 'Mobile DPR is capped at 1.5.');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForFunction(() => document.querySelector('.lab-webgl').getBoundingClientRect().bottom < 0);
    await page.waitForTimeout(450); // allow the intersection/frameloop change to settle
    const off = await counters();
    await page.waitForTimeout(450);
    assert.equal((await counters()).draws, off.draws, 'No WebGL submission while offscreen.');
    await canvas.scrollIntoViewIfNeeded();
    await page.waitForFunction((n) => window.__cosmosGpu.draws > n, off.draws);
    // A lesson canvas is created on first visibility; scrolling away and back must
    // retain the same canvas (camera state, loaded model and WebGL resources).
    const lesson = await open('/aulas/pressao-volume-temperatura/');
    await lesson.evaluate(c => c.dataset.lifecycleProbe = 'retained');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(450);
    assert.equal(await lesson.count(), 1, 'Lesson canvas remains mounted offscreen.');
    await lesson.scrollIntoViewIfNeeded();
    assert.equal(await lesson.getAttribute('data-lifecycle-probe'), 'retained');
    // Waves keep fixed topology; animation must not recreate their GPU buffers.
    await open('/laboratorios/ondas/');
    await page.getByRole('button', {name: 'Animar', exact: true}).click();
    await page.waitForTimeout(500);
    const before = await counters();
    await page.waitForTimeout(500);
    const after = await counters();
    assert(after.draws > before.draws, 'Wave animation still draws frames.');
    assert(after.created - before.created <= 2, 'Fixed-topology wave mesh reuses WebGL buffers.');
    return { offscreenDraws: 0, mobileDpr: +(pixels.backing/pixels.display).toFixed(2), waveBuffersCreated: after.created-before.created };
  } finally {
    await page.close();
  }
}
