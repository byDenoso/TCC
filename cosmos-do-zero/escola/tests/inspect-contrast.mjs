import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

const base = process.env.BASE_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: ['--disable-dev-shm-usage', '--disable-gpu'],
});
const failed = [];

try {
  for (const [width, height, colorScheme, reducedMotion] of [
    [1360, 800, 'dark', 'no-preference'],
    [1360, 800, 'dark', 'reduce'],
    [1360, 800, 'light', 'no-preference'],
    [390, 844, 'dark', 'reduce'],
    [390, 844, 'light', 'reduce'],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height }, deviceScaleFactor: 1, colorScheme, reducedMotion,
      isMobile: width <= 500, hasTouch: width <= 500,
    });
    page.setDefaultTimeout(9000);
    try {
      await page.goto(base + '/#aula-31');
      await page.waitForFunction(() =>
        document.documentElement.dataset.ready === 'true' &&
        document.querySelector('.film-count').textContent === 'Aula 31 / 118');
      await page.evaluate(() => document.fonts.ready);
      const detail = page.locator('#aula-31 .film-details');
      await detail.evaluate(d => { d.open = true; });
      const slider = detail.locator('input');
      await slider.evaluate(el => {
        el.value = '581';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      });
      const labels = detail.locator('dt');
      assert.equal(await labels.count(), 2);
      for (const label of await labels.all()) {
        await label.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
        const info = await label.evaluate(el => {
          const range = document.createRange();
          range.selectNodeContents(el);
          const { x, y, width, height } = range.getBoundingClientRect();
          return {
            label: el.textContent,
            color: getComputedStyle(el).color.match(/[\d.]+/g).map(Number),
            box: { x: Math.floor(x), y: Math.floor(y), width: Math.ceil(width) + 1, height: Math.ceil(height) + 1 },
          };
        });
        const capture = () => page.screenshot({ clip: info.box, animations: 'disabled' }).then(data => data.toString('base64'));
        const foreground = await capture();
        const style = await page.addStyleTag({ content: '#aula-31 .film-details dt { color: transparent !important }' });
        const background = await capture();
        await style.evaluate(el => el.remove());
        const measured = await page.evaluate(async ({ foreground, background, color }) => {
          async function pixels(base64) {
            const pic = new Image();
            pic.src = 'data:image/png;base64,' + base64;
            await pic.decode();
            const cv = document.createElement('canvas');
            cv.width = pic.naturalWidth;
            cv.height = pic.naturalHeight;
            const c = cv.getContext('2d');
            c.drawImage(pic, 0, 0);
            return c.getImageData(0, 0, cv.width, cv.height).data;
          }
          const lum = rgb => rgb.reduce((sum, k, i) => {
            const x = k / 255;
            return sum + [0.2126, 0.7152, 0.0722][i] * (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
          }, 0);
          const a = await pixels(foreground);
          const b = await pixels(background);
          const min = Math.min, max = Math.max;
          const text = lum(color.slice(0, 3));
          let lowest = Infinity, visible = 0, strongest = 0;
          for (let i = 0; i < a.length; i += 4) {
            if (Math.max(...[0, 1, 2].map(k => Math.abs(a[i+k] - b[i+k]))) < 12) continue;
            const paper = lum(Array.from(b.slice(i, i + 3)));
            const effective = lum(Array.from(a.slice(i, i + 3)));
            lowest = min(lowest, (max(text, paper) + .05) / (min(text, paper) + .05));
            strongest = max(strongest, (max(effective, paper) + .05) / (min(effective, paper) + .05));
            visible++;
          }
          return { contrast: +lowest.toFixed(3), renderedPeak: +strongest.toFixed(3), inkPixels: visible };
        }, { foreground, background, color: info.color });
        const value = { width, height, colorScheme, reducedMotion, label: info.label, color: info.color, ...measured };
        console.log(JSON.stringify(value));
        if (measured.inkPixels < 25 || measured.contrast < 4.5 || measured.renderedPeak < 4.5) failed.push(value);
      }
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
assert.deepEqual(failed, [], 'O painel Experimentar aqui precisa manter contraste de 4,5:1 na tabela, com ou sem movimento.');
