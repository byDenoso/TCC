import assert from 'node:assert/strict';
import { verifyViagem } from './viagem-checks.mjs';
import { verifySiteMotion } from './site-motion.mjs';
import { verifyWorkerScenes } from './scene-workers.mjs';
import { verifyLabPerformance } from './lab-performance.mjs';
import { verifyMobileUsability } from './mobile-usability.mjs';
import { verifyExpansion } from './expansion-checks.mjs';
import { verifyPathway } from './percurso.mjs';
import { verifyNavigation } from './navegacao.mjs';
import { verifyFilm } from './raio.mjs';
import { verifyPremium } from './premium-checks.mjs';
import { verifyLessonScenes } from './lesson-scenes.mjs';
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const base = (process.env.BASE_URL || 'http://127.0.0.1:4173').replace(/\/$/, '');
const extraArgs = process.env.COSMOS_BROWSER_ARGS
  ? JSON.parse(await readFile(process.env.COSMOS_BROWSER_ARGS, 'utf8'))
  : [];
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: [
    ...extraArgs,
    '--no-zygote',
    '--disable-dev-shm-usage',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
  ],
});
const bank = JSON.parse(await readFile('src/server/answer-bank.json', 'utf8'));
const labBank = JSON.parse(await readFile('src/server/lab-bank.json', 'utf8'));
const artifacts = 'test-results';
await mkdir(artifacts, { recursive: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: 'reduce',
});
const p = await context.newPage();
const errors = [];
p.on('pageerror', (e) => errors.push(e.message));
async function page(path) {
  let r = await p.goto(base + path, { waitUntil: 'domcontentloaded' });
  assert.equal(r?.status(), 200, path);
  await p.waitForFunction(() => document.documentElement.dataset.ready === 'true');
  assert((await p.locator('main h1').count()) > 0, path);
}
async function setRange(el, value) {
  await el.evaluate((input, value) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, String(value));
}
const checks = [];
try {
  await page('/laboratorios/');
  await p.getByRole('link', { name: /^História do Universo/ }).first().click();
  await p.waitForURL(base + '/universo/');
  assert.equal(await p.locator('main .scene').count(), 8);
  await p.waitForFunction(() => [...document.querySelectorAll('.scene')].every((scene) => scene.dataset.motion === 'finished'));
  assert.equal(await p.locator('#motion').isVisible(), false);
  await p.locator('#inicio summary').press('Enter');
  assert.equal(await p.locator('#inicio details').getAttribute('open'), '');
  await p.keyboard.press('Escape');
  await p.locator('#next').click();
  await p.waitForFunction(() => document.activeElement?.id === 'atomos-title');
  checks.push('História do Universo: link, oito cenas, movimento reduzido, fontes e navegação');
  await page('/guia/');
  const guide = p.locator('#cosmos-guia');
  assert.equal(await guide.locator('.gx-scene').count(), 11, 'Onze paradas no guia');
  await p.getByRole('link', { name: 'Começar pela Lua' }).click();
  const fit = p.getByRole('button', { name: 'Encaixar os planetas' });
  await fit.click();
  assert.equal(await p.locator('.gx-terralua').getAttribute('data-filled'), 'true');
  const earth = p.getByRole('slider', { name: /Terra, desenhada em escala/ });
  await earth.focus();
  await earth.press('Enter');
  assert.equal(await earth.getAttribute('aria-valuetext'), 'sobre uma mancha solar');
  const lamp = p.locator('#como-medimos input[type=range]');
  await setRange(lamp, 630);
  assert.equal(await p.locator('.gx-lampadas').getAttribute('data-matched'), 'true');
  await p.getByRole('button', { name: 'EN', exact: true }).click();
  assert.equal(await guide.getAttribute('lang'), 'en');
  await p.getByRole('heading', { name: 'The Universe, without formulas' }).waitFor();
  await p.getByRole('button', { name: 'PT', exact: true }).click();
  await p.goto(base + '/guia/#proton', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => location.hash === '#como-medimos');
  checks.push('Guia: onze paradas, planetas no vão, Terra na mancha solar, lâmpadas, idioma e links antigos');
  await page('/escala/');
  assert.equal(await p.locator('#cosmos-museum').getAttribute('data-screen'),'opening');
  await p.getByRole('link',{name:'Começar a viagem'}).click();
  await p.waitForSelector('#cosmos-museum[data-station="humano"]');
  const scale=p.locator('#cosmos-zoom');
  await scale.press('Home');
  assert.equal(await scale.inputValue(),await scale.getAttribute('min'));
  await p.waitForSelector('#cosmos-museum[data-station="proton"]');
  await scale.press('End');
  assert(Math.abs(Number(await scale.inputValue()) - Number(await scale.getAttribute('max'))) < 1e-12);
  await p.waitForSelector('#cosmos-museum[data-station="luz-fossil"]');
  await p.getByRole('button',{name:'EN',exact:true}).click();
  assert.equal(await p.locator('html').getAttribute('lang'),'en');
  await p.locator('.mu-route-select').selectOption('como-medimos');
  await p.waitForSelector('#cosmos-museum[data-screen="final"]');
  await p.getByRole('button',{name:'H₀ tension',exact:true}).click();
  assert(await p.getByText(/origin of the difference/i).isVisible());
  await p.getByRole('button',{name:'PT',exact:true}).click();
  await verifyExpansion(browser, base);
  checks.push('Bancada de Hubble, leitura sincronizada, comparação e movimento reduzido');
  await page('/programa/');
  assert.match(await p.title(), /Aulas por tamanho · Cosmos do Zero/);
  await p
    .locator('main img')
    .first()
    .evaluate((i) => i.decode());
  await p.screenshot({ path: artifacts + '/inicio-desktop.png' });
  await p.locator('.school-catalog .school-lesson').first().click();
  await p.waitForURL('**/aulas/**');
  const slug = new URL(p.url()).pathname.split('/')[2];
  assert((await p.locator('.katex').count()) > 0);
  checks.push('Início, primeira aula e KaTeX');
  await p.getByRole('button', { name: 'Favoritar' }).click();
  await p.getByText('Minhas anotações', { exact: true }).click();
  await p.getByRole('textbox', { name: 'Anotação sobre a aula' }).fill('A luz fornece uma régua de tempo.');
  await p.getByRole('button', { name: 'Salvar anotação' }).click();
  await p.getByText('Tentar o exercício da trilha', { exact: true }).click();
  await p.locator('.answer-label input').fill(String(bank[slug].exercise.answer));
  await p.getByRole('button', { name: 'Verificar resposta' }).click();
  await p.getByRole('status').filter({ hasText: 'Resposta correta' }).waitFor();
  await page('/painel/');
  await p.getByText(/1 de 82 aulas com exercício resolvido/).waitFor();
  await p.getByRole('button', { name: 'Favoritos', exact: true }).click();
  assert((await p.locator('.activity a').count()) === 1);
  await p.getByRole('button', { name: 'Anotações', exact: true }).click();
  assert.match(await p.locator('.activity').innerText(), /régua de tempo/);
  await p.reload();
  await p.getByText(/1 de 82 aulas com exercício resolvido/).waitFor();
  checks.push('Resposta, favorito, nota e progresso após recarga');
  await page('/avaliacao/1/');
  const items = Object.entries(bank).filter(([, v]) => v.level === 1 && v.order === 2);
  const groups = p.locator('.exam-question');
  for (let i = 0; i < (await groups.count()); i++) {
    const g = groups.nth(i),
      legend = await g.locator('legend').innerText();
    const entry = items.find(([, v]) => legend.includes(v.exercise.prompt));
    assert(entry, 'Questão encontrada no módulo');
    const q = entry[1].exercise;
    if (q.kind === 'choice') await g.getByRole('radio').nth(q.answer).check();
    else await g.getByRole('textbox').fill(String(q.answer));
  }
  await p.getByRole('button', { name: 'Corrigir avaliação' }).click();
  await p.getByText(/5 de 5 respostas corretas/).waitFor();
  checks.push('Avaliação de módulo e nota 5/5');
  await page('/trilhas/');
  await p.getByRole('searchbox').fill('quântica');
  await p.getByText(/2 aulas no currículo/).waitFor();
  await page('/laboratorios/');
  const links = await p.locator('.index-card').evaluateAll((els) => els.map((a) => a.pathname));
  assert.equal(links.length, 15);
  for (const href of links) {
    await page(href);
    const lab = p.locator('.laboratory');
    const select = lab.getByRole('combobox');
    await lab.getByRole('button', { name: 'Fixar referência' }).click();
    await select.selectOption('1');
    await lab.locator('.baseline').waitFor({ state: 'attached' });
    assert.equal(
      await lab.locator('.baseline').evaluate((path) => getComputedStyle(path).strokeDasharray !== 'none'),
      true
    );
    await lab.getByRole('button', { name: 'Reiniciar' }).click();
    assert.equal(await lab.locator('.baseline').count(), 0);
    assert(await lab.locator('.plotline').getAttribute('d'));
    assert(!/NaN|Infinity/.test(await lab.locator('.metric').innerText()));
    const labId = href.split('/').filter(Boolean).at(-1),
      target = labBank[labId];
    const controls = lab.locator('.controls input[type=range]');
    for (let j = 0; j < target.values.length; j++) await setRange(controls.nth(j), target.values[j]);
    await lab.getByRole('button', { name: 'Medir em t = 0' }).click();
    await lab.locator('.challenge input').fill(String(target.metric));
    await lab.getByRole('button', { name: 'Registrar medida' }).click();
    await lab.getByText('Medida reproduzida. Experimento registrado.', { exact: true }).waitFor();
    // com WebGL, a bancada já abre na cena 3D
    await lab.locator('canvas').waitFor({ timeout: 15000 });
    await lab.locator('[data-renderer="worker"]').waitFor({timeout:30000});
    await p.waitForTimeout(250);
    assert(await lab.locator('canvas').evaluate((c) => c.width > 0 && c.height > 0));
    if (labId === 'orbitas') {
      const canvas = lab.locator('canvas');
      const bodySeparation = async () => {
        const data = (await canvas.screenshot()).toString('base64');
        return p.evaluate(async (encoded) => {
          const image = new Image();
          image.src = 'data:image/png;base64,' + encoded;
          await image.decode();
          const surface = document.createElement('canvas');
          surface.width = image.width;
          surface.height = image.height;
          const ctx = surface.getContext('2d');
          ctx.drawImage(image, 0, 0);
          const pixels = ctx.getImageData(0, 0, image.width, image.height).data;
          const bodies = [
            [0, 0, 0],
            [0, 0, 0],
          ];
          for (let i = 0; i < pixels.length; i += 4) {
            const r = pixels[i],
              g = pixels[i + 1],
              b = pixels[i + 2];
            const k = r > 170 && r > b * 1.5 ? 0 : b > 150 && g > 110 && b > r * 1.8 ? 1 : -1;
            if (k < 0) continue;
            bodies[k][0] += (i / 4) % image.width;
            bodies[k][1] += Math.floor(i / 4 / image.width);
            bodies[k][2]++;
          }
          return {
            counts: bodies.map((b) => b[2]),
            separation: Math.hypot(
              bodies[1][0] / bodies[1][2] - bodies[0][0] / bodies[0][2],
              bodies[1][1] / bodies[1][2] - bodies[0][1] / bodies[0][2]
            ),
          };
        }, data);
      };
      await canvas.scrollIntoViewIfNeeded();
      const renderer = lab.locator('[data-renderer="worker"]');
      const awaitPaint = previous => p.waitForFunction(previous => {
        const node = document.querySelector('.laboratory [data-renderer="worker"]');
        return Number(node?.dataset.paintedRevision) > previous && node.dataset.paintedRevision === node.dataset.requestedRevision;
      }, previous, {polling:250}).catch(async error => {
        // Keep the actual render/revision/visibility state in CI's failure log.
        console.error('Paint timeout', previous, await p.evaluate(() => {
          const node = document.querySelector('.laboratory [data-renderer]');
          const canvas = node?.querySelector('canvas');
          return { data: node?.dataset, rect: node?.getBoundingClientRect().toJSON(), hidden: document.hidden,
            viewport:[innerWidth,innerHeight], canvas:[canvas?.width,canvas?.height],
            values:[...document.querySelectorAll('.controls input[type=range]')].map(input => input.value) };
        }));
        throw error;
      });
      const beforeInner = Number(await renderer.getAttribute('data-requested-revision'));
      await setRange(controls.nth(1), 0.212);
      await setRange(controls.nth(0), 1);
      await awaitPaint(beforeInner);
      const inner = await bodySeparation();
      const beforeOuter = Number(await renderer.getAttribute('data-requested-revision'));
      await setRange(controls.nth(0), 2);
      await awaitPaint(beforeOuter);
      const outer = await bodySeparation();
      assert(
        inner.counts.every((n) => n > 8) && outer.counts.every((n) => n > 8),
        'Sol e planeta visíveis em 3D'
      );
      assert(
        outer.separation / inner.separation > 1.8 && outer.separation / inner.separation < 2.2,
        JSON.stringify({ inner, outer })
      );
    }
    await lab.getByRole('button', { name: 'Usar 2D' }).click();
  }
  checks.push('15 bancadas com presets, referência, reinicialização, curva D3 e canvas 3D');
  await p.setViewportSize({ width: 390, height: 844 });
  await page('/programa/');
  await p.screenshot({ path: artifacts + '/inicio-celular.png' });
  await p.locator('.nx-tabs').getByRole('link', { name: 'Experimentos' }).click();
  await p.waitForURL('**/laboratorios/');
  for (const width of [320, 360]) {
    await p.setViewportSize({ width, height: 800 });
    await page('/programa/');
    const tabs = await p.locator('.nx-tabs a').evaluateAll((links) =>
      links.map((link) => link.getBoundingClientRect().toJSON()),
    );
    assert.equal(tabs.length, 4);
    assert(tabs.every((box) => box.left >= 0 && box.right <= width && box.width >= 44 && box.height >= 44));
    await p.locator('main').getByRole('link', { name: 'Por matéria' }).click();
    await p.waitForURL('**/trilhas/');
    await page('/aulas/entropia-fotons-e-neutrinos/');
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await p.getByText('Ver o cálculo e o exemplo resolvido', { exact: true }).click();
    const figures = await p.locator('.katex-display').evaluateAll((nodes) =>
      nodes
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => {
          const math = el.querySelector('.katex-html');
          el.focus();
          const start =
            document.activeElement === el &&
            math.getBoundingClientRect().left >= el.getBoundingClientRect().left - 1;
          el.scrollLeft = el.scrollWidth;
          return start && math.getBoundingClientRect().right <= el.getBoundingClientRect().right + 1;
        })
    );
    assert(figures.length > 0 && figures.every(Boolean), 'Ler os dois extremos da fórmula longa');
  }
  await p.setViewportSize({ width: 390, height: 844 });
  const audits = [];
  for (const path of [
    '/',
    '/trilhas/',
    '/aulas/' + slug + '/',
    '/laboratorios/orbitas/',
    '/laboratorios/expansao/',
    '/painel/',
    '/explorador/',
    '/aulas/dois-eventos-um-relogio/',
    '/assistir/dois-eventos-um-relogio/',
    '/assistir/escolha-do-referencial/',
    '/assistir/inclinacao-posicao-tempo/',
    '/assistir/distancia-de-frenagem/',
    '/assistir/altura-pelo-angulo/',
  ]) {
    await page(path);
    assert(
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      'Largura móvel ' + path
    );
    const scan = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    const issues = scan.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    audits.push([path, issues.map((v) => [v.id, v.nodes.map((n) => n.target).slice(0, 4)])]);
  }
  console.log('Auditoria a11y', JSON.stringify(audits));
  assert(
    audits.every((x) => x[1].length === 0),
    'Violações sérias de acessibilidade'
  );
  checks.push('Navegação móvel, 7 páginas sem overflow e auditoria axe');
  await p.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type.startsWith('webgl')) return null;
      return get.call(this, type, ...args);
    };
    Object.defineProperty(navigator, 'gpu', { value: undefined, configurable: true });
  });
  await page('/laboratorios/orbitas/');
  await p.getByRole('button', { name: 'Abrir 3D' }).click();
  await p.locator('.lab-svg').waitFor();
  await p.getByRole('button', { name: 'Animar' }).click();
  await p.waitForTimeout(350);
  await p.getByRole('button', { name: 'Pausar' }).click();
  checks.push('Laboratório em navegador sem WebGL');
  await verifyLessonScenes(browser, base);
  checks.push('Aulas: termodinâmica 3D, gráficos próprios e alternativa sem WebGL');
  await verifyPremium(browser, base);
  checks.push('Interface premium: bento, carregamento de imagens, movimento reduzido e quatro larguras');
  await verifyViagem(browser, base);
  checks.push('Museu e Escola: catálogo, aulas correspondentes, navegação sem JavaScript e links de retorno');
  await verifyMobileUsability(browser, base);
  await verifyNavigation(browser, base);
  checks.push('Marca, quatro lugares, busca e página atual iguais em todo o site');
  await verifyPathway(browser, base);
  checks.push('Filme da abertura: ' + (await verifyFilm(browser, base)).join(', '));
  checks.push('Percurso: capítulos, barra, palpite e abertura das cenas');
  checks.push('Usabilidade mobile: alvos de toque, leitura de gráficos, menu e largura');
  await verifySiteMotion(browser, base);
  checks.push('Movimento global, teclado, menu, modo reduzido e aba oculta');
  console.log('GPU lifecycle:', JSON.stringify(await verifyLabPerformance(browser, base)));
  checks.push('Laboratórios 3D: suspensão fora da tela, toque vertical, DPR e reutilização de buffers');
  console.log('Worker scenes:', JSON.stringify(await verifyWorkerScenes(browser,base)));
  checks.push('OffscreenCanvas: worker real, suspensão, retomada, fallback e equivalência visual');
  assert.deepEqual(errors, []);
  console.log(checks.join('\n'));
} finally {
  await browser.close();
}
