// Static story shares its reading preference with the React school.
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';
const base = process.env.BASE_URL || 'http://127.0.0.1:4173';
const report = process.env.JOURNEY_REPORT || 'test-results/universo';
mkdirSync(report, {recursive:true});
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE, args: ['--disable-gpu','--disable-dev-shm-usage'] });
const issues = [];
try {
  for (const [width,height] of [[1363,936],[768,1024],[390,844],[320,680]]) {
    const context = await browser.newContext({ viewport:{width,height}, colorScheme:'dark',
      reducedMotion:'no-preference', isMobile:width<500, hasTouch:width<500 });
    const page = await context.newPage();
    page.setDefaultTimeout(6500);
    page.on('pageerror', e => issues.push(e.message));
    const theme = page.getByRole('combobox', {name:'Tema', exact:true});
    const mode = () => page.locator('html').getAttribute('data-theme');
    await page.goto(base + '/programa/');
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
    await theme.selectOption('light');
    await page.goto(base + '/universo/');
    await page.waitForSelector('#navigation:visible');
    await page.waitForFunction(() => document.querySelector('#inicio').dataset.motion !== 'waiting');
    assert.equal(await mode(), 'light');
    assert.equal(await theme.inputValue(), 'light');
    assert.equal(await page.locator('.scene').count(), 8);
    // A cena começa sozinha quando a pessoa chega.
    assert.match(await page.locator('#inicio').getAttribute('data-motion'),/^(playing|finished)$/);
    await page.screenshot({path:report + '/story-' + width + '-light.png'});
    const check = async () => {
      const result = await page.evaluate(() => {
        const box = selector => document.querySelector(selector).getBoundingClientRect();
        const tabs = [...document.querySelectorAll('.masthead > :not([hidden])')].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect());
        const story = document.querySelectorAll('.scene');
        const regions = [...story].map(scene=>[scene.getBoundingClientRect(),scene.querySelector('.age').getBoundingClientRect(),
          scene.querySelector('.stage').getBoundingClientRect(),scene.querySelector('.copy').getBoundingClientRect()]);
        return {
          visible: tabs.every((b,i)=>b.left>=-1&&b.right<=innerWidth+1&&b.height>=43&&(i===0||b.left>=tabs[i-1].right-1)),
          fits: document.documentElement.scrollWidth <= innerWidth+1 && box('#navigation').right <= innerWidth+1,
          clear: regions.every(([scene,age,plate,copy])=> Math.min(plate.top,age.top,copy.top) >= scene.top+box('.masthead').height-1 &&
            Math.max(plate.bottom,copy.bottom) <= scene.bottom-box('#navigation').height+1)
        };
      });
      assert.deepEqual(result,{visible:true,fits:true,clear:true},width+': '+JSON.stringify(result));
    };
    await check();
    if (await page.locator('#inicio').getAttribute('data-motion') === 'finished') await page.locator('#motion').click();
    await page.waitForSelector('#inicio[data-motion="playing"]');
    await page.locator('#motion').click();
    await page.waitForSelector('#inicio[data-motion="paused"]');
    await theme.press('End');
    assert.equal(await mode(),'dark');
    assert.ok(await page.evaluate(()=>scrollY<1));
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForSelector('#motion[hidden]',{state:'attached'});
    await check();
    await page.locator('#next').click();
    await page.waitForFunction(()=>!document.querySelector('#previous').disabled);
    await page.locator('#previous').click();
    await page.waitForFunction(()=>document.querySelector('#previous').disabled);
    await theme.selectOption('system');
    await page.emulateMedia({colorScheme:'light'});
    await page.waitForFunction(()=>document.documentElement.dataset.theme==='light');
    await page.locator('#inicio summary').click();
    await page.waitForSelector('#inicio details[open]');
    const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    for(const issue of axe.violations) issues.push([width,issue.id,issue.nodes.map(n=>n.target)]);
    await theme.selectOption('dark');
    await page.goto(base + '/programa/');
    await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
    assert.equal(await theme.inputValue(),'dark');
    assert.equal(await mode(),'dark');
    await context.close();
    console.log('OK',width,height);
  }
} finally { await browser.close(); }
assert.deepEqual(issues,[]);
