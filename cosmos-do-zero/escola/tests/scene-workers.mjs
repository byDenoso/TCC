import assert from 'node:assert/strict';

const options = {viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true};
async function waitWorker(page, selector='.lab-webgl') {
  const target=page.locator(selector);
  await target.scrollIntoViewIfNeeded();
  await target.locator('[data-renderer="worker"]').waitFor({timeout:30000});
  assert.equal(page.workers().length,1);
  return target.locator('canvas');
}
async function stableShot(canvas,page) {
  let previous;
  for(let i=0;i<12;i++) {
    const image=await canvas.screenshot();
    if(previous?.equals(image))return image;
    previous=image;await page.waitForTimeout(250);
  }
  throw Error('The paused scientific canvas did not settle.');
}
export async function verifyWorkerScenes(browser,base) {
  const page=await browser.newPage({...options,reducedMotion:'no-preference'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try {
    await page.goto(base+'/laboratorios/rotacao/');
    const canvas=await waitWorker(page);
    const worker=page.workers()[0];
    await worker.evaluate(()=>{globalThis.__sceneDraws=0;for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){const fn=WebGL2RenderingContext.prototype[name];WebGL2RenderingContext.prototype[name]=function(...args){globalThis.__sceneDraws++;return fn.apply(this,args);};}});
    const count=()=>worker.evaluate(()=>globalThis.__sceneDraws);
    for(let i=0;i<20 && !await count();i++)await page.waitForTimeout(100);
    assert(await count()>0,'Visible worker must actually render');
    assert.equal(await canvas.evaluate(c=>getComputedStyle(c).touchAction),'pan-y');
    await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));
    await page.waitForFunction(()=>document.querySelector('.lab-webgl').getBoundingClientRect().bottom<0);
    await page.waitForTimeout(450);const before=await count();await page.waitForTimeout(450);
    assert.equal(await count(),before,'Worker must not submit invisible draws');
    await canvas.scrollIntoViewIfNeeded();for(let i=0;i<20&&(await count())===before;i++)await page.waitForTimeout(100);
    assert(await count()>before,'Worker resumes after intersection');
    await page.goto(base+'/trilhas/');assert.equal(page.workers().length,0,'Navigation must release worker');
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
  const shots=[];
  for(const backend of ['worker','main']){
    const p=await browser.newPage({...options,reducedMotion:'reduce'});
    try {
      if(backend==='main')await p.addInitScript(()=>{const Original=window.Worker;window.Worker=class extends Original{constructor(){throw Error('worker startup disabled for genuine fallback');}};});
      await p.goto(base+'/laboratorios/ondas/');
      const target=p.locator('.lab-webgl');await target.scrollIntoViewIfNeeded();await target.locator('[data-renderer="'+backend+'"]').waitFor({timeout:30000});
      const c=target.locator('canvas');
      if(backend==='worker'){
        const revision=Number(await target.locator('[data-renderer="worker"]').getAttribute('data-requested-revision'));
        // A resize notification with unchanged size/geometry still commits a revision in demand mode.
        await p.evaluate(()=>window.dispatchEvent(new Event('resize')));
        await p.waitForFunction(previous=>{const data=document.querySelector('.lab-webgl [data-renderer="worker"]')?.dataset;return Number(data?.paintedRevision)>previous&&data?.paintedRevision===data.requestedRevision;},revision,{polling:250});
      }
      await p.waitForTimeout(500);shots.push({image:(await stableShot(c,p)).toString('base64'),size:await c.evaluate(c=>[c.width,c.height])});
      if(backend==='main')assert.equal(p.workers().length,0);
    }finally{await p.close();}
  }
  assert.deepEqual(shots[0].size,shots[1].size,'Identical backing resolution');
  const p=await browser.newPage();
  try{
    const comparison=await p.evaluate(async images=>{
      async function decode(base64){const image=await createImageBitmap(new Blob([Uint8Array.from(atob(base64),c=>c.charCodeAt(0))],{type:'image/png'}));const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);return ctx.getImageData(0,0,canvas.width,canvas.height).data;}
      const [a,b]=await Promise.all(images.map(decode));if(a.length!==b.length)throw Error('inconsistent pixel dimensions');let changed=0,lit=0,delta=0;for(let i=0;i<a.length;i+=4){let max=0;for(let j=0;j<3;j++)max=Math.max(max,Math.abs(a[i+j]-b[i+j]));if(max>1)changed++;delta+=max;if(a[i]+a[i+1]+a[i+2]>96)lit++;}return {pixels:a.length/4,changed,lit,delta};
    },shots.map(s=>s.image));
    assert(comparison.lit>100,'The PNG must contain rendered scientific geometry');
    assert(comparison.changed/comparison.pixels<0.001,'Worker and fallback must be pixel equivalent within one digital unit: '+JSON.stringify(comparison));
    return comparison;
  }finally{await p.close();}
}
