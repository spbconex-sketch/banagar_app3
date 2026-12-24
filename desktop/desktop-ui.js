/* BANAGAR 18 · Desktop-only presentation and offline voice bridge. */
(function(){
"use strict";
const api=window.BanagarDesktop;if(!api)return;
let token=0,stream=null,context=null,audio=null,finishPlayback=null,recordDone=null,busy=false;
const err=e=>({ok:false,error:e?.message||String(e)});
function stop(){
 ++token;if(stream){stream.getTracks().forEach(x=>x.stop());stream=null}if(context){context.close().catch(()=>{});context=null}
 if(recordDone){const f=recordDone;recordDone=null;f()}if(finishPlayback){const f=finishPlayback;finishPlayback=null;f(false)}
 if(audio){audio.pause();audio=null}api.voiceStop().catch(()=>{});
}
// Split long Persian text at sentence/word boundaries: first audio can start sooner,
// and no request exceeds the older HUB /voice endpoint limit. Preserve real characters.
function voiceChunks(text,limit=420){
 const out=[];let rest=String(text||'').trim();
 while(rest.length>limit){let cut=limit;const prefix=rest.slice(0,limit+1);
  for(const re of [/[.!?؟؛\n](?:\s|$)/g,/\s/g]){const matches=[...prefix.matchAll(re)],last=matches.at(-1);if(last&&last.index>=Math.floor(limit*.45)){cut=last.index+1;break}}
  if(cut>limit)cut=limit;
  if(/[\uD800-\uDBFF]/.test(rest[cut-1]))cut--;
  const part=rest.slice(0,cut).trim();if(part)out.push(part);rest=rest.slice(cut).trim();
 }if(rest)out.push(rest);return out;
}
async function speak(text,rate=1){
 const id=++token;if(finishPlayback)finishPlayback(false);
 const chunks=voiceChunks(text);if(!chunks.length)return {ok:false,error:'متن گفتار خالی است.'};
 const speed=Math.max(.8,Math.min(1.25,Number(rate)||1));
 try{
  for(const part of chunks){
   if(id!==token)return {ok:false,error:'متوقف شد.'};
   const r=await api.voiceSpeak(part,1);
   if(id!==token)return {ok:false,error:'متوقف شد.'};
   if(!r?.ok||!r.wav)return r||{ok:false,error:'صدای فارسی در دسترس نیست.'};
   const bytes=Uint8Array.from(atob(r.wav),x=>x.charCodeAt(0)),url=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));
   const played=await new Promise(resolve=>{let settled=false;const a=new Audio(url);a.playbackRate=speed;a.preservesPitch=true;audio=a;const done=ok=>{if(settled)return;settled=true;a.pause();URL.revokeObjectURL(url);if(audio===a)audio=null;if(finishPlayback===done)finishPlayback=null;resolve(ok)};finishPlayback=done;a.onended=()=>done(true);a.onerror=()=>done(false);a.play().catch(()=>done(false))});
   if(!played||id!==token)return {ok:false,error:'پخش صدا متوقف شد یا پایان موفق نداشت.'};
  }
  return {ok:true};
 }catch(e){return err(e)}
}
function toPCM(parts,rate){
 const n=parts.reduce((s,x)=>s+x.length,0),x=new Float32Array(n);let off=0;for(const p of parts){x.set(p,off);off+=p.length}
 const len=Math.floor(n*16000/rate),out=new Uint8Array(len*2),v=new DataView(out.buffer);
 for(let i=0;i<len;i++){const pos=i*rate/16000,lo=Math.min(n-1,Math.floor(pos)),hi=Math.min(n-1,lo+1),f=pos-lo,z=Math.max(-1,Math.min(1,x[lo]*(1-f)+x[hi]*f));v.setInt16(i*2,z<0?z*32768:z*32767,true)}
 let s='';for(let i=0;i<out.length;i+=8192)s+=String.fromCharCode(...out.subarray(i,i+8192));return btoa(s)
}
async function listen(){
 if(busy)return {ok:false,error:'میکروفون در حال استفاده است.'};
 const id=++token;busy=true;let c=null,m=null,node=null,timer;
 try{
  const status=await (api.voiceRecognitionStatus?.()||api.voiceStatus());if(!(status.recognitionReady??status.ready))throw Error('مدل تشخیص گفتار فارسی نصب نیست؛ از تنظیمات ویندوز آن را نصب کنید.');
  m=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true},video:false});
  if(id!==token)return {ok:false,error:'لغو شد.'};stream=m;
  c=new AudioContext();context=c;await c.resume();
  const src=c.createMediaStreamSource(m);node=c.createScriptProcessor(4096,1,1);const gain=c.createGain();gain.gain.value=0;
  let frames=[];node.onaudioprocess=e=>{if(id===token)frames.push(new Float32Array(e.inputBuffer.getChannelData(0)))};
  src.connect(node);node.connect(gain);gain.connect(c.destination);
  await new Promise(resolve=>{recordDone=resolve;timer=setTimeout(resolve,7000)});clearTimeout(timer);recordDone=null;
  node.disconnect();src.disconnect();m.getTracks().forEach(t=>t.stop());stream=null;
  const pcm=toPCM(frames,c.sampleRate);await c.close();context=null;c=null;
  if(id!==token||!pcm)return {ok:false,error:'ضبط لغو شد یا صدا دریافت نشد.'};
  return await api.voiceRecognize(pcm);
 }catch(e){return err(e)}finally{clearTimeout(timer);if(m)m.getTracks().forEach(t=>t.stop());if(c&&c.state!=='closed')c.close().catch(()=>{});stream=null;context=null;busy=false}
}
window.BanagarDesktopVoice=Object.freeze({speak,listen,stop});
const css=document.createElement('style');css.textContent=`
#bn18Winbar{position:fixed;top:8px;left:8px;z-index:10001;display:flex;gap:6px;align-items:center;background:#141b21ee;border:1px solid #6f563c;border-radius:12px;padding:5px;color:#fff;box-shadow:0 6px 24px #0005}
#bn18Winbar button{font-size:12px;min-height:32px;padding:6px 10px;background:#28333a;color:#fff}
#bn18Winbar button:first-child{background:#e58b27;color:#171c21;font-weight:700}
#bn18Console{color:#f4efe8;background:#182128;border:1px solid #9a6a40;border-radius:18px;padding:22px;width:min(760px,94vw);max-height:88vh;overflow:auto;box-shadow:0 20px 70px #0008}
#bn18Console::backdrop{background:#111b23b8}
#bn18Console h2,#bn18Console h3{margin:0 0 12px;color:#ffad59}#bn18Console p{line-height:1.9;margin:6px 0 12px}
#bn18Console .bn18box{padding:16px;border:1px solid #ffffff25;border-radius:12px;margin:12px 0}
#bn18Console .bn18buttons{display:flex;gap:8px;flex-wrap:wrap}
#bn18Console input,#bn18Console select{color:#fff;background:#222e36;border-color:#53606a}
#bn18Console button{background:#e58b27;color:#161c23}#bn18Console button.bn18Secondary{background:#303e46;color:white}
body.bn18desktop #app main{max-width:1480px;margin-inline:auto}
@media(min-width:1050px){body.bn18desktop .pgx .g{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;document.head.append(css);document.body.classList.add('bn18desktop');
const bar=document.createElement('div');bar.id='bn18Winbar';bar.setAttribute('dir','rtl');bar.innerHTML='<button data-act="panel">تنظیمات ویندوز</button><button data-act="fullscreen" title="تمام‌صفحه / F11">تمام‌صفحه</button><button data-act="minimize" aria-label="کوچک‌کردن پنجره">—</button><button data-act="close" aria-label="بستن برنامه">×</button>';document.body.append(bar);
const d=document.createElement('dialog');d.id='bn18Console';d.setAttribute('dir','rtl');d.innerHTML=`
 <div style="display:flex;justify-content:space-between;align-items:center"><h2>بناگر · ویندوز</h2><button class="bn18Secondary" data-act="dismiss">بستن</button></div>
 <p>نسخه ${APP_VERSION} | داده‌های خصوصی روی دستگاه و بانک K؛ انتقال اسناد مجاز فقط با اتصال خصوصی.</p>
 <div class="bn18box"><h3>موتور فارسی هادی</h3><p id="bn18VoiceState" role="status">بررسی مدل…</p>
  <div class="bn18buttons"><button data-act="install">نصب / تعمیر مدل صوتی</button><button data-act="test">آزمایش صدای هادی</button><button data-act="mic">آزمایش میکروفون</button><button class="bn18Secondary" data-act="stop">توقف</button></div>
  <label for="bn18Rate">سرعت خواندن</label><select id="bn18Rate"><option value=".9">آرام</option><option value="1">معمولی</option><option value="1.1">سریع</option></select><p class="mu">برای نصب اول Python 3.12 x64 و اینترنت لازم است. پس از نصب، تولید صدا و تشخیص فارسی روی رایانه انجام می‌شود. سارا هنوز مدل تأییدشده ندارد.</p>
 </div>
 <div class="bn18box" id="bn18AdminBackup"><h3>فایل‌سرور و پشتیبان کامل</h3><p id="bn18BackupState" role="status"></p><div class="bn18buttons"><button data-act="root">انتخاب پوشه</button><button data-act="probe">آزمون دسترسی</button><button data-act="backup">ذخیره بکاپ کامل</button><button data-act="hub">بانک اصلی اطلاعات</button><button data-act="lan">کتابخانه شبکه هادی</button></div><p>اصل کاتالوگ، نقشه، تصاویر، اسناد، محصولات، فروش، سوابق، کاربران و داده‌های فضای کاری انتخاب‌شده در فایل خصوصی .banagar نگه‌داری می‌شوند. برای انتقال به دستگاه بعد، در نصب تازه «انتقال از پشتیبان کامل» را انتخاب کنید. از قرار دادن فایل در GitHub یا پوشه عمومی خودداری کنید.</p></div>
 <div class="bn18box"><h3>به‌روزرسانی</h3><p id="bn18UpdateState" role="status">بررسی فقط انتشار رسمی GitHub؛ هیچ داده کاری ارسال نمی‌شود.</p><div class="bn18buttons"><button data-act="check">بررسی نسخه جدید</button><button data-act="download" hidden>دریافت نسخه امضاشده</button><button data-act="installUpdate" hidden>نصب نسخه تأییدشده</button><button class="bn18Secondary" data-act="release">صفحه انتشار رسمی</button></div><label><input id="bn18Auto" type="checkbox" style="width:auto"> بررسی خودکار هنگام فعالیت (بدون نصب خودکار)</label></div>`;
document.body.append(d);
const voiceState=t=>{document.getElementById('bn18VoiceState').textContent=t};
const backupState=t=>{document.getElementById('bn18BackupState').textContent=t};
const updateState=t=>{document.getElementById('bn18UpdateState').textContent=t};
async function refreshVoice(){const s=await api.voiceStatus();voiceState(s.installing?'در حال نصب…':(s.hubReady?'هسته هادی پاسخ‌گوست؛ پخش را آزمایش کنید.':s.localSpeechReady?'صدای فارسی محلی پشتیبان در دسترس است؛ هسته مرکزی پاسخ نداد.':'صدای فارسی آماده نیست؛ اتصال هسته یا نصب مدل را بررسی کنید.')+' '+(s.recognitionReady?'مدل میکروفون نصب است.':'مدل میکروفون هنوز نصب نیست.'))}
async function probe(){const r=await api.backupStatus();backupState(r.root+' — '+(r.ok?'خواندن و نوشتن آزمایشی موفق بود.':r.message||r.error||'در دسترس نیست.'))}
let checkedAt=0,checking=false;async function check(manual=true){if(checking||(!manual&&Date.now()-checkedAt<30*60*1000))return;checking=true;checkedAt=Date.now();try{const r=await api.checkUpdate();updateState(r.message||r.error||'بررسی ناموفق بود.');d.querySelector('[data-act=download]').hidden=!r.downloadEnabled;d.querySelector('[data-act=installUpdate]').hidden=true;if(r.available&&!r.downloadEnabled)updateState('نسخه رسمی پیدا شد، اما گواهی دائمی ناشر ویندوز هنوز ثبت نشده است.');if(r.available){toast('نسخه ویندوز '+r.version+' در صفحه انتشار رسمی موجود است.');window.bnShowAvailableRelease?.(r)}}catch(e){updateState(e.message)}finally{checking=false}}
function panel(){document.getElementById('bn18AdminBackup').hidden=U?.role!=='admin';document.getElementById('bn18Rate').value=String(D.s.amirRate17412||1);document.getElementById('bn18Auto').checked=L('bn18_win_auto',true);if(!d.open)d.showModal();refreshVoice().catch(e=>voiceState(e.message));if(U?.role==='admin')probe().catch(e=>backupState(e.message))}
window.bn18DesktopPanel=panel;window.bn18DesktopCheck=check;
bar.onclick=e=>{const a=e.target.closest('button')?.dataset.act;if(a==='panel')panel();else if(a==='fullscreen'||a==='minimize'||a==='close')api.windowAction(a)};
d.querySelector('#bn18Rate').onchange=e=>{if(!U){e.target.value=String(D.s.amirRate17412||1);return voiceState('برای ذخیره تنظیم سرعت وارد برنامه شوید.')}D.s.amirRate17412=+e.target.value;sv()};
d.querySelector('#bn18Auto').onchange=e=>{if(U?.role!=='admin'){e.target.checked=L('bn18_win_auto',true);return updateState('تغییر تنظیم خودکار نیازمند ورود مدیر است.')}S('bn18_win_auto',e.target.checked);if(e.target.checked)check(false)};
d.onclick=async e=>{const b=e.target.closest('button[data-act]');if(!b)return;const a=b.dataset.act;if(a==='dismiss')return d.close();if(a==='stop'){stop();voiceState('متوقف شد.');return}b.disabled=true;try{
 if(a==='install'){if(!U)return voiceState('ابتدا وارد حساب شوید.');voiceState('در حال نصب؛ دانلود اولیه ممکن است چند دقیقه طول بکشد.');const r=await api.voiceInstall();voiceState(r.ok?'نصب مدل انجام شد؛ نمونه صدا را آزمایش کنید.':r.error||'نصب کامل نشد.')}
 if(a==='test'){voiceState('در حال تولید و پخش نمونه فارسی…');const r=await speak('سلام، من هادی، دستیار هوشمند بناگر هستم.',+D.s.amirRate17412||1);voiceState(r.ok?'پخش پایان یافت؛ شنیده شدن صدا را تأیید کنید.':r.error)}
 if(a==='mic'){voiceState('پس از تأیید مجوز، تا هفت ثانیه صحبت کنید…');const r=await listen();voiceState(r.ok?'گفتار دریافت شد: '+r.transcript:r.error)}
 if(['root','probe','backup','hub','lan'].includes(a)&&U?.role!=='admin')return backupState('دسترسی مدیر لازم است.');
 if(a==='root'){const r=await api.chooseBackupRoot();backupState(r.ok?r.root+' — پوشه تأیید شد.':r.error||r.message||'انتخاب انجام نشد.')}
 if(a==='probe')await probe();
 if(a==='lan'){d.close();go('hadiLan')}
 if(a==='hub'){d.close();go('bkp')}
 if(a==='backup'){d.close();go('bkp');await bnFullBackup17419(false)}
 if(a==='check')await check(true);
 if(a==='download'||a==='installUpdate'){if(U?.role!=='admin')return updateState('دریافت و نصب نسخه رسمی به ورود مدیر نیاز دارد.');updateState(a==='download'?'در حال دریافت و اعتبارسنجی…':'در حال بررسی نهایی…');const r=await (a==='download'?api.downloadUpdate():api.installUpdate());updateState(r.message||r.error);if(a==='download')d.querySelector('[data-act=installUpdate]').hidden=!r.ok;}
 if(a==='release')await api.openRelease();
}catch(x){(['check','release','download','installUpdate'].includes(a)?updateState:['root','probe','backup','hub','lan'].includes(a)?backupState:voiceState)(x.message)}finally{b.disabled=false}};
const originalLock=lockUI;lockUI=function(){stop();if(d.open)d.close();return originalLock.apply(this,arguments)};
setInterval(()=>{if(!document.hidden&&U?.role==='admin'&&L('bn18_win_auto',true))check(false)},30000);
const oldPage=go;go=function(id){const r=oldPage.apply(this,arguments);if(id==='voice'&&U&&can(id))panel();if(id==='upd'&&U&&can(id))panel();return r};
window.addEventListener('pagehide',stop);
})();
