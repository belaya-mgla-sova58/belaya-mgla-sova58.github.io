/* Portal palettes. Keep artwork, game embeds and form values intact. */
(function(){
 'use strict';
 if(window.self!==window.top||document.getElementById('sovaThemeStyle'))return;
 const root=document.documentElement,key='sova.portal.theme.v1';
 const path=location.pathname.split('/').pop()||'index.html';
 const tone=/^(heroes|hero-|experts|expert-)/.test(path)?'violet':/^pet/.test(path)?'rose':/calculat|helper|kopilka/.test(path)?'mint':/^build|^furnace/.test(path)?'peach':/^state|^join-/.test(path)?'blue':/event|^index|^bear|^svs/.test(path)?'ice':'gold';
 const style=document.createElement('style');
 style.id='sovaThemeStyle';
 style.textContent=`
@layer sovaWinterPalette{
@media screen{
html[data-winter]{
 --wp-base:#100e29;--wp-paper:#101e42;--wp-pane:#092353;--wp-ink:#f3f8ff;--wp-title:#ffedbb;
 --wp-ice:#24e4fd;--wp-violet:#c798ff;--wp-rose:#ff8ad9;--wp-mint:#50f2c3;--wp-peach:#ffae72;--wp-blue:#87acff;--wp-gold:#ffcf72;
 --wp-highlight:#fff9ed22;--wp-shadow:#03041e80;--wp-aurora:#441e65;--wp-haze:#023c71;--wp-line:#99ceff55;
 color-scheme:dark!important;
}
html[data-winter=day]{
 --wp-base:#eee8f5;--wp-paper:#fff9f3;--wp-pane:#f7f3ff;--wp-ink:#30243f;--wp-title:#713951;
 --wp-ice:#84d7ff;--wp-violet:#bd99f0;--wp-rose:#ed9dce;--wp-mint:#78d7c6;--wp-peach:#f9ad87;--wp-blue:#a2c3f5;--wp-gold:#ffc979;
 --wp-highlight:#ffffffec;--wp-shadow:#61417c24;--wp-aurora:#f9dce8;--wp-haze:#c5defd;--wp-line:#684b8340;
 color-scheme:light!important;
}
html[data-winter] body{--wp-accent:var(--wp-${tone})}
html[data-winter],html[data-winter] body{
 background:radial-gradient(ellipse at 90% 0,var(--wp-haze),transparent 55%),radial-gradient(ellipse at 5% 22%,var(--wp-aurora),transparent 58%),var(--wp-base)!important;
 color:var(--wp-ink)!important;
}
html[data-winter] body :is(.night-neon-spectrum,.site-cosmic-background-v442,.winter-photo-decor-v40),
html[data-winter] body::before,html[data-winter] body::after{display:none!important}
body :is(#appMain,.route-page,.page,.main,.modern-home-v424,.guide-page-v69,.calc-hub,.state58-wrap,.wrap,.jero-page,.pet-detail-page,.pets-redesign,.sova-book-spread,.sova-events-spread,.sova-heroes-spread){
 background:transparent!important;box-shadow:none!important;border-color:transparent!important
}
body :is(.sova-book-spread,.sova-events-spread,.sova-heroes-spread,.sova-book-leaf,.sova-heroes-leaf,.sova-events-leaf,.nav-wrap,#appMain,.route-page)::before,
body :is(.sova-book-spread,.sova-events-spread,.sova-heroes-spread,.sova-book-leaf,.sova-heroes-leaf,.sova-events-leaf,.nav-wrap,#appMain,.route-page)::after{background:none!important;box-shadow:none!important}
body :is(.nav-wrap,.mobile-topbar,.mobile-bottom-v424,.header,.header-inner,.sova-guide-topnav-v1,.bm-guide-nav,.site-search-results-v426,.site-search-box-v426,.sova-book-leaf,.sova-heroes-leaf,.sova-events-leaf,.modern-panel-v424,.guide-section,.section-content,.jero-section,.pet-detail-panel,.panel,.card,.toc,.aside-guide,.mobile-guide,.calc-hub-group,.guide-fold-body-v414,.intro-card,.guide-quick,.section-frame,.pet-stage,.pet-stage-inner,.event-group-v522,.state58-card,.state58-history-card,.build-stage,.mini-card,.related-guide-card-v625,.bm-home-whats-new,.sova-book-news,.sova-book-tools,.sova-book-appendix,.bm-home-guide-links,.sova-events-changes-v1,.calc-hub-card,.modern-topic-card-v424,.battle-fact,.jero-stat,.jero-skill,.guide-callout,.simple-furnace-details,.calc-total-v378,.calc-note-v378,.simple-furnace-route,.calc-route-v378,.fire-building-sum,.site-back-nav,.pet-detail-hero,.jero-hero){
 background:linear-gradient(135deg,color-mix(in srgb,var(--wp-accent) 9%,var(--wp-paper)),var(--wp-paper) 52%,var(--wp-pane))!important;
 border-color:var(--wp-line)!important;box-shadow:0 6px 20px var(--wp-shadow),inset 0 1px var(--wp-highlight)!important
}
body :is(.sova-book-news,.sova-book-tools,.sova-book-appendix,.bm-home-guide-links,.bm-home-whats-new,.calc-hub-card,.guide-nav-card,.sova-heroes-leaf,.sova-events-leaf,.section-frame,.state58-card,.pet-stage,.build-stage,.jero-section,.panel,.card,.modern-topic-card-v424,.pet-detail-panel,.site-search-box-v426){
 border-color:var(--wp-accent)!important;
 box-shadow:inset 0 0 0 1px var(--wp-highlight),inset 0 0 16px color-mix(in srgb,var(--wp-accent) 14%,transparent),0 0 0 1px var(--wp-accent),0 0 12px color-mix(in srgb,var(--wp-accent) 37%,transparent),0 10px 24px var(--wp-shadow)!important
}
body :is(.sova-book-tools,[href*="calculat"],.calc-hub-card){--wp-accent:var(--wp-mint)}
body :is(.bm-home-guide-links,[href*="heroes"],[href*="expert"],.sova-hero-tab-v1){--wp-accent:var(--wp-violet)}
body :is(.bm-home-whats-new,[href*="pets"],[href*="creative"]){--wp-accent:var(--wp-rose)}
body :is(.sova-book-appendix,[href*="gear"],[href*="other"]){--wp-accent:var(--wp-gold)}
body [href*="state-"]{--wp-accent:var(--wp-blue)}
body [href*="buildings"]{--wp-accent:var(--wp-peach)}
body [href*="events"]{--wp-accent:var(--wp-ice)}
body :is(.route-link,.bm-guide-nav a,.sova-book-tool-list a,.sova-book-news-row,.bm-whats-new-link,.modern-list-v424 a,.mobile-bottom-v424 a,.topic-pill,.event-jump-links-v1 a,.guide-quick a,.bear-page-links a,.sova-library-jumps a,.jero-nav a,.guide-fold-summary-v414,.section-heading,.calc-hub-head,.calc-hub-open,.calc-route-head-v378,.event-group-head-v522,.pet-stage-title,.sova-hero-tab-v1,.jero-chip,.step,.segmented,.btn,th,td,table,input:not([type=checkbox],[type=radio],[type=range],[type=image]),textarea,select,option){
 background:color-mix(in srgb,var(--wp-accent) 7%,var(--wp-pane))!important;border-color:var(--wp-line)!important;box-shadow:none!important
}
body :is(.route-link,.bm-guide-nav a,.sova-book-tool-list a,.topic-pill,.sova-hero-tab-v1){box-shadow:inset 3px 0 var(--wp-accent)!important}
body :is(.route-link.active,.bm-guide-nav a.active,.segmented .active,.step.active,[aria-selected=true],button[aria-pressed=true],.route-link:hover,.calc-hub-card:hover,.sova-book-tool-list a:hover,.bm-guide-nav a:hover){
 background:color-mix(in srgb,var(--wp-accent) 29%,var(--wp-pane))!important;border-color:var(--wp-accent)!important;box-shadow:inset 0 0 0 1px var(--wp-accent),0 0 12px color-mix(in srgb,var(--wp-accent) 35%,transparent)!important
}
body :is(main,.nav-wrap,.header,.mobile-topbar,.mobile-bottom-v424,.bm-guide-nav,.sova-guide-topnav-v1,.site-back-nav,.wrap,.page),
body :is(main,.nav-wrap,.header,.mobile-topbar,.mobile-bottom-v424,.bm-guide-nav,.sova-guide-topnav-v1,.site-back-nav,.wrap,.page) :where(a,span,p,h1,h2,h3,h4,h5,h6,div,strong,b,em,i,small,li,ul,ol,label,button,table,td,th,summary,details,input,textarea,select,option,output,section,article,aside,header,footer,dt,dd,figcaption){
 color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important
}
body :is(main,.wrap,.page) :is(h1,h2,h3,.summary-title,.guide-fold-title-v414,.kicker,.jero-kicker,.calc-hub-kicker){color:var(--wp-title)!important}
body :is(.event-banner,.guide-nav-card,.ogonek-feature-link,.home-portal-hero-v1016,.banner-content,.event-card-caption-v1) :is(span,h1,h2,h3,p,strong,div,small,b),body .event-card-caption-v1{color:#fff!important;text-shadow:0 1px 4px #000,0 1px 8px #000!important}
body .site-search-input-v426::placeholder{color:var(--wp-ink)!important;opacity:.76!important}
body .site-search-box-v426{padding-inline-end:52px!important;position:relative!important;box-sizing:border-box!important}
body .site-search-box-v426 .site-search-clear-v426{right:47px!important}
body :is(.site-search-v426,.site-search-box-v426 input,.breadcrumbs-v409,.jero-crumbs){background:transparent!important;box-shadow:none!important}
body :is(.home-svs-guide-v1128,.home-svs-stage-v1128,.home-utility-v1025,.home-more-title-v1025,.home-extra-toggle-v1,.home-bear-calc-btn-v780,.home-join58-v1,.home-bear-calc-v780,.sova-book-footer-top,.home-svs-days-v1128 span,.home-svs-footer-v1128 a,.calc-book-index a,.calc-hub-foot,.sova-events-change-grid-v1 a,.events-groups-v522,.sova-hero-task-bookmarks-v1 a,.copy-block-v409,.related-guides-head-v625,.build-intro,.build-note,.state58-invite-v1,.pets-index a,.pets-head-count a,.pet-book-index a,.pet-redesign-section,.pet-section-heading,.pet-detail-open,.pets-inline-note,.pet-detail-metrics span,.pet-detail-tag,.pet-detail-footnote,.pet-detail-table,.pet-detail-crumb,.elite-masthead,.elite-specialty,.jero-quick>*,.jero-nav,.jero-note,.jero-gear-skill,.jero-mode,.jero-box,.jero-source-link,.jero-back,.jero-verdict,.site-back-nav a,.mast,.test,.wrap .hero,.wrap button,.wrap summary,.illustration-note,.bulk-panel,.tinytag,.selection-result,.miniResult,.details,.detailbody,.tool-panel,.bigTotal,.metric,.setpanel,.setstat,.notice,.optimizer,.opt-result,.helper,.number,.bear-page-links,.section-content details,.section-content summary,.section-content nav,.section-content a,.guide-quick-steps li,.guide-quick-check,.toc a,.sova-guide-topnav-v1 a,.view-mode-v622 button,.add-shortcut-v631){
 background:linear-gradient(115deg,var(--wp-pane),color-mix(in srgb,var(--wp-accent) 10%,var(--wp-paper)))!important;
 border-color:var(--wp-line)!important;box-shadow:inset 0 1px var(--wp-highlight)!important
}
body :is(.wp-bar,.wp-bar span,.breadcrumbs-v409 a,.sova-events-change-grid-v1 time,.sova-guide-topnav-v1 a,.sova-guide-topnav-v1 span,.site-search-box-v426 input){color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important}
body .sova-guide-cover-v1 :is(h1,h2,span,div),body .event-banner .banner-event-name,body .ogonek-news-feature .ogonek-news-caption,body .ogonek-news-feature .ogonek-news-caption *,body .guide-nav-card .event-card-caption-v1,body .guide-nav-card .event-card-caption-v1 *{color:white!important;-webkit-text-fill-color:white!important;text-shadow:0 2px 6px #000!important}
body .wrap :is(button.active,button[aria-pressed=true]),body .wrap .btn.primary{background:var(--wp-accent)!important;color:#142340!important}
body .wrap .btn.danger,body .wrap .input-error{color:var(--wp-danger)!important}
html[data-winter]{--wp-danger:#ff9daf}
html[data-winter=day]{--wp-danger:#992038}
body :is(.site-search-icon-v426,.site-search-clear-v426){background:none!important;color:var(--wp-ink)!important;box-shadow:none!important}
body :is(.pair-toc,.pair-toc-toggle,.pair-toc-links,.pair-toc-links a,.related-guides-v625,.view-mode-v622,.view-mode-v622 button,.guide-fold-toolbar-v414,.guide-fold-toolbar-v414 button,.guide-fold-action-v414,.site-photo-card figcaption,.mobile-guide details,.mobile-guide summary,.mobile-guide nav,.mobile-guide a,.footnote,.home-svs-prep-v1128,.home-svs-days-v1128 button,.home-svs-stage-heading-v1128 span,.home-more-visible-v1025,.modern-home-footer-v424,.bm-home-ogonek-under-news,.bm-svs-calculator-leaf,.bm-svs-calculator-leaf a,.bm-home-bear-guide-page,.bm-home-bear-guide-page a,.left-space,.ally-task-list li,.ally-icon-label,.savebox,.sova-search-panel,.sova-search-quick button,.sova-search-hits a,.sova-search-options,.sova-search-output,#bm-sticky-contents-v1,#bm-sticky-contents-v1 button,.bm-sticky-links,.bm-sticky-links a,.to-top,.back-to-top,.sova-search-switches button,.sova-search-result-count){
 background:var(--wp-paper)!important;color:var(--wp-ink)!important;border-color:var(--wp-line)!important;box-shadow:0 2px 6px var(--wp-shadow)!important
}
body :is(.sova-search-panel,#bm-sticky-contents-v1,.view-mode-v622,.mobile-guide,.pair-toc) :is(span,a,h2,small,b,button,strong,label,summary){color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important}
body :is(.north-read>span,.home-stamped-img-v441+span){color:#412006!important;-webkit-text-fill-color:currentColor!important}
body[data-bm-calc-journal] :is(.ec-shell,.ec-hero,.ec-panel,.ec-panel-head,.ec-simple-steps>*,.ec-simple-hint,.ec-result,.ec-source,.ec-status,.ec-xp-value,.ec-xp-message,.ec-info-details,.ec-note,.ec-fold,.ec-secondary,.ec-primary,.ec-stock-grid label,.top,.helper-guide-link,.chip,.tabs,.march,.rank-item,.priority-box,.owned-box,.owned-entry,.note,.summary,.item,.day,.metric,.owl-talk-bubble,.reco,.callout,.mobileDock,.dockBtn,.result,.targetInput,.portal-back,.out){
 background:var(--wp-paper)!important;color:var(--wp-ink)!important;border-color:var(--wp-line)!important;box-shadow:0 2px 6px var(--wp-shadow)!important
}
body :is(.home-svs-days-v1128 button.active,.home-svs-days-v1128 button[aria-pressed=true],.ec-primary,.tabs button.active,.day.active,.chip.active,.view-mode-v622 button.active,.sova-search-switches button[aria-pressed=true]){
 background:var(--wp-accent)!important;color:#142340!important
}
body #sovaTheme{
 box-sizing:border-box!important;width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;max-width:40px!important;padding:0!important;margin:0!important;display:inline-grid!important;place-items:center!important;
 position:relative!important;z-index:5!important;background:var(--wp-pane)!important;color:var(--wp-title)!important;border:1px solid var(--wp-accent)!important;border-radius:50%!important;cursor:pointer!important;
 box-shadow:inset 0 0 9px color-mix(in srgb,var(--wp-accent) 24%,transparent),0 0 8px color-mix(in srgb,var(--wp-accent) 25%,transparent)!important
}
body .site-search-box-v426 #sovaTheme{position:absolute!important;inset:calc(50% - 20px) 3px auto auto!important}
body #sovaTheme svg{width:23px!important;height:23px!important;stroke:currentColor!important;fill:none!important;pointer-events:none}
body #sovaTheme:focus-visible{outline:3px solid var(--wp-title)!important;outline-offset:2px!important}
body .wp-bar{display:flex;justify-content:flex-end;align-items:center;gap:10px;margin:6px 12px;font:600 14px/1.2 system-ui}
}
}`;
 document.head.prepend(style);
 const button=document.createElement('button');
 button.type='button';button.id='sovaTheme';
 const bar=document.createElement('div');bar.className='wp-bar';
 const label=document.createElement('span');
 function set(mode){
  const day=mode==='day';
  root.dataset.winter=day?'day':'night';
  label.textContent=day?'Снежная сказка':'Северная ночь';
  button.title='Включить тему «'+(day?'Северная ночь':'Снежная сказка')+'»';
  button.setAttribute('aria-label',button.title);
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(day?'<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>':'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>')+'</svg>';
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=day?'#eee8f5':'#100e29';
 }
 function restore(){try{set(localStorage.getItem(key))}catch(e){set('night')}}
 restore();
 button.addEventListener('click',e=>{
  e.stopPropagation();set(root.dataset.winter==='day'?'night':'day');
  try{localStorage.setItem(key,root.dataset.winter)}catch(e){}
 });
 window.addEventListener('storage',e=>{if(e.key===key)restore()});
 window.addEventListener('pageshow',restore);
 function mount(){
  const furnace=document.getElementById('furnace-panel')?.shadowRoot;
  if(furnace&&!furnace.querySelector('#wpFurnace')){
   const css=document.createElement('style');css.id='wpFurnace';
   css.textContent=`@media screen{
    main,nav,details,select,input,option,button,.calc-total-v378,.calc-res-grid-v378>div,.fire-building-card,.calc-step-v378,.calc-refining-grid-v1>div,td,th{
     background:var(--wp-pane)!important;color:var(--wp-ink)!important;border-color:var(--wp-line)!important
    }
    main{background:linear-gradient(140deg,var(--wp-paper),var(--wp-pane))!important;box-shadow:inset 0 0 0 1px var(--wp-accent)}
    main :is(span,label,small,h1,h2,h3,a,p,b,div,strong,summary){color:var(--wp-ink)!important}
    nav a[aria-current]{background:var(--wp-accent)!important;color:#122541!important}
    nav a:not([aria-current]){background:var(--wp-paper)!important}
   }`;furnace.append(css);
  }

  const search=document.querySelector('.site-search-box-v426');
  if(search&&search.getBoundingClientRect().width>180){search.append(button);bar.remove()}
  else{
   const main=document.querySelector('main.main,main#appMain,main.wrap,main,.wrap')||document.body;
   bar.append(label,button);main.prepend(bar);
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
 window.addEventListener('load',()=>{if(!button.isConnected||!button.offsetWidth)mount()},{once:true});
})();
/* A decorative footer stamp only. No changes to routes, controls or readings. */
(function(){
 'use strict';
 if(window.__sovaPortalFooterOwlV1||window.top!==window.self)return;
 window.__sovaPortalFooterOwlV1=true;
 const onPage=new Set(["404.html","alliance-battle-calculator.html","alliance-championship.html","alliance-mobilization.html","alliance-showdown.html","alliance.html","arena.html","armament-competition.html","beacon.html","bear-helper.html","bear.html","brothers-in-arms.html","buildings-after-fire.html","buildings-before-fire.html","buildings.html","calculators.html","canyon-clash.html","castle.html","cheats.html","chief-gear-calculator.html","crazy-joe.html","creative-amoress-painting.html","creative-boss-joe.html","creative-boss-little-furnace.html","creative-corner.html","creative-hitman-album.html","creative-mama-dzha.html","creative-roman48.html","creative-solnechny-zamok.html","dreams.html","endless-trial.html","essence-mithril-calculator.html","events.html","expert-agnes-preview.html","expert-baldur-preview.html","expert-cyrille-preview.html","expert-fabian-preview.html","expert-gareth-preview.html","expert-holger-preview.html","expert-kathy-preview.html","expert-romulus-preview.html","expert-ronne-preview.html","expert-valeria-preview.html","experts.html","exploration.html","faq.html","farm.html","fire-furnace-calculator.html","fishing.html","forts.html","foundry.html","frostfire-mine.html","furnace-1-30.html","furnace-calculator.html","furnace-extra-buildings.html","furnace-fc1-5.html","furnace-fc5-10.html","gear.html","ginas-revenge.html","governor-orders.html","governor.html","hero-ahmose.html","hero-aiden.html","hero-aisling.html","hero-alonso.html","hero-bahiti.html","hero-bertha.html","hero-blanchette.html","hero-bradley.html","hero-cara.html","hero-charlie.html","hero-cloris.html","hero-dominic.html","hero-edith.html","hero-eleanor17.html","hero-eleonora.html","hero-elif.html","hero-estrella.html","hero-eugene.html","hero-flint.html","hero-flora.html","hero-fred.html","hero-freya.html","hero-gatot.html","hero-generation-01.html","hero-generation-02.html","hero-generation-03.html","hero-generation-04.html","hero-generation-05.html","hero-generation-06.html","hero-generation-07.html","hero-generation-08.html","hero-generation-09.html","hero-generation-10.html","hero-generation-11.html","hero-generation-12.html","hero-generations.html","hero-gina.html","hero-gisela.html","hero-gordon.html","hero-greg.html","hero-gregory.html","hero-gwen.html","hero-hank.html","hero-hector.html","hero-hendrik.html","hero-hervor.html","hero-jasser.html","hero-jeronimo.html","hero-jessie.html","hero-karol.html","hero-ligeia.html","hero-ling-xue.html","hero-lloyd.html","hero-logan.html","hero-lumak-bokan.html","hero-lynn.html","hero-magnus.html","hero-mia.html","hero-molly.html","hero-natalia.html","hero-norah.html","hero-patrick.html","hero-philly.html","hero-reina.html","hero-renee.html","hero-rufus.html","hero-seigel.html","hero-seo-yoon.html","hero-sergey.html","hero-smith.html","hero-sonya.html","hero-ursar.html","hero-viveca.html","hero-vulcanus.html","hero-wayne.html","hero-wu-ming.html","hero-xura.html","hero-zinman.html","heroes.html","index.html","island.html","join-58.html","k-vam-na-ogonek.html","labyrinth.html","madam-ugu.html","mails.html","mercenary-prestige.html","newbie.html","news-58-live.html","news-elena.html","news-halloween-2026.html","news-ru.html","news-update-2026-10-19.html","news.html","ogonek-ataman.html","ogonek-mish-gun.html","ogonek-zimbabe.html","ogonek.html","other.html","pet-arctic-wolf.html","pet-cave-hyena.html","pet-cave-lion.html","pet-frost-chameleon.html","pet-frost-gorilla.html","pet-giant-elk.html","pet-giant-tapir.html","pet-iron-rhino.html","pet-mammoth.html","pet-musk-ox.html","pet-saber-tooth-tiger.html","pet-snow-ape.html","pet-snow-leopard.html","pet-titan-roc.html","pets.html","predictions.html","president-guide.html","research.html","resources.html","site-updates.html","skhvatka.html","snowplow.html","sova-mail.html","sova-predskazatelnitsa.html","sova58.html","state-58.html","state-merger.html","state-positions.html","state-power.html","state-transfer.html","svs-kopilka.html","svs-prep.html","svs.html","troops.html","tundra-trade-route.html","whitefox-elena-38-39.html","whitefox-elena-40-41.html","whitefox-elena-42.html","whitefox-elena-43.html","whitefox-elena-44-45.html","whitefox-elena-46-47.html","whitefox-elena-49.html","winter-siege.html"]);
 const page=location.pathname.split('/').filter(Boolean).pop()||'index.html';
 let host,stamp,end,timer;
 const seen=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none';
 const conventional=()=>Array.from(document.querySelectorAll('footer:not([role="dialog"]),.footnote,.news-footer,p.footer')).filter(e=>seen(e)&&!e.closest('[hidden],dialog,aside,nav,form,[role="dialog"]')).at(-1);
 function isLight(target){
  for(let e=target;e&&e.nodeType===1;e=e.parentElement){
   const parts=getComputedStyle(e).backgroundColor.match(/[\d.]+/g)?.map(Number);
   if(parts?.length>=3&&(parts[3]??1)>.38)return (parts[0]*.2126+parts[1]*.7152+parts[2]*.0722)>162;
  }
  return false;
 }
 function settle(){
  const b=document.body;
  if(!b||page==='index.html'||!onPage.has(page)&&!b.classList.contains('error-404-v410'))return;
  if(!stamp){
   const link=document.createElement('link');link.rel='stylesheet';link.href='/sova-portal-footer-owl-v1.css?v=1';
   link.setAttribute('data-sova-footer-owl','');document.head.append(link);
   stamp=document.createElement('span');stamp.className='sova-portal-footer-owl';stamp.setAttribute('aria-hidden','true');
  }
  const global=Array.from(document.querySelectorAll('.site-footer-v256')).find(seen);
  const settings=document.getElementById('sova-settings-footer-v1');
  const mobile=matchMedia('(max-width:820px)').matches&&!document.documentElement.classList.contains('force-desktop-root');
  const loose=page==='creative-hitman-album.html'||page==='state-merger.html';
  let desired=loose?null:mobile&&seen(global)&&seen(settings)?settings:global||conventional();
  if(!desired){
   if(!end){
    end=document.createElement('div');end.className='sova-portal-owl-end';end.setAttribute('aria-hidden','true');
    const root=Array.from(b.querySelectorAll('main, :scope > .wrap, :scope > .page')).find(seen);
    (loose?b:root||b).append(end);
   }
   desired=end;
  }
  if(desired===host&&stamp.isConnected)return;
  if(host){host.classList.remove('sova-portal-owl-host');host.removeAttribute('data-sova-owl-light');host.style.removeProperty('--sova-footer-pad')}
  host=desired;
  host.style.setProperty('--sova-footer-pad',getComputedStyle(host).paddingInlineEnd);
  host.toggleAttribute('data-sova-owl-light',isLight(host));
  host.classList.add('sova-portal-owl-host');host.append(stamp);
  if(end&&host!==end){end.remove();end=null}
 }
 function replay(){clearTimeout(timer);timer=setTimeout(settle,100)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',settle,{once:true});else settle();
 if(document.readyState!=='complete')window.addEventListener('load',settle,{once:true});
 setTimeout(settle,450);setTimeout(settle,1400);setTimeout(settle,2300);
 window.addEventListener('resize',replay,{passive:true});
})();
