import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Assiste ao filme da abertura pelo caminho que uma pessoa faria, sem esperar cada fala terminar.
export async function verifyFilm(browser, base) {
  const context = await browser.newContext({ viewport: { width: 960, height: 600 } });
  const p = await context.newPage();
  p.setDefaultTimeout(30000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  p.on('response', (r) => r.status() >= 400 && errors.push(r.status() + ' ' + r.url()));
  await p.addInitScript(() => {
    window.heard = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when, from, long) {
      if (long) window.heard.push([Number(from.toFixed(2)), Number(long.toFixed(2))]);
      return start.apply(this, arguments);
    };
  });
  const ready = () => p.waitForFunction(() => document.documentElement.dataset.ready === 'true');
  const now = () =>
    p.evaluate(() => {
      const s = document.querySelector('.raio-stage');
      return (
        s && {
          at: s.dataset.scene + '/' + s.dataset.beat,
          gate: s.dataset.gate,
          end: !!document.querySelector('.raio-end'),
          busy: !!document.querySelector('.raio-loading,.veil.shut'),
          clock: document.querySelector('.raio-clock b')?.textContent,
        }
      );
    });
  // Leva o filme até o plano pedido, com os gestos feitos pelo teclado.
  async function until(goal, choices = {}) {
    const limit = Date.now() + 120000;
    while (Date.now() < limit) {
      const s = await now();
      if (s.busy) {
        await p.waitForTimeout(40);
        continue;
      }
      if (goal === 'fim' ? s.end : s.at === goal) return s;
      if (s.gate === 'choose') await p.locator('.raio-choices button').nth(choices[s.at] ?? 0).click();
      else if (s.gate === 'drag') await p.locator('.raio-drag').press('End').catch(() => {});
      else if (s.gate === 'hold') {
        await p.keyboard.down('Enter');
        await p.waitForFunction((at) => {
          const s = document.querySelector('.raio-stage');
          return s.dataset.scene + '/' + s.dataset.beat !== at || document.querySelector('.veil.shut');
        }, s.at);
        await p.keyboard.up('Enter');
      } else await p.locator('.raio-tools .ahead').click({ force: true }).catch(() => {});
      await p.waitForTimeout(30);
    }
    throw Error('O filme não chegou em ' + goal + '. Parou em ' + JSON.stringify(await now()));
  }
  const checks = [];
  await p.goto(base + '/', { waitUntil: 'domcontentloaded' });
  await ready();
  await p.getByRole('button', { name: 'Começar o filme' }).click();
  const place = await p.evaluate(() => scrollY);
  await p.locator('dialog.raio').waitFor();
  assert.equal(new URL(p.url()).hash, '#filme');

  await until('janela/apagar');
  assert.ok(await p.evaluate(() => document.activeElement.matches('.raio-hold')), 'O teclado já está no gesto');
  // Soltar no meio desfaz o gesto em vez de completar sozinho.
  await p.keyboard.down('Enter');
  await p.waitForTimeout(700);
  await p.keyboard.up('Enter');
  await p.waitForTimeout(300);
  assert.equal((await now()).at, 'janela/apagar');
  await until('apagado/apaga');
  await p.waitForFunction(() => window.heard.length > 0);
  assert.deepEqual((await p.evaluate(() => window.heard))[0], [0, 2.65], 'A primeira fala é a da aula 9');
  checks.push('gesto, narração e relógio');

  await until('dia/dia2');
  await p.locator('.raio-stage').focus();
  await p.keyboard.press('Space');
  await p.getByRole('button', { name: 'Continuar', exact: true }).waitFor();
  // O relógio é desenhado a cada quadro: numa máquina lenta ele ainda mostra o plano anterior logo após a pausa.
  await p.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  const held = await now();
  await p.waitForTimeout(700);
  assert.deepEqual(await now(), held, 'Pausado, nada anda');
  await p.getByRole('button', { name: 'Continuar', exact: true }).click();

  await until('voo/escolha');
  const issues = (await new AxeBuilder({ page: p }).include('dialog.raio').analyze()).violations;
  assert.deepEqual(issues.map((v) => [v.id, v.nodes.map((n) => n.target)]), []);
  await until('lua/arrasta', { 'voo/escolha': 0 });
  // A Lua segue a mão até o Sol.
  await p.mouse.move(300, 220);
  await p.mouse.down();
  await p.mouse.move(530, 265, { steps: 12 });
  await p.mouse.up();
  await p.waitForFunction(() => document.querySelector('.raio-stage').dataset.beat === 'total');
  checks.push('arrasto e escolha');

  // Voltar do navegador fecha o filme, e ele recomeça de onde parou.
  await until('estrela/aceso');
  await p.goBack();
  await p.locator('dialog.raio').waitFor({ state: 'detached' });
  assert.equal(new URL(p.url()).hash, '');
  assert.equal(await p.evaluate(() => scrollY), place, 'A página fica onde estava');
  const again = p.getByRole('button', { name: 'Continuar o filme' });
  await again.waitFor();
  assert.ok(await again.evaluate((el) => el === document.activeElement));
  await again.click();
  await p.locator('dialog.raio').waitFor();
  assert.ok((await until('estrela/aceso')).at);
  checks.push('sair e continuar');

  await until('fim', { 'estrela/massa': 1 });
  assert.deepEqual(await p.locator('.raio-roads button').allInnerTexts(), [
    'Seguir o raio até Saturno',
    'Ver o fim de uma estrela como o Sol',
  ]);
  await p.getByRole('button', { name: 'Seguir o raio até Saturno' }).click();
  await until('saturno/claro');
  await until('fim');
  assert.deepEqual(await p.locator('.raio-roads button').allInnerTexts(), ['Ver o fim de uma estrela como o Sol']);
  const lesson = p.locator('.raio-end li a').first();
  const target = await lesson.getAttribute('href');
  await lesson.click();
  await p.locator('dialog.raio').waitFor({ state: 'detached' });
  await p.waitForFunction((h) => location.hash === h, target);
  await p.waitForFunction((h) => {
    const r = document.querySelector(h).getBoundingClientRect();
    return r.top < innerHeight && r.bottom > 0 && r.height > 200;
  }, target);
  checks.push('final, caminho que faltava e passagem para a aula');
  assert.deepEqual(errors, []);
  await context.close();

  // Sem placa gráfica e pelo endereço direto, o filme ainda acontece com ilustrações.
  const plain = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });
  const q = await plain.newPage();
  q.setDefaultTimeout(30000);
  await q.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
      return /webgl/.test(kind) ? null : get.call(this, kind, ...rest);
    };
  });
  await q.goto(base + '/#filme', { waitUntil: 'domcontentloaded' });
  await q.locator('.raio-start button').tap();
  await q.locator('.raio-still').waitFor();
  await q.locator('.raio-stage[data-gate=hold]').waitFor();
  // Um toque rápido basta: o Sol se apaga sozinho.
  await q.locator('.raio-hold').tap();
  await q.locator('.raio-stage[data-scene=apagado]').waitFor();
  assert.ok(await q.locator('.raio-still').evaluate((el) => el.decode().then(() => el.naturalWidth > 0)));
  assert.ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  checks.push('sem WebGL, pelo endereço e com um toque');
  await plain.close();
  return checks;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.env.COSMOS_BROWSER_ARGS
    ? JSON.parse(readFileSync(process.env.COSMOS_BROWSER_ARGS, 'utf8'))
    : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || undefined, args });
  try {
    console.log('Filme:', (await verifyFilm(browser, process.env.BASE_URL || 'http://127.0.0.1:4173')).join(' · '));
  } finally {
    await browser.close();
  }
}
