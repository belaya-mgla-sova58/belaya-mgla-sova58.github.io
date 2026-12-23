(()=>{
'use strict';
const $=id=>document.getElementById(id);
const base='https://xksqvorezdcjaparkogk.supabase.co/rest/v1/rpc/';
const key='sb_publishable_kKhGd7WFa3vHM5uia5AE0Q_ZDN3XbXU';
const tokenKey='sova-winter-album-session-v1';
const frames={frost:'Ледяная',gold:'Золотая',berry:'Рождественская',pine:'Еловая',aurora:'Северное сияние',silver:'Серебряная'};
const emoji={heart:'❤️',wow:'😍',fire:'🔥',snow:'❄️'};
const errorText={login:'Войди в аккаунт и попробуй снова.',credentials:'Неверный ник или пароль.',taken:'Такой ник уже занят. Если это твой аккаунт, войди.',limit:'Достигнут лимит. В альбоме можно разместить 12 фотографий.',full:'Место для фотографий временно закончилось.',invalid:'Проверь данные и формат фотографии.',missing:'Фото больше недоступно.',consent:'Подтверди разрешение на публикацию.'};
let token=null,me=null,activeAlbum=null,viewGeneration=0,offset=0,signup=false,afterLogin=null,uploadData=null,editPhoto=null,selectedFrame='frost',reportId=null,photoGeneration=0;
try{token=sessionStorage.getItem(tokenKey)}catch{}
const make=(tag,cls,content)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(content!==undefined)el.textContent=content;return el};
const msg=(el,t)=>{el.textContent=t||'';el.hidden=!t};
const status=t=>msg($('status'),t);
function busy(btn,on){btn.disabled=on;btn.setAttribute('aria-busy',String(on))}
function sessionSave(v){token=v;try{if(v)sessionStorage.setItem(tokenKey,v);else sessionStorage.removeItem(tokenKey)}catch{}}
async function rpc(name,args){let resp=await fetch(base+name,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify(args),signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(20000):undefined});if(!resp.ok)throw Error('Не удалось связаться с сайтом. Попробуй чуть позже.');return resp.json()}
async function api(action,payload={},withToken=true){let r=await rpc('sova_albums_v1',{action,ticket:withToken?token:null,payload});if(r?.error){if(r.error==='login'&&token)resetAccount();throw Object.assign(Error(errorText[r.error]||'Не удалось выполнить действие.'),{code:r.error});}return r}
function resetAccount(){me=null;sessionSave(null);renderAccount()}
function renderAccount(){ $('name').hidden=!me;$('name').textContent=me?.nick||'';$('loginBtn').hidden=!!me;$('logoutBtn').hidden=!me;}
async function loadAccount(){if(!token)return;try{me=await api('me');renderAccount()}catch(e){if(e.code==='login')resetAccount();else status(e.message)}}
function requireLogin(fn){if(me){fn();return}afterLogin=fn;setSignup(false);$('auth').showModal();$('nick').focus()}
function setSignup(v){signup=v;$('authTitle').textContent=v?'Создать аккаунт':'Вход в альбом';$('authSubmit').textContent=v?'Зарегистрироваться':'Войти';$('toggleSignup').textContent=v?'Уже есть аккаунт? Войти':'Создать аккаунт';$('repeatLabel').hidden=!v;$('repeat').required=v;$('pass').autocomplete=v?'new-password':'current-password';msg($('authError'),'')}
$('toggleSignup').onclick=()=>setSignup(!signup);
$('loginBtn').onclick=()=>requireLogin(()=>showAlbums());
$('authForm').onsubmit=async e=>{
 e.preventDefault();const n=$('nick').value.normalize('NFC').trim(),pw=$('pass').value;
 if(signup&&pw!==$('repeat').value){msg($('authError'),'Пароли не совпадают.');return}
 if(new TextEncoder().encode(pw).length>72){msg($('authError'),'Пароль слишком длинный.');return}
 busy($('authSubmit'),true);msg($('authError'),'');
 try{const r=await rpc('ugu188_account',{n,pw,portrait:'ugu',signup,legacy:null});if(r.error)throw Error(r.error==='limit'?'Слишком много попыток. Попробуй через 10 минут.':errorText[r.error]||'Проверь ник и пароль.');if(!r.token)throw Error('Не удалось войти.');
 sessionSave(r.token);me=await api('me');renderAccount();$('auth').close();$('pass').value='';$('repeat').value='';let fn=afterLogin;afterLogin=null;if(fn)await fn();else await showAlbums();
 }catch(e){msg($('authError'),e.message)}finally{busy($('authSubmit'),false)}
};
$('logoutBtn').onclick=async()=>{let t=token;resetAccount();try{await rpc('ugu188_logout',{ticket:t})}catch{}await showAlbums()};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
$('auth').addEventListener('close',()=>{$('pass').value='';$('repeat').value='';if(!me)afterLogin=null});
function tabState(mine){$('allBtn').setAttribute('aria-pressed',String(!mine));$('mineBtn').setAttribute('aria-pressed',String(mine))}
const imageCache=new Map();
async function photoUrl(id){
 if(imageCache.has(id))return imageCache.get(id);
 const promise=api('image',{id},false).then(r=>{let b=atob(r.data);let bytes=Uint8Array.from(b,c=>c.charCodeAt(0));return URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))}).catch(e=>{imageCache.delete(id);throw e});
 imageCache.set(id,promise);return promise;
}
const pictureObserver=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){pictureObserver.unobserve(e.target);loadImage(e.target)}}),{rootMargin:'180px'}):null;
async function loadImage(img){try{let url=await photoUrl(img.dataset.photo);if(img.isConnected){img.src=url;img.hidden=false}}catch{if(img.isConnected){img.alt='Фото недоступно';img.parentElement.title='Фото недоступно'}}}
function lazyImage(id,alt){let im=make('img');im.alt=alt;im.hidden=false;im.dataset.photo=id;im.decoding='async';if(pictureObserver)pictureObserver.observe(im);else loadImage(im);return im}
function empty(text,sub,button){let el=make('div','empty');el.append(make('div','snow','❄'),make('b','',text),make('p','muted',sub));if(button)el.append(button);return el}
function albumCard(a){
 const b=make('button','album-card');b.type='button';b.setAttribute('aria-label','Открыть альбом '+a.nick);
 const cover=make('div','coverart');cover.append(make('span','flake','❄'));if(a.cover_id)cover.append(lazyImage(a.cover_id,'Обложка альбома '+a.nick));
 const label=make('div','album-label');label.append(make('h3','',a.nick),make('span','muted',a.count+' фото ›'));b.append(cover,label);b.onclick=()=>showDetail(a.id);return b
}
async function showAlbums(append=false){
 const g=++viewGeneration;activeAlbum=null;tabState(false);$('heading').textContent='Альбомы игроков';$('gallery').hidden=false;$('detail').hidden=true;$('more').hidden=true;
 if(!append){offset=0;$('albums').replaceChildren();status('Загружаю альбомы…')}
 try{const r=await api('albums',{offset});if(g!==viewGeneration)return;status('');if(me)me.album=r.mine;
 const a=r.albums||[];if(!append&&!a.length){let b=make('button','primary','Создать мой альбом');b.onclick=goMine;const el=empty('Первые страницы зимы ещё ждут своих фотографий','Стань первым, кто поделится новогодним снимком.',b);el.style.gridColumn='1/-1';$('albums').append(el)}
 a.slice(0,20).forEach(item=>$('albums').append(albumCard(item)));offset+=Math.min(20,a.length);$('more').hidden=a.length<=20;
 }catch(e){if(g===viewGeneration)status(e.message)}
}
$('more').onclick=()=>showAlbums(true);
$('allBtn').onclick=$('backBtn').onclick=()=>showAlbums();
async function goMine(){requireLogin(async()=>{try{if(!me.album){const r=await api('create');me.album=r.album}await showDetail(me.album)}catch(e){status(e.message)}})}
$('mineBtn').onclick=$('heroMine').onclick=goMine;
function framedPhoto(p,big=false){let frame=make('div','frame');frame.dataset.frame=frames[p.frame]?p.frame:'frost';let body=make('div','frame-inner');body.style.setProperty('--ratio',Math.max(1,p.width)+'/'+Math.max(1,p.height));body.append(make('span','flake','❄'),lazyImage(p.id,p.caption||'Новогодняя фотография'));frame.append(body);return frame}
function showZoom(p){$('zoomTitle').textContent=p.caption||'Фотография';let frame=make('div','frame');frame.dataset.frame=frames[p.frame]?p.frame:'frost';const img=lazyImage(p.id,p.caption||'Новогодняя фотография');frame.append(img);$('zoomBody').replaceChildren(frame);$('zoom').showModal();loadImage(img)}
function photoCard(p,own){const card=make('article','photo-card');const imageBtn=make('button','imagebutton');imageBtn.setAttribute('aria-label','Увеличить фотографию');imageBtn.append(framedPhoto(p));imageBtn.onclick=()=>showZoom(p);card.append(imageBtn);
 if(p.caption)card.append(make('p','caption',p.caption));const date=make('time','',new Date(p.created_at).toLocaleDateString('ru-RU',{day:'numeric',month:'long'}));date.dateTime=p.created_at;card.append(date);
 let reactions=make('div','reactions');
 for(const [k,v] of Object.entries(emoji)){let b=make('button','',v+' '+(p.counts?.[k]||0));b.setAttribute('aria-label',({heart:'Нравится',wow:'Восторг',fire:'Огонь',snow:'Снежинка'})[k]+' '+(p.counts?.[k]||0));b.setAttribute('aria-pressed',String(p.mine===k));b.onclick=()=>requireLogin(async()=>{busy(b,true);try{await api('react',{id:p.id,reaction:k});await showDetail(activeAlbum,{preserve:true})}catch(e){status(e.message)}finally{busy(b,false)}});reactions.append(b)}
 card.append(reactions);let a=make('div','actions');
 if(own){let edit=make('button','','Сменить рамку');edit.onclick=()=>openUpload(p);let del=make('button','danger','Удалить');del.onclick=async()=>{if(!confirm('Удалить эту фотографию из альбома?'))return;busy(del,true);try{await api('delete',{id:p.id});let c=imageCache.get(p.id);imageCache.delete(p.id);if(c)c.then(url=>URL.revokeObjectURL(url)).catch(()=>{});await showDetail(activeAlbum,{preserve:true})}catch(e){status(e.message)}finally{busy(del,false)}};a.append(edit,del)}
 else{let b=make('button','','Пожаловаться');b.onclick=()=>requireLogin(()=>{reportId=p.id;$('report').showModal()});a.append(b)}
 card.append(a);return card
}
async function showDetail(id,opts={}){
 if(!id)return showAlbums();let g=++viewGeneration;activeAlbum=id;$('gallery').hidden=true;$('detail').hidden=false;$('uploadBtn').hidden=true;
 if(!opts.preserve){$('photoCards').replaceChildren();status('Загружаю фотографии…')}
 try{let r=await api('photos',{album:id});if(g!==viewGeneration)return;if(!r.nick){status('Альбом не найден.');$('heading').textContent='Альбом';return}
 status('');$('heading').textContent='Альбом · '+r.nick;tabState(r.own);$('uploadBtn').hidden=!r.own;$('photoCards').replaceChildren();
 if(r.photos.length===0){let b=null;if(r.own){b=make('button','primary','Добавить фото');b.onclick=()=>openUpload()}let el=empty('Здесь пока нет фотографий',r.own?'Добавь первый снимок и выбери рамку.':'Фото появятся, когда игрок добавит их.',b);el.style.columnSpan='all';$('photoCards').append(el)}else r.photos.forEach(p=>$('photoCards').append(photoCard(p,r.own)));
 }catch(e){if(g===viewGeneration)status(e.message)}
}
function drawFrames(){const root=$('frameChoices');root.replaceChildren();for(const [id,title] of Object.entries(frames)){let btn=make('button');btn.type='button';btn.setAttribute('aria-pressed',String(id===selectedFrame));let f=make('span','frame');f.dataset.frame=id;f.append(make('span','frame-inner'));btn.append(f,make('span','framename',title));btn.onclick=()=>{selectedFrame=id;$('previewFrame').dataset.frame=id;drawFrames()};root.append(btn)}}
function clearPreview(){const img=$('previewImage');if(uploadData?.url)URL.revokeObjectURL(uploadData.url);uploadData=null;img.removeAttribute('src');img.hidden=true;$('previewBox').style.setProperty('--ratio','4/3')}
async function openUpload(p=null){editPhoto=p;photoGeneration++;clearPreview();busy($('publishBtn'),false);selectedFrame=p?.frame||'frost';$('previewFrame').dataset.frame=selectedFrame;drawFrames();$('caption').value=p?.caption||'';$('file').value='';$('consent').checked=false;$('fileLabel').hidden=!!p;$('consentLabel').hidden=!!p;$('uploadTitle').textContent=p?'Изменить рамку и подпись':'Добавить фотографию';$('publishBtn').textContent=p?'Сохранить':'Опубликовать фото';msg($('uploadError'),'');$('upload').showModal();
 if(p){try{let url=await photoUrl(p.id);if(editPhoto?.id!==p.id||!$('upload').open)return;$('previewImage').src=url;$('previewImage').hidden=false;$('previewBox').style.setProperty('--ratio',p.width+'/'+p.height)}catch(e){msg($('uploadError'),e.message)}}
}
$('uploadBtn').onclick=()=>openUpload();
$('upload').addEventListener('close',()=>{photoGeneration++;clearPreview();editPhoto=null});
function imageDecode(file){return new Promise((resolve,reject)=>{let url=URL.createObjectURL(file),im=new Image();im.onload=()=>resolve({im,url});im.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Не удалось открыть фото. Выбери JPG, PNG или WebP.'))};im.src=url})}
function canvasBlob(canvas,quality){return new Promise((resolve,reject)=>canvas.toBlob(b=>b&&b.type==='image/webp'?resolve(b):reject(Error('Этот браузер не смог подготовить WebP. Попробуй другой браузер.')),'image/webp',quality))}
function encodeBlob(blob){return new Promise((resolve,reject)=>{let reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(Error('Не удалось прочитать фото.'));reader.readAsDataURL(blob)})}
async function preparePhoto(file){
 if(!file||file.size>20*1024*1024)throw Error('Выбери фото размером не больше 20 МБ.');
 const {im,url}=await imageDecode(file);
 try{if(!im.naturalWidth||!im.naturalHeight||im.naturalWidth*im.naturalHeight>80000000)throw Error('Слишком большое разрешение фото.');
 let scale=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),blob,canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});
 for(let r=0;r<6;r++){canvas.width=Math.max(1,Math.round(im.naturalWidth*scale));canvas.height=Math.max(1,Math.round(im.naturalHeight*scale));ctx.fillStyle='#182a34';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(im,0,0,canvas.width,canvas.height);for(const q of [.9,.78,.67]){blob=await canvasBlob(canvas,q);if(blob.size<=450000)return{width:canvas.width,height:canvas.height,data:await encodeBlob(blob),url:URL.createObjectURL(blob)}}scale*=.8}
 throw Error('Фото слишком большое. Попробуй другое.');
 }finally{URL.revokeObjectURL(url)}
}
$('file').onchange=async()=>{const gen=++photoGeneration;clearPreview();msg($('uploadError'),'');if(!$('file').files[0])return;busy($('publishBtn'),true);try{let data=await preparePhoto($('file').files[0]);if(gen!==photoGeneration){URL.revokeObjectURL(data.url);return}uploadData=data;$('previewBox').style.setProperty('--ratio',data.width+'/'+data.height);$('previewImage').src=data.url;$('previewImage').hidden=false}catch(e){if(gen===photoGeneration)msg($('uploadError'),e.message)}finally{if(gen===photoGeneration)busy($('publishBtn'),false)}};
$('uploadForm').onsubmit=async e=>{e.preventDefault();if(!editPhoto&&(!uploadData||!$('consent').checked)){msg($('uploadError'),!uploadData?'Сначала выбери фото.':'Подтверди разрешение на публикацию.');return}
 busy($('publishBtn'),true);msg($('uploadError'),'');try{let cap=$('caption').value.trim(),r;if(editPhoto)r=await api('edit',{id:editPhoto.id,caption:cap,frame:selectedFrame});else r=await api('upload',{data:uploadData.data,width:uploadData.width,height:uploadData.height,caption:cap,frame:selectedFrame,confirmed:true});if(r.album)me.album=r.album;$('upload').close();await showDetail(me.album||activeAlbum);status('Готово! Фото в твоём альбоме.')}catch(e){msg($('uploadError'),e.message)}finally{busy($('publishBtn'),false)}};
$('reportForm').onsubmit=async e=>{e.preventDefault();busy($('reportSubmit'),true);try{await api('report',{id:reportId,reason:$('reason').value});$('report').close();status('Жалоба отправлена администрации.')}catch(e){status(e.message);$('report').close()}finally{busy($('reportSubmit'),false)}};
(async()=>{renderAccount();drawFrames();await loadAccount();const id=new URL(location.href).searchParams.get('album');if(id&&/^[0-9a-f-]{36}$/i.test(id))await showDetail(id);else await showAlbums()})();
})();