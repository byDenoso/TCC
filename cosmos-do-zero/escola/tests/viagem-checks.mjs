import assert from 'node:assert/strict';

/** Viagem guiada da página inicial: estações, modelos sob demanda, navegação livre e alternativas. */
export async function verifyViagem(browser, base) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  try {
    const page = await context.newPage();
    const modelos = [];
    page.on('request', (r) => {
      const path = new URL(r.url()).pathname;
      if (path.startsWith('/viagem/') && path.endsWith('.glb')) modelos.push(path.split('/').pop());
    });
    await page.goto(base + '/programa/', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
    assert.equal(await page.locator('.viagem-estacao').count(), 9);
    assert.equal(modelos.length, 0, 'Nenhum modelo 3D é pedido antes de a viagem entrar na tela');
    assert.equal(await page.locator('.viagem-poster').count(), 1, 'Apenas o pôster da estação ativa é montado');

    // modo guiado: começar, ver o modelo substituir o pôster, mexer no controle e seguir
    await page.getByRole('link', { name: 'Começar a viagem', exact: true }).click();
    await page.waitForFunction(() => location.hash === '#luz');
    await page.waitForFunction(() => document.querySelector('.viagem-palco canvas'));
    await page.locator('.viagem-palco [data-renderer="worker"]').waitFor({timeout:30000});
    await page.waitForFunction(() => !document.querySelector('.viagem-poster[data-visivel="sim"]'), null, { timeout: 60000 });
    assert(modelos.includes('luz.glb'));
    const tempo = page.getByRole('slider', { name: 'Tempo desde o disparo' });
    await tempo.focus();
    await tempo.press('End');
    await page.locator('#luz .viagem-leituras').getByText('384.400').waitFor();
    assert.match(await page.locator('#luz .viagem-leituras').innerText(), /100/);
    await page.getByRole('link', { name: 'Próxima estação: Sistema Solar', exact: true }).click();
    await page.waitForFunction(() => location.hash === '#sistema-solar');
    await page.locator('.viagem-trilho > ol a[aria-current]').filter({ hasText: 'Sistema Solar' }).waitFor();

    // navegação livre pelo índice e por link direto
    await page.getByText('Escolher por onde seguir', { exact: true }).click();
    await page.locator('.viagem-indice').getByRole('link', { name: /A luz mais antiga/ }).click();
    await page.waitForFunction(() => location.hash === '#luz-fossil');
    const cmb = await page.locator('#luz-fossil .viagem-leituras').innerText();
    assert.match(cmb, /2,7255/);
    assert.match(cmb, /1,06/);
    assert.match(cmb, /160,2/);
    await page.goto(base + '/programa/#galaxias', { waitUntil: 'domcontentloaded' });
    await page.locator('.viagem-trilho > ol a[aria-current]').filter({ hasText: 'Galáxias' }).waitFor();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Largura ' + width);
    }
  } finally {
    await context.close();
  }

  // Celular: leaving the journey must neither draw invisibly nor destroy its camera/context.
  const movable = await browser.newContext({viewport:{width:390,height:844}, deviceScaleFactor:2,isMobile:true,hasTouch:true});
  try {
    await movable.addInitScript(() => {
      // Instrument the genuine compatibility renderer; the worker has its own WebGL realm.
      Object.defineProperty(HTMLCanvasElement.prototype, "transferControlToOffscreen", { value: undefined, configurable: true });
      window.__journeyDraws = 0;
      const p = WebGL2RenderingContext.prototype;
      for (const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
        const draw = p[name];
        p[name] = function (...args) { window.__journeyDraws++; return draw.apply(this,args); };
      }
    });
    const page = await movable.newPage();
    await page.goto(base + '/programa/#luz', {waitUntil:'domcontentloaded'});
    const canvas = page.locator('.viagem-palco canvas');
    await canvas.waitFor({timeout:30000});
    await page.waitForFunction(() => !document.querySelector('.viagem-poster[data-visivel="sim"]'), null, {timeout:60000});
    await canvas.evaluate(c => c.dataset.reuseProbe = 'retained');
    // Mark a real visitor interaction before scrolling, so initial hash recovery cannot restore the starting station.
    await page.keyboard.press('Escape');
    await page.evaluate(() => window.scrollTo({top:0, behavior:'instant'}));
    await page.waitForFunction(() => document.querySelector('.viagem-palco').getBoundingClientRect().top >= innerHeight);
    await page.waitForTimeout(500);
    const offscreen = await page.evaluate(() => window.__journeyDraws);
    await page.waitForTimeout(500);
    assert(await page.evaluate(() => document.querySelector('.viagem-palco').getBoundingClientRect().top >= innerHeight), 'Stage remains outside the viewport for the measurement');
    assert.equal(await canvas.count(), 1, 'The loaded stage remains mounted offscreen');
    assert.equal(await page.evaluate(() => window.__journeyDraws), offscreen, 'No offscreen render submissions');
    await page.locator('#luz').scrollIntoViewIfNeeded();
    assert.equal(await canvas.getAttribute('data-reuse-probe'), 'retained', 'The original context survives leaving the journey');
    await page.waitForFunction(n => window.__journeyDraws > n, offscreen, {timeout:30000});
    assert.equal(await page.locator('.viagem-poster[data-visivel="sim"]').count(), 0, 'Returning shows the retained scene, not a stale poster');
  } finally {
    await movable.close();
  }

  // sem WebGL: o pôster renderizado no Blender continua no palco
  const semGL = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });
  try {
    await semGL.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return String(type).startsWith('webgl') ? null : original.call(this, type, ...args);
      };
    });
    const page = await semGL.newPage();
    await page.goto(base + '/programa/#saturno', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
    await page.waitForFunction(() => document.querySelector('.viagem-poster[data-visivel="sim"]')?.getAttribute('src')?.endsWith('/saturno.webp'));
    assert.equal(await page.locator('.viagem-palco canvas').count(), 0);
    // o link direto termina de rolar depois da hidratação; só então a estação está na linha de leitura
    await page.waitForFunction(() => {
      const r = document.getElementById('saturno')?.getBoundingClientRect();
      return r && Math.abs(r.top - innerHeight * 0.56) < 40;
    });
    await page.getByRole('button', { name: 'Próxima estação' }).click();
    await page.waitForFunction(() => location.hash === '#estrelas');
    // toques seguidos no celular: cada um avança ou volta exatamente uma estação
    const contador = page.locator('.viagem-trilho-curto span');
    for (let k = 0; k < 3; k++) await page.getByRole('button', { name: 'Próxima estação' }).click();
    await contador.filter({ hasText: '07 / 09' }).waitFor();
    for (let k = 0; k < 2; k++) await page.getByRole('button', { name: 'Estação anterior' }).click();
    await contador.filter({ hasText: '05 / 09' }).waitFor();
  } finally {
    await semGL.close();
  }

  // sem JavaScript: texto completo das estações e menu funcional
  const estatico = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 740 } });
  try {
    const page = await estatico.newPage();
    await page.goto(base + '/programa/');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.equal(await page.locator('.viagem-estacao h3').count(), 9);
    await page.getByRole('button', { name: 'Abrir menu' }).click();
    await page.locator('#mobile-menu').getByRole('link', { name: 'Trilhas' }).click();
    assert.equal(new URL(page.url()).pathname, '/trilhas/');
  } finally {
    await estatico.close();
  }
}
