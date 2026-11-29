/* Browser regression for the draft, with intercepted test API only. No live scores or external auth. */
const fs=require("node:fs/promises"),path=require("node:path"),http=require("node:http"),assert=require("node:assert/strict");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,".."), mime={".html":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".webp":"image/webp"};
async function main(){
 const code=await fs.readFile(path.join(root,"millionaire.js"),"utf8"),rules=JSON.parse(code.match(/const MODES = (\{[^\n]+\});/)[1]);
 const server=http.createServer(async(req,res)=>{try{const p=path.resolve(root,"."+new URL(req.url,"http://localhost").pathname);if(!p.startsWith(root+path.sep))throw Error("path");const body=await fs.readFile(p);res.writeHead(200,{"Content-Type":mime[path.extname(p)]||"application/octet-stream"});res.end(body)}catch{res.writeHead(404);res.end()}});
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));const base="http://127.0.0.1:"+server.address().port,report=[];
 const browser=await chromium.launch({headless:true});
 try {
 const closed=await browser.newPage();await closed.route("**/*",route=>route.request().url().startsWith(base+"/")?route.continue():route.abort());await closed.goto(base+"/millionaire.html");await closed.waitForFunction(()=>document.querySelector("#start-newbie").disabled);assert.match(await closed.locator("#game-access-status").innerText(),/закрыта/);await closed.close();
 for(const width of [320,390,1280]){
  const page=await browser.newPage({viewport:{width,height:width===1280?900:844},deviceScaleFactor:1});
  let state,seq=0,nick="",records=[],history=[],calls=0;const errors=[],missing=[];
  page.on("pageerror",err=>errors.push(err.message));page.on("response",r=>{if(r.url().includes("/assets/millionaire/")&&r.status()>=400)missing.push(r.url())});
  function view(){return JSON.parse(JSON.stringify(state))}
  function q(p){return {question:"Тестовый вопрос "+p+" с достаточно длинным текстом для проверки переноса строки",options:["Неверный "+p,"Верный "+p,"Другой "+p,"Последний "+p]}}
  await page.addInitScript(()=>localStorage.setItem("sova58-millionaire-auth-v1",JSON.stringify({access_token:"qa-only",refresh_token:"qa-only",expires:Date.now()+3600000})));
  await page.route("**/*",async route=>{
   const url=route.request().url();
   if(url===base+"/millionaire-rating-config.js")return route.fulfill({contentType:"application/javascript",body:'window.MG_RATING_CONFIG=Object.freeze({enabled:true,gameEnabled:true,url:"https://qa-only.supabase.co",publishableKey:"qa-only-public-key",turnstileSiteKey:"qa"});'});
   if(url.startsWith(base+"/"))return route.continue();
   if(!url.startsWith("https://qa-only.supabase.co/rest/v1/rpc/millionaire_"))return route.abort();
   const headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization,apikey,content-type","Content-Type":"application/json"};
   if(route.request().method()==="OPTIONS")return route.fulfill({status:204,headers});
   const args=route.request().postDataJSON()||{},action=url.split("millionaire_").at(-1);let data;
   if(action==="profile")data={nick,records};
   else if(action==="leaderboard")data=records.filter(r=>r.mode===args.p_mode).map(r=>({...r,place:1,nick,rank_kind:records.filter(x=>x.won).length===3?"chosen":r.won?(r.mode==="whale"?"gold":r.mode==="experienced"?"silver":"ice"):"plain"}));
   else if(action==="start"){nick=args.p_nick;const mode=args.p_mode;history=[];state={session:"session-"+ ++seq,token:"token-"+ ++seq,mode,status:"active",position:1,total:rules[mode].n,rules:rules[mode],correct:0,cash:0,guaranteed:0,elapsed:100,used:[],review:null,...q(1)};data=view()}
   else if(action==="snapshot")data=view();
   else if(action==="action"){calls++;assert.equal(args.p_session,state.session);assert.equal(args.p_token,state.token);const a=args.p_action,p=state.position;let feedback;state.token="token-"+ ++seq;
    if(a==="answer"){const chosen=state.options[args.p_choice],ok=chosen==="Верный "+p;feedback={number:p,question:state.question,chosen,correctAnswer:"Верный "+p,ok,explain:"Объяснение ответа",source:"heroes.html"};history.push(feedback);if(ok){state.correct++;state.cash=state.rules.ladder[p-1];if(state.rules.safe.includes(p))state.guaranteed=state.cash;if(p===state.total)state.status="win";else{state.position++;Object.assign(state,q(state.position))}}else{state.status="loss";state.cash=state.guaranteed}}
    else if(a==="cash")state.status="cash";
    else {state.used.push(a);if(a==="half"){state.options[0]=null;state.options[2]=null}if(a==="swap")state.question+=" (замена)";state.notice="Серверная подсказка"}
    if(state.status!=="active"){state.review=history;const row={mode:state.mode,won:state.status==="win",cash:state.cash,correct:state.correct,elapsed:state.elapsed};const i=records.findIndex(x=>x.mode===row.mode);if(i<0)records.push(row);else if(!records[i].won)records[i]=row;state.question=null;state.options=null}
    data=view();if(feedback)data.feedback=feedback;
   } else return route.fulfill({status:400,headers,body:"{}"});
   return route.fulfill({status:200,headers,body:JSON.stringify(data)});
  });
  const click=async selector=>page.locator(selector).click(), visible=async selector=>page.locator(selector).waitFor({state:"visible"}), checkWidth=async label=>{await page.waitForTimeout(100);const d=await page.evaluate(()=>({w:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.ok(d.scroll<=d.w+1,width+" "+label+" overflow "+JSON.stringify(d));};
  await page.goto(base+"/millionaire.html");await page.waitForFunction(()=>!document.querySelector("#start-newbie").disabled);
  await page.locator("#nick").fill("ДлинныйНикСовы_12345678901234567");
  await page.waitForFunction(()=>document.querySelectorAll(".mg-logo,.mg-mode-art").length===4);await checkWidth("lobby");
  for(const mode of ["newbie","experienced","whale"]){
   await click("#start-"+mode);await visible("#game");await checkWidth(mode+" game");await click('.hint[data-hint="half"]');await page.waitForFunction(()=>document.querySelectorAll(".answer.removed").length===2);
   for(let i=1;i<=rules[mode].n;i++){await page.locator(".answer").nth(1).click();await click("#confirm");await visible("#next");assert.match(await page.locator("#feedback").innerText(),/^Верно!/);await click("#next");if(i<rules[mode].n)await page.waitForFunction(p=>document.querySelector("#step").textContent.startsWith("Вопрос "+p+" из"),i+1)}
   await visible("#result");await page.waitForFunction(n=>document.querySelectorAll("#review-list .review-item").length===n,rules[mode].n);
   await page.waitForFunction(()=>document.querySelector("#result-player .royal-nick .rn-piece")?.naturalWidth>0);await checkWidth(mode+" result");await click("#again");await visible("#lobby");await checkWidth(mode+" achievements");
  }
  assert.match(await page.locator("#achievement-rank").innerText(),/Избранник/);
  const images=await page.evaluate(()=>[...document.querySelectorAll('img[src*="assets/millionaire/"]')].map(img=>({src:img.getAttribute("src"),loaded:img.complete&&img.naturalWidth>0})));
  await page.waitForFunction(()=>[...document.querySelectorAll('img[src*="assets/millionaire/"]')].every(img=>img.complete&&img.naturalWidth>0));
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);report.push({width,calls,images:images.length,threeWins:true,overflow:false});
  await page.close();
 }
 console.log(JSON.stringify({closedGate:true,report},null,2));
 }finally{await browser.close();await new Promise(r=>server.close(r))}
}
main().catch(e=>{console.error(e);process.exitCode=1});
