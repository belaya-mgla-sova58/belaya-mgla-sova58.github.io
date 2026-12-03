/* На узком экране Мадам Угу занимает свою строку, а не перекрывает страницу. */
(function(){
 'use strict';
 const mq=window.matchMedia('(max-width:820px)');
 function start(){
   const slot=document.getElementById('homeUguDockV1');
   const owl=document.getElementById('madamUguLauncherV720');
   if(!slot || !owl)return;
   const desktopPlace=document.createComment('Madam Ugu desktop launcher');
   owl.before(desktopPlace);
   const close=document.getElementById('bmOwlDismissV1097');
   let dismissed=false;
   function paint(){
     const mobile=mq.matches&&!document.documentElement.classList.contains('force-desktop-root');
     if(mobile && owl.parentNode!==slot)slot.prepend(owl);
     if(!mobile && owl.parentNode===slot)desktopPlace.after(owl);
     slot.hidden=!mobile||dismissed;
   }
   if(close)close.addEventListener('click',function(){
     dismissed=true;paint();
     const heading=document.getElementById('home-tools-v1016');
     if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
   });
   mq.addEventListener('change',paint);
   paint();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
 else start();
})();
