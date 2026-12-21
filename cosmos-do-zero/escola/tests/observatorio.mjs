import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { directory } from '../src/journey/thread.ts';
import { oldPages, chapters } from '../src/lib/legacy.ts';
import { mkdirSync, writeFileSync } from 'node:fs';
const url = process.env.BASE_URL || 'http://127.0.0.1:4196';
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: [...(process.env.CPU_RASTER ? ['--disable-gpu'] : []),'--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const phone = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
};
const report = { browser: b.version(), phone, cold: [], fail: [] };
mkdirSync('test-results', { recursive: true });
const save = () => writeFileSync('test-results/observatorio.json', JSON.stringify(report, null, 2));
const check = (v, name) => {
  if (!v) report.fail.push(name);
  else console.log(name, 'ok');
  save();
};
try {
  if (!process.env.SKIP_LCP) {
    for (let i = 0; i < Number(process.env.LCP_RUNS || 3); i++) {
      const p = await b.newPage(phone),
        s = await p.context().newCDPSession(p);
      await s.send('Network.enable');
      await s.send('Network.setCacheDisabled', { cacheDisabled: true });
      await s.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 80,
        downloadThroughput: 1000000,
        uploadThroughput: 250000,
        connectionType: 'cellular4g',
      });
      await s.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await p.addInitScript(() => {
        new PerformanceObserver((l) => {
          for (const e of l.getEntries())
            window.lcp = [e.startTime, e.element?.tagName, e.url?.split('/').pop()];
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      });
      await p.goto(url);
      await p.waitForTimeout(2500);
      report.cold.push(
        await p.evaluate(() => ({
          lcp: window.lcp,
          bytes: performance
            .getEntriesByType('resource')
            .reduce((a, x) => a + x.transferSize, performance.getEntriesByType('navigation')[0].transferSize),
          media: performance.getEntriesByType('resource').filter((e) => /mp4|glb/.test(e.name)).length,
        })),
      );
      console.log(report.cold.at(-1));
      save();
      await p.close();
    }
  }
  const p = await b.newPage(phone);
  p.setDefaultTimeout(12000);
  p.setDefaultNavigationTimeout(25000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await p.goto(url);
  await p.waitForTimeout(400);
  const nav = async (n) => {
    // O endereço abre o capítulo da aula.
    await p.evaluate((n) => {
      if (location.hash !== '#aula-' + n) location.hash = 'aula-' + n;
      else document.querySelector('#aula-' + n).scrollIntoView();
    }, n);
    await p.waitForTimeout(160);
  };
  const rows = await p
    .locator('article[data-lesson]')
    .evaluateAll((nodes) =>
      nodes.map((a) => [
        a.id,
        a.dataset.key,
        a.querySelector('details a').getAttribute('href'),
        a.querySelector('summary').textContent,
        a.querySelectorAll('details p').length,
      ]),
    );
  check(
    JSON.stringify(rows) ===
      JSON.stringify(directory.map((d) => ['aula-' + d.number, d.key, d.href, 'Mais detalhes', 3])),
    'ordem e âncoras',
  );
  check((await p.locator('.ex-ch').count()) === 10, 'capítulos');
  const paths = [
    ...directory.map((d) => d.href),
    ...Object.keys(oldPages).map((k) => '/' + k + '/'),
    ...Object.keys(chapters).map((k) => '/capitulos/' + k + '/'),
  ];
  for (let i = 0; i < paths.length; i += 6)
    await Promise.all(
      paths.slice(i, i + 6).map(async (path) => {
        const res = await fetch(url + path);
        const html = await res.text();
        const k = path.split('/')[1];
        const to = oldPages[k] || (k === 'capitulos' ? '/aulas/' + chapters[path.split('/')[2]] + '/' : null);
        if (res.status !== 200 || (to && !html.includes(to))) report.fail.push(path);
      }),
    );
  console.log(paths.length, 'rotas testadas', report.fail);
  await nav(6);
  const first = p.locator('#aula-6 summary');
  await first.focus();
  await p.keyboard.press('Enter');
  check((await p.locator('#aula-6 details[open]').count()) === 1, 'teclado');
  await p.keyboard.press('Enter');
  const bad = await p.evaluate(async () => {
    const articles = Array.from(document.querySelectorAll('[data-lesson]'));
    const bad = [];
    for (const a of articles) {
      a.scrollIntoView();
      const d = a.querySelector('details');
      d.open = true;
      const img = a.querySelector('img');
      try {
        await img.decode();
      } catch {
        bad.push(img.src);
      }
      if (
        !img.naturalWidth ||
        a.innerText.includes('undefined') ||
        a.querySelector('svg,table,math,.katex,canvas:not(.optics),.graph,[role=table]') ||
        /[0-9=∑∫√]/.test(a.innerText.trim().replace(a.id==='aula-75'&&a.querySelector('a.in-order[href="#aula-76"]')?'Continuar para a aula 76':'','')) ||
        a.scrollWidth > a.offsetWidth + 30
      )
        bad.push(a.id);
      d.open = false;
    }
    return bad;
  });
  check(!bad.length, '118 imagens e DOM sem gráficos ou números ' + bad.join(','));
  await nav(11);
  const playing = () =>
    p.evaluate(() =>
      Array.from(document.querySelectorAll('video'))
        .filter((v) => !v.paused)
        .map((v) => v.closest('article').id),
    );
  for (const n of [11, 26, 32, 47, 53]) {
    await nav(n);
    await p
      .waitForFunction((n) => {
        const v = document.querySelector('#aula-' + n + ' video');
        return v.currentTime > 0 && v.muted && v.playsInline;
      }, n)
      .catch(() => {});
    if(String(await playing())!=='aula-'+n) console.log('estado',n,await p.locator('#aula-'+n+' video').evaluate(v=>[v.paused,v.currentTime,v.readyState,v.getBoundingClientRect().top,v.error?.message,v.dataset.manual]));
    check(String(await playing()) === 'aula-' + n, 'filme ' + n);
  }
  await nav(58);
  check(!(await playing()).length, 'pausa fora');
  await p.evaluate(async () => {
    for (const a of document.querySelectorAll('article')) {
      if (a.closest('[hidden]')) {
        location.hash = a.id;
        await new Promise((r) => setTimeout(r, 60));
      }
      a.scrollIntoView();
      await new Promise(requestAnimationFrame);
      if ([...document.querySelectorAll('video')].filter((v) => !v.paused).length > 1)
        throw Error('simultâneos');
    }
  });
  await nav(114);
  await p.goto(url + '/');
  await p.waitForFunction(() => document.documentElement.dataset.ready === 'true');
  check(
    (await p
      .locator('.ex-resume')
      .first()
      .getAttribute('href')
      .catch(() => null)) === '#aula-114',
    'retomar',
  );
  await p.goto(url + '/?direto=1#aula-117');
  await p.waitForTimeout(500);
  check(
    await p.locator('#aula-117').evaluate((e) => Math.abs(e.getBoundingClientRect().top - 60) < 3),
    'âncora final',
  );
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await nav(26);
  check(!(await playing()).length && (await p.locator('#aula-26 img').isVisible()), 'reduzido');
  await p.locator('#aula-26 .ex-control').click();
  await p.waitForTimeout(500);
  check(String(await playing()) === 'aula-26', 'manual');
  await nav(50);
  await p.locator('.ex-switch').click();
  await p.waitForSelector('#aula-50 canvas[style*=opacity]', { timeout: 12000 }).catch(() => {});
  await p.waitForTimeout(400);
  check(
    await p
      .locator('#aula-50 canvas')
      .evaluate((e) => e.style.opacity === '1')
      .catch(() => false),
    'WebGL',
  );
  await p.screenshot({ path: 'test-results/disco.png' });
  await p
    .locator('#aula-50 input')
    .press('ArrowRight', { timeout: 1200 })
    .catch(() => {});
  await p
    .locator('.ex-switch')
    .click({ timeout: 1200 })
    .catch(() => {});
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.addInitScript(() => {
    HTMLMediaElement.prototype.play = function () {
      return Promise.reject(new DOMException('blocked'));
    };
  });
  await p.goto(url + '/?blocked=1#aula-11');
  await p.waitForTimeout(620);
  check(
    !(await playing()).length && (await p.locator('#aula-11 .ex-control').innerText()) === 'Reproduzir',
    'bloqueio de autoplay',
  );
  check(!errors.length, 'erros ' + errors.join(' '));
  const desk = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await desk.goto(url);
  for (const page of [desk, p]) {
    const w = page.viewportSize().width;
    await page.goto(url);
    await page.waitForTimeout(440);
    check(await page.evaluate(() => document.body.scrollWidth <= innerWidth), 'largura ' + w);
    for (const n of [0, 6, 50, 53, 117]) {
      if (n) await page.evaluate((n) => document.querySelector('#aula-' + n).scrollIntoView(), n);
      await page.waitForTimeout(250);
      await page.screenshot({ path: 'test-results/' + w + '-' + n + '.jpg' });
    }
  }
  console.log(report.fail);
  assert.deepEqual(report.fail, []);
} finally {
  save();
  await b.close();
}
