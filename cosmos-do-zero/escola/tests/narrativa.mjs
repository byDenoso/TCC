import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { pauses } from '../src/observatorio/direcao.ts';
import { recordingId } from '../src/observatorio/falas.ts';

const width = Number(process.argv[2] || 390);
const root = process.env.BASE_URL || 'http://127.0.0.1:4253/';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: ['--no-zygote', '--disable-dev-shm-usage'],
});
const dir = process.env.AUDIT_DIR || 'test-results/narrativa';
mkdirSync(dir, { recursive: true });
const cues = JSON.parse(readFileSync('src/observatorio/gravacoes.json', 'utf8'));
const lines = readFileSync('src/observatorio/viradas.txt', 'utf8')
  .trim()
  .split('\n')
  .map((t) => t.split('|'));
try {
  const page = await browser.newPage({
    viewport: { width, height: width === 320 ? 568 : 844 },
    isMobile: true,
    hasTouch: true,
    locale: 'pt-BR',
  });
  const issues = [];
  page.on('pageerror', (e) => issues.push(e.message));
  page.on('response', (r) => {
    if (r.status() >= 400) issues.push([r.url().slice(0, 165), r.status()]);
  });
  page.setDefaultTimeout(20000);
  const $ = (s) => page.locator(s);
  const snap = async (name) => {
    await page.waitForTimeout(470);
    await page.screenshot({ path: dir + '/' + width + '-' + name + '.jpg', quality: 92 });
  };
  await page.goto(root, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
  const frame = async (n) =>
    page.waitForFunction((n) => document.querySelector('.theater canvas[data-movie]')?.dataset.frame == n, n);
  const open = async (n) => {
    await page.evaluate((n) => (location.hash = 'aula-' + n), n);
    await $('#aula-' + n + ' [data-screen]').tap();
    await frame(n);
  };
  const close = async () => $('.theater [aria-label="Fechar cinema"]').tap();
  const voice = $('.transport [aria-label="Narrado"]');
  const start = async (n, variant = false) => {
    if (pauses[n]?.[0] === 0)
      await $('.cue-actions button')
        .nth(n === 47 && !variant ? 1 : 0)
        .tap();
    const id = recordingId(n, variant);
    await page.waitForFunction(
      ({ id, file }) => {
        const a = document.querySelector('.theater audio');
        return (
          !a?.paused &&
          a.currentTime >= 0.18 &&
          a.readyState >= 2 &&
          (file ? a.src.startsWith('blob:') : a.src.endsWith('/' + id + '.mp3'))
        );
      },
      { id, file: root.startsWith('file:') },
    );
  };
  const clipped = new Set([63, 88, 97, 103, 104, 105, 107, 113]);
  const all = !process.argv.includes('--sample');
  const include = all ? Array.from({ length: 118 }, (_, i) => i + 1) : [2, 20, 26, 47, 51, ...clipped, 118];
  for (const n of include) {
    if (n === include[0] || !all) await open(n);
    else {
      await $('.transport [aria-label="Próxima aula"]').tap();
      await frame(n);
    }
    if ((await voice.getAttribute('aria-pressed')) !== 'true') await voice.tap();
    await start(n, n === 47);
    if (clipped.has(n)) {
      const stop = cues[n][1];
      await $('.closing-shot').waitFor();
      const end = await $('.theater audio').evaluate((a) => [a.currentTime, a.paused]);
      const drift = end[0] - stop;
      console.log(n, 'pausa no corte em ms', Math.round(drift * 1000));
      assert.ok(end[1] && Math.abs(drift) < 0.55);
      assert.equal(await $('.subtitle p').innerText(), lines[n - 1][1]);
      if (n === 63) {
        await $('.read-again').tap();
        await snap('fim63');
        assert.equal(await $('.read-again').count(), 0);
      }
    }
    if (!all) await close();
    if (n % 20 === 0) console.log('vozes', n);
  }
  if (all) await close();
  console.log(include.length, 'áudios iniciados nas aulas', issues);
  await open(47);
  await start(47, false);
  await $('.closing-shot').waitFor();
  assert.match(await $('.subtitle p').innerText(), /massiva/);
  await snap('massiva');
  await close();
  await $('.launch-links a').first().tap();
  await $('.enter-story').tap();
  await frame(37);
  await start(37);
  await $('.cue-actions button').first().tap();
  await $('.closing-shot').waitFor();
  await snap('pista');
  await $('.destinations .primary').tap();
  await frame(50);
  await start(50);
  await $('.closing-shot').waitFor();
  await $('.destinations .primary').tap();
  await frame(111);
  await start(111);
  await $('.choices button').last().tap();
  await $('.proof-actions button').nth(1).tap();
  await $('.signature').waitFor();
  await page.waitForTimeout(950);
  await snap('achado');
  await $('.destinations .primary').tap();
  assert.equal(new URL(page.url()).hash, '#aula-111');
  console.log('Estrela massiva, história narrada e retorno à aula 111', issues);
  assert.deepEqual(issues, []);
} finally {
  await browser.close();
}
