'use strict';
const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const nav=one('#links'),menu=one('#hamburger');
function toggleMenu(show){
 nav.classList.toggle('reveal',show);
 menu.setAttribute('aria-expanded',show);
 menu.setAttribute('aria-label',show?'Закрыть меню':'Открыть меню');
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('reveal'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('reveal')){toggleMenu(false);menu.focus()}});
document.addEventListener('focusin',e=>{if(!one('#bar').contains(e.target))toggleMenu(false)});
all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
all('dialog').forEach(d=>d.addEventListener('click',e=>{
 if(e.target!==d)return;
 const r=d.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
}));
one('#dlist').innerHTML=one('#decks').innerHTML;
one('[data-files]').onclick=()=>one('#decksDialog').showModal();
const steps=all('#stages details'),targets=['incoming','knowledge','voice'],links=['Проверить номер','Посмотреть ответ АБУК','Надиктовать итог'];
const statuses=['Входящий звонок','Консультация','Записи сверены'];
const phaseIcons=['.phone .i','.i-MessagesSquare','.i-CircleCheck'].map(sel=>one(sel).cloneNode(true));
steps.forEach((s,i)=>{
 s.querySelector('summary').onclick=e=>{
  e.preventDefault();
  if(s.open){s.open=false;return}
  steps.forEach((t,k)=>{t.open=i===k;one('#sample'+k).hidden=k!==i});
  one('#phase').replaceChildren(phaseIcons[i],document.createTextNode(statuses[i]));
  one('#example').href='demo.html#'+targets[i];
  one('#example').textContent=links[i];
 };
});
const film=one('#film'),quick=one('#quick'),player=one('#player'),movie=one('#video .movie');
const versions={
 full:{file:'screen-recording',label:'Запись работы AI-ассистента в тестовой CRM',note:'Запись экрана · Прототип в тестовой CRM',download:'Kuluev_AI_Demo.mp4'},
 short:{file:'prototype',label:'Демонстрация голосового ввода в тестовой CRM',note:'23 октября 2026 · 30 секунд · Без звука',download:'Kuluev_CRM_Demo_30s.mp4'}
};
let currentCut='full',lastTimes={full:0,short:0};
function playAt(v,t=0){
 v.currentTime=t;
 v.play()?.catch(()=>{v.controls=true});
}
function highlight(){
 const buttons=all('#moments-'+currentCut+' button');
 const t=film.currentTime;
 buttons.forEach((b,i)=>{
  const active=t>=Number(b.dataset.at)&&(!buttons[i+1]||t<Number(buttons[i+1].dataset.at));
  b.classList.toggle('active',active);
  if(active)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')
 });
}
for(const btn of all('[data-cut]'))btn.onclick=()=>{
 const next=btn.dataset.cut;
 if(next===currentCut)return;
 const version=versions[next];
 film.pause();
 lastTimes[currentCut]=film.ended?0:film.currentTime;
 currentCut=next;
 all('[data-cut]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
 for(const key of Object.keys(versions))one('#moments-'+key).hidden=key!==next;
 movie.classList.toggle('portrait',next==='full');
 const src='assets/'+version.file;
 film.poster=src+'.webp';film.src=src+'.mp4';film.setAttribute('aria-label',version.label);
 film.querySelector('a').href=film.src;
 const dl=one('.media a[download]');dl.href=film.src;dl.download=version.download;
 one('.cutnote').textContent=version.note;
 film.load();
 if(lastTimes[next])film.currentTime=lastTimes[next];
 highlight();
};
one('[data-play]').onclick=()=>{film.pause();player.showModal();playAt(quick)};
all('.chapters button').forEach(b=>b.onclick=()=>{
 playAt(film,Number(b.dataset.at));
 const box=film.getBoundingClientRect();
 if(box.top<0||box.bottom>innerHeight)film.scrollIntoView({block:'center'});
});
film.ontimeupdate=film.onseeked=highlight;highlight();
let expanded=null;
function collapse(){
 if(!expanded)return;
 const {frame,trigger}=expanded;
 frame.classList.remove('fill-screen');frame.querySelector('.exit-screen').hidden=true;
 document.documentElement.classList.remove('watching');expanded=null;
 if(trigger.getClientRects().length)trigger.focus({preventScroll:true});
}
function fill(v,trigger){
 const frame=v.closest('.frame'),back=frame.querySelector('.exit-screen');
 expanded={frame,trigger};document.documentElement.classList.add('watching');
 frame.classList.add('fill-screen');back.hidden=false;back.onclick=collapse;back.focus();
}
for(const trigger of all('[data-expand]'))trigger.onclick=async()=>{
 const v=document.getElementById(trigger.dataset.expand);
 if(v.ended)v.currentTime=0;
 if(v.paused)v.play()?.catch(()=>{v.controls=true});
 try{
  if(v.webkitEnterFullscreen&&v.webkitSupportsFullscreen!==false){v.webkitEnterFullscreen();return}
  if(v.requestFullscreen&&document.fullscreenEnabled){await v.requestFullscreen();return}
  if(v.webkitRequestFullscreen&&document.webkitFullscreenEnabled){v.webkitRequestFullscreen();return}
 }catch(_){}
 fill(v,trigger);
};
player.onclose=()=>{collapse();quick.pause()};
player.oncancel=e=>{if(expanded){e.preventDefault();collapse()}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded){e.preventDefault();collapse()}});
for(const v of [film,quick]){
 v.addEventListener('error',()=>{
  if(v===film)one('.cutnote').textContent='Видео не загрузилось. Откройте запись через «Скачать».';
  else one('#player .caption span').textContent='Закройте окно и откройте раздел «Видео».';
 });
}
/* Optional private recordings never leave this browser. */
const list=one('#extras'),fileStatus=one('#fileStatus'),vDialog=one('#videos'),picker=one('#localVideo');
let opened,objectUrls=[];
function database(){
 if(opened)return opened;
 opened=new Promise((resolve,reject)=>{
  const req=indexedDB.open('kuluev-demo-recordings',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('recordings',{keyPath:'id',autoIncrement:true});
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
 });return opened;
}
async function record(method,entry){
 const db=await database();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('recordings',method==='getAll'?'readonly':'readwrite'), store=tx.objectStore('recordings');
  const op=method==='getAll'?store.getAll():store[method](entry);
  tx.oncomplete=()=>resolve(op.result);tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);
 });
}
function clearExtras(){list.querySelectorAll('video').forEach(v=>v.pause());objectUrls.forEach(x=>URL.revokeObjectURL(x));objectUrls=[];list.replaceChildren()}
async function showExtras(){
 let rows;
 try{rows=await record('getAll')}catch(e){fileStatus.textContent='Браузер заблокировал локальное хранилище. Разрешите сохранение данных сайта.';return}
 one('#addVideo').lastChild.textContent=rows.length?'Мои видео ('+rows.length+')':'Добавить видео';
 if(!vDialog.open)return;
 clearExtras();
 for(let row of rows){
  const item=document.createElement('article');item.className='extra';
  const head=document.createElement('div'),b=document.createElement('b'),del=document.createElement('button'),v=document.createElement('video');
  b.textContent=row.name;del.textContent='Убрать';del.onclick=async()=>{
   if(!confirm('Убрать «'+row.name+'» из этого браузера?'))return;
   try{await record('delete',row.id);fileStatus.textContent='Видео убрано.';await showExtras()}catch(e){fileStatus.textContent='Не удалось удалить запись. Попробуйте ещё раз.'}
  };
  v.src=URL.createObjectURL(row.file);objectUrls.push(v.src);v.controls=true;v.playsInline=true;v.preload='metadata';
  v.onplay=()=>list.querySelectorAll('video').forEach(other=>{if(v!==other)other.pause()});
  v.onerror=()=>{fileStatus.textContent='Браузер не смог воспроизвести ролик. Попробуйте MP4 с кодеком H.264.'};
  head.append(b,del);item.append(head,v);list.append(item)
 }
}
one('#addVideo').onclick=()=>{film.pause();fileStatus.textContent='';vDialog.showModal();showExtras()};
vDialog.onclose=clearExtras;
picker.onchange=async()=>{
 const file=picker.files?.[0];if(!file)return;picker.value='';
 if(!file.type.startsWith('video/')){fileStatus.textContent='Выберите видеофайл.';return}
 try{
  picker.disabled=true;fileStatus.textContent='Сохраняю в этом браузере…';
  await record('add',{name:file.name,file});await showExtras();fileStatus.textContent='Видео сохранено только в этом браузере.';
 }catch(e){fileStatus.textContent='Браузер не смог сохранить видео. Проверьте свободное место или выберите файл меньшего размера.'}
 finally{picker.disabled=false}
};
if('indexedDB' in window)database().then(()=>record('getAll')).then(rows=>{if(rows.length)one('#addVideo').lastChild.textContent='Мои видео ('+rows.length+')'}).catch(()=>{});
