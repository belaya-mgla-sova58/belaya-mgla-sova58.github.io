/* Sova visual audit: read-only, browser-rendered, heuristic findings. */
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const axe=require('axe-core');
const {PNG}=require('pngjs');
const pixelmatch=require('pixelmatch');
const BASE='http://127.0.0.1:8765';
const device=process.env.AUDIT_DEVICE||'mobile';
const sizes={small:[320,720,true],mobile:[390,844,true],tablet:[768,1024,true],landscape:[1024,768,true],desktop:[1366,900,false],wide:[1920,1080,false]};
const [width,height,touch]=sizes[device];
const dir=path.resolve('sova-visual-report',device);
fs.mkdirSync(dir,{recursive:true});
const baseline=path.resolve('sova-visual-baseline',device);fs.mkdirSync(baseline,{recursive:true});
const current=path.resolve('sova-visual-current',device);fs.mkdirSync(current,{recursive:true});
const priority=['/','/heroes.html','/gear.html','/mails.html','/calculators.html','/bear-helper.html','/furnace-calculator.html','/fire-furnace-calculator.html','/chief-gear-calculator.html','/essence-mithril-calculator.html','/pets.html','/events.html','/experts.html'];
const sitemap=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(m=>new URL(m[1]).pathname);
const urls=[...new Set([...priority,...sitemap])].filter(p=>p==='/'||p.endsWith('.html')).filter(p=>fs.existsSync(p==='/'?'index.html':'.'+p));
const results=[];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function scan(){
  const findings=[], keys=new Set(), styles={};
  const vw=document.documentElement.clientWidth;
  function selector(el){
    if(el.id)return '#'+CSS.escape(el.id);
    let list=[];for(let p=el;p&&p!==document.body&&list.length<5;p=p.parentElement){
      let s=p.localName;if(p.id){list.unshift('#'+CSS.escape(p.id));break}
      const cl=[...p.classList].filter(x=>!['active','selected','open','show'].includes(x)).slice(0,2);
      if(cl.length)s+='.'+cl.map(CSS.escape).join('.');
      if(p.parentElement){const sib=[...p.parentElement.children].filter(x=>x.localName===p.localName);if(sib.length>1)s+=':nth-of-type('+(sib.indexOf(p)+1)+')'}
      list.unshift(s);
    }return list.join(' > ');
  }
  function visible(el){
    if(!el||el.closest('[hidden],[aria-hidden="true"],template,script,style,noscript,svg,canvas'))return false;
    const s=getComputedStyle(el),r=el.getBoundingClientRect();
    if(s.display==='none'||s.visibility!=='visible'||Number(s.opacity)<.02||r.width<1||r.height<1)return false;
    if(el.checkVisibility&&!el.checkVisibility({opacityProperty:true,visibilityProperty:true,contentVisibilityAuto:true}))return false;
    return true;
  }
  const intentional=el=>!!el.closest('marquee,[role="marquee"],[role="tablist"],.sr-only,.visually-hidden,[class*="ticker"],[class*="carousel"],[class*="slider"],[class*="marquee"],[class*="scroll-x"],[class*="ellipsis"],[class*="truncate"],[class*="skip-link"]');
  function add(code,el,message,severity='review'){
    const target=el?selector(el):'html', key=code+'|'+target;if(keys.has(key)||findings.length>=100)return;keys.add(key);
    const r=el?.getBoundingClientRect();
    findings.push({code,severity,target,message,text:el?.textContent?.trim().replace(/\s+/g,' ').slice(0,160)||'',rect:r?{x:Math.round(r.x),y:Math.round(r.y+scrollY),w:Math.round(r.width),h:Math.round(r.height)}:null});
  }
  if(document.documentElement.scrollWidth>vw+8)add('page-overflow',null,'Горизонтальный выход страницы: '+document.documentElement.scrollWidth+' px при ширине '+vw+' px','error');
  const elements=[...document.querySelectorAll('body *')].filter(visible);
  for(const el of elements){
    const s=getComputedStyle(el),r=el.getBoundingClientRect(),tag=el.tagName;
    if(tag==='IMG'&&el.complete&&el.naturalWidth===0&&el.currentSrc&&el.currentSrc.startsWith(location.origin+'/'))add('broken-image',el,'Локальное изображение не загрузилось: '+new URL(el.currentSrc).pathname,'error');
    if(intentional(el))continue;
    if(el.closest('table,pre,code'))continue;
    if(['absolute','fixed'].includes(s.position)||el.closest('[class*="ornament"],[class*="decor"],[class*="background"]'))continue;
    if(r.right>vw+10||r.left< -10){
      let scrollParent=false;
      for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement){
        let ps=getComputedStyle(p);if(['auto','scroll'].includes(ps.overflowX)&&p.scrollWidth>p.clientWidth+3){scrollParent=true;break}
      }
      if(!scrollParent&&/^(P|H[1-6]|BUTTON|A|INPUT|SELECT|ARTICLE|SECTION|ASIDE|NAV|LABEL|TD)$/.test(tag))add('element-overflow',el,'Элемент выходит за границы экрана');
    }
    if(/^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(tag)&&matchMedia('(pointer:coarse)').matches&&Math.min(r.width,r.height)<24)add('small-control',el,'Малая область управления: '+Math.round(r.width)+' × '+Math.round(r.height)+' px');
    const direct=[...el.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim().length>=2);
    if(!direct.length)continue;
    if(s.textOverflow==='ellipsis'||s.webkitLineClamp!=='none'&&s.webkitLineClamp!=='0')continue;
    if(parseFloat(s.fontSize)<10&&!el.closest('sup,sub'))add('small-text',el,'Очень мелкий текст: '+s.fontSize);
    if(s.color==='rgba(0, 0, 0, 0)'&&s.webkitTextFillColor==='rgba(0, 0, 0, 0)'&&s.backgroundClip!=='text'&&s.webkitBackgroundClip!=='text')add('transparent-text',el,'Прозрачный цвет текста');
    for(const node of direct){
      const range=document.createRange();range.selectNodeContents(node);
      for(const tr of range.getClientRects()){
        if(tr.width<1||tr.height<1)continue;
        for(let p=el;p&&p!==document.body;p=p.parentElement){
          const ps=getComputedStyle(p);if(['auto','scroll'].includes(ps.overflowX)&&p.scrollWidth>p.clientWidth+3||['auto','scroll'].includes(ps.overflowY)&&p.scrollHeight>p.clientHeight+3)break;if(intentional(p)||ps.textOverflow==='ellipsis'||ps.webkitLineClamp!=='none'&&ps.webkitLineClamp!=='0')break;
          if(p.clientHeight===0||p.clientWidth===0)continue;
          const pr=p.getBoundingClientRect(), left=pr.left+p.clientLeft,top=pr.top+p.clientTop;
          const xclip=['hidden','clip'].includes(ps.overflowX)&& (tr.right>left+p.clientWidth+3||tr.left<left-3);
          const yclip=['hidden','clip'].includes(ps.overflowY)&& (tr.bottom>top+p.clientHeight+3||tr.top<top-3);
          if(xclip||yclip){add('clipped-text',el,'Текст может быть обрезан рамкой '+selector(p));break}
        }
      }
    }
  }
  const controls=elements.filter(el=>el.matches('button,a[href],input:not([type=hidden]),select,textarea,[role=button]')&&!intentional(el)&&!el.closest('svg'));
  const rects=controls.map(el=>({el,r:el.getBoundingClientRect()})).sort((a,b)=>a.r.top-b.r.top);
  for(let i=0;i<rects.length;i++){
    const a=rects[i];for(let j=i+1;j<rects.length&&rects[j].r.top<a.r.bottom-5;j++){
      const b=rects[j];if(a.el.contains(b.el)||b.el.contains(a.el))continue;
      const fixed=el=>{for(let p=el;p&&p!==document.body;p=p.parentElement){if(['fixed','sticky'].includes(getComputedStyle(p).position))return p;}return null;};
      const fa=fixed(a.el),fb=fixed(b.el);if(!!fa!==!!fb)continue; // Ordinary content passes under persistent navigation while scrolling.
      // A sticky wrapper around a normal in-flow link is not a second fixed bar. Confirm by an independent scroll/hit test below for hero navigation.
      if(a.r.bottom<0||b.r.top>innerHeight)continue;
      if(a.el.closest('[role=dialog],dialog')!==b.el.closest('[role=dialog],dialog'))continue;
      const x=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),y=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);
      if(x>6&&y>6&&x*y>Math.min(a.r.width*a.r.height,b.r.width*b.r.height)*.2){
        // Inline wrapped anchors have disjoint line boxes despite overlapping union rectangles.
        // Confirm an actual intersecting client rect; never suppress genuine fixed-control collisions.
        const actual=[...a.el.getClientRects()].some(ar=>[...b.el.getClientRects()].some(br=>{
          const w=Math.min(ar.right,br.right)-Math.max(ar.left,br.left),h=Math.min(ar.bottom,br.bottom)-Math.max(ar.top,br.top);
          return w>5&&h>5&&w*h>Math.min(ar.width*ar.height,br.width*br.height)*.15;
        }));
        if(actual)add('overlap',a.el,'Перекрытие элементов: '+selector(b.el));
      }
    }
  }
  const sig=el=>{const s=getComputedStyle(el);return {fontFamily:s.fontFamily,fontSize:s.fontSize,fontWeight:s.fontWeight,color:s.color,background:s.backgroundColor,borderColor:s.borderTopColor,borderWidth:s.borderTopWidth,radius:s.borderTopLeftRadius,padding:s.padding,textAlign:s.textAlign}};
  for(const [name,q] of Object.entries({nav:'.nav-wrap nav a.route-link:not(.active):not([aria-current="page"])',mobileNav:'.mobile-bottom-v424 a:not([aria-current="page"]):not(.active)',pairHeading:'.pair-heading',pairTitle:'.pair-heading h1',pairSection:'.pair-layout .guide-section',pairSectionTitle:'.pair-layout .guide-fold-title-v414'})){
    const el=[...document.querySelectorAll(q)].find(visible);if(el)styles[name]=sig(el);
  }
  // Same-class sibling cards in an actual grid: compare frames, not content heights.
  for(const parent of elements){
    if(getComputedStyle(parent).display!=='grid'||intentional(parent))continue;
    const groups=new Map();
    for(const el of parent.children){
      if(!visible(el)||!el.matches('article,section,[class*="card"],[class*="tile"]'))continue;
      const key=[...el.classList].filter(c=>!/active|selected|rare|epic|legend|myth|rank|generation|tier|featured|gold|silver|color/i.test(c)).sort().join(' ');
      if(!key)continue;
      if(!groups.has(key))groups.set(key,[]);groups.get(key).push(el);
    }
    for(const group of groups.values()){
      if(group.length<3)continue;
      const signatures=group.map(el=>{const s=getComputedStyle(el);return [s.borderTopWidth,s.borderRightWidth,s.borderBottomWidth,s.borderLeftWidth,s.borderTopLeftRadius,s.borderTopRightRadius,s.borderBottomLeftRadius,s.borderBottomRightRadius].join('|')});
      const freq={};for(const v of signatures)freq[v]=(freq[v]||0)+1;
      const common=Object.keys(freq).sort((a,b)=>freq[b]-freq[a])[0];
      if(freq[common]<Math.ceil(group.length*.67))continue;
      group.forEach((el,i)=>{if(signatures[i]!==common)add('frame-inconsistent',el,'Рамка отличается от большинства однотипных карточек')});
    }
  }
  return {findings,styles};
}
async function inspect(browser,url){
  const row={url,findings:[],styles:{},shots:[],status:'ok'};
  const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1,locale:'ru-RU',reducedMotion:'reduce',serviceWorkers:'block'});
  const page=await context.newPage();page.setDefaultTimeout(5000);
  const errors=new Set();const failedAssets=new Set();
  page.on('response',r=>{if(r.url().startsWith(BASE+'/')&&r.status()>=400)failedAssets.add(r.status()+' '+new URL(r.url()).pathname)});
  page.on('pageerror',e=>errors.add(String(e)));
  const stem=url==='/'?'index':url.replace(/^\//,'').replace(/[^a-zA-Z0-9._-]/g,'_').replace(/\.html$/,'');
  try{
    await context.route('**/*',route=>{
      const u=route.request().url();
      return u.startsWith(BASE+'/')||u.startsWith('https://fonts.googleapis.com/')||u.startsWith('https://fonts.gstatic.com/')||u.startsWith('data:')?route.continue():route.abort();
    });
    const res=await page.goto(BASE+url,{waitUntil:'domcontentloaded',timeout:20000});
    if(!res||!res.ok())throw Error('HTTP '+res?.status());
    await page.waitForLoadState('load',{timeout:6000}).catch(()=>{});
    await page.evaluate(async()=>{await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]);});
    // Reject analytics consent in this disposable local browser, then allow layout and eager images to settle.
    const decline=page.getByRole('button',{name:'Нет, спасибо',exact:true});if(await decline.count()&&await decline.first().isVisible())await decline.first().click().catch(()=>{});
    await page.evaluate(async()=>{const images=[...document.images].filter(el=>{const r=el.getBoundingClientRect();return r.top<innerHeight*1.5&&r.bottom>0&&r.width>0&&r.height>0});await Promise.race([Promise.allSettled(images.map(el=>{el.loading='eager';return el.decode()})),new Promise(r=>setTimeout(r,1500))]);});
    await page.waitForTimeout(200);
    // Wait for shared CSS that the legacy loader appends after DOMContentLoaded.
    if(await page.locator('script[src*="site-v629.min.js"]').count())await page.waitForFunction(()=>{const l=document.querySelector('link[data-sovcontrol-readable]');return !!l&&!!l.sheet;},{},{timeout:5000}).catch(()=>{});
    // Initial view; inspect only currently visible content, not closed panels.
    const data=await page.evaluate(scan);row.findings=data.findings;row.styles=data.styles;
    await page.evaluate(axe.source);
    const contrast=await page.evaluate(async()=>{
      const res=await axe.run(document,{runOnly:{type:'rule',values:['color-contrast']},resultTypes:['violations','incomplete']});
      return {violations:res.violations.flatMap(v=>v.nodes.map(n=>({target:n.target.join(' '),message:n.failureSummary||v.description}))),uncertain:res.incomplete.reduce((a,v)=>a+v.nodes.length,0)};
    });
    for(const n of contrast.violations.slice(0,60))row.findings.push({code:'contrast',severity:'error',target:n.target,message:n.message});
    row.contrastNeedsReview=contrast.uncertain;
    // Compare the visible viewport with the preceding completed audit; never treat an intentional visual change as a confirmed defect.
    const fresh=await page.screenshot({animations:'disabled',timeout:8000});
    const currentFile=path.join(current,stem+'.png'), oldFile=path.join(baseline,stem+'.png');fs.writeFileSync(currentFile,fresh);
    if(fs.existsSync(oldFile)){
      const a=PNG.sync.read(fs.readFileSync(oldFile)),b=PNG.sync.read(fresh);
      if(a.width===b.width&&a.height===b.height){const diff=new PNG({width:a.width,height:a.height});const changed=pixelmatch(a.data,b.data,diff.data,a.width,a.height,{threshold:.15});const pct=100*changed/(a.width*a.height);row.visualChangePercent=Number(pct.toFixed(2));
        if(pct>=1){const before=stem+'-before.png', after=stem+'-after.png', d=stem+'-diff.png';fs.copyFileSync(oldFile,path.join(dir,before));fs.writeFileSync(path.join(dir,after),fresh);fs.writeFileSync(path.join(dir,d),PNG.sync.write(diff));row.shots.push(before,after,d);row.findings.push({code:'visual-change',severity:'review',target:'html',message:'Изменено '+pct.toFixed(2)+'% видимой области относительно предыдущего снимка; проверить, было ли изменение намеренным.'});}}
      else row.findings.push({code:'visual-size-change',severity:'review',target:'html',message:'Размер предыдущего снимка отличается'});
    }else row.baseline='first-capture';
    // Inspect scrolled content, lazy rendering and sticky navigation independently.
    const seen=new Set(row.findings.map(f=>f.code+'|'+f.target+'|'+f.message));
    const merge=(extra,phase)=>{for(const f of extra){const k=f.code+'|'+f.target+'|'+f.message;if(!seen.has(k)){seen.add(k);row.findings.push({...f,phase});}}};
    row.phases=['initial'];
    for(const fraction of [.25,.5,.75,1]){
      await page.evaluate(f=>window.scrollTo(0,Math.round((document.documentElement.scrollHeight-innerHeight)*f)),fraction);
      await page.waitForTimeout(120);
      merge((await page.evaluate(scan)).findings,'scroll-'+fraction);
      row.phases.push('scroll-'+fraction);
    }
    await page.evaluate(()=>window.scrollTo(0,0));
    // Open native disclosures only; no forms, account actions or live submissions.
    const disclosures=page.locator('main details > summary');
    const count=Math.min(await disclosures.count(),12);
    for(let i=0;i<count;i++){
      const summary=disclosures.nth(i);
      if(!await summary.isVisible())continue;
      try{
        await summary.scrollIntoViewIfNeeded({timeout:1500});
        const wasOpen=await summary.evaluate(e=>e.parentElement.open);
        if(wasOpen)continue;
        await summary.click({timeout:1500});
        if(!await summary.evaluate(e=>e.parentElement.open)){merge([{code:'disclosure-unopened',severity:'review',target:'main details > summary',message:'Не удалось раскрыть блок '+i}],'disclosure');continue;}
        await page.waitForTimeout(100);
        merge((await page.evaluate(scan)).findings,'disclosure-'+i);
        row.phases.push('disclosure-'+i);
        await summary.click({timeout:1500});
      }catch(e){merge([{code:'disclosure-audit',severity:'review',target:'main details > summary',message:'Блок '+i+': '+String(e).slice(0,200)}],'disclosure');}
    }
    await page.evaluate(()=>window.scrollTo(0,0));
    if(priority.includes(url)||row.findings.length){
      const filename=stem+'.png';await page.screenshot({path:path.join(dir,filename),animations:'disabled',timeout:8000});row.shots.push(filename);
      const target=row.findings.find(f=>f.target&&f.target!=='html'&&f.code!=='small-text');
      if(target){try{const loc=page.locator(target.target).first();await loc.scrollIntoViewIfNeeded({timeout:1500});await loc.evaluate(e=>{e.style.setProperty('outline','3px solid #ff3855','important');e.style.setProperty('outline-offset','2px','important')});const name=stem+'-problem.png';await page.screenshot({path:path.join(dir,name),animations:'disabled',timeout:5000});row.shots.push(name)}catch{}}
    }
  }catch(e){row.status='incomplete';row.findings.push({code:'audit-error',severity:'error',target:'',message:String(e)});}
  finally{
    for(const err of errors)row.findings.push({code:'javascript',severity:'error',target:'',message:err});
    for(const msg of failedAssets)row.findings.push({code:'asset-http',severity:'error',target:'',message:msg});
    await context.close();
  }
  return row;
}
function comparePair(){
  const a=results.find(r=>r.url==='/heroes.html'), b=results.find(r=>r.url==='/gear.html');
  if(!a||!b)return;
  for(const name of ['pairHeading','pairTitle','pairSection','pairSectionTitle']){
    const x=a.styles[name],y=b.styles[name];
    if(!x||!y){b.findings.push({code:'style-reference-missing',severity:'review',target:name,message:'Не удалось сопоставить компонент на страницах Героев и Снаряжения'});continue}
    const diff=Object.keys(x).filter(k=>x[k]!==y[k]);
    if(diff.length)b.findings.push({code:'style-pair',severity:'review',target:name,message:'Герои и Снаряжение: различаются '+diff.map(k=>k+' ('+x[k]+' → '+y[k]+')').join('; ')});
  }
  for(const name of ['nav','mobileNav']){
    const peers=results.filter(r=>r.styles[name]);if(peers.length<5)continue;
    for(const prop of ['fontFamily','fontSize','fontWeight','borderWidth','radius','color','background','borderColor']){
      const counts={};for(const r of peers){const v=r.styles[name][prop];counts[v]=(counts[v]||0)+1}
      const common=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0];
      if(counts[common]<peers.length*.75)continue;
      for(const r of peers)if(r.styles[name][prop]!==common)r.findings.push({code:'style-nav',severity:'review',target:name,message:prop+': '+r.styles[name][prop]+'; преобладающий стиль меню: '+common});
    }
  }
}
function report(){
  const sorted=[...results].sort((a,b)=>Number(b.status==='incomplete')-Number(a.status==='incomplete')||b.findings.filter(f=>f.severity==='error').length-a.findings.filter(f=>f.severity==='error').length||b.findings.length-a.findings.length);
  const total=results.reduce((a,r)=>a+r.findings.length,0), flagged=results.filter(r=>r.findings.length).length, incomplete=results.filter(r=>r.status==='incomplete').length;
  fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify({device,width,height,expected:urls.length,results},null,2));
  fs.writeFileSync(path.join(dir,'index.html'),'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Сова: визуальный аудит</title><style>body{font:16px/1.5 system-ui;background:#17171b;color:#f0ecea;margin:24px}a{color:#e9c995}details{background:#302d31;border:1px solid #6f6051;border-radius:12px;padding:12px;margin:12px 0}summary{cursor:pointer;font-weight:bold}code{overflow-wrap:anywhere}li{margin:8px 0}img{max-width:100%;height:auto}.error{color:#ffaaaa}.review{color:#f3d8a8}</style><h1>🦉 Сова-дизайнер • '+device+'</h1><p>'+width+' × '+height+' | Страниц '+results.length+'/'+urls.length+' | С замечаниями '+flagged+' | Замечаний '+total+' | Неполных проверок '+incomplete+'</p><p>Автоматические эвристики: замечания требуют просмотра. Контраст сложных фонов и закрытые вкладки не гарантируются.</p>'+sorted.map(r=>'<details><summary>'+esc(r.url)+' — '+r.findings.length+' замечаний'+(r.status!=='ok'?' (неполная проверка)':'')+'</summary><p>Контраст: элементов для ручной проверки '+(r.contrastNeedsReview??'не проверено')+'</p>'+r.shots.map(s=>'<a href="'+esc(s)+'"><img loading="lazy" src="'+esc(s)+'" alt="Скриншот"></a>').join('')+'<ul>'+r.findings.map(f=>'<li class="'+esc(f.severity)+'"><b>'+esc(f.code)+'</b>: '+esc(f.message)+'<br><code>'+esc(f.target)+'</code> '+esc(f.text||'')+'</li>').join('')+'</ul></details>').join(''));
  if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,'## 🦉 Визуальный аудит: '+device+'\n\nПроверено '+results.length+'/'+urls.length+' страниц. Замечания: '+total+' на '+flagged+' страницах. Неполных: '+incomplete+'.\n\n| Страница | Замечания | Ошибки |\n|---|---:|---:|\n'+sorted.slice(0,25).map(r=>'| '+r.url+' | '+r.findings.length+' | '+r.findings.filter(f=>f.severity==='error').length+' |').join('\n')+'\n\nПолный HTML-отчёт, JSON и скриншоты находятся в артефакте этого задания.\n');
}
(async()=>{
  const browser=await chromium.launch();
  let next=0;
  try{
    await Promise.all(Array.from({length:3},async()=>{while(next<urls.length){const url=urls[next++];const r=await inspect(browser,url);results.push(r);console.log(device,results.length+'/'+urls.length,url,r.status,r.findings.length);}}));
    comparePair();report();
    const totals={};for(const r of results)for(const f of r.findings)totals[f.code]=(totals[f.code]||0)+1;
    console.log('VISUAL_TOTAL',JSON.stringify({device,pages:results.length,total:Object.values(totals).reduce((a,b)=>a+b,0),categories:totals}));
    // Keep an actionable, compact log even when full screenshot artifacts cannot be opened.
    const groups=new Map();
    for(const row of results)for(const finding of row.findings){
      if(finding.code==='visual-change')continue;
      const key=finding.code+'|'+String(finding.target||'').replace(/:nth-of-type\(\d+\)/g,'');
      if(!groups.has(key))groups.set(key,{code:finding.code,severity:finding.severity,target:finding.target,message:finding.message,count:0,examples:[]});
      const g=groups.get(key);g.count++;
      if(g.examples.length<3)g.examples.push({page:row.url,text:String(finding.text||'').slice(0,120)});
    }
    const actionable=[...groups.values()].sort((a,b)=>Number(b.severity==='error')-Number(a.severity==='error')||b.count-a.count);
    for(const item of actionable.slice(0,60))console.log('VISUAL_FINDING',JSON.stringify(item));
    if(!results.some(r=>r.status==='incomplete')){fs.rmSync(baseline,{recursive:true,force:true});fs.renameSync(current,baseline);}
    if(results.some(r=>r.status==='incomplete'))process.exitCode=1;
  }finally{await browser.close()}
})().catch(e=>{console.error(e);report();process.exitCode=1});
