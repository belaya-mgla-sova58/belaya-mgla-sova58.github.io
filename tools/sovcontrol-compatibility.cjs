/* Real browser-engine checks, local only. No analytics, writes or live accounts. */
const {chromium,firefox,webkit}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const out='sovcontrol-report/compatibility';fs.mkdirSync(out,{recursive:true});
const base='http://127.0.0.1:8765';
const engine=process.argv[2]||'chromium',browserType={chromium,firefox,webkit}[engine];
const rows=[];
async function run(browser,device,name,fn){
 const mobile=device==='mobile';
 const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1366,height:900},hasTouch:mobile,...(engine==='firefox'?{}:{isMobile:mobile}),reducedMotion:name==='home'?'no-preference':'reduce',serviceWorkers:'block'});
 const page=await ctx.newPage();page.setDefaultTimeout(10000);
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 const rec={engine,device,name,status:'pass'};
 try{await fn(page);assert.equal(errors.length,0,errors.join('; '));}
 catch(e){rec.status='fail';rec.error=String(e);await page.screenshot({path:out+'/'+engine+'-'+device+'-'+name+'.png'}).catch(()=>{})}
 finally{rows.push(rec);console.log('COMPAT '+JSON.stringify(rec));await ctx.close()}
}
async function go(page,file){const r=await page.goto(base+'/'+file,{waitUntil:'load',timeout:30000});assert(r?.ok(),'HTTP '+r?.status());const deny=page.locator('#sova-metrika-decline');if(await deny.isVisible())await deny.click();}
async function home(page){
 await go(page,'index.html');
 const gift=page.locator('#sovaSupportTrigger'),modal=page.locator('#sovaSupportLayer');
 await gift.click();await modal.waitFor({state:'visible'});
 const close=modal.locator('#sovaSupportClose');
 await close.waitFor({state:'visible'});
 const hit=await close.evaluate(el=>{const r=el.getBoundingClientRect(),at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2),c=getComputedStyle(el);return {hit:el===at||el.contains(at),w:r.width,h:r.height,opacity:c.opacity,visibility:c.visibility}});
 assert(hit.hit&&hit.w>=44&&hit.h>=44&&Number(hit.opacity)>0&&hit.visibility==='visible',JSON.stringify(hit));
 await close.click();await modal.waitFor({state:'hidden'});
 const toggle=page.locator('#mobileMenuToggle');if(await toggle.isVisible()){await toggle.click();assert.equal(await toggle.getAttribute('aria-expanded'),'true');await page.locator('#sovaMobileCloseV986').click();assert.equal(await toggle.getAttribute('aria-expanded'),'false');}
 const w=await page.evaluate(()=>({actual:document.documentElement.scrollWidth,viewport:innerWidth}));assert(w.actual<=w.viewport+8,JSON.stringify(w));
}
async function search(page){
 await go(page,'index.html');
 const input=page.locator('input.site-search-input-v426:visible').first();
 await input.fill('медведь');await page.locator('.sova-search-output').filter({has:page.locator('a[href$="bear.html"]')}).first().waitFor({state:'visible'});
 const root=page.locator('[data-site-search]').filter({has:input});
 const output=root.locator('.sova-search-output');
 for(const [q,target] of [['мишка','bear.html'],['медвдь','bear.html'],['топка','furnace-calculator.html'],['миа','hero-mia.html'],['свс','svs-prep.html']]){
   await input.fill(q);
   await output.locator('a[href$="'+target+'"]').first().waitFor({state:'visible'});
   const urls=await output.locator('a[href]').evaluateAll(els=>els.map(e=>new URL(e.href).pathname));
   assert(!urls.some(x=>/card-duel-58|guess-hero|owl-cafe|daily-chest/.test(x)),'retired game returned');
 }
 // Verify every newly indexed page is actually reachable from the search UI.
 const extra=JSON.parse(fs.readFileSync('search-index-supplement.json','utf8')).items;
 for(const entry of extra){
   await input.fill(entry.title);
   await output.locator('a[href$="'+entry.url+'"]').first().waitFor({state:'visible'});
 }
 await input.fill('медведь');await root.locator('.sova-search-category').selectOption({label:'События'});
 await output.locator('a[href$="bear.html"]').waitFor({state:'visible'});
 await input.fill('');await input.press('Escape');
 assert.equal(await root.locator('.sova-search-panel.sova-search-visible').count(),0);
}
async function calculator(page){
 await go(page,'essence-mithril-calculator.html');
 const select=page.locator('#ecXpQuantity');
 for(let i=0;i<5&&!await select.isVisible();i++){
  const closed=await select.locator('xpath=ancestor::details[not(@open)]').all();
  let changed=false;for(const d of closed){const summary=d.locator(':scope > summary');if(await summary.isVisible()){await summary.click();changed=true;break}}
  if(!changed)break;
 }
 await select.selectOption('1');await page.locator('#ecXpRedEnabled').selectOption('0');
 await page.locator('#ecXpGoldTo').selectOption('100');await page.locator('#ecXpGoldFrom').selectOption('9');await page.locator('#ecXpGoldTo').selectOption('10');
 const value=await page.locator('#ecXpGoldFrom').inputValue();assert.equal(value,'9');
 const w=await page.evaluate(()=>({actual:document.documentElement.scrollWidth,viewport:innerWidth}));assert(w.actual<=w.viewport+8,JSON.stringify(w));
}
(async()=>{assert(browserType,'unknown engine');const browser=await browserType.launch();try{for(const device of ['mobile','desktop']){for(const [name,fn] of [['home',home],['search',search],['calculator',calculator]])await run(browser,device,name,fn)}}finally{await browser.close();fs.writeFileSync(out+'/'+engine+'.json',JSON.stringify(rows,null,2))}
if(rows.some(r=>r.status==='fail'))process.exitCode=1;})().catch(e=>{console.error(e);process.exitCode=1});
