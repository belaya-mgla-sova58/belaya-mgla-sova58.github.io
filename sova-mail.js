(()=>{'use strict';
const $=id=>document.getElementById(id),adminMode=new URLSearchParams(location.search).get('admin')==='1',cfg=window.SOVA_MAIL_CONFIG||{};
let db,user,isAdmin=false,active=null,tickets=[],captchaToken='',captchaWidget=null,busy=false,refreshing=false,pendingId=null;
const names={new:'Новое',working:'В работе',resolved:'Решено'},types={'image/png':'png','image/jpeg':'jpg','image/webp':'webp'};
let page='';try{const q=new URLSearchParams(location.search).get('page');if(q){const u=new URL(q,location.origin);if(u.origin===location.origin)page=u.pathname.slice(0,300)}}catch{}
const show=(id,v=true)=>{$(id).hidden=!v},say=t=>$('status').textContent=t;
function retryVisible(v=true){const el=$('mailRetry');if(el)el.hidden=!v}
function timeout(p,ms,code){let timer;return Promise.race([p,new Promise((_,no)=>{timer=setTimeout(()=>no(Error(code)),ms)})]).finally(()=>clearTimeout(timer))}
function el(tag,t){const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n}
function script(src){return new Promise((ok,no)=>{const s=document.createElement('script');let done=false;const finish=err=>{if(done)return;done=true;clearTimeout(timer);if(err){s.remove();no(err)}else ok()};const timer=setTimeout(()=>finish(Error('sdk_timeout')),12000);s.src=src;s.onload=()=>finish();s.onerror=()=>finish(Error('sdk_blocked'));document.head.append(s)})}
async function loadSDK(){
 if(window.supabase?.createClient)return;
 try {await script('/assets/vendor-supabase-js-2.121.0.js')} catch(e) {throw Error('sdk_blocked')}
 if(typeof window.supabase?.createClient!=='function')throw Error('sdk_blocked')
}
function check(x){if(x.error)throw x.error;return x.data}
function error(e){console.error('Sova mail:',e?.code||e?.message||'error');say('Не удалось выполнить действие. Проверь подключение и ограничения. Черновик не удалён.')}
function fileList(id){const a=[...$(id).files];if(a.length>3||a.some(f=>!types[f.type]||f.size>5242880||!f.size))throw Error('files');return a}
function previews(id,out){const root=$(out);root.replaceChildren();let files;try{files=fileList(id)}catch{$(id).value='';say('До 3 изображений PNG, JPEG или WebP, каждое до 5 МБ.');return}for(const f of files){const img=el('img'),url=URL.createObjectURL(f);img.alt=f.name;img.onload=img.onerror=()=>URL.revokeObjectURL(url);img.src=url;root.append(img)}}
function setBusy(v){busy=v;document.querySelectorAll('form button,#reload,#newTicket,#logout,#ticketStatus,.ticket').forEach(b=>b.disabled=v||b.id==='loginButton'&&!captchaToken)}
function resetCaptcha(){captchaToken='';if(captchaWidget!==null)window.turnstile.reset(captchaWidget);$('loginButton').disabled=true}
function captchaError(code){
 captchaToken='';$('loginButton').disabled=true;
 const explanations={'110100':'Неверный Site Key.','110110':'Site Key не найден.','110200':'Домен портала не разрешён в Cloudflare.','200500':'Браузер или сеть блокируют окно проверки.','110600':'Время проверки истекло.'};
 const clean=String(code||'').replace(/[^0-9]/g,'').slice(0,8);
 retryVisible();say('Cloudflare: '+(explanations[clean]||'Проверка не завершена. Обнови страницу или попробуй другой браузер.')+(clean?' (код '+clean+')':''));
 return true;
}
let captchaTheme;
function wantedCaptchaTheme(){let theme=document.documentElement.dataset.winter;try{theme=theme||localStorage.getItem('sova.portal.theme.v1')}catch(_){}return theme==='day'?'light':'dark'}
function renderCaptcha(){
 captchaTheme=wantedCaptchaTheme();
 captchaWidget=window.turnstile.render('#captcha',{sitekey:cfg.turnstileSiteKey,theme:captchaTheme,language:'ru',size:document.documentElement.clientWidth<380?'compact':'flexible',callback:token=>{captchaToken=token;$('loginButton').disabled=busy;retryVisible(false);say('Проверка пройдена. Можно войти.')},'expired-callback':()=>{captchaToken='';$('loginButton').disabled=true;retryVisible();say('Проверка истекла. Обнови страницу.')},'error-callback':captchaError});
 if(captchaWidget===undefined||captchaWidget===null)throw new Error('captcha_render_failed');
}
async function loadCaptcha(){
 say('Загружается проверка Cloudflare…');
 await new Promise((resolve,reject)=>{
  let completed=false;
  const finish=(err)=>{if(completed)return;completed=true;clearTimeout(timeout);if(err)reject(err);else resolve()};
  const timeout=setTimeout(()=>finish(new Error('captcha_timeout')),20000);
  window.sovaTurnstileReady=()=>finish();
  const scriptEl=document.createElement('script');
  scriptEl.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=sovaTurnstileReady';
  scriptEl.async=true;
  scriptEl.onerror=()=>finish(new Error('captcha_script_blocked'));
  document.head.append(scriptEl);
 });
 if(!window.turnstile||typeof window.turnstile.render!=='function')throw new Error('captcha_api_missing');
 try{
 renderCaptcha();
 }catch(e){console.error('Turnstile render:',e);throw new Error('captcha_render_failed')}
 const observer=new MutationObserver(()=>{
  if(!busy&&!captchaToken&&captchaWidget!==null&&!$('login').hidden&&wantedCaptchaTheme()!==captchaTheme){
   try{window.turnstile.remove(captchaWidget);captchaWidget=null;renderCaptcha()}catch(e){captchaError('')}
  }
 });
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-winter']});
}
async function openWorkspace(){
 user=check(await db.auth.getUser()).user;isAdmin=Boolean(check(await db.rpc('sova_is_admin')));
 if(adminMode&&!isAdmin){say('У этого аккаунта нет прав администратора. Вернись в почту игрока.');return false}
 if(!adminMode&&isAdmin){location.replace('sova-mail.html?admin=1');return false}
 show('login',false);show('workspace');show('newTicket',!isAdmin);show('logout',isAdmin);show('stats',isAdmin);show('adminLink',adminMode);say('Почта подключена.');
 await refresh();if(!isAdmin&&!tickets.length)newForm();setInterval(()=>{if(!document.hidden&&!busy)refresh().catch(error)},20000);return true
}
async function refresh(){
 if(refreshing)return;refreshing=true;
 try{
 const data=check(await db.from('sova_tickets').select('*').order('created_at',{ascending:false}).limit(300));tickets=data;const box=$('tickets');box.replaceChildren();if(!data.length)box.append(el('p','Пока обращений нет.'));
 for(const t of data){const b=el('button',t.category+' · '+t.nick);b.className='ticket';b.type='button';b.disabled=busy;b.append(el('small',names[t.status]+' · '+new Date(t.created_at).toLocaleString('ru-RU')));b.onclick=()=>openThread(t.id).catch(error);box.append(b)}
 if(isAdmin)for(const [id,k] of [['newCount','new'],['workingCount','working'],['resolvedCount','resolved']])$(id).textContent=data.filter(t=>t.status===k).length;
 if(active){const t=data.find(t=>t.id===active);if(t)await renderThread(t)}
 }finally{refreshing=false}
}
function newForm(){active=null;show('thread',false);show('empty',false);show('newForm');$('pageInfo').textContent=page?'Страница: '+page:'Страница: не указана'}
async function openThread(id){const t=tickets.find(x=>x.id===id);if(!t)return;active=id;show('newForm',false);show('empty',false);show('thread');await renderThread(t)}
async function renderThread(t){
 $('threadTitle').textContent=t.category+' · '+t.nick;$('threadMeta').textContent=names[t.status]+(t.page?' · '+t.page:'');show('adminStatus',isAdmin);$('ticketStatus').value=t.status;show('replyForm',isAdmin||t.status!=='resolved');
 const msgs=check(await db.from('sova_messages').select('*').eq('ticket_id',t.id).order('created_at').limit(300));if(active!==t.id)return;
 const frag=document.createDocumentFragment();
 for(const m of msgs){
 const fromAdmin=m.sender_id!==t.owner_id,b=el('article');b.className='msg'+(fromAdmin?' admin':'');b.append(el('b',fromAdmin?'SOVA · Администратор':t.nick),el('p',m.body),el('small',new Date(m.created_at).toLocaleString('ru-RU')));
 for(const path of m.attachments||[]){
 const result=await db.storage.from('sova-mail').createSignedUrl(path,300);
 if(!result.error&&result.data?.signedUrl){const a=el('a','Открыть скриншот');a.href=result.data.signedUrl;a.target='_blank';a.rel='noopener noreferrer';const img=el('img');img.src=result.data.signedUrl;img.alt='Прикреплённый скриншот';img.loading='lazy';a.append(img);b.append(a)}else b.append(el('small','Вложение недоступно.'));
 }
 frag.append(b);
 }
 if(active===t.id)$('messages').replaceChildren(frag);
}
async function send(id,body,files){const paths=[];for(const f of files){const path=id+'/'+user.id+'/'+crypto.randomUUID()+'.'+types[f.type];check(await db.storage.from('sova-mail').upload(path,f,{contentType:f.type,upsert:false}));paths.push(path)}check(await db.from('sova_messages').insert({ticket_id:id,body,attachments:paths}))}
$('newFiles').onchange=()=>previews('newFiles','newPreview');$('replyFiles').onchange=()=>previews('replyFiles','replyPreview');$('newTicket').onclick=newForm;$('reload').onclick=()=>refresh().catch(error);
$('logout').onclick=async()=>{if(busy)return;try{check(await db.auth.signOut({scope:'local'}));location.reload()}catch(e){error(e)}};
$('loginForm').onsubmit=async e=>{e.preventDefault();if(busy||!captchaToken)return;setBusy(true);try{const options={captchaToken};if(adminMode)check(await db.auth.signInWithPassword({email:$('email').value,password:$('password').value,options}));else check(await db.auth.signInAnonymously({options}));$('password').value='';if(!await openWorkspace())resetCaptcha()}catch(e){error(e);resetCaptcha()}finally{setBusy(false)}};
$('newForm').onsubmit=async e=>{e.preventDefault();if(busy||isAdmin)return;setBusy(true);try{const files=fileList('newFiles'),body=$('newBody').value.trim(),nick=$('nick').value.trim();if(!nick||!body)throw Error('empty');if(!pendingId){const t=check(await db.from('sova_tickets').insert({nick,category:$('category').value,page}).select('id').single());pendingId=t.id}const id=pendingId;await send(id,body,files);pendingId=null;$('newBody').value='';$('newFiles').value='';$('newPreview').replaceChildren();show('newForm',false);say('Сообщение отправлено. Возвращайся сюда, чтобы прочитать ответ.');await refresh();await openThread(id)}catch(e){error(e)}finally{setBusy(false)}};
$('replyForm').onsubmit=async e=>{e.preventDefault();if(busy||!active)return;setBusy(true);try{const body=$('replyBody').value.trim();if(!body)throw Error('empty');await send(active,body,fileList('replyFiles'));$('replyBody').value='';$('replyFiles').value='';$('replyPreview').replaceChildren();say('Сообщение отправлено.');await refresh()}catch(e){error(e)}finally{setBusy(false)}};
$('ticketStatus').onchange=async()=>{if(busy||!isAdmin||!active)return;setBusy(true);try{check(await db.from('sova_tickets').update({status:$('ticketStatus').value}).eq('id',active));await refresh();say('Статус обновлён.')}catch(e){error(e)}finally{setBusy(false)}};
async function init(){
 if(adminMode){$('heading').textContent='Кабинет SOVA';$('subtitle').textContent='Закрытые обращения и ответы игрокам';$('loginTitle').textContent='Вход администратора';show('playerHint',false);show('adminFields');$('email').required=true;$('password').required=true;$('loginButton').textContent='Войти';show('adminLink');$('adminLink').href='sova-mail.html';$('adminLink').textContent='Почта игрока'}
 if(!cfg.enabled||!cfg.url||!cfg.publishableKey||!cfg.turnstileSiteKey){show('disabled');retryVisible();say('Не удалось подключить почту. Попробуй обновить страницу.');return}
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cfg.url)||cfg.publishableKey.startsWith('sb_secret_'))throw Error('Unsafe config');
 say('Подключаем Совину почту…');await loadSDK();db=window.supabase.createClient(cfg.url,cfg.publishableKey,{auth:{storageKey:adminMode?'sova-mail-admin-v1':'sova-mail-player-v1',persistSession:true,autoRefreshToken:true}});
 show('disabled',false);const ses=check(await timeout(db.auth.getSession(),12000,'session_timeout'));if(ses.session&&await openWorkspace())return;show('login');await loadCaptcha();if(!captchaToken&&$('status').textContent==='Загружается проверка Cloudflare…')say('Пройди проверку для входа в почту.')
}
init().catch(e=>{
 console.error('Sova mail init:',e?.code||e?.message||'error');
 retryVisible();const messages={sdk_timeout:'Не удалось загрузить почту. Попробуй обновить страницу.',sdk_blocked:'Не удалось загрузить почту. Попробуй обновить страницу.',session_timeout:'Почта не ответила за 12 секунд. Проверь подключение и попробуй снова.',captcha_timeout:'Cloudflare не ответил за 20 секунд. Проверь сеть или открой страницу в режиме инкогнито.',captcha_script_blocked:'Не загрузился скрипт Cloudflare. Проверь блокировщики и попробуй режим инкогнито.',captcha_api_missing:'Cloudflare загрузился, но API проверки недоступен.',captcha_render_failed:'Не удалось создать окно Cloudflare. Проверь Site Key и настройки виджета.'};
 say(messages[e?.message]||'Не удалось подключить почту. Попробуй обновить страницу.');
 $('loginButton').disabled=true;
});
})();