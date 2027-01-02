/* Keep the creative article palette bound to theme variables when the site's theme engine snapshots backgrounds. */
(function(){
 'use strict';
 const shell=document.querySelector('.route-page[data-route="creative-corner"] .creative-v349-article-shell');
 if(!shell)return;
 const article=shell.querySelector('.creative-v349-article');
 if(!article)return;
 const bindings=[
 [shell,{'background-color':'var(--cc-paper)','background-image':'radial-gradient(ellipse at 50% 0%, var(--cc-glow), transparent 58%), var(--cc-tile)','background-size':'auto,90px 90px','border-color':'var(--cc-line)','color':'var(--cc-ink)'}],
 [article,{'background-color':'transparent','background-image':'none','color':'var(--cc-ink)'}]
 ];
 function add(selector,props){article.querySelectorAll(selector).forEach(el=>bindings.push([el,props]));}
 const fg=v=>({'color':v,'-webkit-text-fill-color':v,'text-shadow':'none'});
 add('.creative-v349-head,.creative-song-head-v396',{'background-color':'var(--cc-panel)','background-image':'radial-gradient(ellipse at 50% 0%, var(--cc-glow), transparent 65%), var(--cc-tile)','background-size':'auto,90px 90px','border-color':'var(--cc-line)',...fg('var(--cc-ink)')});
 add('.creative-song-player-v396,.creative-song-lyrics-v396,.creative-v349-text,.creative-boss-text-v372,.creative-amoress-figure-v365',{'background-color':'var(--cc-panel)','background-image':'none','border-color':'var(--cc-line)',...fg('var(--cc-ink)')});
 add('.creative-v349-head h2,.creative-song-head-v396 h2,.creative-song-lyrics-head-v396 h3',fg('var(--cc-title)'));
 add('.creative-v349-author,.creative-song-author-v396,.creative-song-player-title-v396 small,.creative-v349-signature,.creative-song-signature-v396,figcaption',fg('var(--cc-muted)'));
 add('.creative-v349-kind,.creative-song-kicker-v396,.creative-song-lyrics-head-v396 span',fg('var(--cc-gold)'));
 add('.cc-royal-rule',{'color':'var(--cc-gold)'});
 add('.creative-song-tags-v396 span,.news-like-button,.creative-song-head-v396 a[href="creative-hitman-album.html"]',{'background-color':'var(--cc-soft)','background-image':'none','border-color':'var(--cc-line)',...fg('var(--cc-title)')});
 add('.creative-v349-back,.cc-play-button',{'background-color':'var(--cc-btn)','background-image':'none','border-color':'var(--cc-line)',...fg('var(--cc-btn-ink)')});
 add('.cc-play-direct,.cc-play-status',fg('var(--cc-title)'));
 add('.creative-song-lyrics-head-v396,.creative-song-chorus-v396',{'background-color':'var(--cc-soft)','background-image':'none','border-color':'var(--cc-line)',...fg('var(--cc-ink)')});
 add('.creative-song-player-title-v396 strong,.creative-song-lyrics-text-v396 p,.creative-v349-stanza,.creative-boss-text-v372 p,.creative-boss-text-v372 strong,.creative-v349-text p,figcaption strong,.news-like-count',fg('var(--cc-ink)'));
 add('.news-like-heart',fg('#e87991'));
 let queued=false;
 function apply(){
  queued=false;
  for(const [el,props] of bindings)for(const [key,value] of Object.entries(props)){
   if(el.style.getPropertyValue(key).trim()!==value||el.style.getPropertyPriority(key)!=='important')el.style.setProperty(key,value,'important');
  }
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(apply);}}
 apply();
 new MutationObserver(()=>{schedule();setTimeout(schedule,100);}).observe(document.documentElement,{attributes:true,attributeFilter:['data-winter','data-theme','class']});
 window.addEventListener('load',()=>{schedule();setTimeout(schedule,100);},{once:true});
 setTimeout(schedule,250);
})();
