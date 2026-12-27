/* Decorative game-item icons. The calculators' data, formulas and state are not modified. */
(()=>{
'use strict';
const C='/assets/catalog-items-v20261224/', N='/assets/calculator-items-v20261227/', A='/assets/';
const icons={
 meat:C+'meat.png',wood:C+'wood.png',coal:C+'coal.png',iron:C+'iron.png',
 fire:A+'catalog-fire_crystal.png',refined:C+'refined-fire-crystal.png',essence:A+'catalog-essence.png',mithril:A+'catalog-mythril.png',diamond:A+'catalog-diamond.png',
 build:A+'catalog-speedup_build.png',research:A+'catalog-speedup_research.png',train:A+'catalog-speedup_training.png',learning:C+'speedup-learning.webp',general:C+'speedup-general.webp',
 rare:C+'rare-general-hero-shard.png',epic:C+'epic-general-hero-shard.png',mythic:C+'mythic-general-hero-shard.png',widget:C+'hero-widget-molly.webp',
 books:C+'book-of-knowledge.png',commonSeal:C+'common-expert-sigil.png',namedSeal:C+'agnes-sigil.png',
 compass:N+'compass.png',heart:N+'fiery-heart.png',sail:N+'sail-of-conquest.png',
 petfood:C+'pet-food.png',manual:C+'taming-manual.png',potion:C+'energizing-potion.png',serum:C+'strengthening-serum.png',wild:C+'common-wild-mark.png',wildAdv:C+'advanced-wild-mark.png',petChest:N+'pet-advancement-materials-custom-chest.png',
 commonGear:N+'common-hero-gear.png',uncommonGear:N+'uncommon-hero-gear.png',rareGear:N+'rare-hero-gear.png',epicGear:N+'epic-hero-gear.png',mythicGear:N+'mythic-hero-gear.png',xp:N+'enhancement-xp-component.png',
 alloy:C+'hardened-alloy.png',polish:C+'polishing-solution.png',plans:C+'design-plans.png',amber:C+'lunar-amber.png',guides:A+'catalog-talisman_manual.png',designs:A+'catalog-talisman_blueprint.png',secrets:A+'sova-chief-secrets-v1223-sovcontrol-v1.webp',
 infantry:N+'infantry-t10.png',lancer:N+'lancer-t10.png',marksman:N+'marksman-t10.png',
 charm:A+'catalog-talisman_blueprint.png',pet:A+'ui-pets-v534.webp',governor:A+'sova-chief-coat-v1223-sovcontrol-v1.webp',
 troops:N+'infantry-t10.png',wheel:N+'lucky-wheel.png',beasts:N+'defeat-nearby-beasts.png',cryptid:N+'horn-of-the-cryptid.png',truck:N+'tundra-trade-route.png'
};
const names={agnes:C+'agnes-sigil.png',cyrille:C+'cyrille-sigil.png',holger:C+'holger-sigil.png',romulus:N+'romulus-sigil.png',valeria:N+'valeria-sigil.png',baldur:N+'baldurs-sigil.png',fabian:N+'fabian-sigil.png',kathy:C+'kathy-sigil.png',ronne:C+'ronne-sigil.png',gareth:N+'gareth-sigil.png',justus:N+'justus-sigil.png'};
const route=location.pathname.split('/').pop();
const css=`
img.sova-calc-item-icon{display:inline-block!important;width:26px!important;height:26px!important;max-width:26px!important;max-height:26px!important;object-fit:contain!important;flex:0 0 26px!important;vertical-align:middle!important;margin:0 6px 0 0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;filter:none!important;pointer-events:none!important}
.sova-calc-exchange-icons{display:flex!important;align-items:center!important;gap:7px!important;justify-content:flex-start!important}
.sova-calc-item-caption{display:inline!important;min-width:0!important;overflow-wrap:anywhere}
@media(max-width:600px){img.sova-calc-item-icon{width:24px!important;height:24px!important;max-width:24px!important;max-height:24px!important;flex-basis:24px!important;margin-right:5px!important}}
`;
const norm=t=>(t||'').trim().toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ');
const ownText=e=>norm([...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' '))||norm(e.textContent);
const aliases=new Map();
function alias(key,...a){for(let text of a)aliases.set(norm(text),key)}
alias('meat','Мясо','Сбор мяса');alias('wood','Древесина','Сбор древесины');alias('coal','Уголь','Сбор угля');alias('iron','Железо','Сбор железа');
alias('fire','Огненные кристаллы','Кристалл огня','Кристаллы огня','Кристаллы огня на здания');alias('refined','Очищенные кристаллы','Очищенные кристаллы огня');
alias('essence','Камни эссенции','Камни','Камни эссенции снаряжения героя');alias('mithril','Мифрил');alias('diamond','Алмазы','Использованные алмазы');
alias('books','Книги знаний','Книга знаний');alias('namedSeal','Именные печати','Печать эксперта (кроме обычной)','Печати эксперта (кроме обычных)');alias('commonSeal','Общие печати');alias('learning','Ускорители обучения (мин.)','Осталось учить','Ускорители (мин.)');alias('general','Общие ускорители (мин.)');
alias('compass','Компасы · +10');alias('heart','Огненные сердца · +100');alias('sail','Паруса завоевания · +1 000','Близость (подарки)','Осталось близости');
alias('petfood','Корм для животных','Корм');alias('manual','Руководства по приручению','Руководства');alias('potion','Энергетические зелья','Зелья');alias('serum','Усиливающие сыворотки','Сыворотки');alias('wild','Обычные дикие метки','Обычные метки');alias('wildAdv','Продвинутые дикие метки','Продвинутые метки');alias('petChest','Сундуки развития на выбор');
alias('mythicGear','Мифическое снаряжение','Мифические предметы','Мифические');alias('commonGear','Серое снаряжение (10 опыта)');alias('uncommonGear','Зелёное (30 опыта)');alias('rareGear','Синее (60 опыта)');alias('epicGear','Фиолетовое (150 опыта)');alias('xp','Компоненты опыта по 10','Компоненты опыта по 100');
alias('alloy','Упроченный сплав');alias('polish','Полировочный раствор');alias('plans','Проектные планы');alias('amber','Лунный янтарь');alias('guides','Руководство талисмана');alias('designs','Чертёж талисмана');alias('secrets','Секреты самоцветов');
alias('infantry','Пехота');alias('lancer','Копейщики','Копейщик');alias('marksman','Стрелки','Стрелков','Стрелок');
const svs={wheel:'wheel',bear:'cryptid',beasts:'beasts',fire:'fire',build:'build',research:'research',training:'train',expert:'learning',rare_frag:'rare',great_frag:'epic',mythic_frag:'mythic',gather_meat:'meat',gather_wood:'wood',gather_coal:'coal',gather_iron:'iron',expert_seal:'namedSeal',knowledge:'books',advanced_wild:'wildAdv',wild:'wild',essence:'essence',widget:'widget',mythril:'mithril',charm_score:'charm',pet_level:'pet',governor_gear:'governor',troops:'troops'};
const alliance={truck:'truck',raid:'truck',fire:'fire',build:'build',research:'research',train:'train',expert:'learning',meat:'meat',wood:'wood',coal:'coal',iron:'iron',gems:'diamond',seal:'namedSeal',books:'books',rare:'rare',epic:'epic',myth:'mythic',charm:'charm',pet:'pet',wildAdv:'wildAdv',wild:'wild',essence:'essence',widget:'widget',mithril:'mithril',gear:'governor'};
const gearArt={'inf-goggles':N+'goggles-infantry.png','inf-gloves':N+'gloves-infantry.png','inf-belt':N+'belt-infantry.png','inf-boots':N+'boots-infantry.png','lan-goggles':N+'goggles-lancer.png','lan-gloves':N+'gloves-lancer.png','lan-belt':N+'belt-lancer.png','lan-boots':N+'boots-lancer.png','mrk-goggles':N+'goggles-marksman.png','mrk-gloves':N+'gloves-marksman.png','mrk-belt':N+'belt-marksman.png','mrk-boots':N+'boots-marksman.png'};
const P=['petfood','manual','potion','serum','wild','wildAdv','petChest'];
const resource=['meat','wood','coal','iron','fire','refined'];
function decorate(e,key,path){
 if(!e)return;const src=path||icons[key];if(!src)return;
 const existing=e.querySelector(':scope > .sova-calc-item-icon,:scope > .sova-calc-item-caption > .sova-calc-item-icon');
 if(existing){if(existing.getAttribute('src')!==src)existing.src=src;return}
 // Preserve all existing genuine item and portrait icons.
 if(e.querySelector('img,.catalog-game-icon,.sgi-img,.material-icon'))return;
 const img=document.createElement('img');img.className='sova-calc-item-icon';img.src=src;img.alt='';img.setAttribute('aria-hidden','true');img.width=26;img.height=26;img.decoding='async';img.loading='lazy';img.draggable=false;
 if(['charm','pet','governor','troops','cryptid','truck','wheel','beasts'].includes(key))img.title='Значок категории';else if(['widget','namedSeal','rare','epic','mythic'].includes(key)&&!path)img.title='Пример предмета этой категории';
 // A label's input is a separate grid/flex row; keep the image and its caption together.
 if(e.matches('label')&&e.querySelector('input,select')){
  const text=[...e.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
  if(text){const wrapper=document.createElement('span');wrapper.className='sova-calc-item-caption';e.insertBefore(wrapper,text);wrapper.append(img,text);return}
 }
 e.prepend(img);
}
function byText(root,selector){for(let e of root.querySelectorAll(selector)){const k=aliases.get(ownText(e));if(k)decorate(e,k)}}
function label(root,id,key){let field=root.querySelector('#'+id);let el=root.querySelector('label[for="'+id+'"]')||field?.closest('label');if(el)decorate(el.querySelector(':scope > span:not(.sova-calc-item-caption)')||el,key)}
function gearExchange(root){
 const select=root.querySelector('#recipe');
 if(!select)return;
 const pairs=[['plans','amber'],['plans','polish'],['plans','alloy'],['polish','plans'],['polish','alloy'],['alloy','plans'],['alloy','polish'],['guides','designs'],['designs','guides'],['guides','secrets'],['designs','secrets']];
 const pair=pairs[Number(select.value)];if(!pair)return;
 let e=select.parentElement.querySelector('.sova-calc-exchange-icons');
 if(!e){e=document.createElement('span');e.className='sova-calc-exchange-icons';e.setAttribute('aria-hidden','true');select.before(e)}
 if(e.dataset.pair===pair.join(','))return;
 e.dataset.pair=pair.join(',');e.replaceChildren();
 for(let [i,k] of pair.entries()){if(i){let t=document.createElement('span');t.textContent='→';e.append(t)}let im=document.createElement('img');im.className='sova-calc-item-icon';im.src=icons[k];im.alt='';im.width=26;im.height=26;im.decoding='async';e.append(im)}
}
function run(root){
 if(route==='svs-kopilka.html'){
  for(let row of root.querySelectorAll('#items [data-item]'))decorate(row.querySelector('.item-title'),svs[row.dataset.item]);
  // Result rows identify the same item by the actual label (not via amount).
  const labels=new Map([...root.querySelectorAll('#items [data-item]')].map(e=>[ownText(e.querySelector('.item-title')),svs[e.dataset.item]]));
  for(let e of root.querySelectorAll('#results .reco>div'))decorate(e,labels.get(ownText(e)));
 }else if(route==='alliance-battle-calculator.html'){
  for(let row of root.querySelectorAll('#rows .item'))decorate(row.querySelector('label'),alliance[row.querySelector('[data-key]')?.dataset.key]);
 }else if(route==='pet-calculator.html'){
  root.querySelectorAll('#stockFields label > span').forEach((e,i)=>decorate(e,P[i]));
  root.querySelectorAll('#resourceTotals .metric > span').forEach((e,i)=>decorate(e,P[i]));
  root.querySelectorAll('.petResult').forEach(e=>[...e.querySelectorAll(':scope > div > span')].slice(0,4).forEach((el,i)=>decorate(el,P[i])));
  root.querySelectorAll('#stockSummary .shortRow>span').forEach((e,i)=>decorate(e,P[i]));
  label(root,'marks','wild');label(root,'advanced','wildAdv');byText(root,'.petTable th');
 }else if(route==='expert-calculator.html'){
  const fields={stockBooks:'books',stockCommon:'commonSeal',stockCompass:'compass',stockHeart:'heart',stockSail:'sail',stockLearning:'learning',stockGeneral:'general',speed:'learning'};
  for(let [id,key] of Object.entries(fields))label(root,id,key);
  byText(root,'.metric>span,#shortageRows .shortRow>span');
  for(let e of root.querySelectorAll('#plans .expert')){
   const id=e.querySelector('.expertHead a')?.getAttribute('href')?.match(/^expert-(.+)-preview\.html$/)?.[1];
   const input=e.querySelector('[data-number="named"]');
   decorate(input?.closest('label')?.querySelector('span'),'namedSeal',names[id]);
   for(let c of e.querySelectorAll('.skillcost'))if(c.textContent.trim())decorate(c,'books');
   for(let c of e.querySelectorAll('[id^="researchCost-"]'))if(c.textContent.trim())decorate(c,'namedSeal',names[id]);
  }
 }else if(route==='essence-mithril-calculator.html'){
  const fields={ecStockEssence:'essence',ecStockMithril:'mithril',ecStockMythic:'mythicGear',ecXpFeedCommon:'commonGear',ecXpFeedUncommon:'uncommonGear',ecXpFeedRare:'rareGear',ecXpFeedEpic:'epicGear',ecXpFeedComponent10:'xp',ecXpFeedComponent100:'xp',ecFirstGateMythic:'mythicGear'};
  for(let [id,key] of Object.entries(fields))label(root,id,key);
  byText(root,'.ec-result > b,.ec-table th');
  for(let [i,row] of [...root.querySelectorAll('#ecItems .ec-item')].entries()){
   const select=row.querySelector('select[data-field="gear"]');const pic=gearArt[select?.value];if(!pic)continue;
   decorate(row.querySelector('.ec-item-title'),null,pic);
   decorate(select.closest('label')?.querySelector('span'),null,pic);
   decorate(root.querySelectorAll('#ecBreakdown .ec-step-card h3')[i],null,pic);
  }
  for(let row of root.querySelectorAll('#ecBreakdown .ec-chips'))[...row.querySelectorAll('.ec-chip')].forEach((e,i)=>decorate(e,['essence','mithril','mythicGear'][i]));
 }else if(route==='furnace-calculator.html'||route==='fire-furnace-calculator.html'){
  for(let i=0;i<5;i++)label(root,'bmBuildingStock'+i,resource[i]);label(root,'refineOwned','refined');
  byText(root,'#bmRouteBudget th[scope="row"],#furnaceSplitResult th[scope="row"],.fire-building-sum th[scope="row"],.fire-building-cards dt');
  for(let e of root.querySelectorAll('.calc-res-grid-v378>div'))if(!e.querySelector('.catalog-game-icon'))byText(e,'b');
  for(let id of ['refineNeed','refineFC','refineGrand']){let v=root.querySelector('#'+id);let caption=v?.parentElement?.querySelector('span,b,small');if(caption&&caption!==v)decorate(caption,id==='refineNeed'?'refined':'fire')}
  for(let e of root.querySelectorAll('.fire-inline-v380'))if(ownText(e).startsWith('очищенные кристаллы'))decorate(e,'refined');
 }else if(route==='chief-gear-calculator.html'){
  // All seven original material headings already have an actual game icon. Add missing icons to text-only tables.
  byText(root,'#needs th,#selectedNeeds th,#inventory th,.material-label:not(.material-title .material-label)');gearExchange(root);
 }else if(route==='bear-helper.html'){
  for(let [id,k] of [['inf','infantry'],['lan','lancer'],['mar','marksman']])label(root,id,k);
  byText(root,'#marches .troop small,#bearCompare th');
 }
}
function start(){
 let root=(route==='furnace-calculator.html'||route==='fire-furnace-calculator.html')?document.querySelector('#furnace-panel')?.shadowRoot:document;
 if(!root)return false;
 const st=document.createElement('style');st.textContent=css;st.id='sova-calculator-item-icons-style';(root===document?document.head:root).append(st);
 let pending=false;
 const update=()=>{pending=false;run(root)};
 update();
 // Only re-decorate newly rendered labels; no state reads or changes.
 const observer=new MutationObserver(records=>{if(pending)return;if(records.every(r=>[...r.addedNodes].every(n=>n.nodeType===1&&n.matches('img.sova-calc-item-icon,.sova-calc-item-caption'))&&r.removedNodes.length===0))return;pending=true;requestAnimationFrame(update)});
 observer.observe(root===document?(document.querySelector('main')||document.body):root,{childList:true,subtree:true});
 if(route==='chief-gear-calculator.html')root.querySelector('#recipe')?.addEventListener('change',()=>gearExchange(root));
 if(route==='essence-mithril-calculator.html')root.querySelector('#ecItems')?.addEventListener('change',e=>{if(e.target.matches('select[data-field=gear]'))requestAnimationFrame(update)});
 return true;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{if(!start())setTimeout(start,500)},{once:true});else if(!start())setTimeout(start,500);
})();
