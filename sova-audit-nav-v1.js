/* Keep the legacy navigation as a fallback until the common mobile header is ready. */
(function(){
 'use strict';
 const items=[
  ['/index.html','Главная','ui-home-v534.webp'],['/events.html','События','ui-events-v534.webp'],
  ['/heroes.html','Герои','ui-heroes-v534.webp'],['/gear.html','Снаряжение','ui-gear-v534.webp'],
  ['/experts.html','Эксперты','ui-experts-v534.webp'],['/pets.html','Питомцы','ui-pets-v534.webp'],
  ['/calculators.html','Калькуляторы','ui-calculator-v534.webp'],['/other.html','База знаний','ui-knowledge-v534.webp'],
  ['/sova58.html','Об авторе',''],['/sova-mail.html','Совина почта','']
 ];
 function el(tag,cl,txt){let e=document.createElement(tag);if(cl)e.className=cl;if(txt)e.textContent=txt;return e}
 function loadStyle(href){return new Promise((ok,bad)=>{const l=el('link');l.rel='stylesheet';l.href=href;l.onload=ok;l.onerror=bad;document.head.append(l)})}
 async function mount(){
  const body=document.body;
  if(!body||(!body.classList.contains('sova-event-guide-book')&&!body.hasAttribute('data-sova-audit-merger'))||document.getElementById('sova-audit-mobile-nav'))return;
  try{await Promise.all([loadStyle('/sova-audit-nav-v1.css?v=1'),loadStyle('/sova-advanced-search-v1.css?v=2')])}catch(_){return}
  const header=el('header');header.id='sova-audit-mobile-nav';
  const button=el('button','audit-nav-menu','Меню');button.type='button';button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','sova-audit-drawer');
  const nav=el('nav','audit-nav-drawer');nav.id='sova-audit-drawer';nav.setAttribute('aria-label','Разделы портала');nav.hidden=true;
  const active=body.classList.contains('sova-event-guide-book')?'/events.html':'/other.html';
  for(const [href,title,icon] of items){
   const a=el('a');a.href=href;if(href===active)a.setAttribute('aria-current','location');
   if(icon){const im=el('img');im.alt='';im.src='/assets/'+icon;im.width=24;im.height=24;a.append(im)}
   a.append(el('span','',title));nav.append(a);
  }
  const search=el('div','site-search-v426');search.setAttribute('data-site-search','');
  search.innerHTML='<div class="site-search-box-v426"><span aria-hidden="true">⌕</span><input aria-label="Поиск по порталу" class="site-search-input-v426" placeholder="Поиск по порталу..." type="search"><button type="button" aria-label="Очистить поиск" class="site-search-clear-v426" hidden>×</button></div><div class="site-search-results-v426" role="listbox"></div>';
  header.append(button,search,nav);
  const old=body.querySelector(':scope > .header,:scope > .mobilebar');
  body.insertBefore(header,old||body.firstChild);
  body.classList.add('sova-audit-legacy-nav');
  // Keep the guide's sticky section navigation immediately below the actual mobile header.
  const syncGuideOffset=()=>{
   const r=header.getBoundingClientRect();
   const visible=getComputedStyle(header).display!=='none'&&r.height>0;
   const height=visible?Math.ceil(r.height):0;
   document.documentElement.style.setProperty('--sova-audit-nav-height',height+'px');
  };
  if('ResizeObserver' in window)new ResizeObserver(syncGuideOffset).observe(header);
  window.addEventListener('resize',syncGuideOffset,{passive:true});
  syncGuideOffset();

  const main=body.querySelector('main.page > section.main');
  // Some older guides have only a desktop list; give it an in-flow counterpart on mobile.
  if(main&&!main.querySelector('.mobile-guide details[data-guide-toc]')){
   const list=body.querySelector('.aside-guide .toc,#bm-sticky-contents-v1 .bm-sticky-links');
   if(list?.querySelector('a[href^="#"]')){
    const wrap=el('div','mobile-guide'),details=el('details'),s=el('summary','','Содержание гайда'),inner=list.cloneNode(true);
    details.setAttribute('data-guide-toc','');inner.id='mobileToc';inner.setAttribute('aria-label','Разделы гайда');
    for(const e of inner.querySelectorAll('[id]'))e.removeAttribute('id');
    details.append(s,inner);wrap.append(details);
    const intro=main.querySelector('.sova-event-guide-spread,.intro-card,.sova-guide-cover-v1');
    if(intro)intro.after(wrap);else main.prepend(wrap);
   }
  }
  if(main?.querySelector('.mobile-guide details[data-guide-toc] #mobileToc a')){
   body.classList.add('sova-audit-inline-toc');
   body.addEventListener('click',ev=>{
    const a=ev.target.closest('.mobile-guide #mobileToc a[href^="#"]');
    if(!a)return;
    const target=document.getElementById(a.hash.slice(1));if(!target)return;
    const details=a.closest('details[data-guide-toc]');if(details)details.open=false;
    const section=target.closest('details:not([data-guide-toc])');if(section)section.open=true;
   });
  }
  const input=search.querySelector('input'),clear=search.querySelector('button');
  function close(focus){nav.hidden=true;button.setAttribute('aria-expanded','false');if(focus)button.focus()}
  button.addEventListener('click',()=>{if(!nav.hidden){close();return} input.blur();nav.hidden=false;button.setAttribute('aria-expanded','true')});
  input.addEventListener('focus',()=>close());
  input.addEventListener('input',()=>{clear.hidden=!input.value});
  clear.addEventListener('click',()=>{input.value='';clear.hidden=true;input.focus();input.dispatchEvent(new Event('input',{bubbles:true}))});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){e.preventDefault();close(true)}});
  document.addEventListener('pointerdown',e=>{if(!nav.hidden&&!header.contains(e.target))close()});
  const script=el('script');script.src='/sova-advanced-search-v1.js?v=5';script.defer=true;document.head.append(script);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();

/* Shared book owl: only eligible portal pages, never game embeds. */
(function(){
 if(document.querySelector('script[data-sova-portal-footer-owl]'))return;
 var s=document.createElement('script');s.src='/sova-portal-footer-owl-v1.js?v=contrast261226';s.defer=true;s.setAttribute('data-sova-portal-footer-owl','');document.head.appendChild(s);
})();
