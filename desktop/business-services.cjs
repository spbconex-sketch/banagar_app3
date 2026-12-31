'use strict';
// Local-only OpenJarvis and account-scoped WACRM. No tool execution or message sending.
const fs=require('node:fs/promises'),path=require('node:path');
const MODEL='qwen2.5:7b', MODELS=new Set([MODEL,'qwen2.5:3b','qwen2.5:14b']);
const os=require('node:os');
const defaultPath=()=>path.join(process.env.LOCALAPPDATA||process.env.HOME||'.','Banagar','integrations','settings.json');
const configPath=()=>process.env.BANAGAR_INTEGRATIONS_CONFIG||defaultPath();
async function settings(){try{return JSON.parse(await fs.readFile(configPath(),'utf8'))}catch(e){if(e.code==='ENOENT')return {};throw Error('تنظیمات اتصال معتبر نیست.')}}
function requireWorkspace(c,w){if(typeof w!=='string'||!/^main$|^w[a-z0-9]{1,60}$/.test(w)||w!==(c.workspace||'main'))throw Error('فضای کاری با اتصال خصوصی تطبیق ندارد.')}
function endpoint(s){const u=new URL(s);if(u.username||u.password||u.search||u.hash||u.pathname!=='/'||!(u.protocol==='https:'||u.protocol==='http:'&&['127.0.0.1','localhost'].includes(u.hostname)))throw Error('نشانی سرویس باید HTTPS یا لوپ‌بک محلی باشد.');return u.origin}
async function request(base,route,key,body,timeout=12000){
 const opts={method:body===undefined?'GET':'POST',redirect:'error',headers:{Accept:'application/json',...(key?{Authorization:'Bearer '+key}:{}),...(body===undefined?{}:{'Content-Type':'application/json'})},signal:AbortSignal.timeout(timeout),...(body===undefined?{}:{body:JSON.stringify(body)})};
 const r=await fetch(endpoint(base)+route,opts);if(!r.ok)throw Error('سرویس پاسخ معتبر نداد ('+r.status+').');
 if(!r.body)throw Error('پاسخ خالی');const reader=r.body.getReader(),parts=[];let n=0;try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>1024*1024)throw Error('پاسخ بیش از حد مجاز');parts.push(Buffer.from(value))}}finally{await reader.cancel().catch(()=>{})}
 return JSON.parse(Buffer.concat(parts).toString('utf8'));
}
function jarvis(c){if(!c.jarvis?.enabled||typeof c.jarvis.key!=='string'||c.jarvis.key.length<32)throw Error('OpenJarvis هنوز تنظیم نشده است.');const model=c.jarvis.model||'auto';if(model!=='auto'&&!MODELS.has(model))throw Error('مدل محلی نامعتبر است.');return {base:'http://127.0.0.1:17829',key:c.jarvis.key,model}}
function chooseModel(models,selection='auto',ram=os.totalmem()){
 const available=models.filter(m=>MODELS.has(m));if(selection!=='auto'){if(!available.includes(selection))throw Error('مدل منتخب نصب یا در جارویس قابل دسترس نیست.');return selection}
 // Do not assume RAM equals VRAM. Prefer 14B only if explicitly installed and host memory is sufficient; 7B remains the balanced fallback.
 const order=ram>=24*1024**3?['qwen2.5:14b',MODEL,'qwen2.5:3b']:[MODEL,'qwen2.5:3b'];const picked=order.find(m=>available.includes(m));if(!picked)throw Error('مدل مناسب نصب نشده است.');return picked
}
async function jarvisStatus(c,selection='auto'){const j=jarvis(c);const v=await request(j.base,'/health',j.key);if(v.status!=='ok')throw Error('مدل محلی آماده نیست.');const ms=await request(j.base,'/v1/models',j.key);const models=(Array.isArray(ms.data)?ms.data:[]).map(m=>m.id).filter(m=>MODELS.has(m));const model=chooseModel(models,selection==='auto'?j.model:selection);return {ok:true,model,models,provider:'OpenJarvis',language:'fa-IR'}}
let busy=false,chatReady=null;
async function chatStatus(c,j,selection){
 const key=JSON.stringify([j.base,j.key,j.model,selection]);
 if(chatReady?.key===key&&Date.now()-chatReady.time<15000)return chatReady.ready;
 const ready=await jarvisStatus(c,selection);chatReady={key,time:Date.now(),ready};return ready;
}
async function jarvisChat(c,text,selection='auto',live=false,history=[]){if(typeof text!=='string'||!text.trim()||text.length>4000)throw Error('متن پیام نامعتبر است.');if(selection!=='auto'&&!MODELS.has(selection))throw Error('مدل نامعتبر است.');if(busy)throw Error('هادی در حال پاسخ دادن است.');if(!Array.isArray(history)||history.length>6||history.some((x,i)=>!x||x.role!==(i%2===0?'user':'assistant')||typeof x.content!=='string'||x.content.length>1000)||history.length%2)throw Error('تاریخچه نامعتبر است.');busy=true;try{const j=jarvis(c),ready=await chatStatus(c,j,selection);const v=await request(j.base,'/v1/chat/completions',j.key,{model:ready.model,messages:[{role:'system',content:(live?'برای گفت‌وگوی زنده در یک تا سه جمله کوتاه پاسخ بده، مگر سؤال به توضیح ضروری نیاز داشته باشد. ':'')+'نام شما هادی، دستیار هوشمند بناگر است. زبان پیش‌فرض فارسی ایران است. با لحن طبیعی، محترمانه، گرم و دقیق، جمله‌های کوتاه و قابل خواندن با گفتار فارسی پاسخ بده. از واژه‌های انگلیسی غیرضروری و نشانه‌های اضافی پرهیز کن. اگر پاسخ را نمی‌دانی صریح بگو. هیچ عملیات، تغییر، ارسال پیام، دسترسی به فایل یا اجرای فرمان انجام نده و ادعای انجام آن را نکن. فقط پاسخ یا پیش‌نویس ارائه کن.'},...history.map(x=>({role:x.role,content:x.content})),{role:'user',content:text.trim()}],temperature:0.45,max_tokens:live?112:850,stream:false,tools:null},240000);const answer=v.choices?.[0]?.message?.content;if(typeof answer!=='string'||!answer.trim()||answer.length>16000||v.choices[0].message.tool_calls?.length)throw Error('پاسخ معتبر نیست.');return {ok:true,answer,model:ready.model,provider:'OpenJarvis'}}catch(e){chatReady=null;throw e}finally{busy=false}}
function crm(c){if(!c.crm?.base||!c.crm?.key||!c.crm?.accountId)throw Error('WACRM هنوز متصل نیست.');return {base:endpoint(c.crm.base),key:c.crm.key,accountId:c.crm.accountId}}
async function crmVerified(c){const j=crm(c),x=await request(j.base,'/api/v1/me',j.key);if(x.data?.account?.id!==j.accountId)throw Error('حساب WACRM با برند انتخابی تطبیق ندارد.');return {...j,name:String(x.data.account.name||'').slice(0,100),scopes:x.data.key?.scopes||[]}}
const str=(x,n=120)=>typeof x==='string'?x.slice(0,n):'';
async function business(c,w,op,body={}){
 requireWorkspace(c,w);
 if(op==='status'){const [a,b]=await Promise.allSettled([jarvisStatus(c),crmVerified(c)]);return {ok:true,workspace:w,jarvis:a.status==='fulfilled'?a.value:{ok:false},crm:b.status==='fulfilled'?{ok:true,name:b.value.name,scopes:b.value.scopes,dashboard:b.value.base}:{ok:false}}}
 if(op==='voice-status')return require('./hadi-core.cjs').voiceStatus();
 if(['listen-start','listen-chunk','listen-finish','listen-cancel'].includes(op)){
  if(w!=='main')throw Error('تشخیص گفتار فقط برای فضای اصلی مجاز است.');
  return require('./hadi-core.cjs').liveListen(op.slice(7),body);
 }
 if(op==='chat')return jarvisChat(c,body.text,body.model||'auto',body.live===true,body.live===true?(body.history??[]):[]);
 if(op==='voice'){if(typeof body.text!=='string'||!body.text.trim()||body.text.length>350)throw Error('متن گفتاری نامعتبر است.');const v=await require('./hadi-core.cjs').speak(body.text);if(v.wav.length>6000000)throw Error('فایل صوتی بزرگ است.');return v}
 const j=await crmVerified(c);
 const cursor=typeof body.cursor==='string'&&body.cursor.length<=1000?'&cursor='+encodeURIComponent(body.cursor):'';
 if(op==='contacts'||op==='conversations'){
  const scope=op+':read';if(!j.scopes.includes(scope))throw Error('مجوز خواندن کافی نیست.');
  const result=await request(j.base,'/api/v1/'+op+'?limit=30'+cursor,j.key);
  if(!Array.isArray(result.data))throw Error('پاسخ نامعتبر');
  return {ok:true,items:result.data.slice(0,30).map(x=>op==='contacts'?{id:str(x.id),name:str(x.name),phone:str(x.phone,40),company:str(x.company)}:{id:str(x.id),name:str(x.contact?.name),phone:str(x.contact?.phone,40),status:str(x.status,30)}),next:str(result.meta?.next_cursor,1000)};
 }
 if(op==='messages'){
  if(!j.scopes.includes('messages:read')||!/^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.test(body.id||''))throw Error('شناسه یا مجوز گفتگو نامعتبر است.');
  const result=await request(j.base,'/api/v1/conversations/'+body.id+'/messages?limit=30'+cursor,j.key);
  if(!Array.isArray(result.data))throw Error('پاسخ نامعتبر');
  return {ok:true,items:result.data.slice(0,30).map(x=>({direction:str(x.direction,30),status:str(x.status,30),text:str(x.content_text??x.content?.text??x.text,2000),type:str(x.content_type,30),at:str(x.created_at,40)})),next:str(result.meta?.next_cursor,1000)};
 }
 throw Error('فرمان مجاز نیست.');
}
module.exports={settings,requireWorkspace,business,jarvisChat,jarvisStatus,chooseModel,endpoint,configPath};
