/* Millionaire Mgla: standalone draft */
const MODES = {"newbie":{"name":"Новичок","icon":"❄","title":"Знаток Мглы","n":15,"picks":[5,5,5],"safe":[5,10],"hints":["half","call","swap","clue"],"ladder":[100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,250000,500000,1000000]},"experienced":{"name":"Опытный","icon":"⚔","title":"Магистр Мглы","n":20,"picks":[7,7,6],"safe":[5,10,15],"hints":["half","call","swap"],"ladder":[100,200,300,500,1000,2000,3000,5000,7500,10000,15000,20000,30000,50000,75000,100000,200000,350000,500000,1000000]},"whale":{"name":"Кит","icon":"♛","title":"Легенда Мглы","n":30,"picks":[8,8,8,5],"safe":[5,10,20,25],"hints":["half","swap"],"ladder":[100,200,300,400,500,750,1000,1500,2000,3000,4000,5000,7500,10000,15000,20000,25000,30000,40000,50000,65000,80000,100000,125000,150000,200000,300000,450000,650000,1000000]}};
function shuffled(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

function choose(pool,n,previous){return shuffled(pool).sort((a,b)=>Number(previous.includes(a.id))-Number(previous.includes(b.id))).slice(0,n)}

function makeRound(bank,mode,modes,previous=[],pastFinal=[]){const m=modes[mode];const out=m.picks.flatMap((n,t)=>choose(bank[mode].filter(q=>q.tier===t),n,previous));if(mode==="whale")out.push(...choose(bank.final,1,pastFinal));return out}

function boot(){
"use strict";
const bank=window.MG_BANK, $=id=>document.getElementById(id);
const fmt=n=>Number(n).toLocaleString("ru-RU");
const storeKey="sova58-millionaire-v1";
const defaults=()=>({records:[],history:{},finalHistory:{},nick:""});
let db=defaults(),storageOK=true;
try{const old=JSON.parse(localStorage.getItem(storeKey)||"null");if(old&&Array.isArray(old.records)){db={...db,...old};}}catch(e){storageOK=false}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(db))}catch(e){storageOK=false;$("storage").textContent="Браузер не позволяет сохранить прогресс. Результаты останутся до закрытия страницы."}}
const el=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a};
const hints={half:["50:50","Ледяное отсечение"],call:["☎","Звонок киту"],swap:["↻","Милость мадам Угу"],clue:["✦","Совина шпаргалка"]};
let s=null,filter="newbie";
const normalize=n=>"nick:"+n.trim().normalize("NFC").toLocaleLowerCase("ru");
function setRoyalNick(node,nick,kind){if(node.dataset.royalNick===nick&&node.dataset.royalRank===kind&&node._royalFrame)return;if(node._royalFrame?.dispose)node._royalFrame.dispose();node._royalFrame=null;delete node.dataset.frameDone;node.textContent=nick;node.className="nick "+kind;node.dataset.royalNick=nick;node.dataset.royalRank=kind}
function rank(n){const k=normalize(n),wins=Object.keys(MODES).filter(m=>db.records.some(r=>r.key===k&&r.mode===m&&r.won));if(wins.length===3)return ["chosen","♛","Избранник мадам Угу"];if(wins.includes("whale"))return ["gold","♛","Легенда Мглы"];if(wins.includes("experienced"))return ["silver","✦","Магистр Мглы"];if(wins.includes("newbie"))return ["ice","❄","Знаток Мглы"];return ["plain","","Без титула"]}
function show(which){for(const id of ["lobby","game","result"])$(id).hidden=id!==which;$(which).focus({preventScroll:true});window.scrollTo({top:0,behavior:"instant"})}
function say(t){$("owl-line").textContent=t}
function storageMsg(){if(!storageOK)$("storage").textContent="Хранилище недоступно: прогресс сохранится только в текущем сеансе."}
function recentFinal(nick){return db.finalHistory[normalize(nick)]||[]}
function seen(q){if(!s.history.includes(q.id))s.history.push(q.id);db.history[s.key+":"+s.mode]=s.history;if(q.id.startsWith("final-")){let f=recentFinal(s.nick);if(f.length>=bank.final.length)f=[];if(!f.includes(q.id))f=[...f,q.id];db.finalHistory[s.key]=f}save()}
function start(mode){const nick=$("nick").value.trim();if(!nick){$("nick").focus();$("nick-error").textContent="Введи игровой ник.";return}
if(nick.length>32){$("nick-error").textContent="Ник должен быть не длиннее 32 символов.";return}
$("nick-error").textContent="";db.nick=nick;const key=normalize(nick),m=MODES[mode];let past=recentFinal(nick);if(past.length>=bank.final.length)past=[];
const round=makeRound(bank,mode,MODES,db.history[key+":"+mode]||[],past);
s={mode,m,nick,key,round,history:[],i:0,used:new Set(),seen:new Set(round.map(q=>q.id)),selected:null,hidden:new Set(),locked:false,done:false,start:Date.now(),notice:""};
save();setRoyalNick($("game-player"),s.nick,rank(s.nick)[0]);show("game");say(mode==="whale"?"Кредитку убираем. Сегодня побеждают знания!":mode==="experienced"?"Давно играешь? Сейчас проверим, не зря ли.":"Ну что, птенчик, расправляй крылышки!");renderQuestion()}
function current(){return s.round[s.i]}
function actual(){return s.i===0?0:s.m.ladder[s.i-1]}
function guaranteed(){return s.m.safe.filter(i=>i<=s.i).reduce((a,i)=>s.m.ladder[i-1],0)}
function renderQuestion(){const q=current();seen(q);s.selected=null;s.hidden=new Set();s.locked=false;s.notice="";s.order=shuffled([0,1,2,3]);$("feedback").textContent="";$("next").hidden=true;$("confirm").hidden=false;$("confirm").disabled=true;$("cash").disabled=false;paint()}
function paint(){const q=current();$("step").textContent="Вопрос "+(s.i+1)+" из "+s.m.n+" · "+s.m.name;$("value").textContent=fmt(s.m.ladder[s.i])+" 💎";$("banked").textContent=fmt(actual())+" 💎";$("guarantee").textContent=fmt(guaranteed())+" 💎";$("question").textContent=q.q;$("progress").value=s.i;$("progress").max=s.m.n;
$("answers").replaceChildren();s.order.forEach((v,pos)=>{const b=el("button","answer");b.type="button";b.append(el("span","letter",["А","Б","В","Г"][pos]),el("span","answer-copy",q.options[v]));b.disabled=s.locked||s.hidden.has(v);b.setAttribute("aria-pressed",String(s.selected===v));if(s.hidden.has(v)){b.classList.add("removed");b.lastChild.textContent="—"}if(s.selected===v)b.classList.add("selected");if(s.locked&&v===0)b.classList.add("correct");if(s.locked&&s.selected===v&&v!==0)b.classList.add("wrong");b.onclick=()=>{if(s.locked||s.hidden.has(v))return;s.selected=v;$("confirm").disabled=false;paint();$("answers").children[pos].focus()};$("answers").append(b)});
$("hint-buttons").replaceChildren();for(const h of s.m.hints){const b=el("button","hint");b.type="button";b.dataset.hint=h;b.append(el("b","",hints[h][0]),el("span","",hints[h][1]));b.disabled=s.locked||s.used.has(h);b.onclick=()=>useHint(h);$("hint-buttons").append(b)}
$("hint-note").textContent=s.notice;$("confirm").disabled=s.locked||s.selected===null;renderLadder()}
function renderLadder(){const l=$("ladder");l.replaceChildren();l.start=s.m.n;let activeRow=null;for(let i=s.m.n-1;i>=0;i--){const active=i===s.i,passed=i<s.i,safe=s.m.safe.includes(i+1),final=i===s.m.n-1;const row=el("li","ladder-row"+(active?" active":"")+(passed?" passed":"")+(safe?" safe":"")+(final?" final":""));row.append(el("span","",String(i+1).padStart(2,"0")),el("span","",fmt(s.m.ladder[i])),el("span","",safe?"◆":final?"♛":passed?"✓":active?"›":""));row.setAttribute("aria-label","Ступень "+(i+1)+": "+fmt(s.m.ladder[i])+" виртуальных алмазов"+(safe?", несгораемая":"")+(passed?", пройдена":"")+(active?", текущая":""));if(active){row.setAttribute("aria-current","step");activeRow=row}l.append(row)}$("ladder-summary-status").textContent="Ступень "+(s.i+1)+"/"+s.m.n+" · "+fmt(s.m.ladder[s.i])+" 💎";if(activeRow&&typeof window.requestAnimationFrame==="function")window.requestAnimationFrame(()=>{if(!activeRow.isConnected||!$("ladder-details").open||l.scrollHeight<=l.clientHeight)return;const a=activeRow.getBoundingClientRect(),b=l.getBoundingClientRect();if(a.bottom>b.bottom)l.scrollTop+=a.bottom-b.bottom+4;else if(a.top<b.top)l.scrollTop-=b.top-a.top+4})}

function useHint(h){if(!s||s.locked||s.done||s.used.has(h)||!s.m.hints.includes(h))return;const q=current();
if(h==="half"){const wrong=shuffled([1,2,3]).slice(0,2);s.hidden=new Set(wrong);if(s.hidden.has(s.selected))s.selected=null;s.notice="Два неверных ответа заморожены."}
if(h==="call"){const available=s.order.filter(v=>!s.hidden.has(v));const wrong=available.filter(v=>v!==0);const v=Math.random()<.85||!wrong.length?0:shuffled(wrong)[0];s.notice="Виртуальный кит: «Я бы выбрал "+q.options[v]+". Но могу ошибаться!»"}
if(h==="clue"){s.notice="Мадам Угу: «"+(q.hint||"Внимательно сравни формулировки.")+"»"}
if(h==="swap"){const pool=q.id.startsWith("final-")?bank.final:bank[s.mode].filter(x=>x.tier===q.tier);const candidates=pool.filter(x=>!s.seen.has(x.id));if(!candidates.length){s.notice="Резерв этой сложности закончился. Подсказка не потрачена.";paint();return}const next=choose(candidates,1,q.id.startsWith("final-")?recentFinal(s.nick):[])[0];s.round[s.i]=next;s.seen.add(next.id);s.used.add(h);renderQuestion();s.notice="Мадам Угу заменила вопрос. Подсказки, уже использованные в игре, не восстановлены.";paint();return}
s.used.add(h);paint()}
function answer(){if(!s||s.done||s.locked||s.selected===null)return;s.locked=true;const ok=s.selected===0,q=current();$("confirm").hidden=true;$("cash").disabled=true;$("next").hidden=false;$("next").textContent=ok?(s.i+1===s.m.n?"Получить миллион":"Следующий вопрос"):"Посмотреть результат";$("feedback").textContent=(ok?"Верно! ":"Неверно. Правильный ответ: "+q.options[0]+". ")+(q.explain||"");$("feedback").className=ok?"feedback good":"feedback bad";say(ok?(s.m.safe.includes(s.i+1)?"Несгораемая сумма! Сова одобряет.":"Верно! Перья не только для красоты."):"Ой, птенчик. Гайды ждут тебя!");paint();$("next").focus()}
function finish(won,cash,correct,outcome=won?"win":"loss"){if(!s||s.done)return;s.done=true;const elapsed=Math.max(1,Math.round((Date.now()-s.start)/1000)),r={key:s.key,nick:s.nick,mode:s.mode,won,cash,correct,elapsed};
const firstModeWin=won&&!db.records.some(x=>x.key===s.key&&x.mode===s.mode&&x.won),previousRank=rank(s.nick)[0];
const old=db.records.find(x=>x.key===r.key&&x.mode===r.mode);if(!old||better(r,old)<0){db.records=db.records.filter(x=>!(x.key===r.key&&x.mode===r.mode));db.records.push(r)}save();const status=rank(s.nick),newChosen=won&&previousRank!=="chosen"&&status[0]==="chosen";
const medals=[];if(firstModeWin){const kinds={newbie:["ice","❄"],experienced:["silver","✦"],whale:["gold","♛"]};medals.push([...kinds[s.mode],s.m.title])}if(newChosen)medals.push(["chosen","♛","Избранник мадам Угу"]);
$("result-card").dataset.outcome=outcome;$("result-emblem").textContent=won?"♛":outcome==="cash"?"◆":"❄";$("result-kicker").textContent=won?"ТРИУМФ ЗНАНИЙ":outcome==="cash"?"ВЫИГРЫШ СОХРАНЁН":"ИСПЫТАНИЕ ЗАВЕРШЕНО";$("result-title").textContent=won?(newChosen?"Избранник мадам Угу!":"Миллион твой!"):outcome==="cash"?"Ты забрал выигрыш":"Не в этот раз, птенчик";
setRoyalNick($("result-player"),s.nick,status[0]);$("result-prize").textContent=fmt(cash)+" 💎";$("result-detail").textContent=s.m.name+" · Верных ответов: "+correct+" из "+s.m.n+" · Время: "+time(elapsed);$("result-rank").textContent=status[1]+" "+status[2];$("result-rank").className="nick "+status[0];$("result-rank").hidden=status[0]==="plain";
$("result-medals").replaceChildren();$("result-awards").hidden=!medals.length;for(const [kind,symbol,title] of medals){const medal=el("div","award-medal "+kind),mark=el("span","award-mark",symbol);mark.setAttribute("aria-hidden","true");medal.append(mark,el("strong","",title));$("result-medals").append(medal)}
const lines=won?(newChosen?["Три испытания позади. Сова официально вручает тебе корону знаний!"]:["Миллион! Сова официально впечатлена.","Так вот кто читал мои гайды до конца!","Поздравляю! Знания оказались дороже доната."]):outcome==="cash"?["Вовремя остановиться тоже надо уметь.","Алмазы забрал? Только не трать до СВС!"]:["Гайды бесплатные, птенчик. Заглядывай!","Даже совы иногда промахиваются. Возвращайся!","Не страшно. Знания копятся, как запасы к СВС."];
$("result-line").textContent=lines[Math.floor(Math.random()*lines.length)];filter=s.mode;renderRating();show("result")}
function better(a,b){return Number(b.won)-Number(a.won)||b.cash-a.cash||b.correct-a.correct||a.elapsed-b.elapsed}
function time(t){return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")}
function renderAchievements(){
const nick=$("nick").value.trim(),valid=nick.length>0&&nick.length<=32;
$("achievement-empty").hidden=valid;$("achievement-content").hidden=!valid;
$("achievement-medals").replaceChildren();$("achievement-records").replaceChildren();if(!valid)return;
const key=normalize(nick),records=db.records.filter(r=>r.key===key),wins=Object.keys(MODES).filter(mode=>records.some(r=>r.mode===mode&&r.won)),status=rank(nick);
setRoyalNick($("achievement-nick"),nick,status[0]);$("achievement-rank").textContent=status[2];
const awards=[["newbie","ice","❄",MODES.newbie.title,"Победа в режиме «Новичок»"],["experienced","silver","✦",MODES.experienced.title,"Победа в режиме «Опытный»"],["whale","gold","♛",MODES.whale.title,"Победа в режиме «Кит»"],["chosen","chosen","♛","Избранник мадам Угу","Победа во всех трёх режимах"]];
const count=wins.length+Number(wins.length===3);$("achievement-count").textContent="Получено медалей: "+count+" из 4 · Победы в режимах: "+wins.length+" из 3";$("achievement-progress").value=count;
for(const [mode,kind,symbol,title,condition] of awards){const earned=mode==="chosen"?wins.length===3:wins.includes(mode),card=el("div","achievement-medal "+kind+(earned?" earned":" locked")),mark=el("span","achievement-mark",symbol);mark.setAttribute("aria-hidden","true");card.append(mark,el("strong","",title),el("small","",condition),el("span","achievement-status",earned?"✓ Получено":"🔒 Не получено"));$("achievement-medals").append(card)}
for(const [mode,m] of Object.entries(MODES)){const r=records.filter(x=>x.mode===mode).sort(better)[0],card=el("div","achievement-record");card.append(el("b","",m.name),el("strong","",r?fmt(r.cash)+" 💎":"Нет результата"),el("small","",r?"Верных ответов: "+r.correct+" из "+m.n:"Ещё не пройден"),el("small","",r?"Время: "+time(r.elapsed)+(r.won?" · Победа":""):""));$("achievement-records").append(card)}
$("achievement-owl").textContent=count===4?"Все четыре медали! Даже сове нечего добавить.":wins.length===2?"Ещё одна победа, и корона знаний твоя!":wins.length===1?"Первая победа уже есть. Не останавливайся, птенчик!":"Пустая коллекция? Самое время заглянуть в мои гайды!";
}

function renderRating(){renderAchievements();const tabs=$("rating-tabs");tabs.replaceChildren();for(const [k,m] of Object.entries(MODES)){const b=el("button","tab"+(k===filter?" selected":"") ,m.name);b.type="button";b.setAttribute("aria-pressed",String(k===filter));b.onclick=()=>{filter=k;renderRating()};tabs.append(b)}
const list=$("rating-list");list.replaceChildren();const records=db.records.filter(r=>r.mode===filter).sort(better);if(!records.length){list.append(el("p","muted","Здесь появятся первые результаты на этом устройстве."));return}
records.forEach((r,i)=>{const status=rank(r.nick),row=el("div","rank-row"),person=el("div","rank-person"),name=el("span","nick "+status[0],(status[1]?status[1]+" ":"")+r.nick);setRoyalNick(name,r.nick,status[0]);person.append(name,el("small","muted",status[2]));row.append(el("b","rank-place",String(i+1)),person,el("div","rank-score",fmt(r.cash)+" 💎"),el("small","muted",r.correct+"/"+MODES[r.mode].n+" · "+time(r.elapsed)));list.append(row)})}
$("confirm").onclick=answer;$("next").onclick=()=>{if(!s||!s.locked||s.done)return;if(s.selected!==0){finish(false,guaranteed(),s.i);return}if(s.i+1===s.m.n){finish(true,1000000,s.m.n);return}s.i++;renderQuestion();$("question").focus()};$("cash").onclick=()=>{if(s&&!s.locked&&!s.done&&window.confirm("Забрать "+fmt(actual())+" виртуальных алмазов и закончить игру?"))finish(false,actual(),s.i,"cash")};
$("exit").onclick=()=>{if(s&&!s.done&&!window.confirm("Покинуть игру без сохранения текущего результата?"))return;s=null;show("lobby");renderRating()};
$("again").onclick=()=>{s=null;show("lobby");renderRating()};
$("replay").onclick=()=>{if(s)start(s.mode)};
$("nick").value=db.nick||"";$("nick").addEventListener("input",()=>{$("nick-error").textContent="";renderAchievements()});
$("view-achievements").onclick=()=>{if(s){$("nick").value=s.nick}s=null;show("lobby");renderAchievements();$("achievements").focus();$("achievements").scrollIntoView({block:"start",behavior:"instant"})};
for(const [k,m] of Object.entries(MODES)){$("start-"+k).onclick=()=>start(k)}
if(typeof window.matchMedia==="function"){const compact=window.matchMedia("(max-width: 850px)");const setLadderLayout=()=>{$("ladder-details").open=!compact.matches};setLadderLayout();if(compact.addEventListener)compact.addEventListener("change",setLadderLayout);else if(compact.addListener)compact.addListener(setLadderLayout);}
renderRating();storageMsg();
}
boot();
