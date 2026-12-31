'use strict';
// Fixed loopback endpoint of the existing BANAGAR-HUB. No external URL, keys or commands.
const http=require('node:http'), crypto=require('node:crypto'), business=require('./business-services.cjs');
const HOST='127.0.0.1:17827',ORIGIN='http://'+HOST;
function request(route,body,voice=false,raw=false){
 return new Promise((resolve,reject)=>{
  const data=body===undefined?null:Buffer.from(voice||raw?body:JSON.stringify(body));
  const options={hostname:'127.0.0.1',port:17827,path:route,method:data?'POST':'GET',agent:false,headers:{Host:HOST,Origin:ORIGIN,'X-Banagar':'1',...(data?{'Content-Type':voice?'text/plain; charset=utf-8':raw?'application/octet-stream':'application/json','Content-Length':data.length}:{})}};
  const req=http.request(options,res=>{
   let n=0,parts=[];res.on('data',b=>{n+=b.length;if(n>(voice?16*1024*1024:65536))req.destroy(Error('پاسخ هسته بیش از حد مجاز است.'));else parts.push(b)});
   res.on('error',reject);res.on('end',()=>{if(res.statusCode!==200){const e=Error('هسته مرکزی پاسخ معتبر نداد.');e.status=res.statusCode;return reject(e)};resolve(voice?Buffer.concat(parts):Buffer.concat(parts).toString('utf8'))});
  });
  const timer=setTimeout(()=>req.destroy(Error('زمان پاسخ هسته مرکزی تمام شد.')),route.startsWith('/listen/')?6000:data?250000:6000);req.on('close',()=>clearTimeout(timer));req.on('error',reject);req.end(data||undefined);
 });
}
let busy=false;
async function status(){const cfg=await business.settings();if(cfg.jarvis?.enabled&&(cfg.workspace||'main')==='main'){try{return await business.jarvisStatus(cfg)}catch{}}const x=JSON.parse(await request('/health'));if(!x.chat||!['qwen2.5:7b','qwen2.5:3b'].includes(x.model))throw Error('مدل هادی در هسته آماده نیست.');return {ok:true,model:x.model}}
async function chat(text){if(typeof text!=='string'||!text.trim()||text.length>4000)throw Error('متن پیام نامعتبر است.');if(busy)throw Error('هادی در حال پاسخ دادن است.');busy=true;try{const cfg=await business.settings();if(cfg.jarvis?.enabled&&(cfg.workspace||'main')==='main'){try{return await business.jarvisChat(cfg,text)}catch(e){if(!await request('/health').then(()=>true,()=>false))throw e;}}const current=JSON.parse(await request('/health'));if(!current.chat||!['qwen2.5:7b','qwen2.5:3b'].includes(current.model))throw Error('مدل هادی در هسته آماده نیست.');const model=current.model;const answer=await request('/chat',[{role:'user',content:text.trim()}]);if(!answer.trim()||answer.length>16000)throw Error('پاسخ هسته معتبر نیست.');return {ok:true,model,answer}}finally{busy=false}}
async function speak(text){if(typeof text!=='string'||!text.trim()||text.length>1800)throw Error('متن صوتی نامعتبر است.');const wav=await request('/voice',text,true);if(wav.length<44||wav.toString('ascii',0,4)!=='RIFF'||wav.toString('ascii',8,12)!=='WAVE')throw Error('صدای هادی معتبر نیست.');return {ok:true,wav:wav.toString('base64')}}
// The previous private voice companion exposes /listen, not /listen/*.
const legacy=new Map(), limit=16000*2*24;
function expireLegacy(){const now=Date.now();for(const [id,x] of legacy)if(now-x.seen>30000||now-x.started>90000)legacy.delete(id)}
const expiry=setInterval(expireLegacy,10000);expiry.unref();
async function voiceStatus(){
 try{const r=JSON.parse(await request('/voice-health'));return {ok:true,speech:r.speech===true,recognition:r.recognition===true,streaming:r.streaming===true,mode:r.streaming===true?'streaming':'unavailable',language:'fa-IR'}}
 catch(e){
  // Fallback ONLY for a missing route, never for auth or service failures.
  if(e.status===404){try{
    await request('/listen',Buffer.alloc(3200),false,true);
    return {ok:true,speech:true,recognition:true,streaming:false,mode:'legacy',language:'fa-IR'}
  }catch{}}
  return {ok:true,speech:false,recognition:false,streaming:false,mode:'unavailable',language:'fa-IR'}
 }
}
async function liveListen(op,body){
 if(!['start','chunk','finish','cancel'].includes(op))throw Error('فرمان نامعتبر');
 const payload={};expireLegacy();
 if(op!=='start'){if(typeof body.id!=='string'||!/^[-_A-Za-z0-9]{32}$/.test(body.id))throw Error('نشست نامعتبر');payload.id=body.id}
 if(op==='chunk'){
  if(typeof body.pcm!=='string'||body.pcm.length>16000||!/^[-A-Za-z0-9+/=]+$/.test(body.pcm))throw Error('صدای نامعتبر');
  const bytes=Buffer.from(body.pcm,'base64');
  if(!bytes.length||bytes.length%2||bytes.length>12000||bytes.toString('base64')!==body.pcm)throw Error('صدای نامعتبر');
  payload.pcm=body.pcm;
 }
 if(op==='start'){
  const caps=await voiceStatus();
  if(caps.mode==='legacy'){
   if(legacy.size>=4)throw Error('تشخیص گفتار مشغول است.');
   const id=crypto.randomBytes(24).toString('base64url'),now=Date.now();
   legacy.set(id,{started:now,seen:now,bytes:0,parts:[]});return {ok:true,id,mode:'legacy'};
  }
  if(!caps.streaming)throw Error('موتور صوتی آماده نیست.');
 }
 const item=legacy.get(payload.id);
 if(item){
  item.seen=Date.now();
  if(op==='cancel'){legacy.delete(payload.id);return {ok:true}}
  if(op==='chunk'){const bytes=Buffer.from(payload.pcm,'base64');item.bytes+=bytes.length;if(item.bytes>limit){legacy.delete(payload.id);throw Error('محدودیت صوت')}item.parts.push(bytes);return {ok:true,text:'',mode:'legacy'}}
  if(op==='finish'){legacy.delete(payload.id);const text=item.bytes?await request('/listen',Buffer.concat(item.parts),false,true):'';return {ok:true,text:text.trim().slice(0,4000),mode:'legacy'}}
 }
 const r=JSON.parse(await request('/listen/'+op,payload));
 if(r.ok!==true)throw Error('تشخیص گفتار آماده نیست.');
 return r;
}
module.exports={chat,status,speak,voiceStatus,liveListen};
