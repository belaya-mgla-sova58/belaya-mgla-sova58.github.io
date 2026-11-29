/* Independent anonymous game authentication. No local scoring or offline fallback. */
(()=>{"use strict";
const cfg=window.MG_RATING_CONFIG,storageKey="sova58-millionaire-auth-v1";
let session=null,pending=null;
try{session=JSON.parse(localStorage.getItem(storageKey)||"null")}catch{}
function persist(v){session=v;try{if(v)localStorage.setItem(storageKey,JSON.stringify(v));else localStorage.removeItem(storageKey)}catch{}}
function enabled(){return cfg?.gameEnabled===true}
async function request(path,body,access){const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000);
try{const headers={apikey:cfg.publishableKey,"Content-Type":"application/json"};if(access)headers.Authorization="Bearer "+access;
const r=await fetch(cfg.url+path,{method:"POST",headers,body:JSON.stringify(body),cache:"no-store",signal:ctrl.signal});const data=await r.json().catch(()=>({}));if(!r.ok){const e=new Error("Сервер отклонил запрос.");e.status=r.status;throw e}return data}finally{clearTimeout(timer)}}
function accept(data){if(typeof data.access_token!=="string"||typeof data.refresh_token!=="string")throw Error("Не получена игровая сессия.");persist({access_token:data.access_token,refresh_token:data.refresh_token,expires:Date.now()+1000*(Number(data.expires_in)||3600)});return session}
async function access(){if(!enabled())throw Error("Рейтинговая игра пока закрыта.");if(!session?.refresh_token)throw Error("Сначала пройди проверку Cloudflare.");if(session.expires>Date.now()+60000)return session.access_token;if(!pending){pending=request("/auth/v1/token?grant_type=refresh_token",{refresh_token:session.refresh_token}).then(accept).catch(e=>{if(e.status===400||e.status===401)persist(null);throw e}).finally(()=>pending=null)}return (await pending).access_token}
async function signIn(token){if(!enabled()||!token)throw Error("Проверка не завершена.");if(!pending)pending=request("/auth/v1/signup",{data:{},gotrue_meta_security:{captcha_token:token}}).then(accept).finally(()=>pending=null);await pending}
async function rpc(name,args={}){return request("/rest/v1/rpc/millionaire_"+name,args,await access())}
window.MGGame=Object.freeze({enabled,hasSession:()=>!!session?.refresh_token,signIn,redeem:code=>rpc("redeem",{p_code:code}),profile:()=>rpc("profile"),start:(mode,nick)=>rpc("start",{p_mode:mode,p_nick:nick}),action:(session,token,action,choice=null)=>rpc("action",{p_session:session,p_token:token,p_action:action,p_choice:choice}),snapshot:session=>rpc("snapshot",{p_session:session})});
})();