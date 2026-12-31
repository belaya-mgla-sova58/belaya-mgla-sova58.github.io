'use strict';
(()=>{
const $=id=>document.getElementById(id);
const account=window.SOVA_PORTAL_ACCOUNT, cfg=window.SOVA_MAIL_CONFIG;
const modes=['reg','login','reset','recovery'];
const fragment=new URLSearchParams(location.hash.slice(1));
const callbackSession=fragment.has('access_token')&&fragment.has('refresh_token');
let pilot=false;try{if(new URLSearchParams(location.search).get('preview')==='1'||callbackSession)sessionStorage.setItem('sova-portal-preview','1');pilot=sessionStorage.getItem('sova-portal-preview')==='1'}catch{}
let db=null,widget=null,captchaToken=null,busy=false,currentMode=null,captchaGeneration=0,turnstilePromise=null,recovering=fragment.get('type')==='recovery';
function status(text,error=false){const e=$('status');
 const inline=$('login-error');
 const showInline=error&&currentMode==='login';
 inline.textContent=showInline?text:'';
 inline.classList.toggle('hidden',!showInline);
 if(showInline)text='';
 e.textContent=text;e.classList.toggle('error',error);e.classList.toggle('hidden',!text)}
function mode(name){const changed=currentMode!==name;if(changed&&currentMode==='login')$('login-pw').value='';currentMode=name;for(const id of modes)$(id).classList.toggle('hidden',id!==name);$('reg-tab').setAttribute('aria-selected',String(name==='reg'));$('login-tab').setAttribute('aria-selected',String(name==='login'||name==='reset'));$('captcha-box').classList.toggle('hidden',!['reg','login','reset'].includes(name));document.querySelector('.tabs').classList.toggle('hidden',name==='recovery');status('');if(changed){if(name!=='recovery'){const url=new URL(location.href);url.searchParams.set('mode',name);history.replaceState(null,'',url)}captchaSync()}}
function disableForms(on){for(const f of document.querySelectorAll('form button[type=submit]'))f.disabled=on}
function captchaVisible(){return ['reg','login','reset'].includes(currentMode)}
function captchaHelp(message='',retry=false){$('captcha-help').textContent=message;$('captcha-help').classList.toggle('hidden',!message);$('captcha-retry').classList.toggle('hidden',!retry)}
function captchaRemove(){captchaGeneration++;captchaToken=null;if(widget!==null){try{window.turnstile.remove(widget)}catch{}widget=null}captchaHelp()}
function captchaFailure(code){captchaToken=null;const suffix=/^\d{6}$/.test(String(code))?' (код '+code+')':'';captchaHelp('Проверка безопасности не завершена'+suffix+'. Попробуйте ещё раз.',true)}
function captchaSync(){
 captchaRemove();if(!db||!captchaVisible())return;const generation=captchaGeneration;
 captchaHelp('Загружается проверка безопасности…');
 turnstileReady().then(()=>{if(generation!==captchaGeneration||!captchaVisible())return;widget=window.turnstile.render('#captcha-box',{sitekey:cfg.turnstileSiteKey,size:matchMedia('(max-width: 380px)').matches?'compact':'flexible',retry:'never','refresh-expired':'manual','refresh-timeout':'manual',callback:token=>{if(generation===captchaGeneration){captchaToken=token;captchaHelp()}},'expired-callback':()=>{if(generation===captchaGeneration)captchaFailure()},'timeout-callback':()=>{if(generation===captchaGeneration)captchaFailure()},'error-callback':code=>{if(generation===captchaGeneration)captchaFailure(code);return true},'unsupported-callback':()=>{if(generation===captchaGeneration){captchaToken=null;captchaHelp('Этот браузер не поддерживает проверку безопасности. Обновите браузер.',false)}}});if(!captchaToken)captchaHelp()}).catch(()=>{if(generation===captchaGeneration){turnstilePromise=null;captchaHelp('Не удалось загрузить проверку безопасности. Попробуйте ещё раз.',true)}})
}
function captchaReset(){captchaToken=null;if(!captchaVisible())return;captchaHelp();if(widget===null){captchaSync();return}try{window.turnstile.reset(widget)}catch{captchaSync()}}
function bindNav(){for(const [id,n] of [['reg-tab','reg'],['login-tab','login'],['forgot','reset'],['back-login','login'],['switch-reg','reg']])$(id).onclick=()=>{if(!busy){mode(n)}};$('captcha-retry').onclick=()=>{if(!busy)captchaReset()};initTheme()}
function initTheme(){let t='night';try{const saved=localStorage.getItem('sova-portal-theme-v2');if(saved==='day'||saved==='night')t=saved}catch{}const btn=$('theme');function apply(value){document.documentElement.dataset.theme=value;btn.textContent=value==='day'?'☾ Ночь':'☀ День';try{localStorage.setItem('sova-portal-theme-v2',value)}catch{}}apply(t);btn.onclick=()=>apply(document.documentElement.dataset.theme==='night'?'day':'night')}
function setBusy(next){busy=next;disableForms(next||!db)}
function errorText(err){const code=err?.code||'';if(code==='invalid_credentials')return 'Почта или пароль не подошли. Проверьте адрес и раскладку клавиатуры. Если забыли пароль, нажмите «Забыли пароль?».';if(code==='email_not_confirmed')return 'Сначала подтвердите электронную почту.';if(code==='over_email_send_rate_limit'||code==='over_request_rate_limit')return 'Слишком много попыток. Попробуйте позже.';if(code==='captcha_failed')return 'Повторите проверку безопасности.';if(code==='weak_password')return 'Выберите более надёжный пароль.';return 'Не удалось выполнить действие. Проверьте данные и повторите позже.'}
async function run(e,action,needsCaptcha=true){
 e.preventDefault();
 if(!db||busy)return;
 const login=e.target.id==='login';
 const field=$(login?'login-pw':e.target.id+'-pw');
 if(field)field.dispatchEvent(new Event('mask-password'));
 if(needsCaptcha&&!captchaToken){status('Дождитесь проверки безопасности и попробуйте снова.',true);return}
 status('');
 setBusy(true);
 let completed=false;
 try{
  await action();
  completed=true;
 }catch(err){
  status(errorText(err),true);
 }finally{
  if(field&&(!login||completed))field.value='';
  if(needsCaptcha)captchaReset();
  setBusy(false);
 }
}
function checked(r){if(r.error)throw r.error;return r.data}
async function loadProfile(){const ses=checked(await db.auth.getSession());if(!ses.session){mode('login');return}const result=checked(await db.auth.getUser());if(!result.user||result.user.is_anonymous){await db.auth.signOut({scope:'local'});mode('login');return}if(recovering){mode('recovery');return}captchaRemove();location.replace('portal-profile.html')}
function attachForms(){
 $('reg').addEventListener('submit',e=>run(e,async()=>{const nick=$('nick').value.trim();if(Array.from($('reg-pw').value).length<8){status('Пароль должен содержать не менее 8 символов.',true);return}if(!$('privacy-ack').checked){status('Ознакомьтесь с правилами обработки данных.',true);return}if(nick.length<2||nick.length>32){status('Укажите ник от 2 до 32 символов.',true);return}const r=checked(await db.auth.signUp({email:$('reg-email').value.trim(),password:$('reg-pw').value,options:{emailRedirectTo:account.callback,captchaToken,data:{portal_nick:nick,portal_news_opt_in:$('news-opt-in').checked,portal_notice_version:'2026-12-29'}}}));if(r.session){await db.auth.signOut({scope:'local'});status('Подтверждение почты не настроено. Регистрация остановлена.',true);return}$('reg').reset();status('Если адрес указан верно, на него придёт письмо с подтверждением. Проверьте также папку «Спам».')}));
 $('login').addEventListener('submit',e=>run(e,async()=>{checked(await db.auth.signInWithPassword({email:$('login-email').value.trim(),password:$('login-pw').value,options:{captchaToken}}));await loadProfile()}));
 $('reset').addEventListener('submit',e=>run(e,async()=>{checked(await db.auth.resetPasswordForEmail($('reset-email').value.trim(),{redirectTo:account.callback,captchaToken}));$('reset').reset();status('Если адрес зарегистрирован, на него придёт письмо для восстановления.')}));
 $('recovery').addEventListener('submit',e=>run(e,async()=>{if(Array.from($('recovery-pw').value).length<8){status('Пароль должен содержать не менее 8 символов.',true);return}checked(await db.auth.updateUser({password:$('recovery-pw').value}));recovering=false;await db.auth.signOut({scope:'local'});mode('login');status('Пароль изменён. Войдите с новым паролем.')},false));
}
function turnstileReady(){if(window.turnstile?.render)return Promise.resolve();if(turnstilePromise)return turnstilePromise;turnstilePromise=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;let timer;const fail=()=>{clearTimeout(timer);s.remove();reject(new Error('Turnstile unavailable'))};s.onload=()=>{clearTimeout(timer);window.turnstile?.render?resolve():fail()};s.onerror=fail;timer=setTimeout(fail,15000);document.head.append(s)});return turnstilePromise}
bindNav();disableForms(true);attachForms();
if(!(account?.enabled||(account?.pilot&&pilot))||!cfg?.url||!cfg?.publishableKey||!cfg?.turnstileSiteKey||!window.supabase?.createClient){status('Регистрация пока не открыта. Гайды и калькуляторы доступны без аккаунта.');return}
(async()=>{try{db=window.supabase.createClient(cfg.url,cfg.publishableKey,{auth:{storageKey:'sova-portal-account-v1',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit'}});db.auth.onAuthStateChange((event)=>{if(event==='PASSWORD_RECOVERY'){recovering=true;setTimeout(()=>mode('recovery'),0)}});const ses=checked(await db.auth.getSession());if(callbackSession||fragment.has('error'))history.replaceState(null,'',location.pathname+location.search);if(ses.session)await loadProfile();else {const requested=new URLSearchParams(location.search).get('mode');mode(['login','reset'].includes(requested)?requested:'reg')};disableForms(false);if(fragment.has('error')&&!ses.session)status('Ссылка недействительна или устарела. Запросите новое письмо.',true)}catch(err){db=null;disableForms(true);status('Не удалось подключиться к регистрации. Попробуйте позже.',true)}})()
})();


(()=>{
 const byId=id=>document.getElementById(id);
 for(const input of document.querySelectorAll('input[type=password]')){
   const wrapper=document.createElement('div');
   wrapper.className='password-wrap';
   const toggle=document.createElement('button');
   toggle.type='button';
   toggle.setAttribute('aria-controls',input.id);
   function reveal(visible){
     input.type=visible?'text':'password';
     toggle.textContent=visible?'Скрыть':'Показать';
     toggle.setAttribute('aria-label',toggle.textContent+' пароль');
   }
   input.before(wrapper);
   wrapper.append(input,toggle);
   reveal(false);
   toggle.onclick=()=>reveal(input.type==='password');
   input.addEventListener('mask-password',()=>reveal(false));
   input.form.addEventListener('reset',()=>reveal(false));
   new MutationObserver(()=>{if(input.form.classList.contains('hidden'))reveal(false)})
     .observe(input.form,{attributes:true,attributeFilter:['class']});
 }
 byId('forgot').addEventListener('click',()=>{
   if(!byId('reset').classList.contains('hidden')){
     byId('reset-email').value=byId('login-email').value;
     byId('reset-email').focus();
   }
 });
 document.querySelector('.tabs').addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
   e.preventDefault();
   const login=e.key==='Home'||(e.key!=='End'&&e.target.id==='reg-tab');
   const tab=byId(login?'login-tab':'reg-tab');
   tab.focus();
   tab.click();
 });
})();
