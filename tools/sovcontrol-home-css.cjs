/* Conservative CSS compaction. Keep cascade order and all non-identical rules. */
const fs=require('node:fs'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const postcss=require('postcss');
const {chromium}=require('playwright'),{PNG}=require('pngjs'),pixelmatch=require('pixelmatch');
const path='site-home-v995.css',source=fs.readFileSync(path,'utf8'),root=postcss.parse(source);
let removed=0;
// Work backward within each parent: an exact later rule in the same context
// supersedes the earlier one. Never deduplicate across @layers or @media blocks.
function dedup(parent){
  if(parent.type==='atrule'&&/keyframes|font-face|page|property/i.test(parent.name))return;
  const seen=new Set();
  for(const node of [...(parent.nodes||[])].reverse()){
    if(node.type==='rule'&&node.nodes?.every(n=>n.type==='decl'||n.type==='comment')){
      const key=JSON.stringify([node.selector,node.nodes.filter(n=>n.type==='decl').map(n=>[n.prop,n.value,!!n.important])]);
      if(seen.has(key)){node.remove();removed++;}else seen.add(key);
    }else if(node.type==='atrule'&&node.nodes&&/^(media|supports|container)$/.test(node.name))dedup(node);
  }
}
dedup(root);
const candidate=root.toString(),before=zlib.gzipSync(source).length,after=zlib.gzipSync(candidate).length;
const report={removed,beforeRaw:Buffer.byteLength(source),afterRaw:Buffer.byteLength(candidate),beforeGzip:before,afterGzip:after,checks:[]};
fs.mkdirSync('css-review',{recursive:true});
console.log('CSS_SIZE',JSON.stringify(report));
async function capture(browser,width,optimized){
  const mobile=width<=820;
  const ctx=await browser.newContext({viewport:{width,height:width===320?740:width<=820?844:900},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
  await ctx.addInitScript(()=>{localStorage.setItem('sova58-analytics-consent-v4','declined')});
  await ctx.route('**/*',r=>{
    const url=new URL(r.request().url());
    if(url.hostname!=='127.0.0.1')return r.abort();
    if(optimized&&url.pathname==='/'+path)return r.fulfill({contentType:'text/css',body:candidate});
    return r.continue();
  });
  const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const shots={};
  try{
    await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'load',timeout:30000});
    await page.waitForTimeout(1000);
    // Pause purely decorative motion equally for both versions, not any layout state.
    await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'});
    const shot=async label=>{await page.evaluate(async()=>{await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]);});await page.waitForTimeout(250);shots[label]=await page.screenshot({animations:'disabled',timeout:10000});};
    await shot('home');
    const toggle=page.locator('#mobileMenuToggle');if(await toggle.isVisible()){await toggle.click();await shot('menu');const close=page.locator('#sovaMobileCloseV986');if(await close.isVisible())await close.click();else await toggle.click();}
    const gift=page.locator('#sovaSupportTrigger');await gift.click({timeout:8000});await page.locator('#sovaSupportLayer').waitFor({state:'visible'});await shot('gift');await page.locator('#sovaSupportLayer .sova-support-close').click();
    await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await shot('bottom');
    assert.equal(errors.length,0,errors.join(';'));
    const geom=await page.evaluate(()=>({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight}));
    assert(geom.w<=width+8,'horizontal overflow');
    return {shots,geom};
  }finally{await ctx.close();}
}
(async()=>{
  const browser=await chromium.launch();
  try{
    for(const width of [320,390,768,1366]){
      const a=await capture(browser,width,false),b=await capture(browser,width,true);
      assert.deepEqual(b.geom,a.geom,'geometry changed at '+width);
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
  assert(after<before*.95,'gzip savings below 5%');
  fs.writeFileSync('site-home-sovcontrol-qa5.css',candidate);
  console.log('CSS_CANDIDATE_APPROVED');
})().catch(e=>{console.error(e);process.exitCode=1});
