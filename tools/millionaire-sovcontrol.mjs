
async function testUI(code,html){
const modes=JSON.parse(code.match(/const MODES = (\{[^\n]+\});/)[1]);
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);const checks=[];function check(x,msg){if(!x)throw Error(msg);checks.push(msg)}
class Node{constructor(tag="div"){this.tag=tag;this.children=[];this.dataset={};this.attributes={};this.className="";this.textContent="";this.value="";this.hidden=false;this.disabled=false;this.style={setProperty(){}};this.classList={add:(...x)=>this.className+=" "+x.join(" "),contains:x=>this.className.split(/\s+/).includes(x)}}
append(...nodes){this.children.push(...nodes)} replaceChildren(...nodes){this.children=[...nodes]} get lastChild(){return this.children.at(-1)} setAttribute(k,v){this.attributes[k]=String(v)} getAttribute(k){return this.attributes[k]} focus(){} addEventListener(){} scrollIntoView(){} }
const nodes=Object.fromEntries(ids.map(id=>[id,new Node()]));const $=id=>{if(!nodes[id])throw Error("Missing "+id);return nodes[id]};
const document={hidden:false,getElementById:$,createElement:t=>new Node(t),head:new Node(),body:new Node()};
const records=[];let state,seq=0,failAction=false,failSnapshot=false,loseAfterCommit=false,calls=0,nick="",now=0;
function question(i){return {question:"Тестовый вопрос "+i,options:["Неверный "+i,"Верный "+i,"Другой "+i,"Последний "+i]}}
function view(){return JSON.parse(JSON.stringify(state))}
function setup(mode,name){const rules=modes[mode];nick=name;state={session:"session-"+ ++seq,token:"token-"+ ++seq,mode,status:"active",position:1,total:rules.n,rules,correct:0,cash:0,guaranteed:0,elapsed:90,used:[],review:null,...question(1),history:[]};return view()}
const game={enabled:()=>true,hasSession:()=>true,profile:async()=>({nick,records:JSON.parse(JSON.stringify(records))}),start:async(mode,name)=>setup(mode,name),snapshot:async()=>{if(failSnapshot)throw Error("offline");return view()},action:async(sid,token,action,choice)=>{calls++;if(failAction)throw Error("offline");if(sid!==state.session||token!==state.token||state.status!=="active")throw Error("stale");const p=state.position;let feedback;state.token="token-"+ ++seq;
if(action==="answer"){if(state.options[choice]===null)throw Error("hidden");const ok=state.options[choice]==="Верный "+p;feedback={number:p,question:state.question,chosen:state.options[choice],correctAnswer:"Верный "+p,ok,explain:"Объяснение",source:"heroes.html"};state.history.push(feedback);if(ok){state.correct++;state.cash=state.rules.ladder[p-1];if(state.rules.safe.includes(p))state.guaranteed=state.cash;if(p===state.total)state.status="win";else{state.position++;Object.assign(state,question(state.position))}}else{state.status="loss";state.cash=state.guaranteed}}
else if(action==="cash")state.status="cash";else{if(state.used.includes(action)||!state.rules.hints.includes(action))throw Error("hint");state.used.push(action);if(action==="half"){state.options[0]=null;state.options[2]=null}if(action==="swap"){state.question+=" (замена)";state.options=question(p).options}state.notice="Серверная подсказка"}
if(state.status!=="active"){state.review=state.history;const row={mode:state.mode,won:state.status==="win",cash:state.cash,correct:state.correct,elapsed:state.elapsed};const old=records.findIndex(x=>x.mode===row.mode);if(old<0)records.push(row);else if(!records[old].won&&row.cash>=records[old].cash)records[old]=row;state.question=null;state.options=null}
const result=view();if(feedback)result.feedback=feedback;if(loseAfterCommit){loseAfterCommit=false;throw Error("lost response")}return result}};
const window={MGGame:game,MGLeaderboard:{configured:()=>false},confirm:()=>true,scrollTo(){},matchMedia:()=>({matches:false,addEventListener(){}}),requestAnimationFrame:()=>0};
let timer=0;const setTimeout=()=>++timer,clearTimeout=()=>{};
new Function("document","window","MGGame","setTimeout","clearTimeout",code)(document,window,game,setTimeout,clearTimeout);
const flush=async()=>{for(let i=0;i<30;i++)await Promise.resolve()};
await flush();check(!$("start-newbie").disabled,"Авторизованный профиль открывает игру");
async function start(mode){$("nick").value="Сова 🦉";await $("start-"+mode).onclick();await flush();check(!$("game").hidden&&$("answers").children.length===4,"Старт "+mode)}
async function answer(index=1){$("answers").children[index].onclick();$("confirm").onclick();await flush()}
async function next(){$("next").onclick();await flush()}
await start("newbie");$("hint-buttons").children[0].onclick();await flush();check($("answers").children.filter(x=>x.disabled).length===2,"50:50 убирает два ответа");check($("hint-buttons").children[0].disabled,"Подсказка расходуется один раз");
for(let i=1;i<=15;i++){await answer();check($("feedback").textContent.startsWith("Верно!"),"Новичок: ответ "+i);await next()}check(!$("result").hidden&&$("review-list").children.length===15,"Новичок: победа и 15 объяснений");
for(const mode of ["experienced","whale"]){$("again").onclick();await start(mode);for(let i=1;i<=modes[mode].n;i++){await answer();await next()}check(!$("result").hidden&&$("review-list").children.length===modes[mode].n,mode+": победа и разбор")}
check($("result-title").textContent.includes("Избранник"),"Все три победы дают Избранника");
$("again").onclick();await start("newbie");for(let i=0;i<5;i++){await answer();await next()}await answer(0);await next();check($("result-card").dataset.outcome==="loss"&&$("result-prize").textContent.includes("1"),"Поражение после несгораемой ступени");check($("review-list").children.length===1,"Разбор показывает одну ошибку");$("review-all").onclick();check($("review-list").children.length===6,"Все отвеченные вопросы, без будущих");
$("again").onclick();await start("experienced");await answer();await next();$("cash").onclick();await flush();check($("result-card").dataset.outcome==="cash","Забрать подтверждённый выигрыш");
$("again").onclick();await start("newbie");failAction=true;failSnapshot=true;await answer();check(!$("recover-game").hidden&&$("confirm").disabled&&$("answers").children.every(n=>n.disabled),"Обрыв сети блокирует действия");failAction=false;failSnapshot=false;await $("recover-game").onclick();check($("recover-game").hidden&&!$("confirm").disabled,"Связь восстановлена, выбор сохранён");loseAfterCommit=true;await answer();check($("step").textContent.includes("2 из 15"),"Потерянный ответ не начисляется повторно, серверная ступень восстановлена");
failAction=true;failSnapshot=true;await answer();failSnapshot=false;state.status="abandoned";await $("recover-game").onclick();check(!$("lobby").hidden&&$("result").hidden,"Закрытая партия не превращается в поражение");
return {checks:checks.length,labels:checks,serverCalls:calls};
}
if (typeof process !== 'undefined') { const fs=await import('node:fs/promises'); const result=await testUI(await fs.readFile(new URL('../millionaire.js',import.meta.url),'utf8'),await fs.readFile(new URL('../millionaire.html',import.meta.url),'utf8')); console.log(JSON.stringify(result,null,2)); }
