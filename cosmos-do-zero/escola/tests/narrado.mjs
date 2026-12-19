import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
const root = process.env.BASE_URL || 'http://127.0.0.1:4173';
const width = Number(process.argv[2] || 390);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: ['--no-zygote', '--disable-dev-shm-usage'],
});
const dir = 'test-results/narrado';
mkdirSync(dir, { recursive: true });
const errors = [],
  downloads = [];
try {
  const page = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width, height: 844 },
    locale: 'pt-BR',
  });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
    if (r.url().includes('/narrado/')) downloads.push(r.url());
  });
  page.setDefaultTimeout(11000);
  const $ = (s) => page.locator(s);
  const shot = async (id) => page.screenshot({ path: dir + '/' + width + '-' + id + '.jpg', quality: 93 });
  const waitFrame = (n) =>
    page.waitForFunction((n) => document.querySelector('.projection canvas')?.dataset.frame === String(n), n);
  const voice = $('.transport [aria-label="Narrado"]');
  const transport = $('.transport input');
  const turn = async (n) => {
    await page.evaluate((n) => (location.hash = 'aula-' + n), n);
    await $('#aula-' + n + ' [data-screen]').tap();
    await waitFrame(n);
  };
  const close = async () => $('.theater [aria-label="Fechar cinema"]').tap();
  const audio = $('.theater audio');
  const timing = () => audio.evaluate((a) => [a.currentTime, a.duration, a.playbackRate, a.paused]);
  const waitPlay = async () =>
    page.waitForFunction(() => {
      const a = document.querySelector('.theater audio');
      return a && !a.paused && a.currentTime > 0.28 && a.readyState >= 2;
    });
  await page.goto(root, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
  await turn(50);
  assert.equal(downloads.length, 0);
  await voice.tap();
  await waitPlay();
  await page.waitForFunction(() =>
    document.querySelector('.subtitle p').textContent.startsWith('Parte dessa luz'),
  );
  await shot('buraco-negro');
  const before = await timing();
  console.log('50', before);
  assert(Math.abs(before[1] - 10.08) < 0.2);
  await $('.transport [aria-label="Pausar filme"]').tap();
  let held = await timing();
  await page.waitForTimeout(380);
  assert(Math.abs((await timing())[0] - held[0]) < 0.03);
  await $('.transport button').filter({ hasText: '1×' }).tap();
  await transport.evaluate((el) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, 780);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await $('.transport [aria-label="Reproduzir filme"]').tap();
  await waitPlay();
  const after = await timing();
  console.log('depois do salto', after);
  assert(after[0] > 5);
  assert.equal(after[2], 1.5);
  await close();
  await page.waitForTimeout(120);
  assert.equal(await page.locator('.theater audio').count(), 0);
  await turn(2);
  assert.equal(await voice.getAttribute('aria-pressed'), 'true');
  await waitPlay();
  await page.waitForFunction(() =>
    document.querySelector('.subtitle p')?.textContent.startsWith('Solte a chave.'),
  );
  await shot('vagao');
  await $('.transport button[aria-label="Próxima aula"]').tap();
  await waitFrame(3);
  await waitPlay();
  if (!root.startsWith('file:')) assert((await audio.getAttribute('src')).includes('/narrado/3.mp3'));
  await voice.tap();
  assert.equal((await timing())[3], true);
  await close();
  const figure = $('#aula-2');
  await figure
    .locator('.ex-window')
    .evaluate((e) => e.scrollIntoView({ behavior: 'instant', block: 'center' }));
  for (const [j, name] of ['Plataforma', 'Vagão'].entries()) {
    const state = figure.locator('button.state').filter({ hasText: name });
    await state.tap();
    await page.waitForFunction(() => {
      const a = document.querySelector('#aula-2 canvas.optics');
      return a && +a.dataset.drop > 0.34 && +a.dataset.drop < 0.85;
    });
    await shot('queda-' + j);
    await page.waitForFunction(() => document.querySelector('#aula-2 canvas.optics')?.dataset.drop === '1');
    assert.equal(await state.getAttribute('aria-pressed'), 'true');
  }
  console.log(
    width,
    'toque, queda da chave, pausa, velocidade e troca de aula',
    downloads.length,
    'requisições de áudio',
    errors,
  );
  if (width === 390 && /^http:\/\/127\.0\.0\.1/.test(root)) {
    const manifest = JSON.parse(readFileSync('src/observatorio/gravacoes.json', 'utf8'));
    const audit = await page.evaluate(async (tracks) => {
      const events = [];
      const ctx = new AudioContext();
      const queue = Object.keys(tracks);
      await Promise.all(
        Array.from({ length: 3 }, async () => {
          while (queue.length) {
            const id = queue.pop();
            const res = await fetch('/narrado/' + id + '.mp3');
            const b = await ctx.decodeAudioData(await res.arrayBuffer());
            if (
              !res.ok ||
              Math.abs(tracks[id].at(-1) - b.duration) > 0.12 ||
              !b.getChannelData(0).some((x) => Math.abs(x) > 0.03)
            )
              events.push(id);
          }
        }),
      );
      await ctx.close();
      return events;
    }, manifest);
    assert.deepEqual(audit, []);
    console.log(
      Object.keys(manifest).length,
      'gravações decodificadas com duração e nível de áudio conferidos',
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
