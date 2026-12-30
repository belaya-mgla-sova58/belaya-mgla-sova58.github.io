/* Read-only browser smoke test: mobile Android and desktop.
   Never submits support, like, counters, purchase, or other user forms. */
const {chromium,devices}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const ORIGIN='https://belaya-mgla-sova58.github.io';
const pages=['/','/news.html','/events.html','/heroes.html','/gear.html','/experts.html','/pets.html','/calculators.html','/other.html','/state-58.html','/svs-prep.html','/skhvatka.html','/bear-helper.html','/furnace-calculator.html','/fire-furnace-calculator.html','/chief-gear-calculator.html','/essence-mithril-calculator.html','/ogonek.html','/news-elena.html','/svs-kopilka-test.html'];
const output=path.join(process.cwd(),'qa-smoke-output');
fs.mkdirSync(output,{recursive:true});
const all=[];
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const allowed=(key)=>['none','ok','error','missing','not-applicable'].includes(key);
async function scenario(page,pathName,mode,record){
  async function reveal(tab,selector){
    const loc=tab.locator(selector).first();
    for(let i=0;i<8;i++){
      const closed=await loc.locator('xpath=ancestor::details[not(@open)]').all();
      if(!closed.length)break;
      let opened=false;
      for(const d of closed){const summary=d.locator(':scope > summary');if(await summary.isVisible()){await summary.scrollIntoViewIfNeeded();await summary.click({timeout:5000});opened=true;break;}}
      if(!opened)break;
    }
    await loc.scrollIntoViewIfNeeded({timeout:5000});
  }
  // The actual calculator intentionally does not write an empty plan until first use.
  if(pathName==='/chief-gear-calculator.html')await page.evaluate(()=>{if(!localStorage.getItem('belaya-mgla-chief-calculator-v1'))save();});
  async function task(name,fn){
    try{const detail=await fn();record.scenarios.push({name,ok:true,detail:detail||'ok'})}
    catch(e){record.scenarios.push({name,ok:false,error:String(e).slice(0,280)});record.issues.push(name+': '+String(e).slice(0,160))}
  }
  if(pathName==='/'){
    if(mode==='desktop'){
      await task('desktop_home_header_not_hidden_by_sidebar',async()=>{
        const details=await page.evaluate(()=>{
          const nav=document.querySelector('.nav-wrap'),heading=document.querySelector('.pc-topbar-title-v966'),search=document.querySelector('.site-search-v426');
          if(!nav||!heading||!search)throw Error('Header, sidebar or search absent');
          const n=nav.getBoundingClientRect(),h=heading.getBoundingClientRect(),s=search.getBoundingClientRect();
          return {sidebarRight:Math.round(n.right),titleLeft:Math.round(h.left),titleRight:Math.round(h.right),searchLeft:Math.round(s.left),
            visible:getComputedStyle(heading).display!=='none'};
        });
        if(!details.visible)throw Error('Desktop portal title is hidden');
        if(details.titleLeft < details.sidebarRight + 8)throw Error('Sidebar overlaps portal title: '+JSON.stringify(details));
        if(details.titleRight > details.searchLeft-6)throw Error('Portal title overlaps search: '+JSON.stringify(details));
        return 'Title clear of sidebar and search: '+JSON.stringify(details);
      });
    }
    await task('consent_dialog',async()=>{
      const dialog=page.locator('#sova-metrika-consent');
      if(await dialog.count() && await dialog.isVisible()){
        const deny=page.locator('#sova-metrika-decline');
        if(await deny.count())await deny.click({timeout:4000});
        if(await dialog.isVisible())throw Error('Consent dialog still visible');
        return 'Visible and declined for test only';
      }
      return 'Already dismissed or absent';
    });
    await task('privacy_posthog_not_autoloaded',async()=>{
      await page.waitForTimeout(700);
      const scripts=await page.locator('script[src*="posthog"]').count();
      if(scripts)throw Error('PostHog loaded without a separate consent');
      return 'No PostHog scripts before consent';
    });
    await task('home_search',async()=>{
      const field=page.locator('input.site-search-input-v426:visible').first();
      await field.waitFor({state:'visible',timeout:8000});
      const root=page.locator('[data-site-search]').filter({has:field});
      await field.fill('медведь');
      const hit=root.locator('.sova-search-output a[href$="bear.html"]:visible, .site-search-results-v426 a[href$="bear.html"]:visible').first();
      await hit.waitFor({state:'visible',timeout:10000});
      if(!/медвед/i.test(await hit.textContent()||''))throw Error('Bear guide result has incorrect label');
      await field.press('Escape');
      if(await root.locator('.sova-search-panel.sova-search-visible').count())throw Error('Search panel remains open after Escape');
      await field.fill('');
      await field.press('Escape');
      return 'Search finds медведь';
    });
    await task('donate_owl_popup',async()=>{
      const button=page.locator('#sovaSupportTrigger');
      await button.waitFor({state:'visible',timeout:7000});
      const modal=page.locator('#sovaSupportLayer');
      try{await button.click({timeout:6000})}
      catch(e){
        const diagnostic=await button.evaluate(el=>{
          const r=el.getBoundingClientRect(),x=Math.max(0,Math.min(innerWidth-1,r.left+r.width/2)),y=Math.max(0,Math.min(innerHeight-1,r.top+r.height/2));
          const top=document.elementFromPoint(x,y),style=getComputedStyle(el);
          return {rect:{x:r.x,y:r.y,w:r.width,h:r.height},elementAtCenter:top?top.tagName+'#'+top.id+'.'+String(top.className).slice(0,80):null,position:style.position,zIndex:style.zIndex,bottom:style.bottom,opacity:style.opacity,pointerEvents:style.pointerEvents};
        }).catch(err=>({inspectionError:String(err)}));
        console.log('QA_GIFT_DIAG '+JSON.stringify(diagnostic));
        throw Error('Gift owl not clickable: '+JSON.stringify(diagnostic).slice(0,195));
      }
      if(!(await modal.isVisible()))throw Error('Donation dialog did not open');
      const close=modal.locator('.sova-support-close');
      try{
        await close.click({timeout:5000});
      }catch(e){
        const diagnostic=await close.evaluate(el=>{const r=el.getBoundingClientRect(),c=getComputedStyle(el),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {rect:[r.x,r.y,r.width,r.height],display:c.display,visibility:c.visibility,opacity:c.opacity,zIndex:c.zIndex,hit:hit?.tagName+'#'+hit?.id,modal:el.closest('dialog')?.open,scroll:el.parentElement?.scrollTop}}).catch(err=>({error:String(err)}));
        console.log('QA_GIFT_CLOSE_DIAG '+JSON.stringify(diagnostic));
        await page.screenshot({path:path.join(output,'gift-close-failure-'+mode+'.jpg'),type:'jpeg',quality:80}).catch(()=>{});
        // Preserve the actual failure, but isolate subsequent menu/fortune-teller checks.
        await page.keyboard.press('Escape').catch(()=>{});
        throw Error('Gift close is not clickable: '+JSON.stringify(diagnostic));
      }
      if(await modal.isVisible())throw Error('Donation dialog did not close');
      const rect=await button.boundingBox();
      if(!rect)throw Error('Donation owl hidden after closing');
      return 'Dialog opens and closes; owl x='+Math.round(rect.x)+' y='+Math.round(rect.y);
    });
    if(mode==='android'){
      await task('mobile_menu',async()=>{
        const toggle=page.locator('#mobileMenuToggle');
        if(!(await toggle.count()))throw Error('Menu button missing');
        await toggle.click({timeout:5500});
        const expanded=await toggle.getAttribute('aria-expanded');
        const menuGeometry=await page.evaluate(()=>{
          const drawer=document.querySelector('.nav-wrap');
          const links=[...document.querySelectorAll('.nav-wrap > nav > a.route-link')];
          if(!drawer||!links.length)return null;
          const d=drawer.getBoundingClientRect();
          return {drawerWidth:d.width,links:links.map(a=>{const b=a.getBoundingClientRect();return {width:b.width,left:b.left,right:b.right}})};
        });
        if(menuGeometry){
          const narrow=menuGeometry.links.filter(a=>a.width<menuGeometry.drawerWidth-50);
          if(narrow.length)throw Error('Menu links narrower than drawer: '+JSON.stringify(menuGeometry).slice(0,360));
        }
        const bottom=page.locator('nav.mobile-bottom-v424').first();
        const bstyle=await bottom.evaluate(el=>({display:getComputedStyle(el).display,visibility:getComputedStyle(el).visibility})).catch(()=>null);
        await page.screenshot({path:path.join(output,'menu-android.jpg'),type:'jpeg',quality:65,fullPage:false}).catch(()=>{});
        await page.locator('#sovaMobileCloseV986').click({timeout:5500});
        if(expanded!=='true')throw Error('Menu does not mark aria-expanded=true');
        if(bstyle && bstyle.display!=='none' && bstyle.visibility!=='hidden')throw Error('Bottom navigation remains visible over open drawer');
        if(await toggle.getAttribute('aria-expanded')!=='false')throw Error('Menu did not close after pressing X');
        return 'Opens, hides bottom nav, closes using real X';
      });
    }
    await task('owl_close',async()=>{
      const launcher=page.locator('#madamUguLauncherV720');
      await launcher.waitFor({state:'attached',timeout:8500});
      if(await launcher.evaluate(el=>!!el.closest('.sova-cover-owl-dock-v2'))){
        const modal=page.locator('#madamUguOverlayV720');
        await launcher.click({timeout:8000});
        await modal.waitFor({state:'visible',timeout:4500});
        await modal.locator('#madamUguModalCloseV720').click({timeout:5000});
        await modal.waitFor({state:'hidden',timeout:5000});
        await launcher.waitFor({state:'visible'});
        return 'Docked owl opens and closes the prediction dialog';
      }
      if(mode==='android'){
        await launcher.waitFor({state:'visible',timeout:8500});
        const close=page.locator('#bmOwlDismissV1097:visible, #madamUguCloseLauncherV720:visible').first();
        const restore=page.locator('#bmOwlRestoreV1097');
        try{await close.waitFor({state:'visible',timeout:7000})}
        catch(e){
          const detail=await page.evaluate(()=>{
            const ids=['madamUguLauncherV720','bmOwlDismissV1097','bmOwlRestoreV1097','madamUguCloseLauncherV720'];
            return {viewport:{width:innerWidth,height:innerHeight},
              classes:document.body.className,
              sessionOwl:sessionStorage.getItem('bm-home-owl-hidden-v1097'),
              parts:ids.map(id=>{
                const el=document.getElementById(id);
                if(!el)return {id,exists:false};
                const c=getComputedStyle(el),r=el.getBoundingClientRect();
                return {id,exists:true,display:c.display,visibility:c.visibility,opacity:c.opacity,
                  rect:{x:r.x,y:r.y,w:r.width,h:r.height},inlineDisplay:el.style.display};
              })};
          }).catch(err=>({error:String(err)}));
          console.log('QA_OWL_DIAG '+JSON.stringify(detail));
          throw Error('Mobile owl X is not visible: '+JSON.stringify(detail).slice(0,440));
        }
        const geometry=await page.evaluate(()=>{
          const owl=document.getElementById('madamUguLauncherV720');
          const close=document.getElementById('bmOwlDismissV1097')||document.getElementById('madamUguCloseLauncherV720');
          const img=owl?.querySelector('img');
          if(!owl||!close||!img)return null;
          const a=img.getBoundingClientRect(),b=close.getBoundingClientRect(),o=owl.getBoundingClientRect();
          return {image:{x:a.x,y:a.y,w:a.width,h:a.height},launcher:{x:o.x,y:o.y,w:o.width,h:o.height},
            cross:{x:b.x,y:b.y,w:b.width,h:b.height},
            centerVerticalDistance:Math.round(Math.abs(b.y+b.height/2-(a.y+a.height/2)))};
        });
        console.log('QA_OWL_GEOMETRY '+JSON.stringify(geometry));
        if(geometry&&geometry.centerVerticalDistance>145)
          throw Error('Mobile X is too far from Madam Ugu image: '+JSON.stringify(geometry).slice(0,220));
        await close.click({timeout:5500});
        if(await launcher.isVisible())throw Error('Mobile owl remained visible after pressing X');
        if(await restore.count() && await restore.isVisible())throw Error('Removed restore control unexpectedly visible');
        await page.reload({waitUntil:'domcontentloaded'});
        await page.locator('#madamUguLauncherV720').waitFor({state:'visible',timeout:9500});
        await page.locator('#bmOwlDismissV1097:visible, #madamUguCloseLauncherV720:visible').first().waitFor({state:'visible',timeout:9500});
        return 'Mobile owl closes until reload, no restore button, and returns on reload';
      }
      const toggle=page.locator('#madamUguCloseLauncherV720');
      await toggle.waitFor({state:'visible',timeout:8000});
      const folded=()=>launcher.evaluate(el=>el.classList.contains('pc-owl-collapsed-v966'));
      const initial=await folded();
      await toggle.click({timeout:5500});
      if(await folded()===initial)throw Error('Desktop owl did not change collapsed state after click');
      await toggle.click({timeout:5500});
      if(await folded()!==initial)throw Error('Desktop owl did not return to initial state');
      return 'Desktop owl expands and collapses by real control';
    });
  }
  if(pathName==='/calculators.html'&&mode==='android'){
    await task('mobile_calculator_heading_word_wrap',async()=>{
      const info=await page.locator('.calc-hub-head h1').evaluate(el=>{
        const node=el.firstChild;
        if(!node||node.nodeType!==Node.TEXT_NODE)return {error:'Heading has unexpected nodes'};
        const text=node.textContent,range=document.createRange(),lines=new Map();
        for(let i=0;i<text.length;i++){
          if(!text[i].trim())continue;
          range.setStart(node,i);range.setEnd(node,i+1);
          const rect=range.getBoundingClientRect();
          const key=Math.round(rect.top);
          lines.set(key,(lines.get(key)||'')+text[i]);
        }
        return {lines:[...lines.values()],font:getComputedStyle(el).fontSize};
      });
      if(info.error)throw Error(info.error);
      if(info.lines.length>2)throw Error('Heading splits into '+info.lines.length+' lines: '+JSON.stringify(info));
      if(info.lines.some(line=>line.length<3))throw Error('Isolated character in heading: '+JSON.stringify(info));
      return 'Mobile title within '+info.lines.length+' readable lines: '+JSON.stringify(info);
    });
  }
  if(pathName==='/news.html'){
    await task('news_card_artwork',async()=>{
      await page.locator('#portal-news').waitFor({state:'attached',timeout:12000});
      if(await page.locator('#portal-news').count()){
        for(const target of ['news-elena.html','creative-corner.html','news-ru.html','site-updates.html']){
          const card=page.locator('#portal-news a[href="'+target+'"]');
          await card.scrollIntoViewIfNeeded();
          await card.locator('img').first().evaluate(img=>img.decode());
          if(!await card.isVisible())throw Error('Missing news card '+target);
        }
        return 'News address leads to four illustrated cards';
      }
      const cards=await page.evaluate(()=>{
        const checks=['.news-category-card.elena','.news-category-card.creative-corner-fast-v1','.news-category-card.creative:not(.creative-corner-fast-v1)'];
        return checks.map(sel=>{const el=document.querySelector(sel);return {selector:sel,exists:!!el,image:el?getComputedStyle(el).backgroundImage:''}});
      });
      const empty=cards.filter(c=>!c.exists||!c.image.includes('url('));
      if(empty.length)throw Error('Card art not applied: '+JSON.stringify(empty).slice(0,260));
      return 'All three card backgrounds contain images';
    });
  }
  if(pathName==='/bear-helper.html'){
    await task('bear_calculator',async()=>{
      for(const [id,v] of [['inf','100000'],['lan','90000'],['mar','120000'],['cap','60000']]){
        await page.locator('#'+id).fill(v);
      }
      await page.locator('#calc').click({timeout:4000});
      const content=await page.locator('#marches').textContent().catch(()=>'');
      if(!content || content.length<10)throw Error('No march calculation output');
      const heroSelectors=page.locator('#trio select.hsel');
      if(await heroSelectors.count()!==3)throw Error('Expected 3 independently selectable hero slots');
      const unlabeled=await heroSelectors.evaluateAll(nodes=>nodes.filter(el=>!el.getAttribute('aria-label')));
      if(unlabeled.length)throw Error('Some bear lineup hero selectors have no accessibility labels');
      return 'Result section generated ('+content.length+' characters), 3 hero selectors labeled';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_upgrade_table_integrity',async()=>{
      const result=await page.evaluate(()=>{
        const raw=document.querySelector('#bm-game-data')?.textContent;
        if(!raw)throw Error('Embedded upgrade table missing');
        const dataset=JSON.parse(raw),errors=[],counts={};
        const fields={
          gear:['alloy','polishing_solution','design_plans','lunar_amber'],
          charm:['charm_guide','charm_design','charm_secrets']
        };
        const samples=[];
        for(const [kind,expected] of [['gear',150],['charm',75]]){
          const rows=dataset.records.filter(x=>x.kind===kind);
          counts[kind]=rows.length;
          if(rows.length!==expected)errors.push(kind+' rows '+rows.length+' instead of '+expected);
          const labels=new Set();
          rows.forEach((r,i)=>{
            if(r.id!==kind+'-'+String(i+1).padStart(3,'0'))errors.push(kind+' ID at '+i);
            if(r.order!==i+1)errors.push(kind+' order at '+i);
            if(typeof r.label_ru!=='string'||!r.label_ru.trim())errors.push(kind+' empty label '+i);
            if(labels.has(r.label_ru))errors.push(kind+' duplicate label '+r.label_ru);
            labels.add(r.label_ru);
            for(const field of fields[kind])if(!Number.isSafeInteger(r.cost?.[field])||r.cost[field]<0)errors.push(kind+' invalid '+field+' at '+i);
            if(!Number.isFinite(r.power_total)||r.power_total<=0)errors.push(kind+' invalid power at '+i);
            if(!Number.isFinite(r.stat_total_percent)||r.stat_total_percent<0)errors.push(kind+' invalid percent at '+i);
            if(!Number.isFinite(r.upgrade_score)||r.upgrade_score<0)errors.push(kind+' invalid score at '+i);
            if(i>0&&r.power_total<rows[i-1].power_total)errors.push(kind+' declining power at '+i);
            if(i>0&&r.stat_total_percent<rows[i-1].stat_total_percent)errors.push(kind+' declining stat at '+i);
          });
          // Several boundary-spanning upgrades: summing step costs must equal a
          // direct interval sum, while power difference must telescope.
          for(const [start,end] of [[-1,0],[0,Math.min(9,rows.length-1)],[Math.max(0,rows.length-12),rows.length-1]]){
            const total=Object.fromEntries(fields[kind].map(x=>[x,0]));
            let delta=0;
            for(let i=start+1;i<=end;i++){
              for(const field of fields[kind])total[field]+=rows[i].cost[field];
              delta+=rows[i].power_total-(i?rows[i-1].power_total:0);
            }
            const expectedPower=rows[end].power_total-(start<0?0:rows[start].power_total);
            if(Math.abs(delta-expectedPower)>0.001)errors.push(kind+' inconsistent power interval '+start+'..'+end);
            if(Object.values(total).some(v=>!Number.isSafeInteger(v)||v<0))errors.push(kind+' unsafe interval cost '+start+'..'+end);
            samples.push(kind+':'+start+'..'+end);
          }
        }
        // Cross-check the nine increments from level 17 to level 18
        // against the independent FC Crazy aggregate (not a single step cost).
        const charms=dataset.records.filter(x=>x.kind==='charm');
        const from17=charms.findIndex(x=>x.label_ru==='Ур. 17');
        const through18=charms.slice(from17+1);
        const sum17to18=through18.reduce((acc,row)=>{
          acc.guides+=row.cost.charm_guide;
          acc.designs+=row.cost.charm_design;
          acc.secrets+=row.cost.charm_secrets;
          return acc;
        },{guides:0,designs:0,secrets:0});
        if(from17<0||through18.length!==9||sum17to18.guides!==1300||
           sum17to18.designs!==1130||sum17to18.secrets!==180)
          errors.push('17-to-18 charm aggregate differs from cross-checked 1300/1130/180: '+JSON.stringify(sum17to18));
        // Public FC Crazy aggregate: Red T5 (stage 0) -> Red T6 (stage 0).
        // Twenty individual upgrades share one finite material pool.
        const gears=dataset.records.filter(x=>x.kind==='gear');
        const t5=gears.findIndex(x=>x.label_ru==='Красное С5 · этап 0');
        const t6=gears.findIndex(x=>x.label_ru==='Красное С6 · этап 0');
        if(t5<0||t6-t5!==20)errors.push('Red T5 to T6 must contain exactly 20 upgrades');
        else{
          const sum=gears.slice(t5+1,t6+1).reduce((acc,row)=>{
            acc.alloy+=row.cost.alloy;
            acc.polish+=row.cost.polishing_solution;
            acc.plans+=row.cost.design_plans;
            acc.amber+=row.cost.lunar_amber;
            return acc;
          },{alloy:0,polish:0,plans:0,amber:0});
          if(sum.alloy!==1000000||sum.polish!==9900||sum.plans!==1650||sum.amber!==260)
            errors.push('Red T5 to T6 aggregate differs from 1000000/9900/1650/260: '+JSON.stringify(sum));
          if(gears[t6].power_total-gears[t5].power_total!==816000)
            errors.push('Unexpected power delta between red T5 and T6');
        }
        const finalCharm=dataset.records.filter(x=>x.kind==='charm').at(-1);
        if(!finalCharm||finalCharm.order!==75||!finalCharm.label_ru.includes('Ур. 18')||finalCharm.stat_total_percent!==118||finalCharm.power_total!==2832000)
          errors.push('Level 18 reference endpoint must have 118% and 2832000 power');
        if(dataset.status?.level_18_after_final_row!=='reference_level_18_endpoint_ru_label_and_availability_unverified')
          errors.push('Unverified RU label and availability must be explicitly disclosed');
        if(dataset.status?.svs_gear_multiplier_reference!==36||dataset.status?.svs_charm_multiplier_reference!==70)
          errors.push('Unexpected reference SvS scoring coefficients');
        return {counts,samples,errors:errors.slice(0,20),ruVerified:dataset.status?.ru_game_verified};
      });
      if(result.errors.length)throw Error('Upgrade table errors: '+JSON.stringify(result.errors));
      if(result.ruVerified!==false)throw Error('Missing explicit RU verification status');
      return JSON.stringify({rows:result.counts,checkedIntervals:result.samples.length,ruSourceVerified:false});
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_gear_tabs',async()=>{
      const charm=page.locator('#charmTab'),gear=page.locator('#gearTab');
      await charm.click({timeout:6000});
      if(await charm.getAttribute('aria-selected')!=='true')throw Error('Charm tab did not activate');
      await gear.click({timeout:6000});
      if(await gear.getAttribute('aria-selected')!=='true')throw Error('Gear tab did not activate');
      const count=await page.locator('select#current option').count();
      if(count<2)throw Error('Gear level selection empty');
      if(await page.locator('#slots button.slot').count()!==6)throw Error('Expected exactly 6 gear slots');
      const imageHealth=await page.locator('#slots button.slot img').evaluateAll(async imgs=>{
        return await Promise.all(imgs.map(async(img)=>{
          img.loading='eager';
          try{await img.decode();return {ok:img.naturalWidth>0,src:img.currentSrc.slice(0,85)}}
          catch(e){return {ok:false,src:img.currentSrc.slice(0,85)}}
        }));
      });
      if(imageHealth.some(i=>!i.ok))throw Error('Missing gear icon: '+JSON.stringify(imageHealth.filter(i=>!i.ok)).slice(0,160));
      await charm.click({timeout:6000});
      if(await page.locator('#slots button.slot').count()!==18)throw Error('Expected exactly 18 charm slots');
      await gear.click({timeout:6000});
      await reveal(page,'#bulkLevel');
      await page.locator('#bulkLevel').selectOption('1');
      page.once('dialog',d=>d.accept());
      await reveal(page,'#bulkCurrent');
      await page.locator('#bulkCurrent').click();
      const raised=await page.locator('#current').inputValue();
      if(raised!=='1')throw Error('Bulk current level did not rise to 1: '+raised);
      await reveal(page,'#bulkLevel');
      await page.locator('#bulkLevel').selectOption('0');
      page.once('dialog',d=>d.accept());
      await reveal(page,'#bulkCurrent');
      await page.locator('#bulkCurrent').click();
      const lowered=await page.locator('#current').inputValue();
      if(lowered!=='0')throw Error('Bulk current level cannot be corrected downward: '+lowered);
      await reveal(page,'#bulkLevel');
      await page.locator('#bulkLevel').selectOption('-1');
      page.once('dialog',d=>d.accept());
      await reveal(page,'#bulkCurrent');
      await page.locator('#bulkCurrent').click();
      page.once('dialog',d=>d.accept());
      await reveal(page,'#clearPlan');
      await page.locator('#clearPlan').click({timeout:4000});
      await page.locator('#target').selectOption('0');
      const points=Number((await page.locator('#totalPoints').textContent()||'').replace(/[^0-9]/g,''));
      if(!(points>0))throw Error('Upgrading first gear stage did not produce SvS points');
      const readNum=async(id)=>Number((await page.locator('#'+id).textContent()||'').replace(/[^0-9]/g,''));
      const gearPoints=await readNum('gearPoints'),charmPoints=await readNum('charmPoints');
      if(points!==gearPoints+charmPoints)throw Error('Total SvS points differ from gear+charm points: '+JSON.stringify({points,gearPoints,charmPoints}));
      await page.locator('#clearItem').click();
      const resetPoints=Number((await page.locator('#totalPoints').textContent()||'').replace(/[^0-9]/g,''));
      if(resetPoints!==0)throw Error('Clearing upgrade did not restore zero planned points');
      return '6 gear slots, 18 charm slots, 6 decoded icons; upgrade and reset valid';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_gear_exchange_settlement_safety',async()=>{
      const key='belaya-mgla-chief-calculator-v1';
      await page.evaluate(k=>{
        const s=JSON.parse(localStorage.getItem(k));
        for(const v of Object.values(s.gear)){v.from=-1;v.to=-1}
        for(const v of Object.values(s.charm)){v.from=-1;v.to=-1}
        for(const id of Object.keys(s.inventory))s.inventory[id]=1000000;
        s.exchangeUnlocked={gear:true,charm:false};
        s.exchanges=[[0,1]];
        localStorage.setItem(k,JSON.stringify(s));
      },key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      await page.locator('#target').selectOption('0');
      await reveal(page,'#markDone');
      await page.locator('#markDone').click();
      if(await page.locator('#doneDeduct').isDisabled())throw Error('Valid exchange unexpectedly disables deduction');
      const before=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
      page.once('dialog',d=>d.dismiss());
      await page.locator('#doneDeduct').click();
      const cancelled=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
      if(JSON.stringify(cancelled)!==JSON.stringify(before))throw Error('Cancelling exchange completion changed saved inventory or plans');
      if(!(await page.locator('#doneDialog').isVisible()))throw Error('Dialog closed after cancelling exchange completion');
      page.once('dialog',d=>d.accept());
      await page.locator('#doneDeduct').click();
      const applied=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
      if(applied.exchanges.length)throw Error('Completed exchange was not cleared after explicit confirmation');
      if(applied.gear.cap.from!==0)throw Error('Completed gear level not saved');
      if(Object.values(applied.inventory).some(v=>!Number.isSafeInteger(v)||v<0))throw Error('Deduction produced invalid inventory');
      // An impossible planned exchange must remain visible and prevent deduction.
      applied.gear.cap.from=-1;applied.gear.cap.to=-1;
      applied.exchanges=[[0,1000000]];
      await page.evaluate(({k,value})=>localStorage.setItem(k,JSON.stringify(value)),{k:key,value:applied});
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      await page.locator('#target').selectOption('0');
      await reveal(page,'#markDone');
      await page.locator('#markDone').click();
      if(!(await page.locator('#doneDeduct').isDisabled()))throw Error('Invalid planned exchange did not block deduction');
      const preserved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
      if(preserved.exchanges.length!==1)throw Error('Invalid exchange disappeared');
      await page.locator('#doneCancel').click();
      return 'Cancelled confirmation preserves plans; accepted settlement commits; invalid exchanges block deduction';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_affordability_reserves_shared_inventory',async()=>{
      const key='belaya-mgla-chief-calculator-v1';
      const chosen=await page.evaluate(k=>{
        const state=JSON.parse(localStorage.getItem(k));
        const data=JSON.parse(document.querySelector('#bm-game-data').textContent);
        const first=data.records.find(r=>r.kind==='gear');
        const fields={alloy:'alloy',polish:'polishing_solution',plans:'design_plans',amber:'lunar_amber',guides:'charm_guide',designs:'charm_design',secrets:'charm_secrets'};
        for(const levels of [state.gear,state.charm])for(const slot of Object.values(levels)){slot.from=-1;slot.to=-1;}
        for(const mat of Object.keys(state.inventory))state.inventory[mat]=0;
        for(const [mat,field] of Object.entries(fields))state.inventory[mat]=first.cost[field]||0;
        state.exchanges=[];state.exchangeUnlocked={gear:false,charm:false};
        localStorage.setItem(k,JSON.stringify(state));
        return {materialCosts:state.inventory};
      },key);
      if(!Object.values(chosen.materialCosts).some(n=>n>0))throw Error('First gear step has no material costs');
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      const options=page.locator('#compare .compareItem');
      if(!(await options.count()))throw Error('Expected at least one individually affordable suggestion');
      await reveal(page,'#compare .compareItem button');
      await options.first().locator('button').click();
      const result=await page.evaluate(k=>{
        const s=JSON.parse(localStorage.getItem(k));
        const data=JSON.parse(document.querySelector('#bm-game-data').textContent);
        const fields={alloy:'alloy',polish:'polishing_solution',plans:'design_plans',amber:'lunar_amber',guides:'charm_guide',designs:'charm_design',secrets:'charm_secrets'};
        const used=Object.fromEntries(Object.keys(fields).map(x=>[x,0]));
        for(const [kind,slots] of [['gear',s.gear],['charm',s.charm]]){
          const rows=data.records.filter(r=>r.kind===kind);
          for(const level of Object.values(slots))for(let i=level.from+1;i<=level.to;i++)
            for(const [k,v] of Object.entries(fields))used[k]+=rows[i].cost[v]||0;
        }
        return {used,inventory:s.inventory};
      },key);
      for(const k of Object.keys(result.used))
        if(result.used[k]>result.inventory[k])throw Error('Shared materials overcommitted: '+k);
      const label=await page.locator('#affordableCount').textContent();
      if(!/дополнительных вариантов|Свободных материалов/.test(label||''))
        throw Error('Affordability list did not update after reserving materials: '+label);
      return 'One suggestion selected; total commitments stay within common stock';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_optimizer_shared_stock_and_persistence',async()=>{
      const key='belaya-mgla-chief-calculator-v1';
      await page.evaluate(k=>{
        const state=JSON.parse(localStorage.getItem(k));
        const records=JSON.parse(document.getElementById('bm-game-data').textContent).records;
        const first=records.find(r=>r.kind==='gear');
        const columns={alloy:'alloy',polish:'polishing_solution',plans:'design_plans',amber:'lunar_amber',guides:'charm_guide',designs:'charm_design',secrets:'charm_secrets'};
        for(const s of Object.values(state.gear))s.from=s.to=-1;
        for(const s of Object.values(state.charm))s.from=s.to=-1;
        for(const [k,col] of Object.entries(columns))state.inventory[k]=(first.cost[col]||0)*2;
        state.exchanges=[];state.exchangeUnlocked={gear:false,charm:false};state.bonus=0;
        localStorage.setItem(k,JSON.stringify(state));
      },key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      for(const button of ['optSvs','optPower']){
        await reveal(page,'#'+button);
        await page.locator('#'+button).click({timeout:10000});
        if(await page.locator('#applyOpt').isHidden())throw Error('Optimizer did not offer any upgrades: '+button);
        if(!(await page.locator('#optList .opt-step').count()))throw Error('Optimizer did not list recommended upgrades');
      if(/несоответствие расходов|Не удалось проверить/.test(await page.locator('#optResult').textContent()||''))throw Error('Independent optimizer verification rejected its own output');
      }
      page.once('dialog',d=>d.accept());
      await reveal(page,'#applyOpt');
      await page.locator('#applyOpt').click({timeout:5000});
      const actual=await page.evaluate(k=>{
        const state=JSON.parse(localStorage.getItem(k));
        const records=JSON.parse(document.getElementById('bm-game-data').textContent).records;
        const columns={alloy:'alloy',polish:'polishing_solution',plans:'design_plans',amber:'lunar_amber',guides:'charm_guide',designs:'charm_design',secrets:'charm_secrets'};
        const used=Object.fromEntries(Object.keys(columns).map(x=>[x,0]));
        let upgraded=0;
        for(const kind of ['gear','charm']){
          const rows=records.filter(r=>r.kind===kind);
          for(const s of Object.values(state[kind])){
            if(s.to>s.from)upgraded++;
            for(let i=s.from+1;i<=s.to;i++)for(const [key,col] of Object.entries(columns))used[key]+=rows[i].cost[col]||0;
          }
        }
        return {used,available:state.inventory,upgraded,targets:{
          gear:Object.values(state.gear).map(s=>s.to),charm:Object.values(state.charm).map(s=>s.to)
        }};
      },key);
      if(!actual.upgraded)throw Error('Applied optimizer plan has no upgrades');
      for(const k of Object.keys(actual.used))
        if(actual.used[k]>actual.available[k])throw Error('Optimizer overcommitted shared material: '+k);
      if(!(await page.locator('#applyOpt').isHidden()))throw Error('Apply button stayed active after committing optimizer plan');
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      const restored=await page.evaluate(k=>{
        const s=JSON.parse(localStorage.getItem(k));
        return {gear:Object.values(s.gear).map(x=>x.to),charm:Object.values(s.charm).map(x=>x.to)};
      },key);
      if(JSON.stringify(restored)!==JSON.stringify(actual.targets))throw Error('Optimizer targets changed after reload');
      const verified=await page.evaluate(k=>{
        const saved=JSON.parse(localStorage.getItem(k));
        const records=JSON.parse(document.getElementById('bm-game-data').textContent).records;
        let scoreGear=0,scoreCharm=0,power=0;
        for(const cat of ['gear','charm']){
          const rows=records.filter(r=>r.kind===cat);
          for(const item of Object.values(saved[cat])){
            if(item.to<=item.from)continue;
            power+=rows[item.to].power_total-(item.from<0?0:rows[item.from].power_total);
            for(let i=item.from+1;i<=item.to;i++){
              if(cat==='gear')scoreGear+=rows[i].upgrade_score;
              else scoreCharm+=rows[i].upgrade_score;
            }
          }
        }
        const digits=id=>Number(document.getElementById(id).textContent.replace(/[^0-9]/g,''));
        const multiplier=1+(saved.bonus||0)/100;
        return {
          expectedPower:Math.round(power),actualPower:digits('power'),
          expectedGear:Math.round(scoreGear*36*multiplier),actualGear:digits('gearPoints'),
          expectedCharm:Math.round(scoreCharm*70*multiplier),actualCharm:digits('charmPoints'),
          actualTotal:digits('totalPoints')
        };
      },key);
      if(verified.expectedPower!==verified.actualPower||verified.expectedGear!==verified.actualGear||
         verified.expectedCharm!==verified.actualCharm||
         verified.actualTotal!==verified.actualGear+verified.actualCharm)
        throw Error('Displayed power or SvS points disagree with independent row totals: '+JSON.stringify(verified));
      return 'Both optimizer modes offer upgrades; applied plan stays within stock and persists on reload';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_gear_t5_t6_set_thresholds',async()=>{
      const scenarios=await page.evaluate(()=>{
        const records=JSON.parse(document.getElementById('bm-game-data').textContent).records.filter(r=>r.kind==='gear');
        const t5=records.findIndex(r=>r.label_ru==='Красное С5 · этап 0');
        const t6=records.findIndex(r=>r.label_ru==='Красное С6 · этап 0');
        if(t5<0||t6<0||typeof gearSetAt!=='function')throw Error('T5/T6 tiers or gear set calculation unavailable');
        const ids=['cap','watch','coat','pants','ring','weapon'];
        return [2,3,5,6].map(n=>{
          const levels=Object.fromEntries(ids.map((id,i)=>[id,i<n?t6:t5]));
          const result=gearSetAt(levels);
          return {n,def:result.def,atk:result.atk};
        });
      });
      const expected=[[2,20,20],[3,22,20],[5,22,20],[6,22,22]];
      for(let i=0;i<expected.length;i++){
        const [n,def,atk]=expected[i],actual=scenarios[i];
        if(actual.n!==n||actual.def!==def||actual.atk!==atk)
          throw Error('Wrong T5/T6 set threshold: '+JSON.stringify({expected:{n,def,atk},actual}));
      }
      const key='belaya-mgla-chief-calculator-v1';
      await page.evaluate(k=>{
        const s=JSON.parse(localStorage.getItem(k));
        const records=JSON.parse(document.getElementById('bm-game-data').textContent).records.filter(r=>r.kind==='gear');
        const t5=records.findIndex(r=>r.label_ru==='Красное С5 · этап 0');
        const t6=records.findIndex(r=>r.label_ru==='Красное С6 · этап 0');
        const ids=['cap','watch','coat','pants','ring','weapon'];
        ids.forEach((id,i)=>{s.gear[id].from=t5;s.gear[id].to=i<3?t6:t5});
        localStorage.setItem(k,JSON.stringify(s));
      },key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      const ui=await page.evaluate(()=>({
        defNow:document.getElementById('setDefNow').textContent,
        atkNow:document.getElementById('setAtkNow').textContent,
        defNext:document.getElementById('setDefNext').textContent,
        atkNext:document.getElementById('setAtkNext').textContent
      }));
      if(!ui.defNow.includes('20%')||!ui.atkNow.includes('20%')||
         !ui.defNext.includes('22%')||!ui.atkNext.includes('20%'))
        throw Error('T5/T6 set bonuses not rendered correctly: '+JSON.stringify(ui));
      return '2/3/5/6 T6 pieces retain T5 20% baseline; Defense rises at 3, Attack at 6; UI matches';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_optimizer_t6_bundle_threshold',async()=>{
      const key='belaya-mgla-chief-calculator-v1';
      await page.evaluate(k=>{
        const s=JSON.parse(localStorage.getItem(k));
        const gears=JSON.parse(document.getElementById('bm-game-data').textContent).records.filter(x=>x.kind==='gear');
        const t5=gears.findIndex(x=>x.label_ru==='Красное С5 · этап 0');
        const t6=gears.findIndex(x=>x.label_ru==='Красное С6 · этап 0');
        if(t5<0||t6<=t5)throw Error('T5/T6 boundary absent');
        for(const [i,id] of ['cap','watch','coat','pants','ring','weapon'].entries())
          s.gear[id]={from:i<2?t6:t5,to:i<2?t6:t5};
        for(const slot of Object.values(s.charm))slot.from=slot.to=-1;
        const totals={alloy:0,polish:0,plans:0,amber:0};
        for(const r of gears.slice(t5+1,t6+1)){
          totals.alloy+=r.cost.alloy;totals.polish+=r.cost.polishing_solution;
          totals.plans+=r.cost.design_plans;totals.amber+=r.cost.lunar_amber;
        }
        for(const id of Object.keys(s.inventory))s.inventory[id]=totals[id]||0;
        s.exchanges=[];s.exchangeUnlocked={gear:false,charm:false};
        s.bonus=0;
        localStorage.setItem(k,JSON.stringify(s));
      },key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      await reveal(page,'#optPower');
      await page.locator('#optPower').click({timeout:12000});
      const output=await page.locator('#optResult').textContent()||'';
      if(!/защита \+2(?:[,.]0)?\s*п\.п\./i.test(output))
        throw Error('Power optimizer missed affordable third T6 set threshold: '+output.slice(0,300));
      if(await page.locator('#applyOpt').isHidden())throw Error('T6 bundle cannot be applied');
      page.once('dialog',d=>d.accept());
      await reveal(page,'#applyOpt');
      await page.locator('#applyOpt').click();
      const result=await page.evaluate(k=>{
        const s=JSON.parse(localStorage.getItem(k));
        const gears=JSON.parse(document.getElementById('bm-game-data').textContent).records.filter(x=>x.kind==='gear');
        const t6=gears.findIndex(x=>x.label_ru==='Красное С6 · этап 0');
        return {t6Count:Object.values(s.gear).filter(x=>x.to>=t6).length,
          from:Object.values(s.gear).map(x=>x.from),
          def:document.getElementById('setDefNext').textContent,
          atk:document.getElementById('setAtkNext').textContent};
      },key);
      if(result.t6Count<3||!result.def.includes('22%')||!result.atk.includes('20%'))
        throw Error('Applied optimizer did not unlock exactly the expected set threshold: '+JSON.stringify(result));
      return 'Bundled improvement achieves 3-piece T6 Defense without consuming materials twice';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_complete_plan_reload_retains_every_setting',async()=>{
      const key='belaya-mgla-chief-calculator-v1';
      const expected=await page.evaluate(k=>{
        const state=JSON.parse(localStorage.getItem(k));
        const blankSlot={from:-1,to:-1};
        for(const id of Object.keys(state.gear))state.gear[id]={...blankSlot};
        for(const id of Object.keys(state.charm))state.charm[id]={...blankSlot};
        state.gear.cap={from:0,to:2};
        state.gear.watch={from:1,to:3};
        state.charm['cap-1']={from:0,to:2};
        state.charm['coat-2']={from:2,to:4};
        state.inventory={alloy:123456,polish:2345,plans:234,amber:28,guides:345,designs:215,secrets:29};
        state.exchanges=[[0,2],[1,3],[7,2]];
        state.exchangeUnlocked={gear:true,charm:true};
        state.bonus=14;
        state.svsGoal=1234567;
        state.charmWeeklyLimits={'7':500,'8':50,'9':20};
        localStorage.setItem(k,JSON.stringify(state));
        return state;
      },key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      const actual=await page.evaluate(k=>{
        const state=JSON.parse(localStorage.getItem(k));
        const ids=['power','gearPoints','charmPoints','totalPoints','goalStatus','exchangeInfo'];
        const displayed=Object.fromEntries(ids.map(id=>[id,document.getElementById(id)?.textContent||'']));
        return {state,displayed,bonus:document.getElementById('bonus')?.value,
          goal:document.getElementById('svsGoal')?.value,
          gearUnlocked:document.getElementById('gearUnlocked')?.checked,
          charmUnlocked:document.getElementById('charmUnlocked')?.checked};
      },key);
      for(const field of ['gear','charm','inventory','exchanges','exchangeUnlocked','bonus','svsGoal','charmWeeklyLimits'])
        if(JSON.stringify(actual.state[field])!==JSON.stringify(expected[field]))
          throw Error('Complex plan did not survive reload: '+field);
      if(actual.bonus!=='14'||actual.goal!=='1234567'||!actual.gearUnlocked||!actual.charmUnlocked)
        throw Error('Saved plan controls did not restore: '+JSON.stringify({bonus:actual.bonus,goal:actual.goal,gear:actual.gearUnlocked,charm:actual.charmUnlocked}));
      for(const id of ['power','gearPoints','charmPoints','totalPoints'])
        if(!Number.isFinite(Number(actual.displayed[id].replace(/[^0-9]/g,''))))
          throw Error('Calculated field invalid after reload: '+id);
      if(!/обмен/.test(actual.displayed.exchangeInfo.toLowerCase()))
        throw Error('Exchange plan summary missing after reload');
      if(!actual.displayed.goalStatus.trim())throw Error('SvS goal status missing after reload');
      // The stored levels, resources and exchanges must also produce the
      // same visible totals after a second reload without user interaction.
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      const again=await page.evaluate(()=>Object.fromEntries(
        ['power','gearPoints','charmPoints','totalPoints','goalStatus','exchangeInfo']
          .map(id=>[id,document.getElementById(id)?.textContent||''])));
      if(JSON.stringify(again)!==JSON.stringify(actual.displayed))
        throw Error('Calculated plan summary changes between reloads');
      return 'All 24 levels, seven stocks, three exchange types, unlocks, custom limits, bonus, goal and calculation output persist';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_recovers_corrupt_saved_record',async()=>{
      const key='belaya-mgla-chief-calculator-v1',backup=key+'-backup-v1';
      await page.locator('#gearTab').click();
      await page.locator('#current').selectOption('-1');
      await page.locator('#target').selectOption('0');
      await reveal(page,'#inv-alloy');
      await page.locator('#inv-alloy').fill('1234567');
      await reveal(page,'#bonus');
      await page.locator('#bonus').fill('13');
      const saved=await page.evaluate(({key,backup})=>({
        primary:JSON.parse(localStorage.getItem(key)),
        copied:JSON.parse(localStorage.getItem(backup))
      }),{key,backup});
      if(JSON.stringify(saved.primary)!==JSON.stringify(saved.copied))
        throw Error('Backup does not match last saved primary data');
      await page.evaluate(key=>localStorage.setItem(key,'{broken JSON'),key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      const recovered=await page.evaluate(({key,backup})=>({
        stock:document.getElementById('inv-alloy')?.value,
        bonus:document.getElementById('bonus')?.value,
        target:document.getElementById('target')?.value,
        backup:JSON.parse(localStorage.getItem(backup)),
        storedPrimary:localStorage.getItem(key)
      }),{key,backup});
      if(recovered.stock!=='1234567'||recovered.bonus!=='13'||recovered.target!=='0')
        throw Error('Corrupt primary did not recover saved fields: '+JSON.stringify(recovered).slice(0,260));
      if(recovered.backup.inventory.alloy!==1234567||recovered.backup.gear.cap.to!==0)
        throw Error('Backup inventory or level lost');
      return 'Corrupt primary JSON recovered gear level, materials and bonus from independently saved backup';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_reset_erases_primary_and_backup',async()=>{
      const key='belaya-mgla-chief-calculator-v1',backup=key+'-backup-v1';
      await page.locator('#gearTab').click();
      await page.locator('#current').selectOption('-1');
      await page.locator('#target').selectOption('0');
      await reveal(page,'#inv-alloy');
      await page.locator('#inv-alloy').fill('345678');
      await reveal(page,'#bonus');
      await page.locator('#bonus').fill('17');
      const before=await page.evaluate(({key,backup})=>({
        primary:JSON.parse(localStorage.getItem(key)),
        backup:JSON.parse(localStorage.getItem(backup))
      }),{key,backup});
      if(before.primary.inventory.alloy!==345678||before.backup.inventory.alloy!==345678)
        throw Error('Expected a nonempty plan in both snapshots before reset');
      page.once('dialog',dialog=>dialog.accept());
      await reveal(page,'#resetBtn');
      await page.locator('#resetBtn').click();
      const check=await page.evaluate(({key,backup})=>{
        const primary=JSON.parse(localStorage.getItem(key));
        const snapshot=JSON.parse(localStorage.getItem(backup));
        return {primary,snapshot,stock:document.getElementById('inv-alloy')?.value,
          bonus:document.getElementById('bonus')?.value};
      },{key,backup});
      for(const saved of [check.primary,check.snapshot]){
        if(saved.inventory.alloy!==0||saved.bonus!==0||saved.svsGoal!==0||
           saved.exchanges.length||saved.gear.cap.to!==-1||
           Object.values(saved.gear).some(x=>x.from!==-1||x.to!==-1)||
           Object.values(saved.charm).some(x=>x.from!==-1||x.to!==-1))
          throw Error('Full reset retained an old level or inventory in storage');
      }
      if(check.stock!=='0'||check.bonus!=='0')
        throw Error('Reset did not redraw empty stock and bonus');
      // A broken main record after reset must recover EMPTY backup,
      // not the plan present before the reset.
      await page.evaluate(k=>localStorage.setItem(k,'{broken after reset'),key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      const after=await page.evaluate(k=>({
        stock:document.getElementById('inv-alloy')?.value,
        bonus:document.getElementById('bonus')?.value,
        plan:JSON.parse(localStorage.getItem(k+'-backup-v1'))
      }),key);
      if(after.stock!=='0'||after.bonus!=='0'||after.plan.gear.cap.to!==-1)
        throw Error('Old saved data returned after reset and primary corruption');
      // Restore the verified in-memory blank plan before the next independent scenario.
      // Keep all corruption/recovery assertions above, then explicitly persist the recovered state.
      await page.evaluate(()=>save());
      const healed=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
      if(healed.inventory.alloy!==0||healed.gear.cap.to!==-1)throw Error('Recovered empty plan cannot be saved');
      return 'Both records reset to blank; even corrupted primary cannot resurrect old stock or upgrades';
    });
  }
  if(pathName==='/chief-gear-calculator.html'&&mode==='desktop'){
    await task('chief_calculates_when_browser_storage_is_disabled',async()=>{
      const context=await page.context().browser().newContext();
      let tab;
      try{
        tab=await context.newPage();
        await tab.addInitScript(()=>{
          for(const method of ['getItem','setItem','removeItem']){
            Object.defineProperty(Storage.prototype,method,{configurable:true,value:()=>{
              throw new DOMException('Storage is disabled for this test','SecurityError');
            }});
          }
        });
        await tab.goto('https://belaya-mgla-sova58.github.io/chief-gear-calculator.html',
          {waitUntil:'domcontentloaded',timeout:30000});
        await tab.locator('#current').waitFor({state:'visible',timeout:15000});
        const notice=tab.locator('#storageStatus');
        if(!(await notice.isVisible()))throw Error('No visible storage-disabled warning');
        if(!/не разрешает сохранять/.test(await notice.textContent()||''))
          throw Error('Storage warning does not explain persistence limitation');
        await tab.locator('#current').selectOption('-1');
        await tab.locator('#target').selectOption('0');
        await reveal(tab,'#inv-alloy');
        await tab.locator('#inv-alloy').fill('5000');
        const result=await tab.evaluate(()=>({
          power:document.getElementById('power')?.textContent,
          goal:document.getElementById('totalPoints')?.textContent,
          value:document.getElementById('inv-alloy')?.value,
          selected:document.getElementById('target')?.value
        }));
        if(result.selected!=='0'||result.value!=='5000'||!/[1-9]/.test(result.power||'')||
           !/[1-9]/.test(result.goal||''))
          throw Error('Calculator became unusable with blocked storage: '+JSON.stringify(result));
        return 'Warning is visible and manual upgrade calculation works without storage';
      }finally{
        await context.close();
      }
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_selected_item_warning_reserves_other_slots',async()=>{
      const key='belaya-mgla-chief-calculator-v1';
      await page.evaluate(k=>{
        const s=JSON.parse(localStorage.getItem(k));
        const record=JSON.parse(document.getElementById('bm-game-data').textContent).records.find(x=>x.kind==='gear');
        for(const id of Object.keys(s.gear))s.gear[id]={from:-1,to:-1};
        for(const id of Object.keys(s.charm))s.charm[id]={from:-1,to:-1};
        s.gear.cap={from:-1,to:0};s.gear.watch={from:-1,to:0};
        for(const id of Object.keys(s.inventory))s.inventory[id]=0;
        s.inventory.alloy=record.cost.alloy;
        s.inventory.polish=record.cost.polishing_solution;
        s.inventory.plans=record.cost.design_plans;
        s.inventory.amber=record.cost.lunar_amber;
        s.exchanges=[];s.exchangeUnlocked={gear:false,charm:false};
        localStorage.setItem(k,JSON.stringify(s));
      },key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      const warning=await page.locator('#selectedWarning').textContent()||'';
      if(!/остальных запланированных/.test(warning)||!/не хватает/.test(warning))
        throw Error('Selected gear appears affordable despite same stock reserved for another: '+warning);
      await page.locator('#stockDetails summary').click();
      await reveal(page,'#inv-alloy');
      await page.locator('#inv-alloy').fill('3000');
      await reveal(page,'#inv-polish');
      await page.locator('#inv-polish').fill('30');
      const sufficient=await page.locator('#selectedWarning').textContent()||'';
      if(!/хватает с учётом всех остальных/.test(sufficient))
        throw Error('Warning did not clear after material stock became sufficient: '+sufficient);
      return 'Single-item warning includes shared reserved inventory and updates when shortage is fixed';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_rejects_invalid_numeric_inputs',async()=>{
      const key='belaya-mgla-chief-calculator-v1';
      if((await page.locator('#stockDetails').getAttribute('open'))===null)
        await page.locator('#stockDetails summary').click();
      await reveal(page,'#inv-alloy');
      await page.locator('#inv-alloy').fill('1500');
      for(const bad of ['-6','1.5','1000000000001']){
        await reveal(page,'#inv-alloy');
        await page.locator('#inv-alloy').fill(bad);
        const check=await page.evaluate(k=>({
          stored:JSON.parse(localStorage.getItem(k)).inventory.alloy,
          invalid:document.getElementById('inv-alloy').getAttribute('aria-invalid'),
          error:document.getElementById('inv-error-alloy').textContent
        }),key);
        if(check.stored!==1500||check.invalid!=='true'||!check.error)
          throw Error('Invalid inventory input was accepted or not explained: '+bad+' '+JSON.stringify(check));
      }
      await reveal(page,'#inv-alloy');
      await page.locator('#inv-alloy').fill('2000');
      const corrected=await page.evaluate(k=>({
        stock:JSON.parse(localStorage.getItem(k)).inventory.alloy,
        invalid:document.getElementById('inv-alloy').getAttribute('aria-invalid')
      }),key);
      if(corrected.stock!==2000||corrected.invalid!=='false')
        throw Error('Valid inventory correction did not clear error');
      await reveal(page,'#svsGoal');
      await page.locator('#svsGoal').fill('2000000');
      await reveal(page,'#svsGoal');
      await page.locator('#svsGoal').fill('-50');
      const goal=await page.evaluate(k=>({
        value:JSON.parse(localStorage.getItem(k)).svsGoal,
        invalid:document.getElementById('svsGoal').getAttribute('aria-invalid')
      }),key);
      if(goal.value!==2000000||goal.invalid!=='true')
        throw Error('Invalid SvS goal overwrote saved value');
      await reveal(page,'#svsGoal');
      await page.locator('#svsGoal').fill('2000000');
      await reveal(page,'#bonus');
      await page.locator('#bonus').fill('20');
      await reveal(page,'#bonus');
      await page.locator('#bonus').fill('501');
      const bonus=await page.evaluate(k=>({
        value:JSON.parse(localStorage.getItem(k)).bonus,
        invalid:document.getElementById('bonus').getAttribute('aria-invalid')
      }),key);
      if(bonus.value!==20||bonus.invalid!=='true')
        throw Error('Invalid bonus overwrote saved value');
      return 'Negative, fractional and oversized stocks rejected; valid correction works; goal and bonus reject invalid numbers';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_exchange_validation_and_undo_recomputes_stock',async()=>{
      const key='belaya-mgla-chief-calculator-v1';
      await page.evaluate(k=>{
        const s=JSON.parse(localStorage.getItem(k));
        for(const m of Object.keys(s.inventory))s.inventory[m]=0;
        s.inventory.plans=35;
        s.exchangeUnlocked={gear:true,charm:false};
        s.charmWeeklyLimits={};
        s.exchanges=[];
        localStorage.setItem(k,JSON.stringify(s));
      },key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      if((await page.locator('#exchangeDetails').getAttribute('open'))===null)
        await page.locator('#exchangeDetails summary').click();
      await reveal(page,'#recipe');
      await page.locator('#recipe').selectOption('0');
      await reveal(page,'#count');
      await page.locator('#count').fill('1.5');
      await reveal(page,'#exchangeBtn');
      await page.locator('#exchangeBtn').click();
      let check=await page.evaluate(k=>({
        count:JSON.parse(localStorage.getItem(k)).exchanges.length,
        warning:document.getElementById('exchangeError').textContent
      }),key);
      if(check.count!==0||!/целое количество/.test(check.warning))
        throw Error('Fractional exchange was incorrectly accepted: '+JSON.stringify(check));
      await reveal(page,'#count');
      await page.locator('#count').fill('4');
      await reveal(page,'#exchangeBtn');
      await page.locator('#exchangeBtn').click();
      check=await page.evaluate(k=>({
        count:JSON.parse(localStorage.getItem(k)).exchanges.length,
        warning:document.getElementById('exchangeError').textContent
      }),key);
      if(check.count!==0||!/Не хватает материала/.test(check.warning))
        throw Error('Exchange exceeded material balance: '+JSON.stringify(check));
      await reveal(page,'#count');
      await page.locator('#count').fill('2');
      await reveal(page,'#exchangeBtn');
      await page.locator('#exchangeBtn').click();
      let result=await page.evaluate(k=>({
        exchanges:JSON.parse(localStorage.getItem(k)).exchanges,
        balance:exchangeBalance().p,
        warning:document.getElementById('exchangeError').textContent
      }),key);
      if(JSON.stringify(result.exchanges)!==JSON.stringify([[0,2]])||
         result.balance.plans!==15||result.balance.amber!==2||result.warning.trim())
        throw Error('Valid exchange balance incorrect: '+JSON.stringify(result));
      await reveal(page,'#undoBtn');
      await page.locator('#undoBtn').click();
      result=await page.evaluate(k=>({
        exchanges:JSON.parse(localStorage.getItem(k)).exchanges,
        balance:exchangeBalance().p
      }),key);
      if(result.exchanges.length||result.balance.plans!==35||result.balance.amber!==0)
        throw Error('Undo did not restore original exchange balance: '+JSON.stringify(result));
      await reveal(page,'#count');
      await page.locator('#count').fill('501');
      await reveal(page,'#exchangeBtn');
      await page.locator('#exchangeBtn').click();
      check=await page.evaluate(k=>({
        count:JSON.parse(localStorage.getItem(k)).exchanges.length,
        warning:document.getElementById('exchangeError').textContent
      }),key);
      if(check.count!==0||!/Недельный лимит/.test(check.warning))
        throw Error('Weekly exchange limit not enforced: '+JSON.stringify(check));
      await page.evaluate(k=>{
        const s=JSON.parse(localStorage.getItem(k));
        s.inventory.alloy=1000000000000;s.inventory.plans=5;
        localStorage.setItem(k,JSON.stringify(s));
      },key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      if((await page.locator('#exchangeDetails').getAttribute('open'))===null)
        await page.locator('#exchangeDetails summary').click();
      await reveal(page,'#recipe');
      await page.locator('#recipe').selectOption('2');
      await reveal(page,'#count');
      await page.locator('#count').fill('1');
      await reveal(page,'#exchangeBtn');
      await page.locator('#exchangeBtn').click();
      check=await page.evaluate(k=>({
        count:JSON.parse(localStorage.getItem(k)).exchanges.length,
        warning:document.getElementById('exchangeError').textContent
      }),key);
      if(check.count!==0||!/превысит допустимый максимум/.test(check.warning))
        throw Error('Overflowing exchange was accepted: '+JSON.stringify(check));
      return 'Invalid/fractional, underfunded, over-limit and overflow exchanges rejected; valid exchange and undo recalculate shared balances';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_ordered_exchange_chain_no_double_spend',async()=>{
      const key='belaya-mgla-chief-calculator-v1';
      await page.evaluate(k=>{
        const s=JSON.parse(localStorage.getItem(k));
        for(const id of Object.keys(s.inventory))s.inventory[id]=0;
        s.inventory.plans=10;s.exchanges=[];
        for(const v of Object.values(s.gear))v.to=v.from;
        for(const v of Object.values(s.charm))v.to=v.from;
        s.exchangeUnlocked={gear:true,charm:false};
        s.charmWeeklyLimits={};
        localStorage.setItem(k,JSON.stringify(s));
      },key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      if((await page.locator('#exchangeDetails').getAttribute('open'))===null)
        await page.locator('#exchangeDetails summary').click();
      // First convert 10 plans to 30 polish, then spend that newly received polish.
      await reveal(page,'#recipe');
      await page.locator('#recipe').selectOption('1');
      await reveal(page,'#count');
      await page.locator('#count').fill('10');
      await reveal(page,'#exchangeBtn');
      await page.locator('#exchangeBtn').click();
      await reveal(page,'#recipe');
      await page.locator('#recipe').selectOption('4');
      await reveal(page,'#count');
      await page.locator('#count').fill('30');
      await reveal(page,'#exchangeBtn');
      await page.locator('#exchangeBtn').click();
      let result=await page.evaluate(k=>({
        exchanges:JSON.parse(localStorage.getItem(k)).exchanges,
        balance:exchangeBalance(),
        info:document.getElementById('exchangeInfo').textContent
      }),key);
      if(JSON.stringify(result.exchanges)!==JSON.stringify([[1,10],[4,30]])||
         result.balance.p.plans!==0||result.balance.p.alloy!==1500||
         result.balance.p.polish!==0||result.balance.skipped!==0)
        throw Error('Ordered chain incorrectly allocates shared stock: '+JSON.stringify(result));
      await reveal(page,'#recipe');
      await page.locator('#recipe').selectOption('4');
      await reveal(page,'#count');
      await page.locator('#count').fill('1');
      await reveal(page,'#exchangeBtn');
      await page.locator('#exchangeBtn').click();
      const denied=await page.evaluate(k=>({
        exchanges:JSON.parse(localStorage.getItem(k)).exchanges.length,
        message:document.getElementById('exchangeError').textContent
      }),key);
      if(denied.exchanges!==2||!/Не хватает материала/.test(denied.message))
        throw Error('Chain double spent its remaining materials: '+JSON.stringify(denied));
      await reveal(page,'#undoBtn');
      await page.locator('#undoBtn').click();
      result=await page.evaluate(k=>({
        exchanges:JSON.parse(localStorage.getItem(k)).exchanges,
        balance:exchangeBalance()
      }),key);
      if(result.exchanges.length!==1||result.balance.p.plans!==0||
         result.balance.p.alloy!==0||result.balance.p.polish!==30)
        throw Error('Undo failed to restore intermediate chain state: '+JSON.stringify(result));
      // A reduced initial stock invalidates the earlier exchange.
      // A dependent step may not receive materials from a skipped operation.
      await page.evaluate(k=>{
        const s=JSON.parse(localStorage.getItem(k));
        s.inventory.plans=0;
        s.exchanges=[[1,10],[4,30]]; // plan->polish fails; dependent polish->alloy also fails
        localStorage.setItem(k,JSON.stringify(s));
      },key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      result=await page.evaluate(()=>({
        balance:exchangeBalance(),
        info:document.getElementById('exchangeInfo').textContent
      }));
      if(result.balance.skipped!==2||result.balance.p.polish!==0||
         result.balance.p.alloy!==0||result.balance.p.plans!==0||
         !/Шаг 1/.test(result.info)||!/Шаг 2/.test(result.info))
        throw Error('Failed chain credited nonexistent materials or hid reasons: '+JSON.stringify(result));
      return 'Chains use shared sequential stock, deny duplicate spends, recalculate undo and identify each skipped step';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_exchange_warns_before_spending_planned_resources',async()=>{
      const key='belaya-mgla-chief-calculator-v1';
      await page.evaluate(k=>{
        const s=JSON.parse(localStorage.getItem(k));
        for(const id of Object.keys(s.gear))s.gear[id]={from:-1,to:-1};
        for(const id of Object.keys(s.charm))s.charm[id]={from:-1,to:-1};
        s.gear.cap={from:-1,to:0};
        for(const id of Object.keys(s.inventory))s.inventory[id]=0;
        const first=JSON.parse(document.getElementById('bm-game-data').textContent).records.find(r=>r.kind==='gear');
        s.inventory.alloy=first.cost.alloy;
        s.inventory.polish=first.cost.polishing_solution;
        s.inventory.plans=20;
        s.exchangeUnlocked={gear:true,charm:false};
        s.exchanges=[];
        localStorage.setItem(k,JSON.stringify(s));
      },key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      if((await page.locator('#exchangeDetails').getAttribute('open'))===null)
        await page.locator('#exchangeDetails summary').click();
      await reveal(page,'#recipe');
      await page.locator('#recipe').selectOption('4'); // 1 polish -> 50 alloy
      await reveal(page,'#count');
      await page.locator('#count').fill('1');
      let dialogText='';
      page.once('dialog',async d=>{dialogText=d.message();await d.dismiss()});
      await reveal(page,'#exchangeBtn');
      await page.locator('#exchangeBtn').click();
      let outcome=await page.evaluate(k=>({
        swaps:JSON.parse(localStorage.getItem(k)).exchanges,
        info:document.getElementById('exchangeError').textContent
      }),key);
      if(!/ухудшит обеспеченность/.test(dialogText)||outcome.swaps.length||
         !/материалы сохранены/.test(outcome.info))
        throw Error('Reserved polish spent without actionable confirmation: '+JSON.stringify({dialogText,outcome}));
      page.once('dialog',d=>d.accept());
      await reveal(page,'#exchangeBtn');
      await page.locator('#exchangeBtn').click();
      outcome=await page.evaluate(k=>({
        swaps:JSON.parse(localStorage.getItem(k)).exchanges,
        shortage:document.getElementById('selectedWarning').textContent,
        balance:exchangeBalance().p
      }),key);
      if(JSON.stringify(outcome.swaps)!==JSON.stringify([[4,1]])||
         !/не хватает/.test(outcome.shortage)||outcome.balance.polish!==14)
        throw Error('Confirmed exchange failed to show affected plan shortage: '+JSON.stringify(outcome));
      await reveal(page,'#undoBtn');
      await page.locator('#undoBtn').click();
      outcome=await page.evaluate(k=>({
        swaps:JSON.parse(localStorage.getItem(k)).exchanges,
        warning:document.getElementById('selectedWarning').textContent
      }),key);
      if(outcome.swaps.length||!/хватает/.test(outcome.warning))
        throw Error('Undo did not restore reserved materials to plan: '+JSON.stringify(outcome));
      return 'Existing upgrade stock is protected by confirmation; reject preserves plan, accept shows shortage, undo restores';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_chain_affordability_reserves_shared_resources',async()=>{
      const key='belaya-mgla-chief-calculator-v1';
      await page.evaluate(k=>{
        const s=JSON.parse(localStorage.getItem(k));
        for(const id of Object.keys(s.gear))s.gear[id]={from:-1,to:-1};
        for(const id of Object.keys(s.charm))s.charm[id]={from:-1,to:-1};
        for(const id of Object.keys(s.inventory))s.inventory[id]=0;
        s.inventory.alloy=1000;s.inventory.plans=10;
        // 10 plans -> 30 polish -> 500 alloy, with 20 polish left.
        s.exchanges=[[1,10],[4,10]];
        s.exchangeUnlocked={gear:true,charm:false};
        localStorage.setItem(k,JSON.stringify(s));
      },key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      const before=await page.evaluate(()=>({
        skipped:exchangeBalance().skipped,
        pool:exchangeBalance().p,
        offers:document.querySelectorAll('#compare .compareItem').length
      }));
      if(before.skipped!==0||before.pool.alloy!==1500||before.pool.polish!==20||before.offers<1)
        throw Error('Valid two-exchange chain failed to offer upgrade: '+JSON.stringify(before));
      await reveal(page,'#compare .compareItem button');
      const first=page.locator('#compare .compareItem button').first();
      await first.click();
      const after=await page.evaluate(k=>({
        state:JSON.parse(localStorage.getItem(k)),
        pool:exchangeBalance().p,
        needs:collect().needs,
        offers:document.querySelectorAll('#compare .compareItem').length
      }),key);
      if(after.offers!==0||after.needs.alloy!==1500||
         after.pool.alloy!==1500||after.needs.polish!==15)
        throw Error('Already reserved exchange output was offered again: '+JSON.stringify(after));
      await page.evaluate(k=>{
        const s=JSON.parse(localStorage.getItem(k));
        for(const id of Object.keys(s.gear))s.gear[id]={from:-1,to:-1};
        s.inventory.plans=0; // both exchange operations are now impossible
        localStorage.setItem(k,JSON.stringify(s));
      },key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      const blocked=await page.evaluate(()=>({
        skipped:exchangeBalance().skipped,
        offers:document.querySelectorAll('#compare .compareItem').length,
        notice:document.getElementById('affordableCount').textContent
      }));
      if(blocked.skipped!==2||blocked.offers!==0||!/недоступных обменов/.test(blocked.notice))
        throw Error('Affordability offered upgrades despite broken chain: '+JSON.stringify(blocked));
      await reveal(page,'#optSvs');
      await page.locator('#optSvs').click();
      const optimizerMessage=await page.locator('#optResult').textContent()||'';
      if(!/недоступных обменов/.test(optimizerMessage)||!(await page.locator('#applyOpt').isHidden()))
        throw Error('Optimizer offered an unsafe plan with failed exchanges: '+optimizerMessage);
      return 'Chained exchange output funds one upgrade only; failed chains block both affordability offers and automatic optimization';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_multi_exchange_affordable_suggestions_no_double_spend',async()=>{
      const key='belaya-mgla-chief-calculator-v1';
      await page.evaluate(k=>{
        const s=JSON.parse(localStorage.getItem(k));
        for(const slot of Object.values(s.gear))slot.from=slot.to=-1;
        for(const slot of Object.values(s.charm))slot.from=slot.to=-1;
        for(const mat of Object.keys(s.inventory))s.inventory[mat]=0;
        // 20 plans -> 30 polish and 3000 alloy through two ordered exchanges.
        s.inventory.plans=20;s.exchanges=[[1,10],[2,10]];
        s.exchangeUnlocked={gear:true,charm:false};
        s.charmWeeklyLimits={};
        localStorage.setItem(k,JSON.stringify(s));
      },key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      const before=await page.evaluate(()=>({
        pool:exchangeBalance().p,
        skipped:exchangeBalance().skipped,
        options:document.querySelectorAll('#compare .compareItem').length,
        summary:document.getElementById('affordableCount').textContent
      }));
      if(before.skipped||before.pool.plans!==0||before.pool.alloy!==3000||
         before.pool.polish!==30||before.options<2)
        throw Error('Expected two exchange-funded gear upgrades: '+JSON.stringify(before));
      for(let n=1;n<=2;n++){
        const available=await page.locator('#compare .compareItem').count();
        if(available<1)throw Error('Missing funded improvement '+n);
        await reveal(page,'#compare .compareItem .compare-buttons button');
        await page.locator('#compare .compareItem .compare-buttons button').first().click();
        const progress=await page.evaluate(k=>{
          const s=JSON.parse(localStorage.getItem(k));
          const dataset=JSON.parse(document.getElementById('bm-game-data').textContent).records;
          const steps={alloy:0,polish:0,plans:0,amber:0,guides:0,designs:0,secrets:0};
          let upgraded=0;
          for(const cat of ['gear','charm']){
            const rows=dataset.filter(x=>x.kind===cat);
            for(const slot of Object.values(s[cat])){
              if(slot.to>slot.from)upgraded++;
              for(let j=slot.from+1;j<=slot.to;j++){
                const cost=rows[j].cost;
                steps.alloy+=cost.alloy||0;steps.polish+=cost.polishing_solution||0;
                steps.plans+=cost.design_plans||0;steps.amber+=cost.lunar_amber||0;
                steps.guides+=cost.charm_guide||0;steps.designs+=cost.charm_design||0;
                steps.secrets+=cost.charm_secrets||0;
              }
            }
          }
          return {upgraded,steps,pool:exchangeBalance().p};
        },key);
        if(progress.upgraded!==n)throw Error('Multiple suggestion clicks reused one target: '+JSON.stringify(progress));
        for(const mat of Object.keys(progress.steps))if(progress.steps[mat]>progress.pool[mat])
          throw Error('Materials double-spent after selecting '+n+' targets: '+mat);
      }
      const after=await page.evaluate(()=>({
        count:document.querySelectorAll('#compare .compareItem').length,
        info:document.getElementById('affordableCount').textContent
      }));
      if(after.count!==0)throw Error('Still offers unfunded third gear upgrade: '+JSON.stringify(after));
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      const saved=await page.evaluate(k=>({
        upgrades:Object.values(JSON.parse(localStorage.getItem(k)).gear).filter(s=>s.to>s.from).length,
        options:document.querySelectorAll('#compare .compareItem').length
      }),key);
      if(saved.upgrades!==2||saved.options!==0)
        throw Error('Chain-funded target plan did not persist correctly: '+JSON.stringify(saved));
      return 'Two sequential exchange-funded upgrades consume stocks once and prevent a third; plan persists on reload';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_mark_done_preserves_other_targets_and_warns_on_shortage',async()=>{
      const key='belaya-mgla-chief-calculator-v1';
      const setup=await page.evaluate(k=>{
        const s=JSON.parse(localStorage.getItem(k));
        for(const v of Object.values(s.gear))v.from=v.to=-1;
        for(const v of Object.values(s.charm))v.from=v.to=-1;
        const row=JSON.parse(document.getElementById('bm-game-data').textContent).records.find(r=>r.kind==='gear');
        const mapping={alloy:'alloy',polish:'polishing_solution',plans:'design_plans',amber:'lunar_amber',guides:'charm_guide',designs:'charm_design',secrets:'charm_secrets'};
        for(const [k,col] of Object.entries(mapping))s.inventory[k]=row.cost[col]||0;
        s.gear.cap={from:-1,to:0};s.gear.watch={from:-1,to:0};
        s.exchanges=[];s.exchangeUnlocked={gear:false,charm:false};
        localStorage.setItem(k,JSON.stringify(s));
        return {cost:Object.fromEntries(Object.entries(mapping).map(([k,col])=>[k,row.cost[col]||0]))};
      },key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      await page.locator('#gearTab').click();
      await reveal(page,'#markDone');
      await page.locator('#markDone').click();
      const description=await page.locator('#doneDescription').textContent()||'';
      if(!/остальных выбранных улучшений/.test(description))
        throw Error('No shortage warning in mark-done dialog: '+description);
      let warning='';
      page.once('dialog',d=>{warning=d.message();return d.dismiss()});
      await page.locator('#doneDeduct').click();
      let saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
      if(saved.gear.cap.from!==-1||saved.gear.watch.to!==0||
         JSON.stringify(saved.inventory)!==JSON.stringify(setup.cost))
        throw Error('Declining shortage confirmation modified levels or inventory');
      if(!/другие запланированные улучшения/.test(warning))
        throw Error('Missing explicit confirmation of other-item shortages: '+warning);
      page.once('dialog',d=>d.accept());
      await page.locator('#doneDeduct').click();
      saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
      if(saved.gear.cap.from!==0||saved.gear.cap.to!==0||
         saved.gear.watch.from!==-1||saved.gear.watch.to!==0||
         Object.values(saved.inventory).some(v=>v!==0)||saved.exchanges.length)
        throw Error('Settling first item removed other targets or deducted twice: '+JSON.stringify(saved));
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      const verified=await page.evaluate(k=>({
        state:JSON.parse(localStorage.getItem(k)),
        planned:document.getElementById('planned').textContent,
        shortage:document.querySelector('#needs .deficit.bad')?.textContent||''
      }),key);
      if(verified.state.gear.watch.to!==0||verified.state.gear.cap.from!==0||
         !/не хватает/i.test(verified.shortage))
        throw Error('Remaining upgrade shortage disappeared on reload: '+JSON.stringify(verified));
      return 'Shortage warning can be cancelled; confirming completes one slot exactly once while retaining other goals and updated shortages';
    });
  }
  if(pathName==='/chief-gear-calculator.html'){
    await task('chief_level_only_requires_confirm_and_preserves_inventory',async()=>{
      const key='belaya-mgla-chief-calculator-v1';
      await page.evaluate(k=>{
        const state=JSON.parse(localStorage.getItem(k));
        for(const slot of Object.values(state.gear))slot.from=slot.to=-1;
        for(const slot of Object.values(state.charm))slot.from=slot.to=-1;
        for(const mat of Object.keys(state.inventory))state.inventory[mat]=0;
        state.inventory.alloy=25000;state.inventory.polish=2500;
        state.gear.cap={from:-1,to:0};
        state.gear.watch={from:-1,to:0};
        state.exchanges=[];
        localStorage.setItem(k,JSON.stringify(state));
      },key);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      await reveal(page,'#markDone');
      await page.locator('#markDone').click();
      const initial=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
      let question='';
      page.once('dialog',async d=>{question=d.message();await d.dismiss()});
      await page.locator('#doneLevelOnly').click();
      const rejected=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
      if(!/БЕЗ списания материалов/.test(question)||JSON.stringify(rejected)!==JSON.stringify(initial))
        throw Error('Level-only cancellation modified saved progress or did not warn');
      if(!(await page.locator('#doneDialog').isVisible()))throw Error('Level-only cancellation closed dialog');
      page.once('dialog',d=>d.accept());
      await page.locator('#doneLevelOnly').click();
      const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
      if(saved.gear.cap.from!==0||saved.gear.cap.to!==0||
         saved.gear.watch.from!==-1||saved.gear.watch.to!==0||
         JSON.stringify(saved.inventory)!==JSON.stringify(initial.inventory))
        throw Error('Level-only update deducted inventory or altered another slot');
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      const restored=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
      if(JSON.stringify(restored.inventory)!==JSON.stringify(initial.inventory)||
         restored.gear.cap.from!==0||restored.gear.watch.to!==0)
        throw Error('Level-only state changed after reload');
      return 'Explicit non-deduct confirmation preserves inventory and all other targets; cancellation makes no changes';
    });
  }
  if(pathName==='/essence-mithril-calculator.html'){
    await task('essence_stock_inputs',async()=>{
      const essence=page.locator('#ecStockEssence'),mithril=page.locator('#ecStockMithril');
      const stock=page.locator('details.bm-ec-stock-v1:not([open]) > summary');
      if(await stock.count())await stock.click();
      await essence.fill('1234');await essence.dispatchEvent('change');
      await mithril.fill('100');await mithril.dispatchEvent('change');
      if(await essence.inputValue()!=='1234')throw Error('Essence stock input not retained');
      return 'Stock fields accept values';
    });
  }
  if(pathName==='/fire-furnace-calculator.html'){
    await task('fire_furnace_progress',async()=>{
      const from=page.locator('#fireFrom'),to=page.locator('#fireTo');
      if(await from.count()!==1||await to.count()!==1)throw Error('Fire furnace selectors missing');
      const n=await to.locator('option').count();
      if(n<10)throw Error('Expected 10 fire crystal stages');
      await from.selectOption('0');
      await to.selectOption('10');
      const before=await page.locator('#fireSteps .calc-step-v378').count();
      if(before<10)throw Error('FC1–FC2 progression did not create enough steps: '+before);
      const stock=page.locator('details:not([open])').filter({has:page.locator('#refineOwned')});
      if(await stock.count())await stock.locator('summary').first().click();
      await page.locator('#refineOwned').fill('20');
      await page.locator('#refineOwned').dispatchEvent('change');
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      await page.locator('#fireTo option').first().waitFor({state:'attached',timeout:8000});
      if(await page.locator('#fireFrom').inputValue()!=='0'||await page.locator('#fireTo').inputValue()!=='10')
        throw Error('Fire furnace start and target did not persist');
      if(await page.locator('#refineOwned').inputValue()!=='20')throw Error('Refined crystal stock not saved');
      const after=await page.locator('#fireSteps .calc-step-v378').count();
      if(after!==before)throw Error('Fire furnace steps changed across reload');
      return n+' fire furnace targets; '+after+' steps and owned crystals persist';
    });
  }
  if(pathName==='/furnace-calculator.html'){
    await task('furnace_progress',async()=>{
      const from=page.locator('#calcFrom'),to=page.locator('#calcTo');
      if(await from.count()!==1||await to.count()!==1)throw Error('Furnace selectors missing');
      const n=await to.locator('option').count();
      if(n<11)throw Error('Expected 11 normal furnace levels');
      await from.selectOption('20');
      await to.selectOption('22');
      await reveal(page,'#curEmbassy');
      await page.locator('#curEmbassy').selectOption('20');
      const before=await page.locator('#calcSteps .calc-step-v378').count();
      if(before<2)throw Error('Furnace route did not produce upgrade steps');
      const meat=await page.locator('#totalMeat').textContent();
      if(!meat||/^0(?:\\s|$)/.test(meat))throw Error('Furnace cost did not render');
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      await page.locator('#calcTo option').first().waitFor({state:'attached',timeout:8000});
      if(await page.locator('#calcFrom').inputValue()!=='20'||await page.locator('#calcTo').inputValue()!=='22')
        throw Error('Normal furnace range not saved on reload');
      if(await page.locator('#curEmbassy').inputValue()!=='20')throw Error('Embassy level not saved');
      const after=await page.locator('#calcSteps .calc-step-v378').count();
      if(after!==before)throw Error('Furnace upgrade route changed across reload');
      return n+' normal furnace levels; cost and '+after+' upgrade steps persist';
    });
  }
  if(pathName==='/skhvatka.html'){
    await task('skhvatka_guide',async()=>{
      const h=await page.locator('h1').textContent();
      if(!/Схватка/i.test(h||''))throw Error('Wrong title');
      return 'Event guide opens';
    });
  }
  if(pathName==='/svs-kopilka-test.html'){
    await task('svs_savings_all_day_items',async()=>{
      const days=page.locator('#days [data-day]');
      if(await days.count()!==5)throw Error('Five SvS days are not selectable');
      const counts=[];
      for(let d=1;d<=5;d++){
        await page.locator('#days [data-day="'+d+'"]').click({timeout:4000});
        const n=await page.locator('#mainItems input[data-id]').count();
        counts.push(n);
        if(n<8)throw Error('Not all items visible for day '+d+': '+n);
        if(await page.locator('#extraItems input[data-id]').count()>0)throw Error('Extra items hidden behind disclosure on day '+d);
      }
      await page.locator('#days [data-day="2"]').click();
      for(const id of ['gatherMeat','gatherWood','gatherCoal','gatherIron']){
        if(await page.locator('#mainItems input[data-id="'+id+'"]').count()!==1)throw Error('Missing gathering resource: '+id);
      }
      for(const [id,v] of [['gatherMeat','1000'],['gatherWood','1000'],['gatherCoal','200'],['gatherIron','50']])
        await page.locator('#mainItems input[data-id="'+id+'"]').fill(v);
      const gather=Number((await page.locator('#potential').textContent()||'').replace(/[^0-9]/g,''));
      if(gather!==8)throw Error('Expected 8 points from four gathering units, got '+gather);
      await page.locator('#days [data-day="3"]').click();
      for(const id of ['beasts','beasts21','beasts16','beasts11','beasts1'])
        if(await page.locator('#mainItems input[data-id="'+id+'"]').count()!==1)throw Error('Missing beast level group '+id);
      await page.locator('#mainItems input[data-id="beasts1"]').fill('1');
      await page.locator('#mainItems input[data-id="beasts21"]').fill('1');
      const hunt=Number((await page.locator('#potential').textContent()||'').replace(/[^0-9]/g,''));
      if(hunt!==20250)throw Error('Expected 20250 from two beast groups, got '+hunt);
      await page.locator('#days [data-day="4"]').click();
      for(let tier=1;tier<=11;tier++){
        if(await page.locator('#mainItems input[data-id="t'+tier+'"]').count()!==1)throw Error('Troop tier T'+tier+' missing');
      }
      await page.locator('#mainItems input[data-id="t10"]').fill('100');
      const actual=Number((await page.locator('#potential').textContent()||'').replace(/[^0-9]/g,''));
      if(actual!==6000)throw Error('Expected 6000 points for 100 T10 at the test rate, got '+actual);
      await page.locator('#buildPlan').click();
      if(!/T10/.test(await page.locator('#plan').textContent()||''))throw Error('Planning output did not include T10');
      await page.locator('details:has(#bonus) > summary').click();
      await reveal(page,'#bonus');
      await page.locator('#bonus').fill('10');
      const t10Rate=await page.locator('#mainItems .stockrow:has(input[data-id="t10"])').textContent();
      if(!/66\s*очк/.test(t10Rate||''))throw Error('Bonus 10% not reflected in visible unit points');
      const boosted=Number((await page.locator('#potential').textContent()||'').replace(/[^0-9]/g,''));
      if(boosted!==6600)throw Error('10% bonus did not increase 6000 points to 6600: '+boosted);
      const refreshedPlan=await page.locator('#plan').textContent()||'';
      if(!/6[\s\u00a0]*600/.test(refreshedPlan))throw Error('Plan did not update automatically after changing 10% bonus: '+refreshedPlan.slice(0,250));
      await page.locator('#mainItems input[data-id="t10"]').fill('150');
      const afterStock=await page.locator('#plan').textContent()||'';
      if(!/9[\s\u00a0]*900/.test(afterStock))throw Error('Plan did not refresh after stock edit: '+afterStock.slice(0,250));
      await page.locator('#mainItems input[data-id="t10"]').fill('100');
      await page.locator('#goals [data-goal="custom"]').click();
      await page.locator('#customGoal').fill('1');
      if(!/1\s*млн/.test((await page.locator('#target').textContent()||'').replace(/\u00a0/g,' ')))throw Error('Custom goal display is incorrect');
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      await page.locator('#days [data-day="4"]').waitFor({state:'visible',timeout:6000});
      if(await page.locator('#mainItems input[data-id="t10"]').inputValue()!=='100')throw Error('Stock amount not persisted after reload');
      if(await page.locator('#bonus').inputValue()!=='10')throw Error('Bonus not persisted after reload');
      if(await page.locator('#goals [data-goal="custom"]').getAttribute('aria-pressed')!=='true')throw Error('Custom goal not persisted after reload');
      // Invalid persisted quantities must never become Infinity/NaN in the UI.
      await page.evaluate(()=>{
        const key=Object.keys(localStorage).find(k=>k.includes('svs')&&k.includes('kopilka'));
        if(!key)throw Error('SvS storage key not found');
        const saved=JSON.parse(localStorage.getItem(key));
        saved.stock={...saved.stock,t10:'1e309',mithril:-100};
        saved.custom='Infinity';saved.bonus='Infinity';
        localStorage.setItem(key,JSON.stringify(saved));
      });
      await page.reload({waitUntil:'domcontentloaded'});
      const safe=await page.evaluate(()=>({
        bonus:document.querySelector('#bonus').value,
        potential:document.querySelector('#potential').textContent,
        t10:document.querySelector('#mainItems input[data-id="t10"]')?.value
      }));
      if(/Infinity|NaN|∞/.test(JSON.stringify(safe)))throw Error('Invalid stored values leaked into UI: '+JSON.stringify(safe));
      if(Number(safe.t10)!==0)throw Error('Non-finite stock was not treated as zero: '+JSON.stringify(safe));
      page.once('dialog',d=>d.accept());
      await page.locator('#reset').click();
      const reset=Number((await page.locator('#potential').textContent()||'').replace(/[^0-9]/g,''));
      if(reset!==0)throw Error('Reset did not clear stock points: '+reset);
      return 'All five days: '+counts.join('/')+' items; 10% bonus, goal, persistence and reset valid';
    });
    await task('svs_f2p_saving_priority',async()=>{
      await page.locator('#days [data-day="4"]').click();
      await page.locator('#goals [data-goal="custom"]').click();
      await page.locator('#customGoal').fill('0.1');
      await page.locator('details:has(#bonus) > summary').click();
      await reveal(page,'#bonus');
      await page.locator('#bonus').fill('0');
      await page.locator('#mainItems input[data-id="t10"]').fill('2000');
      await page.locator('#mainItems input[data-id="mithril"]').fill('0.5');
      if(await page.locator('#mainItems input[data-id="mithril"]').inputValue()!=='0')throw Error('Fractional Mithril must be rounded down');
      await page.locator('#mainItems input[data-id="mithril"]').fill('1');
      await page.locator('#buildPlan').click();
      const used=await page.locator('#plan li').allTextContents();
      if(!used.some(x=>/T10/.test(x)))throw Error('Available T10 training not selected');
      if(used.some(x=>/Мифрил/.test(x)))throw Error('Scarce Mithril selected although T10 training reaches goal');
      if(!/Мифрил/.test(await page.locator('#plan').textContent()||''))throw Error('Unused Mithril not identified as saved');
      page.once('dialog',d=>d.accept());
      await page.locator('#reset').click();
      return '100k-point goal reached with T10 training; Mithril saved';
    });
  }
}
async function inspect(browser,ctx,mode,pathName){
  const page=await ctx.newPage();
  // Browser tests must not write counters, forms, or analytics events.
  await page.route('**/*',route=>{
    const request=route.request();
    let hostname='';
    try{hostname=new URL(request.url()).hostname}catch(e){}
    if(!['GET','HEAD'].includes(request.method())||
       /^(?:mc\.yandex\.(?:ru|com)|(?:www\.)?googletagmanager\.com|(?:www\.)?google-analytics\.com)$/i.test(hostname))
      return route.abort();
    return route.continue();
  });
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(String(e).slice(0,260)));
  page.on('response',res=>{try{
    const u=new URL(res.url());
    if(u.origin===ORIGIN && res.status()>=400 && /\.(?:js|css|png|jpe?g|webp|svg|json|html)(?:$|\?)/i.test(u.pathname))requests.push(res.status()+' '+u.pathname);
  }catch(e){}});
  const record={path:pathName,mode,url:ORIGIN+pathName,status:null,title:'',navigation:{},horizontalOverflow:0,images:{},consoleErrors:[],assetErrors:[],scenarios:[],issues:[]};
  try{
    const response=await page.goto(ORIGIN+pathName,{waitUntil:'domcontentloaded',timeout:35000});
    record.status=response?response.status():0;
    await page.waitForLoadState('load',{timeout:6000}).catch(()=>{});
    await page.waitForTimeout(1300);
    const data=await page.evaluate(()=>{
      const nav=performance.getEntriesByType('navigation')[0];
      const doc=document.documentElement;
      const images=[...document.images].filter(el=>{const r=el.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0});
      return {title:document.title,overflow:Math.max(0,doc.scrollWidth-innerWidth),
        images:{total:document.images.length,viewport:images.length,brokenViewport:images.filter(x=>x.hasAttribute('src')&&x.getAttribute('src')&&getComputedStyle(x).visibility!=='hidden'&&x.complete&&x.naturalWidth===0).map(x=>x.currentSrc||x.src).slice(0,10)},
        navigation:{ttfbMs:nav?Math.round(nav.responseStart):null,dclMs:nav?Math.round(nav.domContentLoadedEventEnd):null,loadMs:nav?Math.round(nav.loadEventEnd):null},
        footerVisible:!!document.querySelector('nav.mobile-bottom-v424')};
    });
    record.title=data.title;
    if(mode==='desktop'){
      const geometry=await page.evaluate(()=>{
        const nav=document.querySelector('.nav-wrap'),main=document.getElementById('appMain');
        if(!nav||!main||getComputedStyle(nav).display==='none'||getComputedStyle(nav).position!=='fixed')return null;
        const n=nav.getBoundingClientRect(),m=main.getBoundingClientRect();
        return {sidebarRight:Math.round(n.right),mainLeft:Math.round(m.left)};
      });
      if(geometry&&geometry.mainLeft<geometry.sidebarRight-2)
        record.issues.push('Desktop navigation overlaps main page: '+JSON.stringify(geometry));
    }
    // Collect accessibility and DOM-integrity findings without assuming all
    // visually hidden labels are errors. This first pass is diagnostic.
    record.accessibility=await page.evaluate(()=>{
      const ids=new Map();
      for(const el of document.querySelectorAll('[id]')){
        ids.set(el.id,(ids.get(el.id)||0)+1);
      }
      const duplicates=[...ids].filter(([id,n])=>n>1).map(([id,n])=>({id,count:n})).slice(0,20);
      const isVisible=el=>{
        const c=getComputedStyle(el),r=el.getBoundingClientRect();
        return c.display!=='none'&&c.visibility!=='hidden'&&r.width>0&&r.height>0;
      };
      const name=el=>(el.getAttribute('aria-label')||el.getAttribute('title')||el.getAttribute('aria-labelledby')||el.textContent||el.innerText||'').trim();
      const unnamedButtons=[...document.querySelectorAll('button')].filter(el=>isVisible(el)&&!name(el))
        .slice(0,12).map(el=>({id:el.id,cls:String(el.className||'').slice(0,70)}));
      const emptyLinks=[...document.querySelectorAll('a[href]')].filter(el=>!el.closest('details:not([open])')&&isVisible(el)&&!name(el)&&!el.querySelector('img[alt]:not([alt=""])'))
        .slice(0,12).map(el=>({href:el.getAttribute('href')?.slice(0,110)}));
      const unlabeledInputs=[...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(el=>{
        if(!isVisible(el))return false;
        if(el.getAttribute('aria-label')||el.getAttribute('aria-labelledby')||el.getAttribute('title'))return false;
        if(el.labels?.length)return false;
        return true;
      }).slice(0,12).map(el=>({id:el.id,type:el.type||el.tagName,html:el.outerHTML.slice(0,260)}));
      const invalidComboboxes=[...document.querySelectorAll('[role="combobox"]')].filter(el=>
        !['true','false'].includes(el.getAttribute('aria-expanded'))
      ).slice(0,12).map(el=>({id:el.id,html:el.outerHTML.slice(0,180)}));
      return {duplicateIds:duplicates,unnamedButtons,emptyLinks,unlabeledInputs,invalidComboboxes};
    });
    // Accessibility regressions must fail the browser test, not remain invisible in logs.
    const accessibility=record.accessibility;
    if(accessibility.duplicateIds.length)
      record.issues.push('Duplicate DOM ids: '+JSON.stringify(accessibility.duplicateIds).slice(0,190));
    if(accessibility.unlabeledInputs.length)
      record.issues.push('Visible inputs without accessible labels: '+JSON.stringify(accessibility.unlabeledInputs).slice(0,190));
    if(accessibility.unnamedButtons.length)
      record.issues.push('Visible buttons without accessible names: '+JSON.stringify(accessibility.unnamedButtons).slice(0,190));
    if(accessibility.invalidComboboxes.length)
      record.issues.push('Comboboxes missing aria-expanded: '+JSON.stringify(accessibility.invalidComboboxes).slice(0,190));
    if(accessibility.emptyLinks.length)
      record.issues.push('Visible links without accessible names: '+JSON.stringify(accessibility.emptyLinks).slice(0,190));
    record.horizontalOverflow=data.overflow;
    record.images=data.images;
    record.navigation=data.navigation;
    if(record.status>=400)record.issues.push('HTTP '+record.status);
    if(record.horizontalOverflow>8)record.issues.push('Horizontal overflow '+record.horizontalOverflow+'px');
    if(data.images.brokenViewport.length)record.issues.push('Broken visible images: '+data.images.brokenViewport.join(',').slice(0,220));
    await scenario(page,pathName,mode,record);
    if(mode==='android'){
      const analyticsOverlap=await page.evaluate(()=>{
        const nav=document.querySelector('.mobile-bottom-v424'),button=document.getElementById('sova-metrika-open');
        if(!nav||!button||getComputedStyle(nav).display==='none'||getComputedStyle(button).display==='none')return null;
        const a=nav.getBoundingClientRect(),b=button.getBoundingClientRect();
        const overlap=Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
        return {navTop:Math.round(a.top),analyticsBottom:Math.round(b.bottom),overlap:Math.round(overlap)};
      });
      if(analyticsOverlap&&analyticsOverlap.overlap>0)
        record.issues.push('Analytics settings button overlaps mobile navigation: '+JSON.stringify(analyticsOverlap));
    }
    if(['/', '/news.html','/calculators.html','/chief-gear-calculator.html'].includes(pathName)){
      const basename=pathName==='/'?'index':pathName.slice(1).replace('.html','');
      const dest=path.join(output,mode+'-'+basename+'.jpg');
      await page.screenshot({path:dest,type:'jpeg',quality:63,fullPage:false,timeout:12000}).catch(e=>record.issues.push('Screenshot: '+String(e).slice(0,90)));
    }
  }catch(e){record.issues.push('Navigation/test: '+String(e).slice(0,250))}
  record.consoleErrors=errors.slice(0,8);
  record.assetErrors=[...new Set(requests)].slice(0,12);
  if(record.assetErrors.length)record.issues.push('Local asset HTTP errors: '+record.assetErrors.join(';').slice(0,250));
  if(record.consoleErrors.length)record.issues.push('JavaScript exceptions: '+record.consoleErrors.slice(0,2).join('; '));
  console.log('QA_PAGE '+JSON.stringify({...record,images:{...record.images,brokenViewport:record.images.brokenViewport?.slice(0,4)}}));
  await page.close().catch(()=>{});
  return record;
}
(async()=>{
  const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  try{
    for(const mode of ['android','desktop']){
      const ctx=await browser.newContext(mode==='android'
        ? {...devices['Pixel 7'],reducedMotion:'reduce',serviceWorkers:'block'}
        : {viewport:{width:1440,height:900},deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
      for(const p of pages){
        all.push(await inspect(browser,ctx,mode,p));
        fs.writeFileSync(path.join(output,'report.json'),JSON.stringify({generated:new Date().toISOString(),pages:all},null,2));
      }
      await ctx.close();
    }
    // Focused small-phone geometry checks for the current navigation and dialogs.
    // Read-only: open/close controls only, never submit any forms.
    const narrow=[];
    for(const width of [320,360,390]){
      const ctx=await browser.newContext({
        viewport:{width,height:740},deviceScaleFactor:1,
        isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'
      });
      try{
        for(const pathName of ['/','/calculators.html','/news-ru.html']){
          const page=await ctx.newPage();
          const item={width,path:pathName,issues:[]};
          try{
            const response=await page.goto(ORIGIN+pathName,{waitUntil:'domcontentloaded',timeout:25000});
            await page.waitForTimeout(900);
            item.status=response?.status()||0;
            const drawerToggle=page.locator('#mobileMenuToggle');
            await drawerToggle.click({timeout:6000});
            await page.waitForFunction(()=>document.querySelector('#mobileMenuToggle')?.getAttribute('aria-expanded')==='true');
            await page.waitForTimeout(500);
            const geometry=await page.evaluate(()=>{
              const visible=el=>{if(!el)return false;const s=getComputedStyle(el),r=el.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0};
              const nav=document.querySelector('.nav-wrap > nav');
              const links=nav?[...nav.querySelectorAll(':scope > a.route-link')]:[];
              const navRect=nav?.getBoundingClientRect();
              const linkRects=links.map(a=>{const r=a.getBoundingClientRect();return {label:a.textContent.trim(),left:r.left,right:r.right,width:r.width,height:r.height}});
              const overflow=Math.max(0,document.documentElement.scrollWidth-innerWidth);
              const clipping=linkRects.filter(r=>r.left< -1||r.right>innerWidth+1||r.width<35);
              return {viewport:innerWidth,overflow,navVisible:visible(nav),navRect:navRect?{left:navRect.left,right:navRect.right,top:navRect.top,bottom:navRect.bottom}:null,
                linkCount:links.length,clipping,links:linkRects};
            });
            item.geometry=geometry;
            if(item.status>=400)item.issues.push('HTTP '+item.status);
            if(geometry.overflow>8)item.issues.push('Horizontal overflow '+geometry.overflow+'px');
            if(!geometry.navVisible)item.issues.push('Mobile navigation is hidden');
            if(geometry.linkCount<8||geometry.links.some(a=>a.height<32))item.issues.push('Missing primary navigation entries: '+geometry.linkCount);
            await page.locator('#sovaMobileCloseV986').click({timeout:5000});
            await page.waitForTimeout(400);
            if(geometry.clipping.length)item.issues.push('Clipped or too narrow navigation links: '+JSON.stringify(geometry.clipping));
            if(pathName==='/'){
              // Consent may cover the support button on first visit: dismiss it for testing.
              const consent=page.locator('#sova-metrika-consent');
              if(await consent.isVisible().catch(()=>false)){
                const consentRect=await consent.boundingBox();
                if(consentRect && (
                  consentRect.x < -2 || consentRect.x+consentRect.width > width+2 ||
                  consentRect.y < -2 || consentRect.y+consentRect.height > 742
                )) item.issues.push('Analytics consent extends beyond viewport: '+JSON.stringify(consentRect));
                const decline=page.locator('#sova-metrika-decline');
                if(await decline.isVisible().catch(()=>false))
                  await decline.click({timeout:3500});
                if(await consent.isVisible().catch(()=>false))
                  item.issues.push('Consent dialog remained open after decline');
              }
              const trigger=page.locator('#sovaSupportTrigger');
              if(await trigger.isVisible().catch(()=>false)){
                await trigger.click({timeout:4000});
                const modal=page.locator('#sovaSupportLayer');
                if(await modal.isVisible().catch(()=>false)){
                  const r=await modal.boundingBox();
                  if(r&&(r.x< -2||r.x+r.width>width+2||r.y< -2||r.y+r.height>742))
                    item.issues.push('Support popup extends beyond phone viewport: '+JSON.stringify(r));
                  await modal.locator('.sova-support-close').click({timeout:3500}).catch(()=>item.issues.push('Support popup could not close'));
                }else item.issues.push('Support popup did not open');
              }else item.issues.push('Support button is not visible');
            }
            await page.screenshot({path:path.join(output,'narrow-'+width+'-'+(pathName==='/'?'index':pathName.slice(1).replace('.html',''))+'.jpg'),type:'jpeg',quality:60}).catch(()=>{});
          }catch(e){item.issues.push(String(e).slice(0,220))}
          narrow.push(item);
          await page.close().catch(()=>{});
        }
      }finally{await ctx.close()}
    }
    fs.writeFileSync(path.join(output,'narrow-viewport-report.json'),JSON.stringify(narrow,null,2));
    const narrowFailures=narrow.filter(x=>x.issues.length);
    fs.writeFileSync(path.join(output,'narrow-viewport-summary.json'),JSON.stringify({
      checks:narrow.length,failedChecks:narrowFailures.length,
      widths:[320,360,390],failed:narrowFailures
    },null,2));
    console.log('QA_NARROW '+JSON.stringify({checks:narrow.length,failures:narrowFailures.length,items:narrowFailures}));
    if(narrowFailures.length)process.exitCode=1;
  }finally{await browser.close()}
  const narrowSummary=JSON.parse(fs.readFileSync(path.join(output,'narrow-viewport-summary.json'),'utf8'));
  const total={pages:all.length,failedPages:all.filter(x=>x.issues.length).length,failedScenarios:all.flatMap(x=>x.scenarios).filter(x=>!x.ok).length,brokenImages:all.reduce((a,x)=>a+(x.images.brokenViewport?.length||0),0),overflowPages:all.filter(x=>x.horizontalOverflow>8).length,errorPages:all.filter(x=>x.consoleErrors.length).length,assetErrorPages:all.filter(x=>x.assetErrors.length).length,narrowChecks:narrowSummary.checks,narrowFailures:narrowSummary.failedChecks};
  fs.writeFileSync(path.join(output,'summary.json'),JSON.stringify(total,null,2));
  console.log('QA_TOTAL '+JSON.stringify(total));
  if(total.failedPages>0){
    console.error('QA_FAILED: '+total.failedPages+' of '+total.pages+' page/device checks reported issues. See uploaded qa-smoke-report.');
    process.exitCode=1;
  }
})().catch(e=>{console.error('QA_FATAL '+String(e));process.exitCode=1});
