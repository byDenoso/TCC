import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const base = process.env.BASE_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: ['--disable-dev-shm-usage', '--no-zygote', '--enable-unsafe-swiftshader'],
});
const out = 'test-results/viva';
await mkdir(out, { recursive: true });
const report = [],
  errors = [];
try {
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
    [360, 780],
    [430, 932],
    [820, 1060],
    [320, 660],
    [844, 390],
  ]) {
    const mobile = width < 800;
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: width === 430 ? 'reduce' : 'no-preference',
    });
    const $ = (sel) => p.locator(sel);
    p.setDefaultTimeout(6000);
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
    });
    async function dest(path) {
      await p.goto(base + path, { waitUntil: 'domcontentloaded' });
      await p.waitForFunction(() => document.documentElement.dataset.ready === 'true');
      await p.evaluate(() => document.fonts.ready);
    }
    const take = async (id) => {
      await p.screenshot({ path: out + '/' + width + '-' + id + '.jpg', quality: 85 });
    };
    const jump = async (id) => {
      await p.evaluate((k) => {
        location.hash = k;
      }, id);
      await p
        .waitForFunction(
          (k) =>
            Math.abs(
              document.getElementById(k).getBoundingClientRect().top -
                document.querySelector('header').offsetHeight,
            ) < 4,
          id,
          { timeout: 2200 },
        )
        .catch(() => errors.push(width + ' anchor ' + id));
    };
    await dest('/');
    await $('.finder').waitFor();
    await take('inicio');
    const result = await p.evaluate(() => {
      const header = document.querySelector('header').offsetHeight;
      const box = (s) => document.querySelector(s).getBoundingClientRect();
      const clipped = [...document.querySelectorAll('.scope-caption button,.depart a,header nav>a')].filter(
        (el) => {
          const r = el.getBoundingClientRect();
          return r.left < 0 || r.right > innerWidth + 1;
        },
      ).length;
      const rows = [...document.querySelectorAll('[data-lesson]')].map((a) => {
        const r = a.getBoundingClientRect();
        const q = a.querySelector('.guess');
        const im = a.querySelector('.ex-window').getBoundingClientRect();
        return {
          id: a.id,
          overflow: a.scrollWidth > a.clientWidth + 2,
          guess: !!q,
          clipped: q ? q.getBoundingClientRect().bottom - r.top + header > innerHeight : false,
          pic: Math.round(im.top - r.top + header),
          width: Math.round(im.width),
        };
      });
      return {
        width: innerWidth,
        overflow: document.documentElement.scrollWidth > innerWidth,
        count: rows.length,
        over: rows.filter((r) => r.overflow).map((r) => r.id),
        palpites: rows.filter((r) => r.guess).length,
        below: rows.filter((r) => r.clipped).map((r) => r.id),
        maxPic: Math.max(...rows.map((r) => r.pic)),
        clipped,
        heroGap:
          innerWidth <= 800 && innerHeight > innerWidth
            ? Math.round(box('.hero-copy').top - box('.scope-caption').bottom)
            : null,
      };
    });
    console.log(result);
    report.push(result);
    if (width === 390 || width === 1440) {
      await $('.scope-caption button').last().click();
      await $('header summary').click();
      await $('.catalog input').fill('buracos negros');
      await take('busca');
      const matches = await $('.catalog a').evaluateAll((a) => a.map((el) => el.getAttribute('href')));
      console.log('plural', matches);
      assert.ok(
        matches.includes('#aula-50') && matches.includes('#aula-52') && matches.includes('#aula-115'),
      );
      await $('.catalog input').fill('por que a lua não cai');
      await $('.catalog a[href="#aula-26"]').waitFor();
      await $('.catalog input').fill('nadaencontrado');
      assert.equal(await $('.catalog a').count(), 3);
      await $('.catalog input').press('Escape');
      for (const k of [
        'atalhos',
        'capitulo-4',
        'aula-1',
        'aula-2',
        'aula-13',
        'aula-22',
        'aula-50',
        'aula-51',
        'aula-75',
        'aula-117',
        'tess',
        'aula-118',
        'diario',
      ]) {
        await jump(k);
        if (k.startsWith('aula-')) await $('#' + k + ' .ex-window img').evaluate((e) => e.decode());
        await take(k);
      }
    }
    await p.close();
  }
} finally {
  await browser.close();
  await writeFile(out + '/layout.json', JSON.stringify({ report, errors }, null, 2));
}
assert.deepEqual(errors, []);
for (const r of report) {
  assert.equal(r.count, 118);
  assert.equal(r.clipped, 0);
  if (r.heroGap !== null) assert.ok(r.heroGap >= 0);
  assert.equal(r.palpites, 29);
  assert.deepEqual(r.over, []);
  assert.equal(r.overflow, false);
  assert.equal(r.below.length, 0);
}
