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
