import assert from 'node:assert/strict';
import { chromium, webkit } from '@playwright/test';
import { readFileSync, mkdirSync } from 'node:fs';
import { directory } from '../src/journey/thread.ts';

const base = process.env.BASE_URL || 'http://127.0.0.1:4173';
const mode = process.argv[2] || 'desktop';
const mobile = mode !== 'desktop';
const out = process.env.JOURNEY_REPORT || 'test-results/path';
mkdirSync(out, { recursive: true });
const browser = mobile
  ? await webkit.launch({ executablePath: webkit.executablePath() })
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
      args: process.env.COSMOS_BROWSER_ARGS
        ? JSON.parse(readFileSync(process.env.COSMOS_BROWSER_ARGS, 'utf8'))
        : [],
    });
const page = await browser.newPage({
  viewport: mobile ? { width: 390, height: 844 } : { width: 1360, height: 912 },
  isMobile: mobile,
  hasTouch: mobile,
  reducedMotion: 'reduce',
});
page.setDefaultTimeout(16000);
const issues = [];
page.on('pageerror', (e) => issues.push(e.message));
if (new URL(base).hostname === '127.0.0.1')
  await page.route('https://cosmos-do-zero.vercel.app/api/school/?op=published', (r) =>
    r.fulfill({ json: { items: [] }, headers: { 'Access-Control-Allow-Origin': '*' } }),
  );
await page.addInitScript(() => {
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, ...args) {
    return t.startsWith('webgl') ? null : get.call(this, t, ...args);
  };
});
const click = async (loc) => (mobile ? loc.tap() : loc.click());
const go = async (route) => {
  const res = await page.goto(base + route, { waitUntil: 'domcontentloaded' });
  assert.equal(res.status(), 200);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
};
const shot = async (name, selector) => {
  await page
    .locator(selector)
    .first()
    .evaluate((n) => window.scrollTo(0, n.getBoundingClientRect().top + scrollY - 80));
  await page.evaluate('document.fonts.ready');
  await page.screenshot({ path: out + '/path-' + mode + '-' + name + '.png' });
};
const fullWidth = async () =>
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), page.url());
try {
  await go('/trilhas/');
  const field = page.getByRole('searchbox');
  for (const d of directory) {
    await field.fill(d.question);
    const found = await page.locator('.lesson-list a').evaluateAll((ns) => ns.map((n) => n.pathname));
    assert(found.includes(d.href), d.key);
  }
  console.log('118 perguntas encontradas');
  for (const [query, slug] of [
    ['robo', 'escolha-do-referencial'],
    ['espelho', 'razoes-e-luz-coletada'],
    ['Qual força põe o bloco em movimento?', 'quando-o-atrito-cede'],
  ]) {
    await field.fill(query);
    assert.equal(await page.locator('.lesson-list a[href="/aulas/' + slug + '/"]').count(), 1, query);
  }
  await page.locator('[role=status]').filter({ hasText: '1 aula no currículo' }).waitFor();
  await shot('busca', '.search-row');
  await go('/mapa/');
  assert.deepEqual(
    await page.locator('.jr-list a').evaluateAll((nodes) => nodes.map((n) => n.pathname)),
    directory.map((d) => d.href),
  );
  await shot('mapa', '#jornada');
  await page.goto(base + '/mapa/#capitulo-9');
  await page.locator('#capitulo-9[open]').waitFor();
  await go(directory[1].href);
  const read = page.locator('.path-read');
  await click(read);
  await page.locator('.path-read[aria-pressed=true]').waitFor();
  await go('/painel/');
  await page.locator('a.btn.light[href="' + directory[2].href + '"]').waitFor();
  await page.getByText('1 de 118 aulas concluídas', { exact: false }).first().waitFor();
  await page.getByText('0 de 82 aulas com exercício resolvido', { exact: false }).first().waitFor();
  await go(directory[1].href);
  await page.locator('.path-read[aria-pressed=true]').waitFor();
  await click(read);
  await page.locator('.path-read[aria-pressed=false]').waitFor();
  await go('/painel/');
  await page.locator('a.btn.light[href="' + directory[1].href + '"]').waitFor();
  console.log('Leitura sem cálculo, retomada e reversão aprovadas');
  await go(directory[0].href);
  const trail = page.locator('.path-passage');
  for (const [i, d] of directory.entries()) {
    await page.locator('.path-passage[data-step="' + (i + 1) + '"]').waitFor({ state: 'attached' });
    assert.equal(new URL(page.url()).pathname, d.href);
    assert.equal(await page.locator('article h1').textContent(), d.question);
    assert.equal(
      await trail
        .locator('[rel="prev"]')
        .first()
        .evaluateAll((ns) => ns[0]?.pathname ?? null),
      directory[i - 1]?.href ?? null,
    );
    if (d.station) {
      const expected = directory.filter((t) => t.group === d.group && !t.station);
      assert.deepEqual(
        await trail
          .locator('a[href^="/aulas/"]:not([rel=prev])')
          .evaluateAll((nodes) => nodes.map((n) => n.pathname)),
        expected.map((t) => t.href),
      );
    } else {
      assert.equal(await trail.locator('.path-station').getAttribute('href'), '/viagem/' + d.group + '/');
    }
    if (
      [
        'viagem-paralaxe',
        'quando-o-atrito-cede',
        'viagem-endereco',
        'quantos-fotons-fazem-uma-deteccao',
      ].includes(d.key)
    ) {
      if (await trail.locator('summary').count()) await click(trail.locator('summary'));
      await shot(d.key, '.path-passage');
    }
    if (d.key === 'quando-o-atrito-cede') {
      assert.equal(
        await page.locator('article a[href*="/orbita/"],article a[href*="/gravitacao/"]').count(),
        0,
      );
      await click(page.locator('.first-skip'));
      assert.match(await page.locator('.pull-demo svg').getAttribute('aria-label'), /8 N/);
      await shot('forcas', '.pull-demo');
    }
    if (d.key === 'dimensoes-de-um-modelo') {
      await click(page.locator('.first-skip'));
      const nums = await page.locator('.first-pair-row').last().locator('b').allTextContents();
      assert.deepEqual(nums, ['0,1414', '0,2828']);
      await shot('queda', '#grafico');
    }
    if (d.key === 'quanto-tempo-dura-uma-estrela') {
      assert.deepEqual(await page.locator('.clock-line b').allTextContents(), [
        '10 bilhões de anos',
        '8,54 bilhões de anos',
      ]);
      await shot('estrela', '.star-clocks');
      await click(page.locator('.first-skip'));
      assert.match(await page.locator('.clock-line b').last().textContent(), /1,01/);
    }
    await fullWidth();
    if (i % 10 === 0) console.log(i + 1, d.key);
    if (i === directory.length - 1) break;
    await click(trail.locator('[rel=next]'));
  }
  assert.equal(await trail.locator('[rel=next]').count(), 0);
  assert.equal(await trail.locator('.path-next').getAttribute('href'), '/painel/');
  await click(trail.locator('[rel=prev]'));
  await page.locator('[data-step="117"]').waitFor();
  await go('/viagem/orbita/');
  await click(page.getByRole('button', { name: 'Entender a experiência', exact: true }));
  await click(page.getByRole('button', { name: 'Registrar descoberta', exact: true }));
  await page.locator('.jr-conclusion a').waitFor();
  const next = directory[directory.findIndex((p) => p.key === 'viagem-orbita') + 1].href;
  for (const [url, selector] of [
    ['/', '.jr-invite .jr-action'],
    ['/mapa/', '.jr-map .jr-action'],
    ['/painel/', 'a.btn.light'],
    ['/programa/', '.orbit-resume'],
  ]) {
    await go(url);
    await page
      .locator(selector + '[href="' + next + '"]')
      .first()
      .waitFor();
  }
  assert.deepEqual(issues, []);
  console.log('117 avanços, 82 retornos, 36 estações e retomada em quatro superfícies aprovados', mode);
} finally {
  await browser.close();
}
