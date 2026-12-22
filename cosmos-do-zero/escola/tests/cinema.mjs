import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
const url = process.env.BASE_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: ['--no-zygote', '--disable-dev-shm-usage'],
});
const width = Number(process.argv[2] || 390);
const height = { 320: 568, 360: 740, 390: 844, 430: 932, 844: 390 }[width];
const out = 'test-results/projeção';
await mkdir(out, { recursive: true });
const errors = [];
try {
  const p = await browser.newPage({
    viewport: { width, height },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
    locale: 'pt-BR',
    permissions: ['geolocation'],
    geolocation: { latitude: -22.54, longitude: -44.17 },
  });
  p.setDefaultTimeout(7500);
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.log('erro', e.message.slice(0, 160));
  });
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const $ = (s) => p.locator(s);
  const snap = async (id) => p.screenshot({ path: out + '/' + width + '-' + id + '.jpg' });
  await p.goto(url);
  await p.waitForFunction(() => document.documentElement.dataset.ready === 'true');
  await p.evaluate(() => document.fonts.ready);
  const initial = await p.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .filter((r) => r.initiatorType === 'img' || r.name.endsWith('.webp'))
      .map((r) => [r.name.split('/').pop(), r.encodedBodySize]),
  );
  console.log('abertura', initial);
  assert.ok(initial.filter(([file]) => file.includes('cena-')).length <= 2);
  await snap('partida');
  await $('.narrated-trip').tap();
  await $('.origin input').fill('Barra Mansa');
  await $('.origin button').first().tap();
  await $('.origin p')
    .getByText('Ponto localizado.', { exact: false })
    .or($('.origin p').filter({ hasText: 'Ponto localizado' }))
    .first()
    .waitFor();
  await $('.origin .primary').tap();
  const draw = async (n) =>
    p.waitForFunction((n) => document.querySelector('.projection canvas')?.dataset.frame === String(n), n);
  await draw(0);
  async function scrub(v) {
    await $('.transport input').evaluate((el, v) => {
      const f = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      f.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }, v);
    await p.waitForTimeout(95);
  }
  for (let i = 0; i < 7; i++) {
    await scrub(i * 142 + 35);
    await draw(0);
    if (width === 390) await snap('inicio' + i);
  }
  await $('.show-top button').first().tap();
  assert.equal(await p.evaluate(() => Object.values(localStorage).some((v) => v.includes('-44.17'))), false);
  if (width < 800) await $('.travel-dock button').first().tap();
  else await $('header summary').tap();
  const questions = [
    ['buracos negros', 50],
    ['por que a lua não cai', 26],
    ['por que a lua não cai na Terra?', 26],
    ['quero ver um buraco negro', 50],
    ['como surgiu o universo', 62],
    ['vida fora da terra', 117],
    ['extraterrestres', 117],
    ['o que é um eclipse', 75],
    ['big bang', 62],
    ['como funciona o gps', 51],
    ['por que as estrelas brilham', 40],
    ['saturno', '/guia/'],
    ['planeta', 117],
    ['eclipse', 75],
    ['galáxias', 53],
    ['sol', 9],
    ['como se formam as estrelas', 47],
    ['e se o sol sumir', 9],
    ['onde fica a Terra', 1],
    ['tempo', 21],
    ['como tudo começou', 62],
    ['o tempo passa diferente', 21],
    ['onde estou', 1],
    ['o universo tem fim', 112],
    ['viajar no tempo', 21],
    ['por que o céu é azul', 15],
  ];
  for (const [q, n] of questions) {
    await $('.catalog input').fill(q);
    const href = await $('.catalog a').first().getAttribute('href');
    if (href !== (typeof n === 'number' ? '#aula-' + n : n)) errors.push([q, href, n]);
  }
  console.log('busca', errors);
  await $('.catalog input').press('Escape');
  await p.evaluate(() => (location.hash = 'aula-1'));
  await $('#aula-1 [data-screen]').tap();
  const special = [9, 20, 22, 26, 37, 47, 50, 68, 79, 117];
  for (let i = 1; i <= 119; i++) {
    await draw(i);
    const issue = await $('.theater').evaluate((e) => {
      const rect = e.getBoundingClientRect();
      const a = [...e.querySelectorAll('button')].filter((el) => {
        const b = el.getBoundingClientRect();
        return b.width < 43.9 || b.height < 43.9 || b.left < -0.5 || b.right > innerWidth + 0.5;
      });
      const cv = e.querySelector('canvas');
      const px = cv.getContext('2d').getImageData(0, 0, 960, 540).data;
      let max = 0;
      for (let j = 0; j < px.length; j += 384) max = Math.max(max, px[j], px[j + 1], px[j + 2]);
      return [e.scrollWidth - e.clientWidth, a.length, max < 50, Math.max(0, e.scrollHeight - rect.height)];
    });
    if (issue[0] > 1 || issue[1] || issue[2] || (issue[3] > 2 && height >= 730)) errors.push([i, ...issue]);
    if (special.includes(i) || i === 119) {
      await scrub(i === 119 ? 970 : 560);
      await draw(i);
      await snap(i);
      if ([26, 47, 79, 117].includes(i)) {
        await $('.transport>button').tap();
        await draw(i);
      }
    }
    if (i % 20 === 0) console.log('cinema', i, 'erros', errors.slice(-5));
    if (i !== 119) await $('.transport button[aria-label="Próxima aula"]').tap();
  }
  await $('.destinations .primary').tap();
  await $('#meu-ceu').waitFor();
  assert.equal(await $('#city').inputValue(), 'Barra Mansa');
  await $('#meu-ceu select').selectOption('6');
  const download = p.waitForEvent('download');
  await $('#meu-ceu button').first().tap();
  assert.equal((await download).suggestedFilename(), 'Meu-ceu.png');
  if (width === 390) {
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    await p.evaluate(() => (location.hash = 'aula-2'));
    await $('#aula-2 [data-screen]').tap();
    await draw(2);
    await p.waitForFunction(() => +document.querySelector('.transport input').value > 15);
    await $('.transport [aria-label="Pausar filme"]').tap();
    const paused = await $('.transport input').inputValue();
    await p.waitForTimeout(280);
    assert.equal(await $('.transport input').inputValue(), paused);
    await scrub(986);
    await $('.transport [aria-label="Reproduzir filme"]').tap();
    await draw(3);
    await $('.show-top button').first().tap();
    await p.waitForFunction(() => JSON.parse(localStorage.getItem('cosmos:estrelas:1') || '[]').includes(2));
    await p.evaluate(() => (location.hash = 'aula-75'));
    await $('#aula-75 .state[data-position="100"]').tap();
    await $('#aula-75 .success .next-discovery').tap();
    assert.ok(p.url().endsWith('#aula-117'));
    await $('#aula-117 .vary').tap();
    await $('#aula-117 .success .next-discovery').tap();
    assert.ok(p.url().endsWith('#tess'));
  }
  console.log(
    width,
    '118 aulas, 10 especiais, 7 escalas, retorno, download. Erros',
    errors.length,
    errors.slice(0, 20),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
