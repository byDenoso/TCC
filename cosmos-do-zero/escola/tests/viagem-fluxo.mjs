import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const base = process.env.BASE_URL || 'http://127.0.0.1:4173';
const local = process.argv[2] ? pathToFileURL(process.argv[2]).href : null;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--no-zygote'],
});
const out = 'test-results/viva';
await mkdir(out, { recursive: true });
const errors = [];
try {
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: width < 800,
      isMobile: width < 800,
      reducedMotion: width > 800 ? 'reduce' : 'no-preference',
    });
    p.setDefaultTimeout(9500);
    const $ = (s) => p.locator(s);
    const take = async (id) => {
      await p.screenshot({
        path: out + '/' + (local ? 'arquivo-' : '') + width + '-' + id + '.jpg',
        quality: 89,
      });
    };
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.log('erro', e.message.slice(0, 160));
    });
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url().slice(0, 130));
    });
    const hit = async (sel) => (width < 800 ? $(sel).tap() : $(sel).click());
    const ready = async () => {
      await p.waitForFunction(() => document.documentElement.dataset.ready === 'true');
      await p.evaluate(() => document.fonts.ready);
    };
    const arrived = async (id) => {
      await p.waitForFunction((id) => location.hash === '#' + id && document.activeElement?.id === id, id);
    };
    await p.goto(local || base + '/', { waitUntil: 'domcontentloaded' });
    await ready();
    assert.equal(await $('[data-lesson]').count(), 118);
    await take('abertura');
    await hit('.scope-caption button:last-child');
    assert.equal(await $('.scope-caption button:last-child').getAttribute('aria-pressed'), 'true');
    const point = await $('.finder').evaluate((e) => e.style.getPropertyValue('--pos'));
    await $('.finder').press('ArrowRight');
    const chosen = await $('.finder').evaluate((e) => e.style.getPropertyValue('--pos'));
    assert.notEqual(chosen, point);
    await hit('.depart a:first-child');
    await arrived('aula-22');
    await $('#aula-22 .optics[data-drawn]').waitFor();
    assert.ok(await $('#aula-22 .ex-window').evaluate((e) => e.style.getPropertyValue('--ox')));
    await take('orion');
    await hit('#aula-22 .shadow-route a:first-child');
    await p.waitForFunction(() => scrollY < 5);
    assert.equal(await $('.finder').evaluate((e) => e.style.getPropertyValue('--pos')), chosen);
    await hit('.depart .second');
    await arrived('aula-75');
    await hit('#aula-75 .guess button:first-child');
    await hit('#aula-75 .state[data-position="100"]');
    await $('#aula-75 .optics[data-drawn="100"]').waitFor();
    await take('eclipse');
    await hit('#aula-75 .shadow-route a:first-child');
    await arrived('aula-117');
    if (width < 800) await $('.flight-cut.crossing').waitFor({ state: 'detached' });
    await hit('#aula-117 .vary');
    await $('#aula-117 .optics[data-drawn="50"]').waitFor();
    await take('transito');
    await hit('#aula-117 .shadow-route a:first-child');
    await arrived('tess');
    await hit('.lightbox button:nth-child(1)');
    assert.equal(await $('.again').count(), 0);
    for (const i of [3, 2, 4]) {
      await hit('.lightbox button:nth-child(' + i + ')');
      if (i !== 4) await hit('.again');
    }
    assert.match(await $('.verdict').textContent(), /WASP-18 b/);
    await take('estrela');
    await hit('.camera-link');
    await arrived('aula-118');
    await hit('#aula-118 .vary');
    await hit('.decision button:first-child');
    assert.match(await $('.decision p').textContent(), /sensor/);
    await hit('.decision button:last-child');
    assert.match(await $('.decision p').textContent(), /candidato/);
    await take('camera');
    await hit('#aula-118 .shadow-route a:first-child');
    await arrived('diario');
    assert.deepEqual(await $('.logbook li b').allTextContents(), Array(4).fill('✓'));
    await take('registro');
    const file = p.waitForEvent('download');
    await hit('.logbook [download]');
    const diary = await readFile(await (await file).path(), 'utf8');
    assert.ok(['Eclipse', 'Trânsito', 'Telescópio', 'Câmera'].every((s) => diary.includes(s)));
    const postcard = p.waitForEvent('download');
    await hit('.logbook .card-download');
    const image = await postcard;
    const bytes = await readFile(await image.path());
    assert.equal(bytes.readUInt32BE(16), 1080);
    assert.equal(bytes.readUInt32BE(20), 1920);
    await image.saveAs(out + '/' + width + '-cartao.png');
    console.log(
      width,
      'Órion, cartão 1080 × 1920, eclipse, trânsito, três passagens da TESS, câmera e diário com quatro registros e download',
    );
    await hit('header summary');
    await $('.catalog input').fill('buracos negros');
    await hit('.catalog a[href="#aula-50"]');
    await arrived('aula-50');
    await hit('.follow-ray');
    await $('#aula-50 .mission[aria-pressed=true]').waitFor();
    await take('raio');
    await hit('#aula-50 .observation');
    await $('.evidence-photo img').evaluate((el) => el.decode());
    await hit('.evidence-photo');
    await p.keyboard.press('Escape');
    await hit('header summary');
    await $('.catalog input').fill('GPS');
    await hit('.catalog a[href="#aula-51"]');
    await arrived('aula-51');
    await hit('#aula-51 .state[data-position="100"]');
    await $('#aula-51 .optics[data-drawn="100"]').waitFor();
    await hit('#aula-51 .pocket button:first-child');
    await hit('#aula-51 .after summary');
    if (!local) {
      await hit('#aula-51 .after details a');
      await $('.return-sky[href="/#aula-51"]').first().waitFor();
      await take('acervo');
      await hit('.return-sky[href="/#aula-51"]');
    } else await p.reload();
    await ready();
    await $('#aula-51 .optics[data-drawn="100"]').waitFor();
    await p.waitForFunction(
      () =>
        Math.abs(
          document.querySelector('#aula-51').getBoundingClientRect().top -
            document.querySelector('header').offsetHeight,
        ) < 4,
    );
    assert.equal(await $('#mover-51').inputValue(), '100');
    assert.equal(await $('#aula-51 .pocket button:first-child').getAttribute('aria-pressed'), 'true');
    console.log(width, 'busca, trajetória de luz, observação, GPS, retorno à posição e favorito');
    if (!local) {
      for (const [dest, sel] of [
        ['guia', '.film-primary'],
        ['mapa', '.jr-action'],
        ['painel', '.return-sky'],
        ['programa', '.return-sky'],
      ]) {
        await p.goto(base + '/' + dest + '/', { waitUntil: 'domcontentloaded' });
        await $(sel + '[href="/#aula-51"]')
          .first()
          .waitFor();
        await p.evaluate(() => document.fonts.ready);
        await take(dest);
        assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), dest);
      }
      console.log(width, 'guia, mapa, painel e programa retomam a mesma aula');
      const labs = (await readdir('out/laboratorios')).filter((f) => !f.endsWith('.html'));
      assert.equal(labs.length, 15);
      for (const lab of width < 800 ? labs : ['lentes']) {
        await p.goto(base + '/laboratorios/' + lab + '/', { waitUntil: 'load' });
        await hit('.lab-entry>button');
        const win = $('#visual-lab .ex-window img');
        await win.evaluate((el) => el.decode());
        if (lab !== 'buracos-negros') await $('#visual-lab .optics[data-drawn]').waitFor();
        if (lab === 'lentes') await take('laboratorio');
        assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), lab);
        await hit('.lab-entry>button');
        assert.equal(await $('#visual-lab article').count(), 0);
      }
      console.log(width, 'laboratórios', width < 800 ? labs.length : 1);
    }
    await p.close();
  }
} finally {
  await browser.close();
}
assert.deepEqual(errors, []);
