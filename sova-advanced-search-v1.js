/* Portal search matcher, shared by the search panel and its fixtures. */
const SovaSearchEngine=(()=>{
const norm=x=>String(x??"").toLowerCase().normalize("NFKC").replace(/ё/g,"е").replace(/т(?=\d)/g,"t").replace(/[^a-zа-я0-9]+/g," ").trim();
const terms=x=>norm(x).split(" ").filter(Boolean);
const stop=new Set("а в во где для до за из и к как какие какой кого кому кто куда ли на найти о об от по почему при про с со что чтобы это можно нужно посмотреть сколько".split(" "));
const groups=[
 ["свс","svs","квк"],["медведь","мишка","bear"],["перенос","трансфер","миграция","переезд"],
 ["топка","печь","печка","furnace"],["снаряжение","экипировка","шмот","gear"],["талисман","амулет"],
 ["питомец","питомцы","пет","петы"],["герой","герои","персонаж","перс"],["ресурсы","ресы"],
 ["эксперт","эксперты","специалист"],["мифрил","мифрилл","mithril"],["калькулятор","кальк","расчет"],
 ["рыбалка","рыболовный","fishing"],["наемник","мерк","мерки"],["государство","гос"],
 ["альяна","альянс","клан"],["ферма","твинк","твинки"],["билет","пропуск","тикет"],
 ["министр","министерство"],["губер","губернатор"]
];
const synonyms=new Map(groups.flatMap(g=>g.map(x=>[x,g])));
const lower="qwertyuiop[]asdfghjkl;'zxcvbnm,.`", russian="йцукенгшщзхъфывапролджэячсмитьбюё";
function layout(q){return q.toLowerCase().replace(/[qwertyuiop\[\]asdfghjkl;'zxcvbnm,.`]/g,c=>russian[lower.indexOf(c)])}
function query(raw){
 const q=norm(raw).slice(0,200), all=terms(q).slice(0,12), useful=all.filter(w=>!stop.has(w)&&(w.length>1||/^\d$/.test(w)));
 return {q,meaning:[...new Set(useful.length?useful:all)].slice(0,9)};
}
const safeURL=x=>typeof x==="string"&&/^[a-z0-9][a-z0-9.-]*\.html(?:#[A-Za-z][A-Za-z0-9._:-]*)?$/.test(x);
function unique(s){return [...new Set(terms(s))]}
function compile(items){
 const seen=new Set(),out=[];
 for(const raw of Array.isArray(items)?items:[]){
  if(!raw?.title||!safeURL(raw.url)||seen.has(raw.url))continue;
  const r={...raw};seen.add(r.url);
  r.base=r.url.split("#")[0];r.part=!!r.section;
  r.nt=norm(r.title);r.na=norm(r.aliases);r.nd=norm(r.desc);r.ns=norm(r.section);r.nb=norm(String(r.text||"").slice(0,11500));
  r.heading=unique(r.nt);r.alias=unique(r.na);r.label=unique(r.nd+" "+r.ns);r.body=unique(r.nb);
  out.push(r);
 }
 return out;
}
function distance(a,b,max){
 if(Math.abs(a.length-b.length)>max)return max+1;
 let prev=Array.from({length:b.length+1},(_,i)=>i),previous=null;
 for(let i=1;i<=a.length;i++){
  const cur=[i];for(let j=1;j<=b.length;j++){
   cur[j]=Math.min(cur[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
   if(previous&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])cur[j]=Math.min(cur[j],previous[j-2]+1);
  }
  previous=prev;prev=cur;
 }
 return prev[b.length];
}
const close=(a,b)=>a.length>=4&&b.length>=4&&a[0]===b[0]&&distance(a,b,a.length>=8?2:1)<=(a.length>=8?2:1);
const samePhrase=(s,t)=>t&&(" "+s+" ").includes(" "+t+" ");
const related=(a,b)=>a===b||(!/\d/.test(a+b)&&a.length>=4&&b.length>=4&&(a.startsWith(b)||b.startsWith(a)||a.length>=5&&b.length>=5&&a.slice(0,5)===b.slice(0,5)&&Math.abs(a.length-b.length)<=4));
function score(r,{q,meaning},opts){
 if(!q||!meaning.length)return 0;
 const set=[r.heading,opts.synonyms?r.alias:[],r.label,opts.content?r.body:[]];
 const weights=[390,315,160,63];
 let s=0,hits=0,front=0;
 const strong=r.nt===q?2800:samePhrase(r.nt,q)?990:samePhrase(r.nt,meaning.join(" "))&&meaning.length>1?600:0;
 const aliasPhrase=opts.synonyms&&meaning.length>1&&samePhrase(r.na,meaning.join(" "))?850:0;
 for(const t of meaning){
  let best=0;
  let vs=opts.synonyms?(synonyms.get(t)||[t]):[t];
  for(let i=0;i<set.length;i++){
   for(const v of vs){
    if(set[i].includes(v))best=Math.max(best,weights[i]*(v===t?1:.75));
    else if(set[i].some(z=>related(v,z)))best=Math.max(best,weights[i]*(v===t?.73:.51));
   }
  }
  if(!best&&opts.typos&&t.length>=4&&t.length<=30&&[...r.heading,...(opts.synonyms?r.alias:[]),...r.label.slice(0,16)].some(w=>close(t,w)))best=130;
  if(!best&&/^\d+$/.test(t))return 0;
  if(best){hits++;s+=best;if(best>=150)front++}
 }
 // Exact navigation queries prefer the guide, not incidental mentions in other articles.
 const merger=/^(?:(?:объединени[ея]|слияни[ея])(?:\s+(?:государств[а-я]*|госов|гос|серверов|сервер[а]?))?|state merger)$/u.test(q);
 const transfer=/^(?:перенос|трансфер|миграция|переезд)(?:\s+(?:между\s+государствами|в\s+другой\s+гос|государств[а-я]*|госов|госа))?$/u.test(q);
 const guideIntent=(merger&&r.url==='state-merger.html'||transfer&&r.url==='state-transfer.html')?4500:0;
 if(guideIntent)return s+strong+aliasPhrase+guideIntent;
 if(hits===0||hits<meaning.length&&(!strong&&!aliasPhrase)&&(meaning.length===2||hits/meaning.length<.72))return 0;
 return s+strong+aliasPhrase+(hits===meaning.length?120:0)+(r.part&&front>=2?45:0)+(opts.content&&samePhrase(r.nb,q)?80:0);
}
function rank(rows,raw,options={}){
 const opts={content:true,typos:true,synonyms:true,category:"Все разделы",...options};
 const q=query(raw), use=rows.filter(r=>opts.category==="Все разделы"||r.category===opts.category);
 const rankFor=target=>use.map(r=>({r,s:score(r,target,opts)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s||a.r.title.localeCompare(b.r.title,"ru"));
 let hits=rankFor(q), correction="";
 if(opts.typos&&(!hits.length||hits[0].s<480)&&/^[A-Za-z ,.\[\]'\-;]+$/.test(raw)&&/[a-zA-Z]{3}/.test(raw)){
  const ru=layout(raw), alternate=rankFor(query(ru));
  if(alternate[0]?.s>(hits[0]?.s||0)+110){hits=alternate;correction=ru}
 }
 let grouped=new Map();
 hits=hits.filter(x=>{
  let c=grouped.get(x.r.base)||0;
  if(c>=4)return false;
  grouped.set(x.r.base,c+1);return true;
 });
 return {hits,correction};
}
return {norm,query,compile,rank,safeURL};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SovaSearchEngine;
/* The existing controls and native search remain the fallback until this catalogue is ready. */
(function(){
"use strict";
if(window.__sovaSearchControlsV1)return;window.__sovaSearchControlsV1=true;
const e=SovaSearchEngine;
const CATS=["Все разделы","События","Герои","Снаряжение","Эксперты","Питомцы","Калькуляторы","База знаний","Государство 58","Новости","О портале"];
const QUICK=[["Охота на медведя","bear.html"],["Подготовка к СВС","svs-prep.html"],["Поколения героев","hero-generations.html"],["Герои для сбора","resources.html#section-4"],["Перенос государства","state-transfer.html"],["История президентства","state-58.html#presidents"],["Калькуляторы","calculators.html"]];
const fallback=e.compile(QUICK.map(([title,url])=>({title,url,desc:"Популярный раздел портала",category:"База знаний"})));
let catalogPromise, fullPromise, idCounter=0;
function get(url){return fetch(url,{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error(String(r.status));return r.json()})}
function loadCatalog(){
 if(!catalogPromise)catalogPromise=get("/sova-search-catalog-v2.json?v=3").then(d=>{
   const items=e.compile(d.items);
   if(items.length<50)throw Error("catalogue incomplete");
   return items;
 }).catch(()=>{catalogPromise=null;return null});
 return catalogPromise;
}
function loadFull(rows){
 if(!fullPromise)fullPromise=get("/search-index.json?v=1270").then(d=>{
  const by=new Map(rows.filter(r=>!r.part).map(r=>[r.url,r]));
  return e.compile((Array.isArray(d.items)?d.items:[]).filter(r=>by.has(r.url)).map(r=>({...by.get(r.url),text:r.text})));
 }).catch(()=>{fullPromise=null;return []});
 return fullPromise;
}
const el=(tag,c,txt)=>{const a=document.createElement(tag);if(c)a.className=c;if(txt)a.textContent=txt;return a};
const rowKey=r=>r.url;
const HOME_QUESTIONS=[
 ["Кого поставить на Мишку?","heroes.html#section-8"],
 ["Что копить к СВС?","svs-prep.html#s3"],
 ["Каких героев качать в начале?","heroes.html#section-7"]
];
function init(root){
 const input=root.querySelector(".site-search-input-v426"),native=root.querySelector(".site-search-results-v426");
 if(!input||!native||root.dataset.sovaAdvanced==="1")return;
 root.dataset.sovaAdvanced="1";
 const homeDesktop=root.hasAttribute("data-bm-home-questions")
   ? matchMedia("(min-width:1100px) and (hover:hover) and (pointer:fine)") : null;
 const control=el("section","sova-search-panel");
 control.setAttribute("aria-label","Расширенный поиск по порталу");
 control.innerHTML='<div class="sova-search-options"><label>Раздел <select class="sova-search-category" aria-label="Поиск по разделам"></select></label><label>Сортировка <select class="sova-search-sort" aria-label="Сортировка результатов"><option value="relevance">По совпадению</option><option value="alpha">По алфавиту</option></select></label></div><div class="sova-search-switches"><label><input type="checkbox" data-option="content" checked> Внутри материалов</label><label><input type="checkbox" data-option="typos" checked> Опечатки и раскладка</label><label><input type="checkbox" data-option="synonyms" checked> Синонимы</label></div><div class="sova-search-result-count" role="status" aria-live="polite"></div><div class="sova-search-output"></div>';
 root.appendChild(control);
 const output=control.querySelector(".sova-search-output"),sel=control.querySelector(".sova-search-category"),sort=control.querySelector(".sova-search-sort"),status=control.querySelector(".sova-search-result-count");
 const id="sova-search-list-v2-"+(++idCounter);
 for(const c of CATS)sel.appendChild(el("option","",c));
 let counter=0,timer,pick=-1,nav=[];
 const settings=()=>({category:sel.value,content:control.querySelector('[data-option="content"]').checked,typos:control.querySelector('[data-option="typos"]').checked,synonyms:control.querySelector('[data-option="synonyms"]').checked});
 function clearPick(){pick=-1;input.removeAttribute("aria-activedescendant");nav=[]}
 function activate(){
  control.classList.add("sova-search-visible");root.classList.add("sova-advanced-active");
  input.setAttribute("aria-expanded","true");
 }
 function close(dismissNative=false){
  clearTimeout(timer);
  if(dismissNative){
   native.classList.remove("open");
   native.replaceChildren();
  }
  root.classList.remove("sova-advanced-active");control.classList.remove("sova-search-visible","bm-home-questions-only");
  input.setAttribute("aria-expanded","false");input.removeAttribute("aria-activedescendant");
  if(native.id)input.setAttribute("aria-controls",native.id);clearPick();counter++;
 }
 function quick(q){
  clearPick();output.replaceChildren();
  control.classList.toggle("bm-home-questions-only",Boolean(homeDesktop?.matches));
  if(homeDesktop?.matches){
   if(q){status.textContent="Введите хотя бы два символа";return}
   status.textContent="Быстрые вопросы";
   const list=el("div","sova-search-hits bm-home-search-questions");
   list.id=id;list.setAttribute("role","listbox");list.setAttribute("aria-label","Быстрые вопросы");
   HOME_QUESTIONS.forEach(([title,url],i)=>{
    const a=el("a","",title);a.id=id+"-quick-"+i;a.href=url;
    a.setAttribute("role","option");a.setAttribute("aria-selected","false");list.appendChild(a);
   });
   output.appendChild(list);nav=[...list.children];
   input.setAttribute("role","combobox");input.setAttribute("aria-controls",id);input.setAttribute("aria-autocomplete","list");
   return;
  }
  status.textContent="Популярное на портале";
  const list=el("div","sova-search-quick");
  for(const [title,url] of QUICK){const a=el("a","",title);a.href=url;list.appendChild(a)}
  output.appendChild(list);
 }
 function paint(ranked){
  clearPick();output.replaceChildren();
  const total=ranked.hits.length, hits=ranked.hits.slice(0,30);
  if(!hits.length){
   status.textContent="";
   output.appendChild(el("p","sova-search-muted","Совпадений нет. Попробуй короткое название, смени раздел или включи синонимы."));
   return;
  }
  status.textContent=(ranked.correction?"По запросу «"+ranked.correction+"» · ":"")+"Найдено: "+total+(total>hits.length?" · показаны первые "+hits.length:"");
  const list=el("div","sova-search-hits");list.id=id;list.setAttribute("role","listbox");list.setAttribute("aria-label","Результаты поиска");
  hits.forEach(({r},i)=>{
   const a=el("a","");a.id=id+"-"+i;a.href=r.url;a.setAttribute("role","option");a.setAttribute("aria-selected","false");
   const title=el("b","",r.title), crumb=el("span","sova-search-category-line",r.section?"Раздел гайда: "+r.section:r.category);
   a.append(title,crumb);
   if(r.desc)a.appendChild(el("small","",r.desc));
   list.appendChild(a);
  });
  output.appendChild(list);nav=[...list.children];
  input.setAttribute("role","combobox");input.setAttribute("aria-controls",id);input.setAttribute("aria-autocomplete","list");input.setAttribute("aria-expanded","true");
 }
 async function update(){
  const n=++counter,q=input.value.trim().slice(0,200), settingsNow=settings();
  activate();
  if(e.norm(q).length<2){quick(q);return}
  control.classList.remove("bm-home-questions-only");
  clearPick();output.replaceChildren();status.textContent="Ищу по порталу…";
  const rows=await loadCatalog();
  if(n!==counter)return;
  if(!rows){const alt=e.rank(fallback,q,settingsNow);if(alt.hits.length){paint(alt);return}close();return}
  const ranked=e.rank(rows,q,settingsNow);
  if(settingsNow.content&&(!ranked.hits.length||ranked.hits[0].s<480)){
   if(ranked.hits.length)paint(ranked);
   const more=await loadFull(rows);
   if(n!==counter)return;
   const by=new Map(ranked.hits.map(x=>[rowKey(x.r),x]));
   for(const hit of e.rank(more,q,settingsNow).hits){const old=by.get(rowKey(hit.r));if(!old||old.s<hit.s)by.set(rowKey(hit.r),hit)}
   ranked.hits=[...by.values()].sort((a,b)=>b.s-a.s);
  }
  if(sort.value==="alpha")ranked.hits.sort((a,b)=>a.r.title.localeCompare(b.r.title,"ru"));
  paint(ranked);
 }
 function schedule(){clearTimeout(timer);timer=setTimeout(update,100)}
 function choose(i){
  if(pick>=0&&nav[pick]){nav[pick].classList.remove("is-picked");nav[pick].setAttribute("aria-selected","false")}
  pick=(i+nav.length)%nav.length;
  const a=nav[pick];if(!a)return;
  a.classList.add("is-picked");a.setAttribute("aria-selected","true");input.setAttribute("aria-activedescendant",a.id);a.scrollIntoView({block:"nearest"});
 }
 function reopen(){if(!control.classList.contains("sova-search-visible"))update()}
 input.addEventListener("focus",reopen);
 input.addEventListener("click",reopen);
 input.addEventListener("input",schedule);
 const clear=root.querySelector(".site-search-clear-v426");
 if(clear)clear.addEventListener("click",()=>setTimeout(update,0));
 control.addEventListener("change",update);
 root.addEventListener("keydown",ev=>{
  if(!control.classList.contains("sova-search-visible"))return;
  if(ev.key==="Escape"){
   ev.preventDefault();ev.stopPropagation();
   // Restore focus while the panel is still open, so focus does not reopen it.
   if(ev.target!==input)input.focus({preventScroll:true});
   close(true);return;
  }
  if(ev.target!==input)return;
  if(!nav.length&&ev.key!=="Enter")return;
  if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){ev.preventDefault();ev.stopPropagation();choose(ev.key==="ArrowDown"?pick+1:pick<0?-1:pick-1)}
  if(ev.key==="Enter"&&(input.value.trim()||(control.classList.contains("bm-home-questions-only")&&nav.length))){
   ev.preventDefault();ev.stopPropagation();const a=nav[Math.max(0,pick)];if(a)a.click();
  }
 },true);
 root.addEventListener("focusout",()=>setTimeout(()=>{if(!root.contains(document.activeElement))close()},0));
 document.addEventListener("pointerdown",ev=>{if(!root.contains(ev.target))close()});
 homeDesktop?.addEventListener("change",()=>{if(control.classList.contains("sova-search-visible"))update()});
 if(document.activeElement===input)update();
}
function run(){document.querySelectorAll("[data-site-search]").forEach(init)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run,{once:true});else run();
})();
