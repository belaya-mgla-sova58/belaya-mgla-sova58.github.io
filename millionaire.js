/* Millionaire Mgla: standalone draft */
const MODES = {"newbie":{"name":"Новичок","icon":"❄","title":"Знаток Мглы","n":15,"picks":[5,5,5],"safe":[5,10],"hints":["half","call","swap","clue"],"ladder":[100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,250000,500000,1000000]},"experienced":{"name":"Опытный","icon":"⚔","title":"Магистр Мглы","n":20,"picks":[7,7,6],"safe":[5,10,15],"hints":["half","call","swap"],"ladder":[100,200,300,500,1000,2000,3000,5000,7500,10000,15000,20000,30000,50000,75000,100000,200000,350000,500000,1000000]},"whale":{"name":"Кит","icon":"♛","title":"Легенда Мглы","n":30,"picks":[8,8,8,5],"safe":[5,10,20,25],"hints":["half","swap"],"ladder":[100,200,300,400,500,750,1000,1500,2000,3000,4000,5000,7500,10000,15000,20000,25000,30000,40000,50000,65000,80000,100000,125000,150000,200000,300000,450000,650000,1000000]}};

const OWL_LINES = {
  "startNewbie": [
    "Ну что, птенчик, расправляй крылышки!",
    "Начнём с простого. Даже Топку пока не трогаем.",
    "Добро пожаловать! Перья на месте, знания проверим.",
    "Миллион начинается с первого ответа, а не с первого доната.",
    "Устраивайся поудобнее. Сегодня греемся знаниями."
  ],
  "startExperienced": [
    "Давно играешь? Сейчас проверим, не зря ли.",
    "Звания не выдаются за красивый ник. Начинаем!",
    "Опыт есть? Отлично. Теперь покажи, где он хранится.",
    "Гайды прочитаны, полагаю? Сова записала.",
    "Двадцать вопросов. Даже к СВС готовятся не так основательно."
  ],
  "startWhale": [
    "Кредитку убираем. Сегодня побеждают знания!",
    "Кит в совином дворце. Вот это поворот!",
    "Тридцать вопросов. Мощь аккаунта оставляем за дверью.",
    "Ни одного сундука с правильными ответами в магазине. Какая досада!",
    "Сегодня измеряем не мощь, а эрудицию. Поехали!"
  ],
  "correct": [
    "Верно! Перья не только для красоты.",
    "Засчитано. Сова довольно щурится.",
    "Вот это уже разговор!",
    "Хорошо идёшь. Даже мой калькулятор доволен.",
    "Один вопрос замёрз навеки. Следующий!",
    "Похоже, кто-то всё-таки открывал гайды.",
    "Знания на месте. Продолжаем полёт.",
    "Правильно! Запишем в совиные летописи."
  ],
  "wrong": [
    "Ой, птенчик. Гайды ждут тебя!",
    "Ответ улетел в сугроб. Бывает.",
    "Сова видела варианты. Сова надеялась.",
    "Вот и повод открыть ещё один гайд.",
    "Миллион пока остался в ледяном дворце.",
    "Не беда. Разберём ошибку и вернёмся сильнее.",
    "Угу слегка приподняла бровь. Продолжаем учиться."
  ],
  "safe": [
    "Несгораемая сумма! Сова одобряет.",
    "Запас защищён. Почти как ресурсы на складе.",
    "Вот теперь есть что сохранять!",
    "Контрольная точка пройдена. Крылья выше!",
    "Накопления в безопасности. Сова довольна."
  ],
  "half": [
    "Половину работы я за тебя сделала.",
    "Два варианта ушли зимовать. Остались два.",
    "Лишние ответы заморожены. Дальше сам!",
    "Ледяное отсечение сработало. Выбирай с умом.",
    "Угу взмахнула крылом. Половина вариантов исчезла."
  ],
  "call": [
    "Сейчас узнаем, что у кита в голове, кроме доната.",
    "Кит на связи. Но гарантий не выдаёт.",
    "Слушай совет, а решай самостоятельно.",
    "Даже самый большой кит иногда ошибается.",
    "Вызвали подкрепление. Ответ всё равно за тобой."
  ],
  "swap": [
    "Ладно, сделаем вид, что этого вопроса не было.",
    "Милость оказана. Не привыкай!",
    "Сова достала запасной свиток.",
    "Новый вопрос, старые правила.",
    "Один вопрос в сугроб, другой на его место."
  ],
  "swapUnavailable": [
    "Запасной свиток закончился. Милость остаётся при тебе.",
    "Резерв пуст, но подсказку я не забираю.",
    "На этой ступени больше нет замены. Попробуем разобраться."
  ],
  "clue": [
    "Даю намёк, не готовый ответ. Сова всё видит.",
    "Открываю край шпаргалки. Только край!",
    "Лови совиный намёк. Остальное за тобой.",
    "Немного мудрости из-под крыла.",
    "Сова подсказывает, но выбор не делает."
  ],
  "think": [
    "Ты там думаешь или Топку улучшаешь?",
    "Не спеши. Даже сова иногда обдумывает ответ.",
    "Мороз не торопит. Времени на размышление хватает.",
    "Внимательно читай: мелкие слова порой решают всё.",
    "Угу молча ждёт. Почти молча."
  ],
  "halfway": [
    "Половина пути позади. Дворец уже ближе.",
    "Неплохо! Крылья ещё не устали?",
    "Экватор пройден. Теперь самое интересное.",
    "Половина испытания за спиной. Не теряй нить."
  ],
  "final": [
    "Даже я притихла. Думай!",
    "Вот он, миллионный вопрос. Без суеты.",
    "Последняя ступень. Сова не подсказывает взглядом.",
    "Один ответ отделяет тебя от миллиона.",
    "Дворец замер. Решение за тобой."
  ],
  "win": [
    "Миллион! Сова официально впечатлена.",
    "Так вот кто читал мои гайды до конца!",
    "Поздравляю! Знания оказались дороже доната.",
    "В совиных летописях стало на одного миллионера больше.",
    "Королевский результат! Перья торжественно распушены.",
    "Вот это полёт! Миллион заслужен."
  ],
  "chosen": [
    "Три испытания позади. Сова вручает корону знаний!",
    "Все три режима покорены. Ты Избранник мадам Угу!",
    "Четыре медали. Теперь даже сова снимает шляпу.",
    "Вот он, полный комплект знаний. Корона твоя!"
  ],
  "cash": [
    "Вовремя остановиться тоже надо уметь.",
    "Алмазы забрал? Только не трать до СВС!",
    "Сохранил выигрыш. Разумная тактика.",
    "Решение принято. Сова уважает осторожность.",
    "Унёс добычу из дворца. Возвращайся за остальным."
  ],
  "loss": [
    "Гайды бесплатные, птенчик. Заглядывай!",
    "Даже совы иногда промахиваются. Возвращайся!",
    "Знания копятся, как запасы к СВС.",
    "Сегодня не миллион, зато новый опыт.",
    "Сугробы преодолеваются. Попробуем снова?"
  ],
  "reviewWrong": [
    "Вот для кого я гайды пишу? Загляни туда, птенчик!",
    "Ошибку нашли. Теперь превращаем её в знание.",
    "Один гайд сегодня явно ждёт твоего визита.",
    "Мадам Угу открыла нужную страницу. Осталось прочитать."
  ],
  "reviewGood": [
    "Ни одного промаха! Можешь освежить знания в моих гайдах.",
    "Без ошибок. Сова одобрительно кивает.",
    "Точные ответы! Сохраняй этот уровень."
  ],
  "reviewEmpty": [
    "Сова пока не успела проверить твои знания. Возвращайся!",
    "Ни одного ответа. Свиток ещё чист.",
    "Испытание ждёт, когда ты будешь готов."
  ],
  "achievement0": [
    "Пустая коллекция? Самое время заглянуть в мои гайды!",
    "Место для медалей уже приготовлено.",
    "Корона пока на полке. Начни с первого испытания."
  ],
  "achievement1": [
    "Первая победа уже есть. Не останавливайся, птенчик!",
    "Одна медаль блестит. Две ещё ждут.",
    "Начало коллекции положено. Угу довольна."
  ],
  "achievement2": [
    "Ещё одна победа, и корона знаний твоя!",
    "Два режима покорены. Остался последний.",
    "Корона уже выглядывает из-за сугроба."
  ],
  "achievement4": [
    "Все четыре медали! Даже сове нечего добавить.",
    "Полная коллекция. Сова официально гордится тобой.",
    "Корона на месте. Дворец встречает своего Избранника."
  ]
};
function createOwlPicker(random=Math.random){const bags=new Map(),lastByKind=new Map();let lastLine="";return function pick(kind){const pool=OWL_LINES[kind];if(!pool||!pool.length)throw Error("Unknown owl situation: "+kind);let bag=bags.get(kind);if(!bag||!bag.length){bag=[...pool];for(let i=bag.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}bags.set(kind,bag)}let idx=bag.findIndex(x=>x!==lastLine&&x!==lastByKind.get(kind));if(idx<0)idx=0;const line=bag.splice(idx,1)[0];lastByKind.set(kind,line);lastLine=line;return line;}}

function boot(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>Number(n).toLocaleString("ru-RU");
let db={records:[],nick:""},storageOK=true,profileReady=false,starting=false,captchaToken="",captchaWidget=null;
function save(){} // Server owns all authoritative records.
async function syncProfile(){const p=await MGGame.profile();if(!Array.isArray(p.records))throw Error("Профиль недоступен.");db.nick=typeof p.nick==="string"?p.nick:"";db.records=p.records.filter(r=>Object.hasOwn(MODES,r.mode)).map(r=>({...r,nick:db.nick,key:normalize(db.nick)}));profileReady=true;renderRating();return p}
function accessButtons(){for(const mode of Object.keys(MODES))$("start-"+mode).disabled=!profileReady||starting;$("replay").disabled=!profileReady||starting}
function pilotReady(){ $("game-invite-wrap").hidden=true;$("game-invite").value="";$("game-signin").hidden=true;$("game-captcha").hidden=true;$("game-access-status").textContent="Тестовый доступ подтверждён. Пробные рекорды не входят в общий рейтинг.";$("nick").value=db.nick||"";accessButtons();renderAchievements() }
function inviteValid(){return /^[0-9a-f]{32}$/.test($("game-invite").value.trim().toLowerCase())}
function updateSignin(){ $("game-signin").disabled=starting||!inviteValid()||(!MGGame.hasSession()&&!captchaToken) }
async function initAccess(){accessButtons();if(!window.MGGame?.enabled()){$("game-access-status").textContent="Рейтинговая игра закрыта до завершения проверки.";return}
if(MGGame.hasSession()){try{await syncProfile();pilotReady();return}catch{}}
$("game-invite-wrap").hidden=false;$("game-signin").hidden=false;$("game-access-status").textContent="Введи одноразовый код приглашения. Тестовые результаты не публикуются.";updateSignin();
if(MGGame.hasSession())return;
try{await new Promise((resolve,reject)=>{if(window.turnstile)return resolve();const script=document.createElement("script"),timer=setTimeout(()=>reject(Error("captcha timeout")),20000);script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";script.onload=()=>{clearTimeout(timer);resolve()};script.onerror=()=>{clearTimeout(timer);reject(Error("captcha unavailable"))};document.head.append(script)});
if(captchaWidget===null)captchaWidget=window.turnstile.render("#game-captcha",{sitekey:window.MG_RATING_CONFIG.turnstileSiteKey,theme:"dark",size:window.innerWidth<420?"compact":"flexible",callback:t=>{captchaToken=t;updateSignin()},"expired-callback":()=>{captchaToken="";updateSignin()},"error-callback":()=>{$("game-access-status").textContent="Не удалось пройти проверку Cloudflare.";captchaToken="";updateSignin()}});else window.turnstile.reset(captchaWidget)
}catch{$("game-access-status").textContent="Не загрузилась проверка Cloudflare. Обнови страницу."}}
$("game-invite").addEventListener("input",updateSignin);
$("game-signin").onclick=async()=>{if(starting||!inviteValid()||(!MGGame.hasSession()&&!captchaToken))return;starting=true;updateSignin();try{if(!MGGame.hasSession()){await MGGame.signIn(captchaToken);captchaToken=""}await MGGame.redeem($("game-invite").value.trim().toLowerCase());await syncProfile();pilotReady()}catch{$("game-access-status").textContent="Не удалось подтвердить приглашение. Проверь код и соединение. Если код уже использован, продолжай в исходном браузере.";captchaToken="";if(!MGGame.hasSession()){if(captchaWidget!==null)window.turnstile.reset(captchaWidget);else initAccess()}}finally{starting=false;updateSignin();accessButtons()}};
const el=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a};
const hints={half:["50:50","Ледяное отсечение"],call:["☎","Звонок киту"],swap:["↻","Милость мадам Угу"],clue:["✦","Совина шпаргалка"]};
let s=null,filter="newbie";const pickOwl=createOwlPicker();let owlTimer=null;
const normalize=n=>"nick:"+n.trim().normalize("NFC").toLocaleLowerCase("ru");
function setRoyalNick(node,nick,kind){if(node.dataset.royalNick===nick&&node.dataset.royalRank===kind&&node._royalFrame)return;if(node._royalFrame?.dispose)node._royalFrame.dispose();node._royalFrame=null;delete node.dataset.frameDone;node.textContent=nick;node.className="nick "+kind;node.dataset.royalNick=nick;node.dataset.royalRank=kind}
function rank(n){const wins=Object.keys(MODES).filter(m=>db.records.some(r=>r.mode===m&&r.won));if(wins.length===3)return ["chosen","♛","Избранник мадам Угу"];if(wins.includes("whale"))return ["gold","♛","Легенда Мглы"];if(wins.includes("experienced"))return ["silver","✦","Магистр Мглы"];if(wins.includes("newbie"))return ["ice","❄","Знаток Мглы"];return ["plain","","Без титула"]}
function show(which){if(which!=="game")stopOwlTimer();if(which!=="result"){$("review-panel").hidden=true;$("review-list").replaceChildren()}for(const id of ["lobby","game","result"])$(id).hidden=id!==which;$(which).focus({preventScroll:true});window.scrollTo({top:0,behavior:"instant"})}
function say(kind){$("owl-line").textContent=pickOwl(kind)}
function stopOwlTimer(){if(owlTimer!==null){clearTimeout(owlTimer);owlTimer=null}}
function scheduleOwlTimer(){stopOwlTimer();const round=s,question=s.i;owlTimer=setTimeout(()=>{owlTimer=null;if(s!==round||s.done||s.pending||s.needsRecovery||s.locked||s.i!==question||s.selected!==null||document.hidden||$("game").hidden)return;say("think")},45000)}
function announceQuestion(){if(s.i+1===s.m.n)say("final");else if(s.i===Math.floor(s.m.n/2))say("halfway");scheduleOwlTimer()}
function storageMsg(){if(!storageOK)$("storage").textContent="Хранилище недоступно: прогресс сохранится только в текущем сеансе."}
async function start(mode){const nick=$("nick").value.trim();if(!profileReady||starting)return;if(!nick||nick.length>32){$("nick-error").textContent="Введи ник от 1 до 32 символов.";$("nick").focus();return}starting=true;accessButtons();$("nick-error").textContent="";try{const state=await MGGame.start(mode,nick);db.nick=nick;s={mode,m:state.rules,nick,key:normalize(nick),responses:[],i:0,used:new Set(),selected:null,hidden:new Set(),locked:false,done:false,pending:false,notice:"",state};setRoyalNick($("game-player"),nick,rank(nick)[0]);show("game");say(mode==="whale"?"startWhale":mode==="experienced"?"startExperienced":"startNewbie");renderQuestion(state);announceQuestion()}catch{$("nick-error").textContent="Не удалось начать игру. Проверь соединение и попробуй снова."}finally{starting=false;accessButtons()}}
function current(){return {q:s.display.question,options:s.display.options}}
function actual(){return s.state.cash}
function guaranteed(){return s.state.guaranteed}
function renderQuestion(state=s.state){s.display=state;s.needsRecovery=false;s.i=state.position-1;s.selected=null;s.hidden=new Set(state.options.map((x,i)=>x===null?i:-1).filter(i=>i>=0));s.used=new Set(state.used);s.locked=false;s.pending=false;s.notice=state.notice||"";s.order=[0,1,2,3];s.feedback=null;$("feedback").textContent="";$("next").hidden=true;$("confirm").hidden=false;$("confirm").disabled=true;$("cash").disabled=false;paint()}
async function recover(round){try{const state=await MGGame.snapshot(round.state.session);if(s!==round)return;const unchanged=state.token===round.state.token,choice=round.selected;round.state=state;round.pending=false;if(state.status==="active"){renderQuestion(state);if(unchanged&&choice!==null&&!round.hidden.has(choice))round.selected=choice;round.notice="Связь восстановлена. Продолжаем с сохранённой сервером ступени.";paint();announceQuestion()}else if(["win","loss","cash"].includes(state.status))await finishServer(state);else {s=null;show("lobby");$("nick-error").textContent="Эта партия закрыта. Начни новую.";renderRating()}}catch{if(s!==round)return;round.pending=false;round.needsRecovery=true;round.notice="Связь потеряна. Нажми «Восстановить связь», чтобы продолжить.";paint()}}
async function perform(action,choice=null){if(!s||s.pending||s.done||s.locked)return;if(s.needsRecovery){const round=s;round.pending=true;paint();await recover(round);return}const round=s;round.pending=true;stopOwlTimer();paint();try{const state=await MGGame.action(round.state.session,round.state.token,action,choice);if(s!==round)return;round.state=state;round.pending=false;if(action==="answer"&&state.feedback){round.feedback=state.feedback;round.locked=true;$("confirm").hidden=true;$("cash").disabled=true;$("next").hidden=false;$("next").textContent=state.status==="active"?"Следующий вопрос":"Посмотреть результат";$("feedback").textContent=(state.feedback.ok?"Верно! ":"Неверно. Правильный ответ: "+state.feedback.correctAnswer+". ")+(state.feedback.explain||"");$("feedback").className=state.feedback.ok?"feedback good":"feedback bad";say(state.feedback.ok?(round.m.safe.includes(round.i+1)?"safe":"correct"):"wrong");paint();$("next").focus();return}if(state.status!=="active"){await finishServer(state);return}renderQuestion(state);say(action==="swap"&&!state.used.includes("swap")?"swapUnavailable":action);scheduleOwlTimer()}catch{await recover(round)}}
async function finishServer(state){if(!s||s.done||!["win","loss","cash"].includes(state.status))return;const round=s;round.responses=Array.isArray(state.review)?state.review:[];round.pending=true;$("next").disabled=true;$("exit").disabled=true;let oldRank=rank(round.nick)[0],firstWin=!db.records.some(r=>r.mode===round.mode&&r.won);try{await syncProfile()}catch{db.records=[];profileReady=false;accessButtons()}if(s!==round)return;round.pending=false;$("next").disabled=false;$("exit").disabled=false;finish(state.status==="win",state.cash,state.correct,state.status,Math.max(1,state.elapsed),firstWin,oldRank)}

function paint(){const q=current();$("step").textContent="Вопрос "+(s.i+1)+" из "+s.m.n+" · "+s.m.name;$("value").textContent=fmt(s.m.ladder[s.i])+" 💎";$("banked").textContent=fmt(actual())+" 💎";$("guarantee").textContent=fmt(guaranteed())+" 💎";$("question").textContent=q.q;$("progress").value=s.state.correct;$("progress").max=s.m.n;
$("answers").replaceChildren();s.order.forEach((v,pos)=>{const b=el("button","answer");b.type="button";b.append(el("span","letter",["А","Б","В","Г"][pos]),el("span","answer-copy",q.options[v]));b.disabled=s.pending||s.needsRecovery||s.locked||s.hidden.has(v);b.setAttribute("aria-pressed",String(s.selected===v));if(s.hidden.has(v)){b.classList.add("removed");b.lastChild.textContent="—"}if(s.selected===v)b.classList.add("selected");if(s.locked&&s.feedback&&q.options[v]===s.feedback.correctAnswer)b.classList.add("correct");if(s.locked&&s.feedback&&!s.feedback.ok&&s.selected===v)b.classList.add("wrong");b.onclick=()=>{if(s.pending||s.needsRecovery||s.locked||s.hidden.has(v))return;stopOwlTimer();s.selected=v;$("confirm").disabled=false;paint();$("answers").children[pos].focus()};$("answers").append(b)});
$("hint-buttons").replaceChildren();for(const h of s.m.hints){const b=el("button","hint");b.type="button";b.dataset.hint=h;b.append(el("b","",hints[h][0]),el("span","",hints[h][1]));b.disabled=s.pending||s.needsRecovery||s.locked||s.used.has(h);b.onclick=()=>useHint(h);$("hint-buttons").append(b)}
$("hint-note").textContent=s.notice;$("confirm").disabled=s.pending||s.needsRecovery||s.locked||s.selected===null;$("cash").disabled=s.pending||s.needsRecovery||s.locked;$("recover-game").hidden=!s.needsRecovery;$("recover-game").disabled=s.pending;$("exit").disabled=s.pending;renderLadder()}
function renderLadder(){const l=$("ladder");l.replaceChildren();l.start=s.m.n;let activeRow=null;for(let i=s.m.n-1;i>=0;i--){const active=i===s.i,passed=i<s.i,safe=s.m.safe.includes(i+1),final=i===s.m.n-1;const row=el("li","ladder-row"+(active?" active":"")+(passed?" passed":"")+(safe?" safe":"")+(final?" final":""));row.append(el("span","",String(i+1).padStart(2,"0")),el("span","",fmt(s.m.ladder[i])),el("span","",safe?"◆":final?"♛":passed?"✓":active?"›":""));row.setAttribute("aria-label","Ступень "+(i+1)+": "+fmt(s.m.ladder[i])+" виртуальных алмазов"+(safe?", несгораемая":"")+(passed?", пройдена":"")+(active?", текущая":""));if(active){row.setAttribute("aria-current","step");activeRow=row}l.append(row)}$("ladder-summary-status").textContent="Ступень "+(s.i+1)+"/"+s.m.n+" · "+fmt(s.m.ladder[s.i])+" 💎";if(activeRow&&typeof window.requestAnimationFrame==="function")window.requestAnimationFrame(()=>{if(!activeRow.isConnected||!$("ladder-details").open||l.scrollHeight<=l.clientHeight)return;const a=activeRow.getBoundingClientRect(),b=l.getBoundingClientRect();if(a.bottom>b.bottom)l.scrollTop+=a.bottom-b.bottom+4;else if(a.top<b.top)l.scrollTop-=b.top-a.top+4})}

function useHint(h){if(!s||s.locked||s.pending||s.done||s.used.has(h))return;perform(h)}
function answer(){if(!s||s.done||s.pending||s.locked||s.selected===null)return;perform("answer",s.selected)}
function reviewSource(source){return typeof source==="string"&&/^[a-z0-9-]+\.html(?:#[a-z0-9-]+)?$/.test(source)?source:null}
function reviewData(responses,all){return responses.filter(r=>all||!r.ok)}
function renderReview(all=false){const panel=$("review-panel"),list=$("review-list");list.replaceChildren();if(!s||!s.done){panel.hidden=true;return}panel.hidden=false;const responses=s.responses,wrong=responses.filter(r=>!r.ok).length;$("review-summary").textContent="Отвечено: "+responses.length+" из "+s.m.n+" · Ошибок: "+wrong+" · Неотвеченные вопросы не раскрываются.";$("review-errors").setAttribute("aria-pressed",String(!all));$("review-all").setAttribute("aria-pressed",String(all));$("review-errors").className="tab"+(!all?" selected":"");$("review-all").className="tab"+(all?" selected":"");const shown=reviewData(responses,all);if(!shown.length)list.append(el("p","muted",!responses.length?"Ты ещё не ответил ни на один вопрос.":all?"Нет ответов для разбора.":"Ошибок нет! Можно посмотреть все отвеченные вопросы."));for(const r of shown){const card=el("article","review-item "+(r.ok?"correct":"incorrect"));card.append(el("div","review-number","Вопрос "+r.number+" · "+(r.ok?"✓ Верно":"× Ошибка")),el("h3","",r.question),el("p","review-answer "+(r.ok?"good":"bad"),"Твой ответ: "+r.chosen));if(!r.ok)card.append(el("p","review-answer good","Правильный ответ: "+r.correctAnswer));if(r.explain)card.append(el("p","review-explain",r.explain));const href=reviewSource(r.source);if(href){const a=el("a","review-guide","Открыть гайд на портале ↗");a.href=href;a.target="_blank";a.rel="noopener noreferrer";card.append(a)}list.append(card)}if(!s.reviewOwl)s.reviewOwl=pickOwl(wrong?"reviewWrong":responses.length?"reviewGood":"reviewEmpty");$("review-owl-line").textContent=s.reviewOwl}

function finish(won,cash,correct,outcome,elapsed,firstWin,previousRank){if(!s||s.done)return;stopOwlTimer();s.done=true;const status=rank(s.nick),firstModeWin=won&&firstWin&&profileReady,newChosen=won&&profileReady&&previousRank!=="chosen"&&status[0]==="chosen";
const medals=[];if(firstModeWin){const kinds={newbie:["ice","❄"],experienced:["silver","✦"],whale:["gold","♛"]};medals.push([...kinds[s.mode],s.m.title])}if(newChosen)medals.push(["chosen","♛","Избранник мадам Угу"]);
$("result-card").dataset.outcome=outcome;$("result-emblem").textContent=won?"♛":outcome==="cash"?"◆":"❄";$("result-kicker").textContent=won?"ТРИУМФ ЗНАНИЙ":outcome==="cash"?"ВЫИГРЫШ СОХРАНЁН":"ИСПЫТАНИЕ ЗАВЕРШЕНО";$("result-title").textContent=won?(newChosen?"Избранник мадам Угу!":"Миллион твой!"):outcome==="cash"?"Ты забрал выигрыш":"Не в этот раз, птенчик";
setRoyalNick($("result-player"),s.nick,status[0]);$("result-prize").textContent=fmt(cash)+" 💎";$("result-detail").textContent=s.m.name+" · Верных ответов: "+correct+" из "+s.m.n+" · Время: "+time(elapsed);$("result-rank").textContent=status[1]+" "+status[2];$("result-rank").className="nick "+status[0];$("result-rank").hidden=status[0]==="plain";
$("result-medals").replaceChildren();$("result-awards").hidden=!medals.length;for(const [kind,symbol,title] of medals){const medal=el("div","award-medal "+kind),mark=el("span","award-mark",symbol);mark.setAttribute("aria-hidden","true");medal.append(mark,el("strong","",title));$("result-medals").append(medal)}
$("result-line").textContent=pickOwl(won?(newChosen?"chosen":"win"):outcome==="cash"?"cash":"loss");filter=s.mode;renderRating();renderReview(s.responses.length>0&&s.responses.every(r=>r.ok));show("result")}
function better(a,b){return Number(b.won)-Number(a.won)||b.cash-a.cash||b.correct-a.correct||a.elapsed-b.elapsed}
function time(t){return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")}
function renderAchievements(){
const nick=db.nick||$("nick").value.trim(),valid=profileReady&&nick.length>0&&nick.length<=32;
$("achievement-empty").hidden=valid;$("achievement-content").hidden=!valid;
$("achievement-medals").replaceChildren();$("achievement-records").replaceChildren();if(!valid)return;
const key=normalize(nick),records=db.records,wins=Object.keys(MODES).filter(mode=>records.some(r=>r.mode===mode&&r.won)),status=rank(nick);
setRoyalNick($("achievement-nick"),nick,status[0]);$("achievement-rank").textContent=status[2];
const awards=[["newbie","ice","❄",MODES.newbie.title,"Победа в режиме «Новичок»"],["experienced","silver","✦",MODES.experienced.title,"Победа в режиме «Опытный»"],["whale","gold","♛",MODES.whale.title,"Победа в режиме «Кит»"],["chosen","chosen","♛","Избранник мадам Угу","Победа во всех трёх режимах"]];
const count=wins.length+Number(wins.length===3);$("achievement-count").textContent="Получено медалей: "+count+" из 4 · Победы в режимах: "+wins.length+" из 3";$("achievement-progress").value=count;
for(const [mode,kind,symbol,title,condition] of awards){const earned=mode==="chosen"?wins.length===3:wins.includes(mode),card=el("div","achievement-medal "+kind+(earned?" earned":" locked")),mark=el("span","achievement-mark",symbol);mark.setAttribute("aria-hidden","true");card.append(mark,el("strong","",title),el("small","",condition),el("span","achievement-status",earned?"✓ Получено":"🔒 Не получено"));$("achievement-medals").append(card)}
for(const [mode,m] of Object.entries(MODES)){const r=records.filter(x=>x.mode===mode).sort(better)[0],card=el("div","achievement-record");card.append(el("b","",m.name),el("strong","",r?fmt(r.cash)+" 💎":"Нет результата"),el("small","",r?"Верных ответов: "+r.correct+" из "+m.n:"Ещё не пройден"),el("small","",r?"Время: "+time(r.elapsed)+(r.won?" · Победа":""):""));$("achievement-records").append(card)}
const owlNode=$("achievement-owl"),owlKey=key+"|"+count;if(owlNode.dataset.owlKey!==owlKey){owlNode.dataset.owlKey=owlKey;owlNode.textContent=pickOwl("achievement"+count)}
}

let ratingScope="global",ratingRequest=0,ratingAbort=null;
function ratingRows(records,global){const list=$("rating-list");list.replaceChildren();if(!records.length){list.append(el("p","muted",global?"В этом режиме пока нет подтверждённых результатов.":"Здесь появятся твои подтверждённые результаты."));return}
records.forEach((r,i)=>{const status=global?r.rank:rank(r.nick),place=global?r.place:i+1,row=el("div","rank-row"+(place<=3?" top-three":"")),person=el("div","rank-person"),name=el("span","nick "+status[0],r.nick);setRoyalNick(name,r.nick,status[0]);person.append(name,el("small","muted",status[2]));row.append(el("b","rank-place",String(place)),person,el("div","rank-score",fmt(r.cash)+" 💎"),el("small","muted",r.correct+"/"+MODES[r.mode].n+" · "+time(r.elapsed)));list.append(row)})}
function renderRating(){renderAchievements();const tabs=$("rating-tabs");tabs.replaceChildren();for(const [k,m] of Object.entries(MODES)){const b=el("button","tab"+(k===filter?" selected":"") ,m.name);b.type="button";b.setAttribute("aria-pressed",String(k===filter));b.onclick=()=>{filter=k;renderRating()};tabs.append(b)}
const global=ratingScope==="global",request=++ratingRequest,mode=filter;if(ratingAbort)ratingAbort.abort();ratingAbort=null;
for(const [id,on] of [["rating-global",global],["rating-local",!global]]){$(id).className="tab"+(on?" selected":"");$(id).setAttribute("aria-pressed",String(on))}
$("rating-list").replaceChildren();$("rating-refresh").hidden=!global||!window.MGLeaderboard?.configured();$("rating-status").textContent="";
if(!global){$("rating-description").textContent="Твои подтверждённые сервером личные рекорды.";ratingRows(db.records.filter(r=>r.mode===mode).sort(better),false);return}
$("rating-description").textContent="Общий рейтинг: до 50 подтверждённых результатов в каждом режиме. Победа, выигрыш, верные ответы, затем время.";
if(!window.MGLeaderboard?.configured()){$("rating-status").textContent="В тестовом режиме общий рейтинг закрыт. Пробные достижения доступны в разделе «Мои рекорды».";return}
$("rating-status").textContent="Загружаем общий рейтинг…";ratingAbort=new AbortController();const timer=setTimeout(()=>controller.abort(),10000),controller=ratingAbort;
window.MGLeaderboard.load(mode,controller.signal).then(result=>{if(request!==ratingRequest||ratingScope!=="global"||filter!==mode)return;if(result.status!=="ready"){$("rating-status").textContent="Общий рейтинг пока отключён.";return}$("rating-status").textContent="Обновлено: "+result.rows.length+" результатов";ratingRows(result.rows,true)}).catch(()=>{if(request!==ratingRequest)return;$("rating-status").textContent="Не удалось загрузить общий рейтинг. Попробуй обновить или открой личные рекорды."}).finally(()=>{clearTimeout(timer);if(ratingAbort===controller)ratingAbort=null})}
$("rating-global").onclick=()=>{ratingScope="global";renderRating()};
$("rating-local").onclick=()=>{ratingScope="local";renderRating()};
$("rating-refresh").onclick=()=>renderRating();
$("review-errors").onclick=()=>renderReview(false);$("review-all").onclick=()=>renderReview(true);
$("recover-game").onclick=async()=>{if(!s||s.pending||!s.needsRecovery)return;const round=s;round.pending=true;paint();await recover(round)};
$("confirm").onclick=answer;$("next").onclick=()=>{if(!s||!s.locked||s.done||s.pending)return;if(s.state.status!=="active"){finishServer(s.state);return}renderQuestion(s.state);announceQuestion();$("question").focus()};$("cash").onclick=()=>{if(s&&!s.locked&&!s.done&&!s.pending&&window.confirm("Забрать "+fmt(actual())+" виртуальных алмазов и закончить игру?"))perform("cash")};
$("exit").onclick=()=>{if(s?.pending)return;if(s&&!s.done&&!window.confirm("Покинуть игру без сохранения текущего результата?"))return;s=null;show("lobby");renderRating()};
$("again").onclick=()=>{s=null;show("lobby");renderRating()};
$("replay").onclick=()=>{if(s)start(s.mode)};
$("nick").value=db.nick||"";$("nick").addEventListener("input",()=>{$("nick-error").textContent="";renderAchievements()});
$("view-achievements").onclick=()=>{if(s){$("nick").value=s.nick}s=null;show("lobby");renderAchievements();$("achievements").focus();$("achievements").scrollIntoView({block:"start",behavior:"instant"})};
for(const [k,m] of Object.entries(MODES)){$("start-"+k).onclick=()=>start(k)}
if(typeof window.matchMedia==="function"){const compact=window.matchMedia("(max-width: 850px)");const setLadderLayout=()=>{$("ladder-details").open=!compact.matches};setLadderLayout();if(compact.addEventListener)compact.addEventListener("change",setLadderLayout);else if(compact.addListener)compact.addListener(setLadderLayout);}
renderRating();initAccess();
}
boot();
