'use strict';
// Local-only OpenJarvis and account-scoped WACRM. No tool execution or message sending.
const fs=require('node:fs/promises'),path=require('node:path');
const MODEL='qwen2.5:7b', MODELS=new Set([MODEL,'qwen2.5:3b']);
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
function jarvis(c){if(!c.jarvis?.enabled||typeof c.jarvis.key!=='string'||c.jarvis.key.length<32)throw Error('OpenJarvis هنوز تنظیم نشده است.');const model=c.jarvis.model||MODEL;if(!MODELS.has(model))throw Error('مدل محلی نامعتبر است.');return {base:'http://127.0.0.1:17829',key:c.jarvis.key,model}}
async function jarvisStatus(c){const j=jarvis(c);const v=await request(j.base,'/health',j.key);if(v.status!=='ok')throw Error('مدل محلی آماده نیست.');const ms=await request(j.base,'/v1/models',j.key);if(!ms.data?.some(m=>m.id===j.model))throw Error('مدل منتخب نصب نشده است.');return {ok:true,model:j.model,provider:'OpenJarvis'}}
let busy=false;
async function jarvisChat(c,text){if(typeof text!=='string'||!text.trim()||text.length>4000)throw Error('متن پیام نامعتبر است.');if(busy)throw Error('هادی در حال پاسخ دادن است.');busy=true;try{const j=jarvis(c);const v=await request(j.base,'/v1/chat/completions',j.key,{model:j.model,messages:[{role:'system',content:'نام شما هادی است. به فارسی طبیعی پاسخ بده. هیچ عملیات، تغییر، ارسال پیام، دسترسی به فایل یا اجرای فرمان انجام نده و ادعای انجام آن را نکن. فقط پاسخ یا پیش‌نویس ارائه کن.'},{role:'user',content:text.trim()}],temperature:0.4,max_tokens:640,stream:false,tools:null},240000);const answer=v.choices?.[0]?.message?.content;if(typeof answer!=='string'||!answer.trim()||answer.length>16000||v.choices[0].message.tool_calls?.length)throw Error('پاسخ معتبر نیست.');return {ok:true,answer,model:j.model,provider:'OpenJarvis'}}finally{busy=false}}
function crm(c){if(!c.crm?.base||!c.crm?.key||!c.crm?.accountId)throw Error('WACRM هنوز متصل نیست.');return {base:endpoint(c.crm.base),key:c.crm.key,accountId:c.crm.accountId}}
async function crmVerified(c){const j=crm(c),x=await request(j.base,'/api/v1/me',j.key);if(x.data?.account?.id!==j.accountId)throw Error('حساب WACRM با برند انتخابی تطبیق ندارد.');return {...j,name:String(x.data.account.name||'').slice(0,100),scopes:x.data.key?.scopes||[]}}
const str=(x,n=120)=>typeof x==='string'?x.slice(0,n):'';
async function business(c,w,op,body={}){
 requireWorkspace(c,w);
 if(op==='status'){const [a,b]=await Promise.allSettled([jarvisStatus(c),crmVerified(c)]);return {ok:true,workspace:w,jarvis:a.status==='fulfilled'?a.value:{ok:false},crm:b.status==='fulfilled'?{ok:true,name:b.value.name,scopes:b.value.scopes,dashboard:b.value.base}:{ok:false}}}
 if(op==='chat')return jarvisChat(c,body.text);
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
module.exports={settings,requireWorkspace,business,jarvisChat,jarvisStatus,endpoint,configPath};
