/* BANAGAR: one offline speech controller for all app surfaces.
 * Voice: Mana / tiny-ava v2 (Mehdi Allahyari / OncillaAI, CC BY 4.0).
 * Model download is initiated only by user; no text, audio or credentials are sent. */
(function(){
'use strict';
const PREF='bn.hadi.natural.v2';let worker=null,seq=0,job=null,context=null,installed=false,installing=false,checked=false,pending=new Map(),listener=null;
const cfg=()=>{try{return JSON.parse(localStorage.getItem(PREF)||'{}')}catch{return {}}};
function write(p){try{localStorage.setItem(PREF,JSON.stringify({...cfg(),...p}))}catch{};changed()}
const selected=()=>cfg().voice==='mana';
const setting=(k,v)=>{const a=Number(cfg()[k]);return Number.isFinite(a)&&a>0?a:v};
function details(){return {supported:!!(window.Worker&&window.WebAssembly&&window.caches&&window.AudioContext||window.Worker&&window.WebAssembly&&window.caches&&window.webkitAudioContext),installed,installing,checked,selected:selected(),rate:setting('rate',.96),pause:setting('pause',1)}}
function changed(){window.dispatchEvent(new Event('banagar-hadi-voice-change'))}
function status(s,p){listener?.(s,p);changed()}
function errText(e){const s=String(e||'');if(s.includes('MODEL_NOT_INSTALLED'))return 'مدل فارسی روی این دستگاه نصب نیست.';if(s.includes('MODEL_INTEGRITY'))return 'تطابق فایل مدل تأیید نشد؛ دوباره نصب کنید.';if(s.includes('MODEL_DOWNLOAD_HTTP'))return 'دریافت فایل مدل ناموفق بود؛ اینترنت را بررسی کنید.';if(s.includes('TEXT_TOO_LONG'))return 'متن طولانی است؛ متن را کوتاه‌تر کنید.';if(s.includes('UNSUPPORTED_PHONEMES'))return 'تلفظ این بخش از متن پشتیبانی نشد.';return 'موتور زنانه فارسی آماده نشد؛ حافظه دستگاه، مرورگر و اینترنتِ نصب اول را بررسی کنید.'}
function clearPending(){for(const [id,p] of pending){clearTimeout(p.timer);p.reject(Error('STOPPED'))}pending.clear()}
function destroy(){clearPending();worker?.terminate();worker=null}
function ensure(){
 if(worker)return worker;
 if(!details().supported)throw Error('UNSUPPORTED_BROWSER');
 worker=new Worker(new URL('bn-hadi-worker.js',document.baseURI));
 worker.onmessage=e=>{
  const m=e.data||{};if(m.type==='status'){if(installing)status(m.text,m.progress);return}
  const p=pending.get(m.id);if(p){if(m.type==='ready'||m.type==='cache_status'||m.type==='error'){pending.delete(m.id);clearTimeout(p.timer);m.type==='error'?p.reject(Error(m.message)):p.resolve(m)}}
  const j=job;if(!j||m.id!==j.id)return;
  if(m.type==='chunk')schedule(j,m);
  else if(m.type==='done'){j.generated=true;settle(j)}
  else if(m.type==='error'){j.generated=true;finish(j,false,errText(m.message));}
 };
 worker.onerror=()=>{if(job)finish(job,false,'اجرای موتور صوتی در این مرورگر ناموفق بود.');destroy();installing=false;status('اجرای موتور صوتی ناموفق بود.')};
 return worker
}
function request(type,timeout){return new Promise((resolve,reject)=>{let id=++seq;const w=ensure();const timer=setTimeout(()=>{pending.delete(id);reject(Error('TIMEOUT'));destroy()},timeout);pending.set(id,{resolve,reject,timer});w.postMessage({type,id})})}
async function check(){if(!details().supported){checked=true;changed();return false}
 try{const r=await request('check',10000);installed=r.installed===true;checked=true;changed();return installed}catch{checked=true;changed();return false}}
async function unlock(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('UNSUPPORTED_BROWSER');if(!context||context.state==='closed')context=new AC();if(context.state==='suspended')await context.resume();if(context.state!=='running')throw Error('AUDIO_BLOCKED');return context}
async function install(onStatus){
 if(installing)return false;stop();installing=true;listener=typeof onStatus==='function'?onStatus:null;changed();
 // Unlock audio while the click's user gesture is available. If unavailable, the later test can unlock it.
 void unlock().catch(()=>{});
 try{await request('install',300000);installed=true;checked=true;write({voice:'mana'});status('مدل زنانه نصب شد؛ آزمون صدا را بزنید.',1);return true}
 catch(e){status(errText(e.message),null);return false}
 finally{installing=false;listener=null;changed()}
}
function finish(j,ok,message=''){if(job!==j)return;job=null;clearTimeout(j.timer);for(const s of j.sources){try{s.onended=null;s.stop();s.disconnect()}catch{}}j.sources.clear();j.resolve({ok,error:message});changed()}
function stop(){if(!job)return;const j=job;const generating=!j.generated;finish(j,false,'متوقف شد');if(generating)destroy()}
function settle(j){if(job===j&&j.generated&&!j.sources.size)finish(j,j.chunks>0,j.chunks?'':'صدای معتبر تولید نشد.')}
function schedule(j,m){
 if(job!==j||!context||!(m.audio instanceof Float32Array)||m.sampleRate!==24000||!m.audio.length||m.audio.length>24000*35){finish(j,false,'صدای مدل معتبر نیست.');destroy();return}
 try{
  const b=context.createBuffer(1,m.audio.length,24000);b.copyToChannel(m.audio,0);
  const s=context.createBufferSource();s.buffer=b;s.connect(context.destination);j.sources.add(s);j.chunks++;
  const when=Math.max(context.currentTime+.035,j.next||0);s.onended=()=>{j.sources.delete(s);try{s.disconnect()}catch{};settle(j)};s.start(when);
  j.next=when+b.duration+Math.max(0,Math.min(.8,(Number(m.pauseMs)||0)/1000));
 }catch{finish(j,false,'پخش صدای فارسی ناموفق بود.');destroy()}
}
async function speak(text){
 if(!selected())return {ok:false,error:'صدای زنانه فعال نیست.'};
 if(installing)return {ok:false,error:'نصب مدل هنوز کامل نشده است.'};stop();
 try{await unlock()}catch{return {ok:false,error:'برای فعال کردن پخش صدا، یک‌بار دکمه آزمون صدا را بزنید.'}}
 if(!installed&&!await check())return {ok:false,error:'مدل زنانه روی این دستگاه نصب نیست.'};
 return new Promise(resolve=>{
  try{const w=ensure(),id=++seq,j={id,resolve,sources:new Set(),next:0,chunks:0,generated:false,timer:null};job=j;
   j.timer=setTimeout(()=>{finish(j,false,'زمان پاسخ صوتی تمام شد.');destroy()},240000);
   w.postMessage({type:'speak',id,text:String(text||'').slice(0,3500),speed:setting('rate',.96),pauseScale:setting('pause',1)});changed()
  }catch(e){if(job)finish(job,false,errText(e.message));else resolve({ok:false,error:errText(e.message)})}
 })
}
function choose(v){if(v==='mana'&&!installed)return false;stop();write({voice:v==='mana'?'mana':'classic'});return true}
function configure(rate,pause){write({rate:Math.max(.85,Math.min(1.15,Number(rate)||.96)),pause:Math.max(.45,Math.min(1.9,Number(pause)||1))})}
Object.defineProperty(window,'BanagarLocalVoice',{value:Object.freeze({details,check,install,selected,speak,stop,choose,configure,unlock}),writable:false});
window.addEventListener('pagehide',()=>{stop();destroy();try{context?.close()}catch{};context=null});
})();
