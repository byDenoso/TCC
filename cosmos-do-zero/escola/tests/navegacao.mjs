import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const routes = [
  ['/', '/'],
  ['/mapa/', '/mapa/'],
  ['/trilhas/', '/mapa/'],
  ['/programa/', '/mapa/'],
  ['/aulas/medir-com-a-luz/', '/mapa/'],
  ['/viagem/abismo/', '/mapa/'],
  ['/laboratorios/', '/laboratorios/'],
  ['/laboratorios/ondas/', '/laboratorios/'],
  ['/escala/', '/laboratorios/'],
  ['/guia/', '/laboratorios/'],
  ['/universo/', '/laboratorios/'],
  ['/explorador/', '/laboratorios/'],
  ['/painel/', '/painel/'],
];
const places = ['/', '/mapa/', '/laboratorios/', '/painel/'];

/** A marca, os quatro lugares e a busca são os mesmos em qualquer página. */
export async function verifyNavigation(browser, base) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    for (const [route, here] of routes) {
      await page.goto(base + route, { waitUntil: 'domcontentloaded' });
      const state = await page.evaluate(() => {
        const brand = document.querySelector('header a[href="/"]');
        const nav = document.querySelector('header nav');
        const ink = (selector) => getComputedStyle(nav.querySelector(selector)).color;
        return {
          brand: !!brand?.querySelector('svg') && brand.textContent.includes('NEXO'),
          places: [...nav.querySelectorAll('a')].map((a) => a.getAttribute('href')),
          here: [...nav.querySelectorAll('[aria-current]')].map((a) => a.getAttribute('href')),
          // Sobre a foto da abertura os quatro nomes são brancos e só o peso muda.
          marked: location.pathname === '/' || ink('[aria-current]') !== ink('a:not([aria-current])'),
          titles: document.querySelectorAll('h1').length,
        };
      });
      assert.deepEqual(state, { brand: true, places, here: [here], marked: true, titles: 1 }, route);
    }

    // A busca abre com a tecla, encontra uma aula e fecha com Esc.
    await page.goto(base + '/painel/', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
    await page.keyboard.press('/');
    await page.locator('.nx-finder[open]').waitFor();
    await page.keyboard.type('buraco negro');
    const first = page.locator('.nx-finder li a').first();
    await first.waitFor();
    assert.match(await first.innerText(), /buraco negro/i);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('.nx-finder').open);
    await page.getByRole('button', { name: 'Buscar no site' }).click();
    await page.keyboard.type('zzzzz');
    await page.getByText('Nada com essas palavras. Tente uma destas perguntas.').waitFor();
    assert(await page.locator('.nx-finder li a').count(), 'Sem resultado, a busca sugere por onde começar');
  } finally {
    await context.close();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { chromium } = await import('@playwright/test');
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
  try {
    await verifyNavigation(browser, process.env.BASE_URL || 'http://127.0.0.1:4173');
    console.log('Marca, quatro lugares, busca e página atual iguais em todo o site');
  } finally {
    await browser.close();
  }
}
