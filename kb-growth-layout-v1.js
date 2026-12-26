/* Knowledge-base winter reading layout; preserves the original section elements and their listeners. */
(function(){
"use strict";
function init(){
  const root=document.documentElement;
  const body=document.body;
  if(!body.classList.contains("kb-growth-layout-v1"))return;
  const route=body.dataset.staticRoute||"";
  const page=document.querySelector("main#appMain .route-page.active");
  if(!page)return;
  const heading=page.querySelector(".sova-library-spread,.furnace-compact-heading,.pair-heading,.transfer-heading");
  const config={
    newbie:{left:[1,3,8,9],right:[12,13,14]},
    troops:{left:[2,4,10],right:[11,12,13,14]},
    research:{left:[1,3,6,7],right:[8,10,12,13,14]},
    resources:{left:[3,5,6,7,9,10],right:[11,12,13,14,15,16,19,20]},
    island:{left:[1,4,5,8,12,13,15],right:[14,16,17,18,20,21,22]},
    farm:{left:[1,3,6],right:[9,10,11]}
  };
  const nav=document.createElement("nav");
  nav.className="kb-growth-ribbon";
  nav.setAttribute("aria-label","Разделы гайда");
  const clean=label=>(label||"").replace(/^\s*\d+\.\s*/,"").trim();
  const link=(target,label,index)=>{
    const a=document.createElement("a");
    a.href="#"+target;
    a.textContent=clean(label);
    a.dataset.kbTopic=String(index);
    nav.appendChild(a);
  };
  const tag=(element,index)=>element.dataset.kbTopic=String(index);
  const titleOf=(element)=>element.querySelector("h2,h3");
  const stageHub=page.querySelector(".build-hub");
  if(stageHub){
    const cards=[...stageHub.querySelectorAll(".build-stage")];
    cards.forEach((card,i)=>tag(card,i+1));
    const intro=stageHub.querySelector(".build-intro"), note=stageHub.querySelector(".build-note");
    if(intro)tag(intro,4); if(note)tag(note,5);
    return;
  }
  let reading=page.querySelector(".transfer-reading,.pair-layout");
  const isLegacy=route.startsWith("buildings-");
  let scope=reading?.querySelector(".guide-page-v69,.troops-wrap")||page.querySelector(".f130-wrap,.fc15-wrap,.fc510-wrap");
  if(!scope)return;
  let sections=[...scope.children].filter(element=>element.matches(".guide-section,.troop-group,.building-group"));
  if(!sections.length)return;
  let navCount=0;
  sections.forEach((section,i)=>{
    const index=i+1;
    tag(section,index);
    const title=titleOf(section);
    if(!title)return;
    const target=title.id?title:(section.id?section:title);
    if(!target.id)target.id="kb-growth-topic-"+index;
    link(target.id,title.textContent,index);navCount++;
    if(isLegacy){
      const subt=[...section.querySelectorAll("h3[id]")];
      subt.forEach((title,j)=>{
        const idx=(index+j+3)%22+1;
        tag(title,idx);
        if(title.nextElementSibling?.matches(".building-list-grid"))tag(title.nextElementSibling,idx);
        link(title.id,title.textContent,idx);navCount++;
      });
    }
  });
  const intro=scope.querySelector(":scope > .troop-intro,:scope > .intro-card");
  if(intro)tag(intro,sections.length%22+1);
  if(!navCount)return;
  const before=reading||scope;
  if(heading&&heading.parentElement===before.parentElement)heading.after(nav);
  else before.before(nav);
  page.classList.add("kb-growth-ready");
  nav.addEventListener("click",event=>{
    const a=event.target.closest('a[href^="#"]');
    if(!a)return;
    const target=document.getElementById(a.hash.slice(1));
    const details=target?.closest("details");
    if(details&&!details.open)details.open=true;
  });
  if(!config[route])return;
  const {left,right}=config[route];
  let grid=null, busy=false;
  const arrange=()=>{
    if(busy)return;
    busy=true;
    const wide=root.hasAttribute("data-winter")&&window.innerWidth>=1100&&scope.getBoundingClientRect().width>=980;
    if(wide&&!grid){
      grid=document.createElement("div");
      grid.className="kb-growth-grid";
      const columns=["left","center","right"].map(name=>{
        const el=document.createElement("div");el.className="kb-growth-col";
        if(name!=="center")el.dataset.kbSide=name;
        grid.appendChild(el);return el;
      });
      sections[0].before(grid);
      sections.forEach((section,i)=>{
        const n=i+1;
        const hasTable=!!section.querySelector("table");
        const side=left.includes(n)?0:right.includes(n)?2:1;
        columns[hasTable?1:side].appendChild(section);
      });
    }else if(!wide&&grid){
      sections.forEach(section=>grid.before(section));
      grid.remove();grid=null;
    }
    busy=false;
  };
  arrange();
  let frame=0;
  const schedule=()=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;arrange();});};
  window.addEventListener("resize",schedule,{passive:true});
  if("ResizeObserver" in window)new ResizeObserver(schedule).observe(scope);
  if("MutationObserver" in window)new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:["data-winter"]});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();