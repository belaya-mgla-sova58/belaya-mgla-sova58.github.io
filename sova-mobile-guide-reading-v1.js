/* Белая Мгла: раскрываем текстовые гайды на телефоне, не трогая калькуляторы. */
(function(){
 "use strict";
 function init(){
  if(!matchMedia("(max-width:820px)").matches || document.documentElement.classList.contains("force-desktop-root"))return;
  var pathname=decodeURIComponent(location.pathname).toLowerCase();
  if(/(?:calculator|calculators|kopilka|calc-|chief-gear|essence-mithril|furnace|search|login|account)/.test(pathname))return;
  var main=document.querySelector("main");
  if(!main)return;
  var route=document.body.className+" "+pathname;
  var isGuide=/(?:guide|chronicle|hero|troops|newbie|pets|gear|experts|fishing|svs|bear|forts|castle|foundry|canyon|siege|alliance|mine|events|buildings|state-power|snowplow|dreams|ginas|tundra|mercenary|trial|crazy-joe)/i.test(route) ||
    !!main.querySelector(".guide-page-v69,.guide-fold-v414,.guide-section,.section-frame,.luxury-chronicle,.hero-reading-layout-v1230,.mobile-guide");
  if(!isGuide)return;
  document.body.classList.add("sova-mobile-reading-v1");
  // Reading accordions are expanded, but interactive quizzes/forms retain their behavior.
  main.querySelectorAll("details").forEach(function(d){
   if(d.hasAttribute("data-guide-toc")||d.closest("form,[data-quiz],[data-calculator],.interactive-question,.quiz,.calc-panel"))return;
   if(d.querySelector("input,select,textarea,[contenteditable],button[data-action]"))return;
   d.open=true;
  });
  // On a phone every textual guide is open by default; remove contradictory
  // "short mode / expand all" hints without touching calculator controls.
  main.querySelectorAll(".guide-fold-toolbar-v414").forEach(function(toolbar){
    var msg=toolbar.querySelector("span");
    if(msg && /Короткий режим|открывай только/i.test(msg.textContent)){
      msg.textContent="Все разделы открыты. Листайте вниз или перейдите через содержание.";
    }
    var expandButton=toolbar.querySelector(".guide-fold-all-v414");
    if(expandButton){
      expandButton.hidden=true;
      expandButton.setAttribute("aria-hidden","true");
      expandButton.tabIndex=-1;
    }
  });
  // Long guide data tables can scroll without forcing the entire page sideways.
  main.querySelectorAll("table").forEach(function(table){
   if(table.closest(".table-wrap,.table-responsive,.responsive-table,.ec-table-wrap,.guide-table-wrap,.sova-guide-table-scroll-v2"))return;
   var wrapper=document.createElement("div");
   wrapper.className="sova-guide-table-scroll-v2";
   wrapper.setAttribute("role","region");
   wrapper.setAttribute("aria-label","Таблица: прокручивайте влево и вправо");
   wrapper.tabIndex=0;
   table.parentNode.insertBefore(wrapper,table);
   wrapper.appendChild(table);
  });
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
 else init();
})();


/* Shared Winter Siege-style header on guide pages, without altering catalog or calculators. */
(function(){
 try{
  if(document.querySelector('script[data-sova-guide-cover-loader-v1]'))return;
  var hasGuide=document.body&&(
   document.body.classList.contains('luxury-chronicle')||
   !!document.querySelector('main#appMain .route-page.active > section.page-heading-v424')
  );
  if(!hasGuide)return;
  var s=document.createElement('script');
  s.src='guide-header-unified-v1.js?v=20261125-kb3';s.defer=true;
  s.setAttribute('data-sova-guide-cover-loader-v1','');
  document.head.appendChild(s);
 }catch(e){/* Keep original guide usable. */}
})();


/* TOC: preserve original decorative markers; strip emoji from labels only. */
(function(){
 "use strict";
 function clean(text){return text.replace(/^[\s\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0E\uFE0F\u200D\u2605\u2606\u2726\u2727\u2744\u20E3]+/u,"").trim()}
 function normalize(){
  document.querySelectorAll("body.luxury-chronicle #toc a[href^='#'],body.luxury-chronicle #mobileToc a[href^='#'],main .page-toc-links-v409 a[href^='#']").forEach(function(a){
   var label=a.querySelector(".portal-label");
   if(label){var title=clean(label.textContent);if(title){label.textContent=title;a.setAttribute("aria-label",title)}return}
   Array.from(a.childNodes).forEach(function(n){if(n.nodeType===3){var title=clean(n.textContent);if(title)n.textContent=" "+title}});
  });
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",normalize,{once:true});else normalize();
 window.addEventListener("load",normalize,{once:true});
})();


/* Unified reading style for published guides only. */
(function(){
"use strict";
if(window.__bmUnifiedGuideStyleV1)return;window.__bmUnifiedGuideStyleV1=true;
var routes=new Set("other alliance-championship alliance-mobilization alliance-showdown alliance arena armament-competition beacon bear brothers-in-arms buildings buildings-before-fire buildings-after-fire canyon-clash castle cheats crazy-joe dreams endless-trial exploration faq farm fishing forts foundry frostfire-mine furnace-1-30 furnace-extra-buildings furnace-fc1-5 furnace-fc5-10 ginas-revenge governor governor-orders island labyrinth mails mercenary-prestige newbie president-guide research resources skhvatka snowplow state-58 state-positions state-power state-transfer svs svs-prep troops troops-guide tundra-trade-route winter-siege".split(" "));
var snow="data:image/webp;base64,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";
var hues=[95,180,0,95,145,10,185,0,95,175,135,30,95];
function clean(v){return v.replace(/^[\s\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0E\uFE0F\u200D\u2605\u2606\u2726\u2727\u2744\u20E3]+/u,"").trim()}
function setup(){
 var slug=location.pathname.split("/").pop().replace(/\.html$/i,"");if(new Set("newbie buildings buildings-before-fire buildings-after-fire furnace-1-30 furnace-fc1-5 furnace-fc5-10 furnace-extra-buildings troops faq research resources state-transfer".split(" ")).has(slug)||document.querySelector(".transfer-reading,.furnace-compact-heading,.kb-build-heading")||!routes.has(slug)||!document.body)return;
 var main=document.querySelector("main");if(!main)return;document.body.classList.add("bm-unified-guides-v1");
 if(!document.getElementById("bm-unified-guide-style-v1")){var st=document.createElement("style");st.id="bm-unified-guide-style-v1";st.textContent="\nhtml body.bm-unified-guides-v1{background:#17171b!important;color:#eeeae7!important}\nhtml body.bm-unified-guides-v1.luxury-chronicle :is(.intro-card,.section-frame,.aside-guide,.footnote),html body.bm-unified-guides-v1.modern-v424 main#appMain :is(.guide-section,.guide-fold-v414,.guide-fold-body-v414,.guide-fold-summary-v414,.page-toc-v409,.mini-card,.guide-callout,.kb-clean-card-v920){background:linear-gradient(145deg,#302d31,#1d1d21)!important;border-color:#786956!important;color:#eeeae7!important}\nhtml body.bm-unified-guides-v1 :is(.summary-title,.guide-fold-title-v414){color:#f0e7db!important;-webkit-text-fill-color:currentColor!important}\nhtml body.bm-unified-guides-v1 :is(#toc,#mobileToc,.page-toc-links-v409) a.bm-guide-snow-link::before,html body.bm-unified-guides-v1 :is(#toc,#mobileToc,.page-toc-links-v409) a.bm-guide-snow-link::after{content:none!important;display:none!important;background:none!important}\nhtml body.bm-unified-guides-v1 :is(#toc,#mobileToc,.page-toc-links-v409) a.bm-guide-snow-link{display:flex!important;align-items:center!important;gap:9px!important;padding:7px 10px!important;min-height:40px!important;background-image:none!important;line-height:1.4!important}\nhtml body.bm-unified-guides-v1 .bm-guide-snow-link img.section-snowflake{display:block!important;flex:0 0 27px!important;width:27px!important;height:27px!important;object-fit:contain!important;filter:hue-rotate(var(--snow-hue,0deg))!important}\nhtml body.bm-unified-guides-v1 .bm-guide-snow-link .portal-label{min-width:0;overflow-wrap:anywhere}\nhtml body.bm-unified-guides-v1 :is(.sova-guide-cover-v1,.siege-cover){max-width:100%}\nhtml body.bm-unified-guides-v1 .sova-guide-cover-v1>img{height:auto!important;aspect-ratio:3/1;object-fit:cover!important}\nhtml body.bm-unified-guides-v1 .sova-guide-cover-v1>.sova-guide-cover-heading-v1{background:#242327!important}\nhtml body.bm-unified-guides-v1 .sova-guide-cover-v1 h1{color:#f0d5a9!important;-webkit-text-fill-color:#f0d5a9!important}\nhtml body.bm-unified-guides-v1 .bm-guide-toc-new{margin:16px 0;padding:16px;border:1px solid #786956;border-radius:16px;background:#242327}\nhtml body.bm-unified-guides-v1 .bm-guide-toc-new h2{margin:0 0 10px;font-size:18px;color:#f0d5a9}\nhtml body.bm-unified-guides-v1 .bm-guide-toc-new a{color:#eeeae7;text-decoration:none}\n@media(min-width:1100px){html body.bm-unified-guides-v1.luxury-chronicle main.page{width:100%!important;max-width:none!important;grid-template-columns:210px minmax(0,1fr) 250px!important;gap:20px!important}html body.bm-unified-guides-v1.luxury-chronicle main.page>.main{width:100%!important;max-width:none!important;min-width:0!important}html body.bm-unified-guides-v1.modern-v424 main#appMain>.route-page.active,html body.bm-unified-guides-v1.modern-v424 main#appMain :is(.guide-page-v69,.faq-wrap,.kb-clean-v920,.buildings-wrap,.build-hub){width:100%!important;max-width:none!important;min-width:0!important;margin-inline:0!important}html body.bm-unified-guides-v1 .guide-page-v69>details.guide-fold-v414{grid-column:1/-1!important}html body.bm-unified-guides-v1 .kb-clean-grid-v920{grid-template-columns:repeat(auto-fit,minmax(230px,1fr))!important;gap:16px!important}}\n";st.textContent+="\n/* Animated original snowflakes, without legacy planet artwork. */\n@keyframes bmSiegeSnowflakeTurn{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}\n@keyframes bmSiegeSnowflakeGlow{0%,100%{opacity:.78}50%{opacity:1}}\nhtml body.bm-unified-guides-v1 :is(#toc,#mobileToc,.page-toc-links-v409) a img.section-snowflake{animation:bmSiegeSnowflakeTurn 18s linear infinite,bmSiegeSnowflakeGlow 3s ease-in-out infinite!important;transform-origin:center!important;filter:hue-rotate(var(--snow-hue,0deg)) drop-shadow(0 0 4px currentColor)!important}\nhtml body.bm-unified-guides-v1 :is(#toc,#mobileToc,.page-toc-links-v409) a:nth-child(even) img.section-snowflake{animation-direction:reverse,normal!important}\nhtml body.bm-unified-guides-v1 :is(#toc,#mobileToc,.page-toc-links-v409) a:is(:hover,.active) img.section-snowflake{animation-duration:8s,1.8s!important}\n@media(prefers-reduced-motion:reduce){html body.bm-unified-guides-v1 :is(#toc,#mobileToc,.page-toc-links-v409) a img.section-snowflake{animation:none!important}}\n";document.head.appendChild(st)}
 var tocSelector="#toc,#mobileToc,.page-toc-links-v409";
 main.querySelectorAll(tocSelector).forEach(function(nav){Array.from(nav.querySelectorAll("a[href^='#']")).forEach(function(a,i){
 if(a.classList.contains("bm-guide-snow-link"))return;
 var label=a.querySelector(".portal-label"),title=clean(label?label.textContent:a.textContent);if(!title)return;
 var img=a.querySelector("img.section-snowflake");if(!img){img=document.createElement("img");img.src=snow;img.className="section-snowflake";img.alt="";img.width=27;img.height=27;img.style.setProperty("--snow-hue",hues[i%hues.length]+"deg")}
 var span=document.createElement("span");span.className="portal-label";span.textContent=title;
 a.replaceChildren(img,span);a.classList.add("bm-guide-snow-link");a.setAttribute("aria-label",title);
 })});
 if(matchMedia("(min-width:1100px)").matches||document.documentElement.classList.contains("force-desktop-root")){
 main.querySelectorAll("details.guide-fold-v414,details.faq-answer-card,details.page-toc-v409").forEach(function(d){if(!d.querySelector("input,select,textarea,form"))d.open=true});
 main.querySelectorAll(".guide-fold-toolbar-v414 span").forEach(function(t){if(/Короткий режим|открывай только/i.test(t.textContent))t.textContent="Все разделы открыты. Перейдите к нужному через содержание."});
 }
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setup,{once:true});else setup();
window.addEventListener("load",setup,{once:true});
})();


/* Persistent contents: desktop sidebar, compact mobile drawer. */
(function(){
"use strict";
if(window.__bmStickyContentsV1)return;window.__bmStickyContentsV1=true;
function init(){
 if(document.querySelector(".transfer-reading,.transfer-toc")||new Set("newbie buildings buildings-before-fire buildings-after-fire furnace-1-30 furnace-fc1-5 furnace-fc5-10 furnace-extra-buildings troops faq research resources state-transfer".split(" ")).has(location.pathname.split("/").pop().replace(/\.html$/i,""))||!document.body.classList.contains("bm-unified-guides-v1"))return;
 var main=document.querySelector("main");if(!main)return;
 var source=main.querySelector(".aside-guide #toc")||main.querySelector(".page-toc-links-v409")||main.querySelector("#mobileToc");
 if(!source||!source.querySelector("a[href^='#']"))return;
 if(document.getElementById("bm-sticky-contents-v1"))return;
 var style=document.createElement("style");style.textContent=`
html body.bm-unified-guides-v1 #bm-sticky-contents-v1{display:none}
html body.bm-unified-guides-v1 #bm-sticky-contents-v1 .bm-sticky-links{overflow-y:auto;overscroll-behavior:contain;min-height:0;scrollbar-width:thin;display:flex;flex-direction:column;gap:4px}
html body.bm-unified-guides-v1 #bm-sticky-contents-v1 a{display:flex;align-items:center;gap:9px;padding:8px 5px;border-radius:8px;color:#eeeae7!important;text-decoration:none!important;line-height:1.35;font-size:13px;flex-shrink:0}
html body.bm-unified-guides-v1 #bm-sticky-contents-v1 a.active,html body.bm-unified-guides-v1 #bm-sticky-contents-v1 a:hover{background:#4b4542;outline:1px solid #786956}
html body.bm-unified-guides-v1 #bm-sticky-contents-v1 a::before,html body.bm-unified-guides-v1 #bm-sticky-contents-v1 a::after{content:none!important;display:none!important}
html body.bm-unified-guides-v1 #bm-sticky-contents-v1 img.section-snowflake{width:27px!important;height:27px!important;flex:0 0 27px!important;object-fit:contain;animation:bmSiegeSnowflakeTurn 18s linear infinite,bmSiegeSnowflakeGlow 3s ease-in-out infinite!important;filter:hue-rotate(var(--snow-hue,0deg)) drop-shadow(0 0 4px currentColor)!important}
html body.bm-unified-guides-v1 #bm-sticky-contents-v1 a:nth-child(even) img{animation-direction:reverse,normal!important}
html body.bm-unified-guides-v1 #bm-sticky-contents-v1 a:is(:hover,.active) img{animation-duration:8s,1.8s!important}
html body.bm-unified-guides-v1 #bm-sticky-contents-v1 .portal-label{min-width:0;overflow-wrap:anywhere}
html body.bm-unified-guides-v1 #bm-sticky-contents-v1 button{color:#f0d5a9;background:#302d31;border:1px solid #786956;border-radius:10px;padding:10px 12px;font:700 14px/1.3 system-ui;cursor:pointer}
@media(min-width:1100px){
 html body.bm-unified-guides-v1.luxury-chronicle,html body.bm-unified-guides-v1.luxury-chronicle main.page{overflow-x:clip!important;overflow-y:visible!important}
 html body.bm-unified-guides-v1.luxury-chronicle.bm-has-fixed-toc main.page>.aside-guide{display:none!important}
 html body.bm-unified-guides-v1.luxury-chronicle.bm-has-fixed-toc main.page{grid-template-columns:210px minmax(0,1fr) 250px!important}
 html body.bm-unified-guides-v1.luxury-chronicle.bm-has-fixed-toc main.page>.main{grid-column:2!important}
 html body.bm-unified-guides-v1.luxury-chronicle .aside-guide #toc{max-height:none!important;min-height:0;overflow-y:auto!important;overscroll-behavior:contain}
 html body.bm-unified-guides-v1.modern-v424.bm-has-fixed-toc main#appMain>.route-page.active{padding-right:270px!important;box-sizing:border-box!important}
 html body.bm-unified-guides-v1.bm-has-fixed-toc #bm-sticky-contents-v1{display:flex!important;flex-direction:column!important;position:fixed!important;top:18px!important;right:16px!important;bottom:auto!important;width:244px!important;max-height:calc(100dvh - 36px)!important;z-index:1000!important;background:linear-gradient(145deg,#302d31,#1d1d21);border:1px solid #786956;border-radius:16px;padding:12px;box-sizing:border-box;box-shadow:0 12px 30px #0005}
 html body.bm-unified-guides-v1 #bm-sticky-contents-v1 button{display:none}
 html body.bm-unified-guides-v1 #bm-sticky-contents-v1 h2{font-size:17px;color:#f0d5a9;margin:0 0 10px}
 html body.bm-unified-guides-v1.modern-v424.bm-has-fixed-toc .page-toc-v409{display:none!important}
}
@media(max-width:1099px){
 html body.bm-unified-guides-v1 #bm-sticky-contents-v1{display:flex;flex-direction:column;position:fixed;right:12px;bottom:calc(80px + env(safe-area-inset-bottom,0px));z-index:45;width:min(300px,calc(100vw - 24px));max-height:55dvh;align-items:stretch;pointer-events:none}
 html body.bm-unified-guides-v1 #bm-sticky-contents-v1 button{align-self:flex-end;pointer-events:auto;box-shadow:0 4px 15px #0006}
 html body.bm-unified-guides-v1 #bm-sticky-contents-v1 h2{display:none}
 html body.bm-unified-guides-v1 #bm-sticky-contents-v1 .bm-sticky-links{display:none}
 html body.bm-unified-guides-v1 #bm-sticky-contents-v1.bm-open .bm-sticky-links{display:flex;pointer-events:auto;background:#242327;border:1px solid #786956;border-radius:14px;padding:10px;margin-bottom:8px;box-shadow:0 10px 30px #0007}
 html body.bm-unified-guides-v1:is(.mobile-menu-open,.mobile-nav-open) #bm-sticky-contents-v1{display:none}
}
@media(prefers-reduced-motion:reduce){html body.bm-unified-guides-v1 #bm-sticky-contents-v1 img.section-snowflake{animation:none!important}}
`;document.head.appendChild(style);
 var panel=document.createElement("aside");panel.id="bm-sticky-contents-v1";panel.setAttribute("aria-label","Содержание гайда");
 var title=document.createElement("h2");title.textContent="Содержание гайда";panel.appendChild(title);
 var links=document.createElement("nav");links.className="bm-sticky-links";links.id="bm-sticky-contents-links-v1";links.setAttribute("aria-label","Разделы гайда");
 source.querySelectorAll("a[href^='#']").forEach(function(a){var clone=a.cloneNode(true);clone.removeAttribute("id");clone.removeAttribute("style");links.appendChild(clone)});
 panel.appendChild(links);var button=document.createElement("button");button.type="button";button.textContent="✦ Содержание";button.setAttribute("aria-expanded","false");button.setAttribute("aria-controls",links.id);panel.appendChild(button);
 function close(){panel.classList.remove("bm-open");button.setAttribute("aria-expanded","false")}
 button.addEventListener("click",function(){var open=panel.classList.toggle("bm-open");button.setAttribute("aria-expanded",String(open))});
 links.addEventListener("click",function(e){if(e.target.closest("a"))close()});
 document.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
 document.body.appendChild(panel);document.body.classList.add("bm-has-fixed-toc");

 // Same docking/portal mechanism as gear.html: retain the column and move
 // the panel to body only when the guide reaches the viewport top.
 var chronicle=document.body.classList.contains("luxury-chronicle");
 var layout=chronicle?main:main.querySelector(".route-page.active");
 var original=chronicle?source.closest(".aside-guide"):source.closest(".page-toc-v409");
 var slot=document.createElement("div");slot.className="bm-toc-docking-slot";slot.setAttribute("aria-hidden","true");
 if(chronicle&&original)original.parentNode.insertBefore(slot,original);
 else if(layout)layout.appendChild(slot);
 if(!layout)return;
 var dockingStyle=document.createElement("style");dockingStyle.textContent=`
 @media(min-width:921px){
 html body.bm-unified-guides-v1.bm-has-fixed-toc.luxury-chronicle main.page{display:grid!important;grid-template-columns:210px minmax(0,1fr) 250px!important;gap:20px!important}
 html body.bm-unified-guides-v1.bm-has-fixed-toc.luxury-chronicle main.page>.main{grid-column:2!important;grid-row:1!important}
 html body.bm-unified-guides-v1.bm-has-fixed-toc.luxury-chronicle main.page>.aside-guide{display:none!important}
 html body.bm-unified-guides-v1.bm-has-fixed-toc.luxury-chronicle main.page>.bm-toc-docking-slot{grid-column:3!important;grid-row:1!important;align-self:stretch!important;min-width:0!important}
 html body.bm-unified-guides-v1.bm-has-fixed-toc.modern-v424 main#appMain>.route-page.active{position:relative!important;padding-right:270px!important;box-sizing:border-box!important}
 html body.bm-unified-guides-v1.bm-has-fixed-toc.modern-v424 .bm-toc-docking-slot{position:absolute!important;right:0!important;width:244px!important;top:var(--bm-toc-start,0px)!important;min-height:1px}
 html body.bm-unified-guides-v1.bm-has-fixed-toc.modern-v424 .page-toc-v409{display:none!important}
 html body.bm-unified-guides-v1.bm-has-fixed-toc #bm-sticky-contents-v1{display:flex!important;flex-direction:column!important;position:relative!important;inset:auto!important;width:100%!important;max-height:calc(100vh - 28px)!important;z-index:10050!important;pointer-events:auto!important;background:linear-gradient(155deg,#242226,#111114)!important;border:1px solid rgba(195,177,150,.42)!important;border-radius:11px!important;padding:12px!important;box-sizing:border-box!important;box-shadow:0 13px 30px #0006!important;transform:none!important;overflow:hidden!important}
 html body.bm-unified-guides-v1.bm-has-fixed-toc>#bm-sticky-contents-v1.bm-toc-floating{position:fixed!important;top:14px!important;bottom:auto!important;right:auto!important;left:var(--bm-toc-left)!important;width:var(--bm-toc-width)!important}
 html body.bm-unified-guides-v1.bm-has-fixed-toc #bm-sticky-contents-v1 h2{display:block!important;font-size:17px;color:#f0d5a9;margin:0 0 10px}
 html body.bm-unified-guides-v1.bm-has-fixed-toc #bm-sticky-contents-v1 button{display:none!important}
 html body.bm-unified-guides-v1.bm-has-fixed-toc #bm-sticky-contents-v1 .bm-sticky-links{display:flex!important;overflow-y:auto!important;min-height:0!important;pointer-events:auto!important}
 }
 @media(max-width:920px){html body.bm-unified-guides-v1 .bm-toc-docking-slot{display:none!important}}
 
 /* Keep the scroll-to-top control outside the right-hand contents column. */
 @media(min-width:921px){
 html body.bm-unified-guides-v1.bm-has-fixed-toc.luxury-chronicle #toTop{right:280px!important;bottom:20px!important}
 }
 @media(max-width:920px){
 html body.bm-unified-guides-v1.bm-has-fixed-toc.luxury-chronicle #toTop{right:auto!important;left:12px!important;bottom:calc(86px + env(safe-area-inset-bottom,0px))!important}
 }
 `;document.head.appendChild(dockingStyle);
 var media=matchMedia("(min-width:921px)"),frame=0;
 function dock(){panel.classList.remove("bm-toc-floating");if(panel.parentNode!==slot)slot.appendChild(panel)}
 function draw(){frame=0;
 if(!media.matches){panel.classList.remove("bm-toc-floating");if(panel.parentNode!==document.body)document.body.appendChild(panel);return}
 if(!chronicle){var article=layout.querySelector(".guide-page-v69,.section,.faq-wrap");if(article)slot.style.setProperty("--bm-toc-start",Math.max(0,article.getBoundingClientRect().top-layout.getBoundingClientRect().top)+"px")}
 if(!panel.classList.contains("bm-toc-floating"))dock();
 var rect=slot.getBoundingClientRect(),guide=layout.getBoundingClientRect(),height=Math.min(panel.scrollHeight,innerHeight-28);
 if(rect.top>14||guide.bottom<=14+height){dock();return}
 if(panel.parentNode!==document.body){slot.style.minHeight=Math.max(panel.offsetHeight,1)+"px";document.body.appendChild(panel)}
 panel.classList.add("bm-toc-floating");panel.style.setProperty("--bm-toc-left",rect.left+"px");panel.style.setProperty("--bm-toc-width",rect.width+"px");
 }
 function update(){if(!frame)frame=requestAnimationFrame(draw)}
 window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update,{passive:true});if(media.addEventListener)media.addEventListener("change",update);update();
 if("IntersectionObserver" in window){var map=new Map();links.querySelectorAll("a").forEach(function(a){var target=document.getElementById(decodeURIComponent(a.hash.slice(1)));if(target)map.set(target,a)});var obs=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){links.querySelectorAll("a.active").forEach(function(a){a.classList.remove("active")});map.get(e.target).classList.add("active")}})},{rootMargin:"-15% 0px -65% 0px"});map.forEach(function(a,target){obs.observe(target)})}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
window.addEventListener("load",init,{once:true});
})();

/* Bring the common menu/search to book guides. Current desktop sidebar stays intact. */
(function(){
 if(!document.body?.classList.contains('sova-event-guide-book')||document.querySelector('script[data-sova-audit-nav]'))return;
 const s=document.createElement('script');s.src='/sova-audit-nav-v1.js?v=1';s.defer=true;s.setAttribute('data-sova-audit-nav','');document.head.appendChild(s);
})();

/* Shared book owl: only eligible portal pages, never game embeds. */
(function(){
 if(document.querySelector('script[data-sova-portal-footer-owl]'))return;
 var s=document.createElement('script');s.src='/sova-portal-footer-owl-v1.js?v=contrast261226';s.defer=true;s.setAttribute('data-sova-portal-footer-owl','');document.head.appendChild(s);
})();
