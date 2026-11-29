/* Read-only until all visual gates pass. Exact cascade, same-directory URLs. */
const fs=require('node:fs'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{PNG}=require('pngjs'),pixelmatch=require('pixelmatch');
const html=fs.readFileSync('index.html','utf8'),bundleName='home-cascade-bundle-qa10.css';
const names=['home-mobile-complete-v1047.css','home-royal-bundle-v1222.css','home-palace-bundle-v1066.css','home-grand-editorial-v1072.css','home-mobile-news-grid-v1078.css','home-vector-icons-v1074.css','home-mobile-smooth-scroll-v1086.css','home-premium-icons-v1100.css'];
const tags=[...html.matchAll(/<link\b[^>]*>/g)].filter(m=>names.some(n=>m[0].includes('href="'+n+'?')));
assert.equal(tags.length,names.length);
let end=tags[0].index, bundle='',before=0,markers=[];
for(let i=0;i<tags.length;i++){
 const t=tags[i],name=names[i];assert(t[0].includes('href="'+name+'?'),'unexpected order');
 assert(/^\s*$/.test(html.slice(end,t.index)),'non-adjacent styles, abort');
 const css=fs.readFileSync(name,'utf8');
 assert(!/@(?:import|charset|namespace|layer)\b/i.test(css),'unsafe cascade directive in '+name);
 before+=zlib.gzipSync(css).length;
 const media=t[0].match(/\bmedia="([^"]+)"/)?.[1];
 bundle+='\n/* '+name+' */\n'+(media?'@media '+media+'{\n'+css+'\n}\n':css+'\n');
 markers.push(...(t[0].match(/\bdata-[\w-]+(?:="[^"]*")?/g)||[]));
 end=t.index+t[0].length;
}
const candidateHtml=html.slice(0,tags[0].index)+'<link rel="stylesheet" href="'+bundleName+'?v=1" '+[...new Set(markers)].join(' ')+'/>'+html.slice(end);
const after=zlib.gzipSync(bundle).length;
const report={beforeGzip:before,afterGzip:after,checks:[],requests:[]};
fs.mkdirSync('css-review',{recursive:true});console.log('CSS_BUNDLE_SIZE',JSON.stringify(report));
async function capture(browser,width,optimized){
  const mobile=width<=820;
  const ctx=await browser.newContext({viewport:{width,height:width===320?740:width<=820?844:900},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
  await ctx.addInitScript(()=>{localStorage.setItem('sova58-analytics-consent-v4','declined')});
  await ctx.route('**/*',r=>{
    const url=new URL(r.request().url());
    if(url.hostname!=='127.0.0.1')return r.abort();
    if(optimized&&url.pathname==='/index.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:candidateHtml});
    if(optimized&&url.pathname==='/'+bundleName)return r.fulfill({contentType:'text/css; charset=utf-8',body:bundle});
    return r.continue();
  });
  const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const shots={};const cssRequests=new Set();page.on('request',r=>{if(r.resourceType()==='stylesheet'&&r.url().startsWith('http://127.0.0.1:8765/'))cssRequests.add(new URL(r.url()).pathname)});
  try{
    await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'load',timeout:30000});
    await page.waitForTimeout(1000);
    // Pause purely decorative motion equally for both versions, not any layout state.
    await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'});
    const shot=async label=>{await page.evaluate(async()=>{await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]);});await page.waitForTimeout(250);shots[label]=await page.screenshot({animations:'disabled',timeout:10000});};
    await shot('home');
    await page.evaluate(()=>window.scrollTo(0,Math.round(document.documentElement.scrollHeight*.35)));await shot('middle');
    await page.evaluate(()=>window.scrollTo(0,0));
    const toggle=page.locator('#mobileMenuToggle');if(await toggle.isVisible()){await toggle.click();await shot('menu');const close=page.locator('#sovaMobileCloseV986');if(await close.isVisible())await close.click();else await toggle.click();}
    const gift=page.locator('#sovaSupportTrigger');await gift.click({timeout:8000});await page.locator('#sovaSupportLayer').waitFor({state:'visible'});await shot('gift');await page.locator('#sovaSupportLayer .sova-support-close').click();
    await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await shot('bottom');
    assert.equal(errors.length,0,errors.join(';'));
    const geom=await page.evaluate(()=>({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight}));
    assert(geom.w<=width+8,'horizontal overflow');
    return {shots,geom,cssRequests:cssRequests.size};
  }finally{await ctx.close();}
}
(async()=>{
  const browser=await chromium.launch();
  try{
    for(const width of [320,390,768,1366]){
      const a=await capture(browser,width,false),b=await capture(browser,width,true);
      assert.deepEqual(b.geom,a.geom,'geometry changed at '+width);
      report.requests.push({width,before:a.cssRequests,after:b.cssRequests});
      for(const [label,buf] of Object.entries(a.shots)){
        const x=PNG.sync.read(buf),y=PNG.sync.read(b.shots[label]);assert.equal(x.width,y.width);assert.equal(x.height,y.height);
        const diff=new PNG({width:x.width,height:x.height});const changed=pixelmatch(x.data,y.data,diff.data,x.width,x.height,{threshold:.1});const ratio=changed/(x.width*x.height);
        report.checks.push({width,label,changedPercent:ratio*100});
        if(ratio>.001){
          fs.writeFileSync('css-review/'+width+'-'+label+'-before.png',buf);
          fs.writeFileSync('css-review/'+width+'-'+label+'-after.png',b.shots[label]);
          fs.writeFileSync('css-review/'+width+'-'+label+'-diff.png',PNG.sync.write(diff));
        }
      }
    }
  }finally{await browser.close();fs.writeFileSync('css-review/results.json',JSON.stringify(report,null,2));console.log('CSS_REVIEW',JSON.stringify(report));}
  assert(report.checks.every(r=>r.changedPercent<=.1),'visual equivalence gate failed');
  assert(report.requests.every(r=>r.after<r.before),'no request reduction');
  assert(after<=before*1.1,'bundle gzip exceeds 10% allowance');
  fs.writeFileSync(bundleName,bundle);fs.writeFileSync('index.html',candidateHtml);
  console.log('CSS_BUNDLE_APPROVED');
})().catch(e=>{console.error(e);process.exitCode=1});
