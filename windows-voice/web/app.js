const el=id=>document.getElementById(id), statusText=s=>el('status').textContent=s;
let turns=[],current;
const prefs=new URLSearchParams(location.hash.slice(1));
function setting(key,allowed,defaultValue){
 const value=prefs.get(key)||localStorage.getItem('bn-'+key);
 const chosen=allowed.includes(value)?value:defaultValue;
 localStorage.setItem('bn-'+key,chosen);return Number(chosen);
}
const speed=setting('rate',['0.85','1','1.15'],'1');
const pauseSeconds=setting('pause',['0.7','1','1.5'],'1');
el('prefs').textContent='سرعت صدا '+speed+' برابر · مکث '+pauseSeconds+' ثانیه';
fetch('/health').then(r=>r.json()).then(s=>{
 el('ready').textContent='صدای فارسی و تشخیص گفتار آماده‌اند. '+(s.chat?'مدل پاسخ‌گو نصب است.':'برای چت، Ollama را اجرا و مدل qwen2.5:3b را نصب کنید.');
}).catch(()=>el('ready').textContent='وضعیت مدل پاسخ‌گو مشخص نیست.');
function stop(){
 const r=current;current=null;
 if(r){r.abort.abort();r.audio?.pause();r.stream?.getTracks().forEach(t=>t.stop());r.ctx?.close();if(r.url)URL.revokeObjectURL(r.url)}
 for(const id of ['live','test','send','read'])el(id).disabled=false;
 statusText('متوقف شد.');
}
function check(r){if(r!==current)throw Error('متوقف شد')}
async function post(r,path,body){
 check(r);const res=await fetch(path,{method:'POST',body,signal:r.abort.signal,headers:{'X-Banagar':'1'}});
 if(!res.ok)throw Error(await res.text());return res
}
function show(role,content){
 turns.push({role,content});const p=document.createElement('p');p.className=role==='user'?'me':'';
 p.textContent=(role==='user'?'شما · ':'بناگر · ')+content;el('log').append(p);p.scrollIntoView({block:'nearest'});
}
async function play(r,text){
 statusText('در حال پخش صدا…');
 const blob=await (await post(r,'/voice',text)).blob();check(r);
 r.url=URL.createObjectURL(blob);r.audio.src=r.url;r.audio.playbackRate=speed;
 await new Promise((ok,fail)=>{
   r.audio.onended=ok;r.audio.onerror=()=>fail(Error('پخش صدا ممکن نشد.'));
   r.audio.play().catch(fail)
 });
 URL.revokeObjectURL(r.url);r.url=null;
}
async function listen(r){
 const ctx=r.ctx;await ctx.resume();check(r);
 const mic=ctx.createMediaStreamSource(r.stream),node=ctx.createScriptProcessor(2048,1,1);
 let samples=[],started=false,last=0;
 statusText('گوش می‌دهم…');
 try{return await new Promise((resolve,reject)=>{
  const cancel=()=>reject(Error('توقف'));
  r.abort.signal.addEventListener('abort',cancel,{once:true});
  node.onaudioprocess=e=>{
   const a=e.inputBuffer.getChannelData(0);let power=0;
   for(const v of a)power+=v*v;
   samples.push(new Float32Array(a));
   if(Math.sqrt(power/a.length)>.016){started=true;last=samples.length}
   if(!started&&samples.length>4)samples.shift();
   if(started&&((samples.length-last)*2048>ctx.sampleRate*pauseSeconds||samples.length*2048>ctx.sampleRate*25)){
    node.onaudioprocess=null;r.abort.signal.removeEventListener('abort',cancel);
    const step=ctx.sampleRate/16000,pcm=new Int16Array(Math.floor(samples.length*2048/step));
    for(let i=0;i<pcm.length;i++){const j=Math.floor(i*step);pcm[i]=Math.round(32767*Math.min(1,Math.max(-1,samples[j>>11][j%2048])))}
    resolve(pcm.buffer)
   }
  };
  mic.connect(node);node.connect(ctx.destination)
 })}finally{mic.disconnect();node.disconnect()}
}
async function run(mode){
 const input=el('q').value.trim();
 if(['send','read'].includes(mode)&&!input)return statusText('اول متن را بنویسید.');
 stop();const r=current={abort:new AbortController(),audio:new Audio()};
 for(const id of ['live','test','send','read'])el(id).disabled=true;
 let note='پخش کامل شد.';
 try{
  if(mode==='test'||mode==='read')return await play(r,mode==='test'?'سلام، من دستیار هوشمند بناگر هستم.':input);
  if(mode==='live'){
   statusText('منتظر اجازهٔ میکروفون…');r.ctx=new AudioContext();
   r.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
   if(current!==r){r.stream.getTracks().forEach(t=>t.stop());return}
  }
  do{
   check(r);let q=input;
   if(mode==='live'){
    const pcm=await listen(r);check(r);statusText('تبدیل گفتار به متن…');
    q=(await (await post(r,'/listen',pcm)).text()).trim();check(r);if(!q)continue;
   }
   show('user',q);statusText('در حال آماده‌سازی پاسخ روی رایانه…');
   const a=await (await post(r,'/chat',JSON.stringify(turns.slice(-8)))).text();check(r);
   show('assistant',a);if(mode==='send')el('q').value='';await play(r,a);
  }while(mode==='live')
 }catch(e){note=e.name==='NotAllowedError'?'مجوز میکروفون یا پخش صدا را بررسی کنید.':e.message}
 finally{if(current===r){stop();statusText(note)}}
}
for(const id of ['live','test','send','read'])el(id).onclick=()=>run(id);
el('stop').onclick=stop;el('clear').onclick=()=>{stop();turns=[];el('log').replaceChildren()};
window.addEventListener('pagehide',stop);
