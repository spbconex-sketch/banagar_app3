/* Banagar 18.6.6 QA: isolated Grok voice session, no permanent key or automatic company data. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BanagarGrok=api})(globalThis,function(){
'use strict';
const AGENT='agent_NQJ1yk9Awdxi6xWD', URL='wss://api.x.ai/v1/realtime?agent_id='+AGENT, RATE=24000;
const tokenOK=t=>typeof t==='string'&&t.length>=24&&t.length<=4096&&/^xai-realtime-client-secret-[A-Za-z0-9._~-]+$/.test(t);
const protocol=t=>{if(!tokenOK(t))throw Error('temporary secret required');return 'xai-client-secret.'+t};
function configuration(){return {instructions:'شما دستیار هوشمند بناگر هستید. پیش‌فرض فارسی؛ به زبان مخاطب، کوتاه و دقیق پاسخ بده. از هر بار فقط یک سؤال لازم بپرس. سلام، من دستیار هوشمند بناگر هستم؛ چطور کمکتان کنم؟ به اطلاعات یا قیمت‌های شرکت دسترسی خودکار نداری. قیمت و مشخصات ناموجود را از مدیر بپرس. پیش‌فاکتور فقط پیشنهاد است، نه سند صادرشده. هیچ فایل، پیام یا عملیات را بدون تأیید مدیر ارسال یا اجرا نکن. هرگز رمز یا کلید درخواست نکن. برای باز کردن بخش برنامه از ابزار پیشنهاد منو استفاده کن؛ نتیجه، اجرای عملیات نیست.',voice:'eve',turn_detection:null,audio:{input:{format:{type:'audio/pcm',rate:RATE}},output:{format:{type:'audio/pcm',rate:RATE}}},tools:[{type:'function',name:'suggest_module',description:'Suggest opening an app section; the owner must click to open it. No data or execution.',parameters:{type:'object',properties:{module:{type:'string',enum:['projects','tasks','sales','contacts','library','settings','home']}},required:['module'],additionalProperties:false}}]}}
function pcm(samples,inputRate){const out=new Uint8Array(Math.floor(samples.length*RATE/inputRate)*2),v=new DataView(out.buffer);for(let i=0;i<out.length/2;i++){const j=i*inputRate/RATE,l=Math.floor(j),f=j-l,x=Math.max(-1,Math.min(1,(samples[l]||0)*(1-f)+(samples[Math.min(l+1,samples.length-1)]||0)*f));v.setInt16(i*2,Math.round(x*(x<0?32768:32767)),true)}return out}
function b64(a){let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)}
const modules={projects:'پروژه‌ها',tasks:'اقدامات',sales:'فروش',contacts:'مشتریان',library:'کتابخانه شبکه',settings:'تنظیمات',home:'اتاق فرمان'};
function moduleProposal(s){try{const m=JSON.parse(s).module;return Object.hasOwn(modules,m)?m:null}catch{return null}}
function mount(panel,opts){
 const E=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e},B=(text,fn,cls='s')=>{const b=E('button',text,cls);b.type='button';b.onclick=fn;return b};
 const card=E('section',null,'bn185panel');card.id='bnGrok1866';card.dir='rtl';
 const header=E('h3','Grok | دستیار هوشمند بناگر'),status=E('p','آماده اتصال · هنوز تأیید نشده','bn185status');status.setAttribute('role','status');
 const info=E('p','مکالمه آنلاین اختیاری؛ فقط متن یا صدایی که خودتان ارسال می‌کنید به xAI می‌رسد. کتابخانه، قیمت‌ها و پرونده‌های شرکت خودکار ارسال نمی‌شوند.','mu');
 const consent=E('input');consent.type='checkbox';const consentLabel=E('label','اجازه ارسال مکالمه انتخابی به سرویس آنلاین و مصرف اعتبار API');consentLabel.prepend(consent);
 const input=E('input');input.type='password';input.autocomplete='off';input.placeholder='کد موقت Grok (نه کلید اصلی)';input.setAttribute('aria-label','کد موقت Grok');
 const q=E('textarea');q.rows=2;q.maxLength=3500;q.placeholder='سؤال یا فرمان خود را بنویسید…';q.setAttribute('aria-label','پیام به گراک');
 const output=E('p','','bn185status');output.setAttribute('aria-live','polite');output.style.maxHeight='30vh';output.style.overflow='auto';
 const proposal=E('div');let ws=null,ctx=null,stream=null,source=null,worklet=null,gain=null,timer=null,expiry=null,turnTimer=null,ready=false,busy=false,capturing=false,captureStarting=false,frames=0,gen=0,playAt=0,transcript='',audioReceived=false,testPending=false,bufferedSources=new Set(),pendingModule=null,owner=null;
 const allowed=()=>opts.allowed()&&(!owner||owner===opts.identity());
 const notify=s=>{status.textContent=s;refresh()};
 const send=o=>{if(!allowed()||!consent.checked||!ws||ws.readyState!==1)throw Error('disconnected');ws.send(JSON.stringify(o))};
 const stopAudio=()=>{for(const s of bufferedSources){try{s.stop()}catch{}}bufferedSources.clear();playAt=0};
 const stopCapture=()=>{capturing=false;captureStarting=false;if(worklet){worklet.port.onmessage=null;try{worklet.disconnect()}catch{}}try{source?.disconnect();gain?.disconnect()}catch{}stream?.getTracks().forEach(t=>t.stop());stream=source=worklet=gain=null};
 const clearTurn=()=>{clearTimeout(turnTimer);turnTimer=null;busy=false};
 function disconnect(msg='ارتباط گراک قطع شد.'){gen++;clearTimeout(timer);clearTimeout(expiry);clearTurn();testPending=false;timer=expiry=null;ready=false;stopCapture();stopAudio();if(ctx){void ctx.close().catch(()=>{});ctx=null}let old=ws;ws=null;if(old){old.onopen=old.onmessage=old.onerror=old.onclose=null;try{old.close()}catch{}}owner=null;input.value='';pendingModule=null;proposal.replaceChildren();notify(msg)}
 function reset(){disconnect('آماده اتصال · هنوز تأیید نشده');consent.checked=false;q.value='';output.textContent='';refresh()}
 function refresh(){const active=!!ws;connect.disabled=active||!consent.checked||!allowed();disconnectB.disabled=!active;input.disabled=active;const blocked=!ready||busy||capturing||captureStarting||!allowed()||!consent.checked;sendB.disabled=testB.disabled=mic.disabled=blocked;endMic.disabled=!capturing;consent.disabled=false;}
 async function audioContext(){if(!ctx){const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)throw Error('audio unsupported');ctx=new AC()}await ctx.resume();return ctx}
 function play(delta){if(!ctx||ctx.state!=='running'||typeof delta!=='string'||delta.length>2000000)return;const b=Uint8Array.from(atob(delta),c=>c.charCodeAt(0)),n=Math.floor(b.length/2);if(!n)return;const v=new DataView(b.buffer),a=ctx.createBuffer(1,n,RATE),f=a.getChannelData(0);for(let i=0;i<n;i++)f[i]=v.getInt16(i*2,true)/32768;const node=ctx.createBufferSource();node.buffer=a;node.connect(ctx.destination);node.onended=()=>bufferedSources.delete(node);bufferedSources.add(node);playAt=Math.max(ctx.currentTime+.025,playAt);node.start(playAt);playAt+=a.duration;audioReceived=true}
 function beginTurn(test=false){testPending=test;busy=true;stopAudio();transcript='';audioReceived=false;output.textContent='';proposal.replaceChildren();pendingModule=null;clearTimeout(turnTimer);turnTimer=setTimeout(()=>disconnect('پاسخ به‌موقع دریافت نشد؛ اتصال دوباره لازم است.'),90000);notify('در حال دریافت پاسخ…')}
 function onEvent(e){
  if(e.type==='session.updated'){clearTimeout(timer);ready=true;notify('متصل · تنظیمات نشست تأیید شد؛ اکنون آزمون کنید.')}
  else if(e.type==='response.output_audio.delta'||e.type==='response.audio.delta'){try{play(e.delta)}catch{notify('پخش صوت ناموفق؛ متن پاسخ بررسی شود.')}}
  else if(['response.output_audio_transcript.delta','response.audio_transcript.delta','response.output_text.delta','response.text.delta'].includes(e.type)){if(typeof e.delta==='string'){transcript=(transcript+e.delta).slice(0,20000);output.textContent=transcript}}
  else if(['response.output_audio_transcript.done','response.audio_transcript.done','response.output_text.done'].includes(e.type)){if(!transcript&&typeof(e.transcript||e.text)==='string'){transcript=(e.transcript||e.text).slice(0,20000);output.textContent=transcript}}
  else if(e.type==='response.function_call_arguments.done'&&e.name==='suggest_module'){const m=moduleProposal(e.arguments);if(m&&opts.canOpen(m)){pendingModule=m;proposal.replaceChildren(E('p','پیشنهاد دستیار: '+modules[m]),B('باز کردن '+modules[m],()=>{if(allowed()&&pendingModule===m&&opts.canOpen(m)){disconnect();opts.open(m)}}));}if(typeof e.call_id==='string'&&e.call_id.length<200)send({type:'conversation.item.create',item:{type:'function_call_output',call_id:e.call_id,output:JSON.stringify({status:m&&opts.canOpen(m)?'proposal_only':'unavailable'})}})}
  else if(e.type==='response.done'){clearTurn();const failed=e.response?.status&&e.response.status!=='completed';const wasTest=testPending;testPending=false;notify(failed?'پاسخ کامل نشد.':wasTest?(/[\u0600-\u06ff]/.test(transcript)?'آزمون فارسی موفق · '+(audioReceived?'صوت دریافت شد.':'متن دریافت شد؛ صوت هنوز تأیید نشده.'): 'آزمون فارسی تأیید نشد؛ متن یا زبان پاسخ را بررسی کنید.'):transcript||audioReceived?'پاسخ دریافت شد.':'پاسخ متنی یا صوتی تأیید نشد.')}
  else if(e.type==='error'){disconnect('گراک درخواست را رد کرد؛ اعتبار API، مجوز صوت و شناسه ایجنت را بررسی کنید.')}
 }
 async function startConnection(){
  if(!allowed()||!consent.checked||ws)return;const t=input.value.trim();input.value='';if(!tokenOK(t)){notify('کد موقت معتبر وارد کنید؛ کلید اصلی را اینجا قرار ندهید.');return}
  owner=opts.identity();const g=++gen;try{opts.stopLocal();void audioContext().catch(()=>{});ws=new WebSocket(URL,[protocol(t)]);notify('در حال اتصال به ایجنت اختصاصی…');timer=setTimeout(()=>disconnect('اتصال تأیید نشد؛ کد موقت، اینترنت و مجوز ایجنت را بررسی کنید.'),15000);expiry=setTimeout(()=>disconnect('حد نشست آزمایشی پایان یافت.'),10*60*1000);
  ws.onopen=()=>{if(g===gen&&allowed()){try{send({type:'session.update',session:configuration()})}catch{disconnect('ارسال تنظیمات نشست ناموفق بود.')}}else disconnect()};
  ws.onmessage=m=>{if(g!==gen)return;if(!allowed()||!consent.checked){reset();return}if(typeof m.data!=='string'||m.data.length>3000000)return;try{onEvent(JSON.parse(m.data))}catch{disconnect('پاسخ نشست نامعتبر بود.')}};
  ws.onerror=()=>{if(g===gen)disconnect('اتصال گراک ناموفق؛ کد موقت، اینترنت و مجوز ایجنت را بررسی کنید.')};ws.onclose=()=>{if(g===gen)disconnect('ارتباط گراک بسته شد. برای اتصال مجدد کد تازه بگیرید.')};
  }catch{disconnect('اتصال قابل آغاز نیست.')}
 }
 async function sendText(text,test=false){if(!ready||busy||capturing||captureStarting||!allowed()||!consent.checked||!text.trim())return;try{opts.stopLocal();void audioContext().catch(()=>{});beginTurn(test);send({type:'conversation.item.create',item:{type:'message',role:'user',content:[{type:'input_text',text:text.trim().slice(0,3500)}]}});send({type:'response.create'})}catch{disconnect('ارسال پیام ناموفق بود.')}}
 async function startMic(){
  if(!ready||busy||capturing||captureStarting||!allowed()||!consent.checked)return;
  captureStarting=true;refresh();const g=gen;let acquired=null;
  try{opts.stopLocal();const c=await audioContext();if(!navigator.mediaDevices?.getUserMedia||!c.audioWorklet)throw Error('unsupported');acquired=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true},video:false});if(g!==gen||!allowed()||!consent.checked){acquired.getTracks().forEach(t=>t.stop());return}stream=acquired;await c.audioWorklet.addModule('bn-grok-pcm.js');if(g!==gen||!allowed()||!consent.checked){acquired.getTracks().forEach(t=>t.stop());return}source=c.createMediaStreamSource(stream);worklet=new AudioWorkletNode(c,'banagar-grok-pcm');gain=c.createGain();gain.gain.value=0;frames=0;send({type:'input_audio_buffer.clear'});stopAudio();capturing=true;captureStarting=false;worklet.port.onmessage=e=>{if(!capturing||g!==gen||!allowed()||!consent.checked)return;try{let raw=pcm(e.data,c.sampleRate);frames+=raw.length/2;send({type:'input_audio_buffer.append',audio:b64(raw)});if(frames>=RATE*60)finishMic()}catch{disconnect('ارسال صوت ناموفق بود.')}};source.connect(worklet);worklet.connect(gain);gain.connect(c.destination);notify('در حال شنیدن… برای ارسال جمله دکمه پایان گفتار را بزنید.')
  }catch{acquired?.getTracks().forEach(t=>t.stop());if(g===gen){stopCapture();notify('میکروفون در دسترس نیست؛ مجوز دستگاه را بررسی کنید یا پیام متنی بفرستید.')}}
 }
 function finishMic(){if(!capturing)return;const count=frames;stopCapture();if(count<RATE/8){try{send({type:'input_audio_buffer.clear'})}catch{};notify('گفتار کافی دریافت نشد.');return}try{beginTurn();send({type:'input_audio_buffer.commit'});send({type:'response.create'})}catch{disconnect('ارسال گفتار ناموفق بود.')}}
 const connect=B('اتصال به گراک',startConnection,'p'),disconnectB=B('قطع گراک',()=>disconnect()),testB=B('آزمون پاسخ فارسی',()=>sendText('فقط در یک جمله کوتاه فارسی بگو آماده گفت‌وگو با مدیر بناگر هستی.',true)),sendB=B('ارسال پیام',()=>{const t=q.value;if(t.trim()){q.value='';void sendText(t)}},'p'),mic=B('🎙 شروع گفتار',startMic,'p'),endMic=B('پایان گفتار و ارسال',finishMic);
 consent.onchange=()=>{if(!consent.checked)reset();refresh()};
 const row=E('div',null,'bn185row');row.append(connect,disconnectB,testB);const voiceRow=E('div',null,'bn185row');voiceRow.append(mic,endMic,sendB);
 const guide=E('details');guide.append(E('summary','راهنمای کد موقت و نصب در ویندوز'),E('p','در ویندوز فایل Banagar-Grok-Token.ps1 را از نسخه آزمایشی اجرا کنید. کلید اصلی فقط در پنجره امن PowerShell وارد می‌شود. کد موقت خروجی را در همین صفحه وارد کنید. پس از خروج از صفحه تماس قطع می‌شود؛ اتصال خصوصی قبلی تغییر نمی‌کند.'));const download=E('a','دریافت ابزار ساخت کد موقت');download.href='Banagar-Grok-Token.ps1';download.download='Banagar-Grok-Token.ps1';guide.append(download);
 card.append(header,info,consentLabel,input,row,status,q,voiceRow,output,proposal,guide);panel.append(card);refresh();
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&ws)reset()});window.addEventListener('pagehide',reset);
 return {reset,refresh,active:()=>!!ws};
}
return {AGENT,URL,RATE,tokenOK,protocol,pcm,configuration,moduleProposal,mount};
});
