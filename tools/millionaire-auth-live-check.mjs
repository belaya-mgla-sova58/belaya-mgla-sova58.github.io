/* One-shot live negative auth smoke test. Never sends a real CAPTCHA or starts a game. */
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const w={};new Function('window',await fs.readFile(new URL('../millionaire-rating-config.js',import.meta.url),'utf8'))(w);
const cfg=w.MG_RATING_CONFIG;
assert.equal(cfg.gameEnabled,false);assert.equal(cfg.enabled,false);
assert.match(cfg.url,/^https:\/\/[a-z0-9-]+\.supabase\.co$/);
assert.match(cfg.publishableKey,/^sb_publishable_/);
assert.ok(cfg.turnstileSiteKey);
const checks=[];
const marker='millionaire-auth-negative-'+(process.env.GITHUB_RUN_ID||'manual');
async function req(path,body,extra={}){
 const headers={apikey:cfg.publishableKey,'Content-Type':'application/json',...extra};
 const r=await fetch(cfg.url+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(20000),redirect:'error'});
 const data=await r.json().catch(()=>({}));return {status:r.status,data};
}
function pass(name,status){checks.push({name,status})}
const settings=await req('/auth/v1/settings');
assert.equal(settings.status,200,'Auth settings unavailable');
assert.equal(settings.data.external?.anonymous_users??settings.data.anonymous_users,true,'Anonymous sign-in not enabled');
pass('Live anonymous provider enabled',settings.status);
const board=await req('/rest/v1/rpc/millionaire_leaderboard',{p_mode:'newbie',p_limit:1});
assert.equal(board.status,200,'Leaderboard read unavailable');assert.ok(Array.isArray(board.data),'Invalid leaderboard');
pass('Read-only leaderboard works',board.status);
for(const [rpc,body] of [['profile',{}],['start',{p_mode:'newbie',p_nick:'QA'}],['snapshot',{p_session:'00000000-0000-0000-0000-000000000000'}],['action',{p_session:'00000000-0000-0000-0000-000000000000',p_token:'00000000-0000-0000-0000-000000000000',p_action:'cash',p_choice:null}]]){
 const r=await req('/rest/v1/rpc/millionaire_'+rpc,body);
 assert.ok([401,403,404].includes(r.status),'Unexpected public '+rpc+' status '+r.status);
 pass('Closed public '+rpc,r.status);
}
for(const token of [null,'invalid-qa-token-not-a-captcha']){
 const body={data:{millionaire_qa_marker:marker}};
 if(token)body.gotrue_meta_security={captcha_token:token};
 const r=await req('/auth/v1/signup',body);
 // Never print credentials or user objects, even on unexpected acceptance.
 const code=typeof r.data.error_code==='string'?r.data.error_code:typeof r.data.code==='string'?r.data.code:'';
 const msg=String(r.data.msg||r.data.message||r.data.error_description||'');
 if(r.status>=200&&r.status<300){console.error('UNEXPECTED signup acceptance; cleanup marker: '+marker);throw Error('CAPTCHA not enforced');}
 assert.ok([400,401,403,422].includes(r.status)&&(/captcha/i.test(code)||/captcha/i.test(msg)),'CAPTCHA rejection not confirmed, HTTP '+r.status+' code '+code);
 pass(token?'Invalid CAPTCHA rejected':'Missing CAPTCHA rejected',r.status);
}
console.log(JSON.stringify({checks,marker,positiveHumanLogin:'not tested',gameRemainsClosed:true},null,2));
