(()=>{
'use strict';
const sources={"expert-calculator": "Эксперты", "pet-calculator": "Питомцы", "bear-helper": "Медведь", "svs-kopilka": "Совина копилка", "alliance-battle-calculator": "Сражение альянсов", "furnace-calculator": "Топка", "fire-furnace-calculator": "Огненная топка", "chief-gear-calculator": "Снаряжение губернатора", "essence-mithril-calculator": "Эссенция и мифрил"};
const materials={"fire": ["Кристалл огня", 2000, 1, "125"], "build": ["Ускорение строительства, мин", 30, 1, "125"], "research": ["Ускорение исследований, мин", 30, 1, "125"], "training": ["Ускорение тренировок, мин", 30, 1, "125"], "expert": ["Ускорение изучения навыков экспертов, мин", 30, 1, "1235"], "wheel": ["Вращения колеса", 8000, 1, "23"], "rare_frag": ["Редкие фрагменты героя", 350, 1, "23"], "great_frag": ["Великие фрагменты героя", 1220, 1, "23"], "mythic_frag": ["Мифические фрагменты героя", 3040, 1, "23"], "gather_meat": ["Сбор мяса", 2, 1000, "2"], "gather_wood": ["Сбор древесины", 2, 1000, "2"], "gather_coal": ["Сбор угля", 2, 200, "2"], "gather_iron": ["Сбор железа", 2, 50, "2"], "expert_seal": ["Печати эксперта, кроме обычных", 6000, 1, "23"], "knowledge": ["Книга знаний", 60, 1, "23"], "advanced_wild": ["Продвинутая дикая метка", 15000, 1, "35"], "wild": ["Обычная дикая метка", 1150, 1, "35"], "essence": ["Камни эссенции", 4000, 1, "45"], "widget": ["Детали эксклюзивного снаряжения", 8000, 1, "45"], "mythril": ["Мифрил", 144000, 1, "45"]};
const $=id=>document.getElementById(id);
const fmt=n=>Number(n).toLocaleString('ru-RU');
const draftKey='sova-calc-draft-v1';
const events=['Медведь','Безумная Джо','Маяк','Литейная','СВС','Чемпионат альянса','Лабиринт'];
const sections={player:'Мой игровой профиль',stock:'Мой склад',calc:'Мои расчёты',squad:'Мои отряды',calendar:'Личный календарь'};
const hints={
 player:'Заполните нужные поля вручную. Эти сведения видны только вам.',
 stock:'Введите запасы и выберите день подготовки. Склад не списывает материалы автоматически.',
 calc:'Откройте калькулятор и нажмите «Сохранить в кабинет». Сохраняется текст итогов на момент расчёта.',
 squad:'Укажите героев по порядку. Доли войск в сумме должны давать 100%.',
 calendar:'Для каждой ловушки укажите время своего альянса. Для новых событий по умолчанию выбран часовой пояс устройства. Сохраните событие в календарь телефона для напоминания за 15 минут.'
};
function el(tag,txt='',cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e;
}
function btn(label,fn,cls=''){
 const b=el('button',label,cls);b.type='button';b.onclick=fn;return b;
}
function link(txt,url){const a=el('a',txt);a.href=url;return a}
function field(box,key,label,type='text',opts={}){
 const wrap=el('label',label),input=el(type==='textarea'||type==='select'?type:'input');
 if(input.tagName==='INPUT') input.type=type;
 if(type==='text')input.maxLength=45;
 if(type==='number')Object.assign(input,{min:0,max:1000000000000,step:1,inputMode:'numeric'});
 Object.assign(input,{name:key,...opts});
 wrap.append(input);box.append(wrap);return input;
}
function options(input,entries){
 for(const [key,name] of Object.entries(entries))input.add(new Option(name,key));
}
function timeOf(d){return Date.parse(d.date+'Z')-Number(d.zone)*60000}
function countdown(t){
 const mins=Math.ceil((t-Date.now())/60000);
 if(mins<=0)return 'Время начала прошло';
 return 'До начала '+(mins>=1440?Math.floor(mins/1440)+' дн. ':'')+(mins>=60?Math.floor(mins%1440/60)+' ч ':'')+mins%60+' мин';
}
function exportEvent(row){
 const d=row.payload,t=timeOf(d);
 const utc=v=>new Date(v).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const title=String(d.title).replace(/[\r\n]/g,' ').replace(/[\\,;]/g,'\\$&');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SOVA58//Calendar//RU','BEGIN:VEVENT','UID:'+row.id+'@sova58','DTSTAMP:'+utc(Date.now()),'DTSTART:'+utc(t),'SUMMARY:'+title,'BEGIN:VALARM','TRIGGER:-PT15M','ACTION:DISPLAY','DESCRIPTION:Событие SOVA58','END:VALARM','END:VEVENT','END:VCALENDAR',''];
 const url=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}));
 const a=link('',url);a.download='SOVA58.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function draft(){
 try{
  const d=JSON.parse(sessionStorage.getItem(draftKey));
  if(d&&Object.hasOwn(sources,d.source)&&typeof d.note==='string'&&d.note.length<=3500)return d;
 }catch{}
}
window.startPlanner=async(db,uid)=>{
 let alive=true, timer, rows=[], locked=false;
 const views={};
 window.stopPlanner=()=>{alive=false;clearInterval(timer);for(const k in sections)$(k).replaceChildren();$('plan-preview').replaceChildren();$('player-line').textContent=''};
 const data=k=>rows.filter(r=>r.kind===k);
 const query=()=>db.from('portal_plans');
 function preview(){
  const p=$('plan-preview'),user=data('player')[0]?.payload||{};
  const info=[user.state&&'Гос. '+user.state,user.tag&&'['+user.tag+']',user.level&&'Топка '+user.level,user.fc&&'ОК '+user.fc,user.power&&'Мощь '+fmt(user.power)].filter(Boolean);
  $('player-line').textContent=info.join(' · ')||'Здесь ваши цели, история и избранное.';
  const next=data('calendar').filter(r=>timeOf(r.payload)>Date.now()).sort((a,b)=>timeOf(a.payload)-timeOf(b.payload))[0];
  p.replaceChildren(link(info.length?info.join(' · '):'Заполнить игровой профиль →','#player'));
  if(user.status)p.append(el('span',user.status));
  if(next)p.append(link(next.payload.title+' · '+countdown(timeOf(next.payload)),'#calendar'));
  p.hidden=false;
  for(const node of document.querySelectorAll('[data-countdown]'))node.textContent=countdown(+node.dataset.countdown);
 }
 async function write(k,row,payload){
  if(locked||!alive)return;
  locked=true;
  const v=views[k];v.msg.textContent='Сохраняем…';
  v.root.setAttribute('inert','');
  try{
   let q;
   if(row){
    q=payload?query().update({payload,revision:crypto.randomUUID()}):query().delete();
    q=q.eq('user_id',uid).eq('kind',k).eq('id',row.id).eq('revision',row.revision);
   }else q=query().insert({user_id:uid,kind:k,payload});
   const res=await q.select().single();
   if(!alive)return;
   if(res.error||!res.data)throw Error();
   rows=rows.filter(r=>r.id!==row?.id);
   if(payload)rows.unshift(res.data);
   if(k==='calc'&&!row)try{sessionStorage.removeItem(draftKey)}catch{}
   render(k);preview();
   views[k].msg.textContent=payload?'Сохранено в кабинете.':'Запись удалена.';
   views[k].msg.scrollIntoView({block:'nearest'});
  }catch{v.msg.textContent='Изменения не сохранены. Проверьте связь. Если запись менялась на другом устройстве, обновите страницу.';v.msg.scrollIntoView({block:'nearest'})}
  finally{locked=false;v.root.removeAttribute('inert')}
 }
 function editor(k,row,values={}){
  const v=views[k],d=row?.payload||values,form=el('form'),grid=el('div','','plan-grid');
  v.edit.replaceChildren(form);v.msg.textContent='';
  form.append(grid);
  const input=(key,label,type,opts)=>field(grid,key,label,type,opts);
  const get=key=>form.elements.namedItem(key);
  const note=()=>input('note','Заметка','textarea',{rows:3,maxLength:500});
  if(k==='player'){
   input('state','Государство','number',{min:1,max:999999});
   input('tag','Тег альянса','text',{maxLength:10,placeholder:'VgB'});
   input('level','Уровень топки','number',{min:1,max:30});
   input('fc','Уровень Огненного кристалла','number',{max:99});
   input('power','Мощь','number');
   input('status','Статус','text',{maxLength:90,placeholder:'Коплю на СВС'});
  }
  if(k==='stock'){
   const day=input('day','День подготовки','select');
   options(day,{all:'Все дни · без повторов',1:'1-й день',2:'2-й день',3:'3-й день',4:'4-й день',5:'5-й день'});
   day.value='all';
   input('goal','Цель в очках','number',{placeholder:'Необязательно'});
   const total=el('output','','plan-total');grid.append(total);
   const stockBox=el('details','','stock-box'),stockGrid=el('div','','plan-grid');
   stockBox.append(el('summary','Ресурсы в городе'),stockGrid);grid.append(stockBox);
   for(const [id,title] of Object.entries({meat:'Мясо',wood:'Древесина',coal:'Уголь',iron:'Железо'}))field(stockGrid,id,title,'number',{placeholder:'0'});
   const scores={},groups=[];
   for(const [caption,ids] of [
    ['Строительство и ускорения',['fire','build','research','training','expert']],
    ['Колесо и герои',['wheel','rare_frag','great_frag','mythic_frag']],
    ['Эксперты и питомцы',['expert_seal','knowledge','advanced_wild','wild']],
    ['Снаряжение героев',['essence','widget','mythril']],
    ['План сбора на 2-й день',['gather_meat','gather_wood','gather_coal','gather_iron']]
   ]){
    const box=el('div','','plan-grid stock-group');groups.push(box);
    box.append(el('h3',caption));grid.append(box);
    if(ids.includes('gather_meat'))box.append(el('p','Указывайте только новый сбор. Запасы в городе очков не дают.'));
    for(const id of ids){
     const f=field(box,id,materials[id][0],'number',{placeholder:'0'});
     scores[id]=el('small');f.parentElement.append(scores[id]);
    }
   }
   function tally(){
    let sum=0;
    for(const [id,[,rate,step,days]] of Object.entries(materials)){
     const f=get(id),ok=day.value==='all'||days.includes(day.value);
     const points=ok&&f.validity.valid?Math.floor(Number(f.value)/step)*rate:0;
     f.parentElement.hidden=!ok&&f.validity.valid;
     scores[id].textContent=fmt(rate)+' за '+fmt(step)+' · '+fmt(points)+' очк.';
     sum+=points;
    }
    for(const box of groups)box.hidden=!box.querySelector('label:not([hidden])');
    const goal=Number(get('goal').value);
    total.textContent='Потенциал · '+fmt(sum)+' очк.'+(goal>0?'  ·  Осталось '+fmt(Math.max(0,goal-sum)):'');
   }
   form.oninput=tally;
   grid.append(el('p','Оценка по «Совиной копилке» без бонусов. Один предмет учитывается один раз за все дни. Сверьте задания своего государства.'));
  }
  if(k==='squad'||k==='calendar'){
   const title=input('title','Событие','text',{required:true,placeholder:'Выберите или введите своё'});
   const list=el('datalist');list.id=k+'-events';
   events.forEach(name=>list.append(new Option(name,name)));title.setAttribute('list',list.id);grid.append(list);
  }
  if(k==='squad'){
   input('name','Название отряда','text',{placeholder:'Например, рейд № 1'});
   for(let i=1;i<=3;i++)input('hero'+i,i+'-й герой','text',{placeholder:'Без героя'});
   const ratios=el('div','','plan-row');grid.append(ratios);
   ['Пехота','Копейщики','Стрелки'].forEach((label,i)=>field(ratios,'r'+i,label+', %','number',{max:100,required:true,value:[60,20,20][i]}));
   note();
  }
  if(k==='calendar'){
   input('date','Дата и время','datetime-local',{required:true,min:'2020-01-01T00:00',max:'2099-12-31T23:59'});
   const zone=input('zone','Часовой пояс','select');
   for(let i=-720;i<=840;i+=15){
    const val=Math.abs(i);
    zone.add(new Option('UTC'+(i<0?'−':'+')+Math.floor(val/60)+':'+String(val%60).padStart(2,'0')+(i===180?' · МСК':''),i));
   }
   zone.value=String(-new Date().getTimezoneOffset());
   if(!row){
    const date=get('date');
    let manual=false;
    zone.onchange=()=>{manual=true};
    date.onchange=()=>{if(!manual&&date.value)zone.value=String(-new Date(date.value).getTimezoneOffset())};
   }
   note();
  }
  if(k==='calc'){
   input('title','Название расчёта','text',{required:true,maxLength:90});
   input('note','Итоги расчёта','textarea',{required:true,maxLength:3500,rows:8});
  }
  for(const f of form.elements)if(f.name&&Object.hasOwn(d,f.name))f.value=d[f.name];
  form.oninput?.();
  const bar=el('div','','plan-actions'),save=el('button','Сохранить','plan-save');save.type='submit';bar.append(save);
  if(!['player','stock'].includes(k))bar.append(btn('Отмена',()=>{
   if(k==='calc'&&!row)try{sessionStorage.removeItem(draftKey)}catch{}
   v.edit.replaceChildren();v.msg.textContent='';
  }));
  if(row&&['player','stock'].includes(k))bar.append(remove(k,row));
  form.append(bar);
  form.onsubmit=e=>{
   e.preventDefault();
   const values=Object.fromEntries([...new FormData(form)].map(([key,val])=>[key,val.trim()]));
   if(k==='calc')values.source=d.source;
   if(('title'in values&&!values.title)||(k==='calc'&&!values.note)){v.msg.textContent='Заполните название и обязательные поля.'}
   else if(k==='squad'&&Number(values.r0)+Number(values.r1)+Number(values.r2)!==100){v.msg.textContent='Проверьте состав войск. В сумме должно быть 100%.'}
   else return write(k,row,values);
   v.msg.scrollIntoView({block:'nearest'});
  };
 }
 function remove(k,r){
  return btn('Удалить',()=>{if(confirm('Удалить из кабинета «'+(r.payload.title||sections[k])+'»?'))write(k,r,null)});
 }
 function render(k){
  const root=$(k),edit=el('div'),msg=el('p','','plan-message'),tools=el('div','','plan-actions');
  views[k]={root,edit,msg};msg.setAttribute('role','status');
  root.replaceChildren(el('h2',sections[k]),el('p',hints[k]),tools,msg,edit);
  if(['player','stock'].includes(k))return editor(k,data(k)[0]);
  const records=data(k);
  if(k==='calc'){
   tools.append(link('Все калькуляторы →','calculators.html'));
   const pending=draft();
   if(pending)editor(k,null,{...pending,title:sources[pending.source]});
  }else{
   tools.append(btn(k==='calendar'?'+ Событие':'+ Отряд',()=>editor(k),'plan-save'));
   if(k==='calendar'){
    tools.append(btn('+ Ловушка медведя',()=>editor(k,null,{title:'Медведь'})));
    records.sort((a,b)=>{
     const x=timeOf(a.payload),y=timeOf(b.payload),now=Date.now();
     return (x<now)-(y<now)||(x<now?y-x:x-y);
    });
   }
  }
  if(!records.length)root.append(el('p','Сохранённых записей пока нет.'));
  const cards=el('div','','plan-cards');root.append(cards);
  for(const r of records){
   const d=r.payload,c=el('article'),bar=el('div','','plan-actions');
   c.append(el('h3',[d.title,d.name].filter(Boolean).join(' · ')));
   if(k==='squad')c.append(el('strong',[1,2,3].map(i=>d['hero'+i]||'Без героя').join(' → ')),el('p','Пехота '+d.r0+'% · Копейщики '+d.r1+'% · Стрелки '+d.r2+'%'));
   if(k==='calendar'&&Number.isFinite(timeOf(d))){
    const t=timeOf(d),timerText=el('strong',countdown(t));timerText.dataset.countdown=t;
    c.append(timerText,el('p',new Date(t).toLocaleString('ru-RU',{dateStyle:'medium',timeStyle:'short'})+' · на устройстве'),el('small',d.date.replace('T',' ')+' · '+(d.zone==='180'?'МСК':'UTC'+(+d.zone>=0?'+':'')+(+d.zone/60))));
    bar.append(btn('В календарь (.ics)',()=>exportEvent(r)));
   }
   if(k==='calc'){
    c.append(el('small',new Date(r.created_at).toLocaleString('ru-RU')));
    if(Object.hasOwn(sources,d.source))bar.append(link('К калькулятору',d.source+'.html'));
   }
   if(d.note)c.append(el('p',d.note,'plan-note'));
   bar.append(btn('Изменить',()=>{editor(k,r);edit.scrollIntoView({block:'start'})}),remove(k,r));c.append(bar);cards.append(c);
  }
 }
 async function load(){
  for(const k in sections)$(k).replaceChildren(el('p','Загружаем записи…'));
  try{
   const result=await query().select('*').eq('user_id',uid).order('created_at',{ascending:false});
   if(!alive)return;
   if(result.error)throw result.error;
   rows=result.data;
   for(const k in sections)render(k);
   preview();timer=setInterval(preview,30000);
   if(draft())location.hash='calc';
  }catch{
   if(alive)for(const k in sections)$(k).replaceChildren(el('p','Не удалось загрузить записи.'),btn('Повторить',load));
  }
 }
 await load();
};
})();
