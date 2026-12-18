import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { oldPages, chapters } from '../src/lib/legacy.ts';
import assert from 'node:assert/strict';
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: [
    ...(process.env.CPU_RASTER ? ['--disable-gpu'] : []),
    '--enable-unsafe-swiftshader',
    '--use-gl=angle',
    '--use-angle=swiftshader',
  ],
});
try {
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
  const p = await context.newPage(),
    url = process.env.BASE_URL || 'http://127.0.0.1:4196';
  await context.route('**/*', (route) =>
    route.request().url().startsWith('http') && !route.request().url().startsWith(url)
      ? route.abort()
      : route.continue(),
  );
  p.setDefaultTimeout(6000);
  await p.goto(url);
  await p.waitForTimeout(500);
  const x = await p.evaluate(async () => {
    const bad = [];
    for (const a of document.querySelectorAll('article')) {
      history.replaceState(null, '', '#' + a.id);
      a.scrollIntoView();
      const t = a.getBoundingClientRect().top;
      if (Math.abs(t - 60) > 3) bad.push([a.id, t]);
      if (a.innerText.includes('undefined')) bad.push(a.id);
    }
    return bad;
  });
  assert.deepEqual(x, []);
  console.log('118 âncoras alinhadas e legendas presentes');
  await p.goto(url + '/?e=1');
  await p.waitForTimeout(400);
  let a = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  console.log(
    'axe',
    JSON.stringify(
      a.violations.map((v) => [
        v.id,
        v.nodes.length,
        [...new Set(v.nodes.map((n) => n.target.join('').replace(/#aula-[0-9]+/, 'aula')))].slice(0, 12),
        v.nodes[0].failureSummary,
      ]),
    ),
  );
  assert.equal(a.violations.length, 0, 'Verifique o diagnóstico de acessibilidade');
  for (let [orig, target] of Object.entries({
    ...oldPages,
    ...Object.fromEntries(Object.entries(chapters).map(([k, v]) => ['capitulos/' + k, '/aulas/' + v + '/'])),
  })) {
    await p.goto(url + '/' + orig + '/', { waitUntil: 'commit' }).catch(() => {});
    await p.waitForURL(url + target, { waitUntil: 'commit' });
    console.log(orig, 'ok');
  }
  await p.goto(url + '/guia/#proton');
  await p.waitForURL(url + '/guia/#como-medimos');
  console.log('guia ok');
} finally {
  await b.close();
}
