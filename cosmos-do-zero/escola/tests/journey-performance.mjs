import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
const app = process.env.BASE_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: process.env.COSMOS_BROWSER_ARGS
    ? JSON.parse(readFileSync(process.env.COSMOS_BROWSER_ARGS, 'utf8'))
    : [],
});
const report = [];
try {
  for (const mobile of [false, true]) {
    const ctx = await browser.newContext({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      deviceScaleFactor: mobile ? 2 : 1,
      hasTouch: mobile,
      isMobile: mobile,
    });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      window.measurement = { lcp: 0, cls: 0, frames: [], start: 0 };
      const stats = window.measurement;
      const measure = (type, fn) => {
        if (PerformanceObserver.supportedEntryTypes.includes(type))
          new PerformanceObserver((list) => list.getEntries().forEach(fn)).observe({
            type,
            buffered: true,
          });
      };
      measure('largest-contentful-paint', (e) => {
        stats.lcp = e.startTime;
      });
      measure('layout-shift', (e) => {
        if (!e.hadRecentInput) stats.cls += e.value;
      });
      // Each frame starts by painting the cached star field once on the visible instrument.
      const original = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (image, ...args) {
        if (
          image instanceof HTMLCanvasElement &&
          args.length === 2 &&
          this.canvas.isConnected &&
          this.canvas.closest('.jr-fields')
        ) {
          // The first offscreen buffer on each canvas is the background. A lens uses another layer.
          stats.sky ??= image;
          if (image === stats.sky) stats.frames.push(performance.now());
        }
        return original.call(this, image, ...args);
      };
    });
    for (const id of ['inicio', 'endereco', 'orbita', 'lente', 'galaxias', 'universo', 'encontro']) {
      await page.goto(app + (id === 'inicio' ? '/' : '/viagem/' + id + '/'), { waitUntil: 'load' });
      if (id !== 'inicio') {
        await page.locator('.jr-stage[data-ready=true]').waitFor();
        await page.locator('.jr-play').scrollIntoViewIfNeeded();
        if (id === 'universo') {
          const timeline = page.locator('.jr-deck input');
          await timeline.press('Home');
        }
        await page.locator('.jr-play').click();
        await page.waitForTimeout(360);
        await page.evaluate(() => {
          window.measurement.frames = [];
          window.measurement.start = performance.now();
        });
        await page.waitForTimeout(2600);
      } else await page.waitForTimeout(2600);
      const result = await page.evaluate(() => {
        const { lcp, cls, frames: f, start } = window.measurement;
        const end = performance.now(),
          elapsed = start ? end - start : 0;
        const times = [...f, end].map((t, i) => t - (i ? f[i - 1] : start)).sort((a, b) => a - b);
        const c = document.querySelector('.jr-fields canvas');
        return {
          width: innerWidth,
          lcp_ms: Math.round(lcp),
          cls: +cls.toFixed(4),
          canvas: c ? [c.width, c.height] : null,
          frames: f.length,
          delta_ms: Math.round(elapsed),
          fps: elapsed ? +((f.length * 1000) / elapsed).toFixed(1) : null,
          p95_ms: elapsed ? +times[Math.floor(times.length * 0.95)].toFixed(2) : null,
        };
      });
      report.push({ id, ...result });
      console.log(JSON.stringify(report.at(-1)));
    }
    await ctx.close();
  }
} finally {
  writeFileSync(
    process.env.PERF_REPORT || 'test-results/frames.json',
    JSON.stringify({ browser: browser.version(), report }, null, 2),
  );
  await browser.close();
}
