import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

// Percurso da página inicial: capítulos, barra, palpite e cena que se abre sozinha.
export async function verifyPathway(browser, base) {
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
  ]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 800 });
    const p = await context.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(12000);
    const at = (n) =>
      p
        .waitForFunction((n) => {
          const box = document.getElementById('aula-' + n).getBoundingClientRect();
          return (
            !document.documentElement.dataset.passing &&
            location.hash === '#aula-' + n &&
            document.activeElement?.id === 'aula-' + n &&
            Math.abs(box.top - 63) < 6 &&
            document.querySelector('.pathway .path-next')?.getAttribute('href') === '#aula-' + (n + 1)
          );
        }, n)
        .catch(async () => {
          // O estado na hora da falha diz qual das condições não chegou.
          const state = await p.evaluate(
            (n) => ({
              hash: location.hash,
              focus: document.activeElement?.id,
              top: document.getElementById('aula-' + n).getBoundingClientRect().top,
              passing: document.documentElement.dataset.passing,
              next: document.querySelector('.pathway .path-next')?.getAttribute('href'),
            }),
            n,
          );
          throw new Error('Aula ' + n + ' fora do lugar em ' + width + ' px: ' + JSON.stringify(state));
        });
    const open = () =>
      p
        .locator('.ex-ch')
        .evaluateAll((all) =>
          all.filter((e) => !e.querySelector('.chapter-lessons').hidden).map((e) => e.id),
        );
    await p.goto(base + '/', { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => document.documentElement.dataset.ready === 'true');
    assert.equal(await p.locator('[data-lesson]').count(), 118);
    assert.deepEqual(await open(), ['capitulo-1']);
    await p.getByRole('link', { name: 'Escolher por onde começar' }).click();
    await p.waitForFunction(() => location.hash === '#atalhos' && document.activeElement?.id === 'atalhos');
    await p.evaluate(() => (location.hash = 'aula-1'));
    await at(1);
    const next = p.locator('.pathway .path-next');
    // Um aparelho lento pode congelar logo depois do toque. A página não pode somar duas rolagens.
    await p.evaluate(() =>
      document.addEventListener(
        'click',
        () =>
          setTimeout(() => {
            const start = performance.now();
            while (performance.now() - start < 1700);
          }),
        { once: true },
      ),
    );
    await next.click();
    await at(2);
    assert.equal(await p.locator('#aula-2 .ex-window.reveal').count(), 0, 'O palpite vem antes da cena');
    await p.locator('#aula-2 .guess button').nth(1).click();
    await p.locator('#aula-2 .play-lab.running').waitFor();
    await next.click();
    await at(3);
    await p.locator('#aula-3 .ex-window.reveal').waitFor();
    await p.waitForFunction(() => !document.querySelector('#aula-3 .play-lab.running'));
    await p.waitForTimeout(260);
    assert.equal(
      await p.evaluate(() => localStorage.getItem('cosmos:gesto:3')),
      null,
      'A abertura não conta como gesto',
    );
    assert.equal(
      await p.evaluate(() => localStorage.getItem('cosmos:estrelas:1')),
      null,
      'A abertura não acende estrela',
    );
    await p.evaluate(() => (location.hash = 'aula-6'));
    await at(6);
    await next.click();
    await at(7);
    assert.deepEqual(await open(), ['capitulo-2']);
    await p.goBack();
    await at(6);
    assert.deepEqual(await open(), ['capitulo-1']);
    await p.locator('#capitulo-3 .open-chapter').click();
    await p.waitForFunction(
      () => Math.abs(document.getElementById('capitulo-3').getBoundingClientRect().top - 66) < 24,
    );
    assert.deepEqual(await open(), ['capitulo-3']);
    await p.goto(base + '/#aula-108');
    await p.reload();
    await at(108);
    assert.deepEqual(await open(), ['capitulo-10']);
    assert.deepEqual(errors, []);
    await context.close();
  }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { chromium } = await import('@playwright/test');
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
  try {
    await verifyPathway(browser, process.env.BASE_URL || 'http://127.0.0.1:4173');
    console.log('Percurso: capítulos, barra, palpite e abertura das cenas');
  } finally {
    await browser.close();
  }
}
