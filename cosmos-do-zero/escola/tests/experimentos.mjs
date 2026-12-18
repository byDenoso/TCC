import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync } from 'node:fs';
const base = process.env.BASE_URL || 'http://127.0.0.1:4196/';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: [...(process.env.CPU_RASTER ? ['--disable-gpu'] : []),'--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
});
const p = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
p.setDefaultTimeout(12000);
let errors = [];
p.on('pageerror', (e) => errors.push(e.message.slice(0, 250)));
p.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.url());
});
mkdirSync('test-results', { recursive: true });
try {
  await p.goto(base);
  await p.waitForSelector('.finder');
  await p.locator('.finder').focus();
  const pos = () => p.locator('.oculus').evaluate((e) => e.getBoundingClientRect().x);
  const old = await pos();
  await p.keyboard.press('ArrowLeft');
  assert.notEqual(old, await pos());
  await p.locator('nav summary').click();
  await p.locator('.catalog input').fill('gps');
  await p.locator('.catalog a').first().click();
  assert.match(p.url(), /#aula-51$/);
  await p.locator('#aula-51 .enlarge').click();
  await p.waitForSelector('dialog[open] canvas[data-drawn]');
  await p.keyboard.press('Escape');
  await p.waitForSelector('dialog[open]', { state: 'hidden' });
  console.log('Ocular, busca, ampliação e teclado ok');
  const out = await p.evaluate(async () => {
    const results = [];
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    const mini = document.createElement('canvas');
    mini.width = 144;
    mini.height = 81;
    const m = mini.getContext('2d');
    for (const a of document.querySelectorAll('article')) {
      let n = +a.dataset.lesson;
      if (n === 50) continue;
      a.scrollIntoView();
      const control = a.querySelector('input[type=range]');
      const output = [];
      for (const value of [5, 54, 93]) {
        control.value = String(value);
        control.dispatchEvent(new Event('input', { bubbles: true }));
        const end = performance.now() + 3100;
        let scene;
        do {
          await frame();
          scene = a.querySelector('.optics');
        } while (performance.now() < end && (!scene || scene.dataset.drawn !== control.value));
        if (scene && scene.dataset.drawn === control.value) {
          m.drawImage(scene, 0, 0, 144, 81);
          output.push(mini.toDataURL('image/jpeg', 0.83));
        } else output.push('');
      }
      results.push({
        n,
        all: output.every(Boolean),
        unique: new Set(output).size,
        sample: output[1],
        excess: Math.max(
          0,
          Math.round(a.querySelector('.ex-rail').scrollWidth - a.querySelector('.ex-rail').clientWidth),
        ),
      });
    }
    return results;
  });
  const bad = out.filter((x) => !x.all || x.unique < 3 || x.excess > 1);
  console.log(
    'Total',
    out.length,
    'Falhas',
    JSON.stringify(bad.map(({ sample, ...r }) => r)).slice(0, 1000),
    'erros',
    errors.slice(0, 5),
  );
  if (process.env.PRANCHAS) {
    mkdirSync(process.env.PRANCHAS, { recursive: true });
    for (const x of out)
      if (x.sample)
        writeFileSync(
          process.env.PRANCHAS + '/' + String(x.n).padStart(3, '0') + '.jpg',
          Buffer.from(x.sample.split(',')[1], 'base64'),
        );
  }
  writeFileSync(
    'test-results/interacoes.json',
    JSON.stringify(
      out.map(({ sample, ...r }) => r),
      null,
      2,
    ),
  );
  const input = p.locator('#aula-6 input');
  await input.scrollIntoViewIfNeeded();
  await input.focus();
  const before = await input.inputValue();
  await p.keyboard.press('ArrowLeft');
  assert.notEqual(before, await input.inputValue());
  await p.locator('#aula-6 .reset-lab').click();
  assert.equal(await input.inputValue(), '52');
  const viewport = p.locator('#aula-6 .ex-window');
  await viewport.scrollIntoViewIfNeeded();
  let bounds = await viewport.boundingBox();
  const client = await p.context().newCDPSession(p);
  const xy = (i) => [
    {
      x: Math.round(bounds.x + bounds.width * (0.2 + i * 0.05)),
      y: Math.round(bounds.y + bounds.height / 2),
    },
  ];
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: xy(0) });
  for (let i = 1; i <= 9; i++)
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: xy(i) });
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  assert(+(await input.inputValue()) > 75);
  console.log('Gesto por toque emulado, setas e restauração ok');
  await p.locator('#aula-6 .play-lab').click();
  await p.waitForTimeout(360);
  await p.locator('#aula-6 .play-lab').click();
  const paused = await input.inputValue();
  await p.waitForTimeout(240);
  assert.equal(paused, await input.inputValue());
  assert(out.length === 117);
  assert.deepEqual(errors, []);
  assert.deepEqual(
    bad.map((x) => x.n),
    [],
  );
} finally {
  await browser.close();
}
