(()=>{
 'use strict';
 const source=location.pathname.split('/').pop().replace(/\.html$/,'');
 const presets={
  'expert-calculator':['copy',{books:'Книги знаний',seals:'Именные печати',time:'Осталось учить',exp:'Опыт',svsDay:'День СВС',svsPoints:'Очки СВС',allianceDay:'День Сражения альянсов',alliancePoints:'Очки Сражения альянсов',shortageRows:'Не хватает'}],
  'pet-calculator':['results',{resourceTotals:'Расход',statTotals:'Характеристики',svsDay:'День СВС',svsScore:'Очки СВС',allianceDay:'День Сражения альянсов',allianceScore:'Очки Сражения альянсов'}],
  'bear-helper':['marches',{used:'Войск в маршах',all:'Всего',scheme:'Схема',leftover:'Осталось',marches:'Марши'}],
  'svs-kopilka':['planPanel',{'days [aria-pressed=true]':'День СВС',results:'План'}],
  'alliance-battle-calculator':['copy',{stage:'Этап',total:'Очки за день',planned:'Запланировано',remaining:'До цели',week:'За 6 дней',weekly:'План'}],
  'chief-gear-calculator':['chiefCopyPlan',{totalPoints:'Очки СВС',planned:'Предметов в плане',power:'Прирост мощи',gearPoints:'СВС · снаряжение',charmPoints:'СВС · талисманы',needs:'Расход'}],
  'essence-mithril-calculator':['ecCopy',{ecNeedEssence:'Камни эссенции',ecLeftEssence:'Эссенция',ecNeedMithril:'Мифрил',ecLeftMithril:'Мифрил',ecNeedMythic:'Мифическое снаряжение',ecLeftMythic:'Снаряжение',ecXpTotalNeed:'Опыт'}],
  'furnace-calculator':['furnaceCopy',{calcFrom:'От',calcTo:'До',totalMeat:'Мясо',totalWood:'Древесина',totalCoal:'Уголь',totalIron:'Железо'}],
  'fire-furnace-calculator':['furnaceCopy',{fireFrom:'От',fireTo:'До',fMeat:'Мясо',fWood:'Древесина',fCoal:'Уголь',fIron:'Железо',fCrystal:'Кристаллы огня',fRefined:'Очищенные кристаллы'}]
 };
 if(!Object.hasOwn(presets,source))return;
 const [anchor,fields]=presets[source];
 function attach(){
  const root=document.getElementById('furnace-panel')?.shadowRoot||document;
  const target=root.getElementById(anchor);
  if(!target||root.getElementById('save-portal-result'))return;
  const save=document.createElement('button');
  save.type='button';save.id='save-portal-result';save.textContent='Сохранить в кабинет';
  save.style.cssText='display:block;position:relative;max-width:100%;width:fit-content;white-space:normal;min-height:44px;background:#124964;color:#fff;border:1px solid #65cbe8;border-radius:12px;padding:10px 15px;margin:12px 0;font:650 14px/1.35 system-ui;cursor:pointer;box-sizing:border-box';
  if(target.tagName==='BUTTON')target.parentElement.after(save);
  else if(anchor==='marches')target.before(save);
  else target.append(save);
  save.onclick=()=>{
   const lines=[];
   for(const [id,label] of Object.entries(fields)){
    const node=root.querySelector('#'+id);
    if(!node)continue;
    const value=(node.selectedOptions?.[0]?.textContent||node.innerText||node.textContent||'').trim().replace(/[ \t]+/g,' ').replace(/\n+/g,' · ');
    if(value)lines.push(label+' — '+value);
   }
   if(!lines.length){alert('Сначала сделайте расчёт.');return}
   const text=lines.join('\n');
   try{
    sessionStorage.setItem('sova-calc-draft-v1',JSON.stringify({source,note:text.length>3500?text.slice(0,3460)+'… (сокращено)':text}));
    location.assign('portal-profile.html#calc');
   }catch{alert('Для переноса расчёта разрешите хранение данных в этой вкладке.')}
  };
 }
 attach();
 window.addEventListener('load',attach,{once:true});
})();
