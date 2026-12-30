/* Read-only local browser tests: PWA, interface, independently sourced sample data. */
const {chromium,expect}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base='http://127.0.0.1:8765';
const out='sovcontrol-report/browser';fs.mkdirSync(out,{recursive:true});
const rows=[];
async function run(browser,device,name,file,fn,serviceWorkers='block'){
  const mobile=device==='mobile'||device==='tablet';
  const context=await browser.newContext({viewport:device==='tablet'?{width:768,height:1024}:mobile?{width:390,height:844}:{width:1366,height:900},isMobile:mobile,hasTouch:mobile,serviceWorkers,reducedMotion:'reduce'});
  const page=await context.newPage();page.setDefaultTimeout(7000);
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await context.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  const rec={device,name,status:'pass',details:[]};
  try{
    const r=await page.goto(base+'/'+file,{waitUntil:'load',timeout:20000});assert(r?.ok(),'HTTP '+r?.status());
    await fn(page,context,rec);assert(!errors.length,errors.join('; '));
  }catch(e){rec.status='fail';rec.details.push(String(e));}
  finally{
    if(errors.length)rec.details.push(...errors);
    if(rec.status==='fail')await page.screenshot({path:path.join(out,name+'-'+device+'.png'),timeout:5000}).catch(()=>{});
    rows.push(rec);console.log(JSON.stringify(rec));await context.close();
  }
}
async function open(page,id){
  const el=page.locator(id);
  for(let i=0;i<5&&!await el.isVisible();i++){
    const closed=await el.locator('xpath=ancestor::details[not(@open)]').all();
    let clicked=false;
    for(const d of closed){const s=d.locator(':scope > summary');if(await s.isVisible()){await s.click();clicked=true;break}}
    if(!clicked)break;
  }
  await el.waitFor({state:'visible'});return el;
}
async function gold(page,ctx,rec){
  // Independent published table: https://whiteoutdata.com/data/hero-gear-xp-chart/
  // Single-level checkpoints; source is community data, not RU server certification.
  const quantity=await open(page,'#ecXpQuantity');await quantity.selectOption('1');
  await page.locator('#ecXpRedEnabled').selectOption('0');
  for(const [from,to,xp] of [[0,1,10],[9,10,55],[28,29,150],[29,30,160],[39,40,270],[59,60,680],[79,80,1400],[99,100,2400]]){
    await page.locator('#ecXpGoldTo').selectOption('100');
    await page.locator('#ecXpGoldFrom').selectOption(String(from));
    await page.locator('#ecXpGoldTo').selectOption(String(to));
    const actual=Number((await page.locator('#ecXpGoldNeed').innerText()).replace(/\s/g,''));
    assert.equal(actual,xp,'Gold XP '+from+'→'+to);
  }
  rec.details.push('8 независимых контрольных значений; источник Whiteout Data, сверка 29.11.2026');
}
async function consent(page,ctx,rec){
  const key='sova58-analytics-consent-v4',dialog=page.locator('#sova-metrika-consent'),settings=page.locator('#sova-metrika-open');
  await page.waitForFunction(()=>document.querySelector('#sova-metrika-consent')?.dataset.sovaBound==='1');
  assert.equal(await dialog.count(),1);
  assert(await dialog.isVisible(),'fresh visitor must see consent');
  const analytics=()=>page.locator('script[src*="mc.yandex.ru"],script[src*="googletagmanager.com/gtag/js"]').count();
  assert.equal(await analytics(),0,'no Yandex/GA before consent');
  await page.locator('#sova-metrika-decline').click();
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'declined');
  assert(!(await dialog.isVisible()));
  await page.reload({waitUntil:'load'});
  assert(!(await dialog.isVisible()));
  assert.equal(await analytics(),0,'decline persists after reload');
  await settings.click();
  await page.locator('#sova-metrika-accept').click();
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'accepted');
  await page.waitForFunction(()=>!!document.querySelector('script[src*="mc.yandex.ru"]')&&!!document.querySelector('script[src*="googletagmanager.com/gtag/js"]'));
  // All non-local traffic is blocked by run(); this tests DOM and consent only.
  const early=await ctx.newPage();
  let release;
  try{
    await early.addInitScript(k=>localStorage.removeItem(k),key);
    const held=new Promise(resolve=>{release=resolve});
    await early.route('**/analytics-metrika-v1.js?*',async r=>{await held;await r.continue()});
    await early.goto(base+'/index.html',{waitUntil:'commit'});
    const earlyDialog=early.locator('#sova-metrika-consent');
    await earlyDialog.waitFor({state:'visible',timeout:15000});
    assert.notEqual(await earlyDialog.getAttribute('data-sova-bound'),'1');
    await early.locator('#sova-metrika-decline').click();
    assert.equal(await early.evaluate(k=>localStorage.getItem(k),key),'declined');
    release();
    await early.waitForFunction(()=>document.querySelector('#sova-metrika-consent')?.dataset.sovaBound==='1');
    assert(!(await earlyDialog.isVisible()));
    assert.equal(await early.locator('script[src*="mc.yandex.ru"],script[src*="googletagmanager.com/gtag/js"]').count(),0);
  }finally{if(release)release();await early.close();}
  rec.details.push('Consent visible before its JS; early decline saved; normal accept/decline and reload checked; no live analytics traffic.');
}
async function dismissConsent(page){
  const decline=page.locator('#sova-metrika-decline');
  if(await decline.isVisible())await decline.click();
}
async function giftAndMenu(page,ctx,rec){
  await dismissConsent(page);
  const gift=page.locator('#sovaSupportTrigger'),modal=page.locator('#sovaSupportLayer');
  await gift.click();await modal.waitFor({state:'visible'});
  assert.equal(await modal.evaluate(el=>el.matches(':modal')),true,'gift must be in browser top layer');
  await modal.locator('.sova-support-close').click();
  await modal.waitFor({state:'hidden'});
  assert.equal(await gift.getAttribute('aria-expanded'),'false');
  await gift.click();await modal.waitFor({state:'visible'});
  await page.keyboard.press('Escape');await modal.waitFor({state:'hidden'});
  const toggle=page.locator('#mobileMenuToggle');
  if(await toggle.isVisible()){
    await toggle.click();assert.equal(await toggle.getAttribute('aria-expanded'),'true');
    await page.locator('#sovaMobileCloseV986').click();
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
  }
  rec.details.push('Gift opens in native top layer; real close button, Escape, reopen, mobile drawer after gift.');
}
async function heroNav(page,ctx,rec){
  await dismissConsent(page);
  const nav=page.locator('.jero-nav');await nav.waitFor({state:'visible'});
  await page.waitForFunction(()=>!!document.querySelector('#heroGuideNav') && !!document.querySelector('link[data-sovcontrol-readable]')?.sheet);
  await nav.scrollIntoViewIfNeeded();
  await nav.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
  await page.waitForTimeout(300);
  const result=await nav.evaluate(el=>{
    const bar=document.querySelector('nav.mobile-bottom-v424'),br=bar.getBoundingClientRect();
    const r=el.getBoundingClientRect();
    const links=[...el.querySelectorAll('a[href^="#"]')].map(a=>{const b=a.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,hit=document.elementFromPoint(x,y);return {href:a.getAttribute('href'),visible:x>=0&&x<innerWidth&&y>=0&&y<innerHeight,hit:!!hit&&a.contains(hit),target:!!document.getElementById(a.hash.slice(1))};});
    return {navBottom:r.bottom,barTop:br.width&&br.height&&getComputedStyle(bar).visibility!=="hidden"?br.top:innerHeight,position:getComputedStyle(el).position,viewport:innerWidth,forced:document.documentElement.classList.contains('force-desktop-root'),bodyClass:document.body.className,links};
  });
  assert.equal(result.position,'relative','guide navigation must be in flow on tablet: '+JSON.stringify(result));
  assert(result.links.filter(x=>x.visible).length>0,'no visible guide links');
  assert(result.links.every(x=>x.target&&(!x.visible||x.hit)),JSON.stringify(result));
  assert(result.navBottom<=result.barTop,'guide navigation overlaps bottom bar after scrolling');
  rec.details.push(JSON.stringify(result));
}
async function pwa(page,ctx,rec){
  const cdp=await ctx.newCDPSession(page);
  const info=await cdp.send('Page.getAppManifest');
  assert(info.url,'Manifest not found');assert(!info.errors?.some(e=>e.critical),'Critical manifest error');
  const data=JSON.parse(info.data);assert(data.start_url&&data.name&&data.display==='standalone');
  await page.evaluate(async()=>{
    await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Service worker not ready')),10000))]);
  });
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const result=await page.evaluate(async()=>{
    const reg=await navigator.serviceWorker.getRegistration();
    localStorage.setItem('sovcontrol-pwa-sentinel','retained');
    const before=await caches.keys();await reg.update();
    const response=await fetch('index.html?qa-fresh='+Date.now(),{cache:'no-store'});
    return {worker:reg.active?.scriptURL,updateViaCache:reg.updateViaCache,response:response.status,cacheNames:before};
  });
  assert(result.worker.includes('service-worker.js'));assert.equal(result.updateViaCache,'none');assert.equal(result.response,200);
  await page.reload();assert.equal(await page.evaluate(()=>localStorage.getItem('sovcontrol-pwa-sentinel')),'retained');
  rec.details.push('Manifest, активный service worker, update(), свежий сетевой запрос и сохранение localStorage. Офлайн-режим не требуется текущей архитектурой; реальную установку на iOS/Android не имитируем.');
}
(async()=>{
  const browser=await chromium.launch();
  try{
    for(const device of ['mobile','desktop']){
      await run(browser,device,'hero-xp','essence-mithril-calculator.html',gold);
      await run(browser,device,'consent','index.html',consent);
      await run(browser,device,'gift-menu','index.html',giftAndMenu);
      await run(browser,device,'pwa','index.html',pwa,'allow');
    }
    for(const n of ['hervor','karol','eleonora','ligeia'])await run(browser,'tablet','hero-nav-'+n,'hero-'+n+'.html',heroNav);
  }finally{await browser.close()}
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(rows,null,2));
  if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,'## 🦉 PWA, интерфейс, данные\n\n| Тест | Устройство | Результат |\n|---|---|---|\n'+rows.map(r=>'| '+r.name+' | '+r.device+' | '+r.status+' |').join('\n')+'\n');
  if(rows.some(r=>r.status==='fail'))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
