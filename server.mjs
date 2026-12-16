import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {timingSafeEqual} from 'node:crypto';

const assets = new Map(Object.entries({
 'v16.html':'text/html; charset=utf-8','portal16.js':'text/javascript','central.js':'text/javascript','ideas.html':'text/html; charset=utf-8',
 'realtime-client.mjs':'text/javascript','index.html':'text/html; charset=utf-8','manifest.json':'application/manifest+json',
 'sw.js':'text/javascript','sale-config.json':'application/json','version.json':'application/json',
 'icon.svg':'image/svg+xml','icon-192.png':'image/png','icon-512.png':'image/png'
}));
const {OPENAI_API_KEY:key,BANAGAR_TEAM_TOKEN:token,OPENAI_MODEL:model='gpt-4.1-mini'}=process.env;
const modelPattern=/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,99}$/;
const models=new Set([model,...(process.env.OPENAI_MODELS||'').split(',').map(s=>s.trim()).filter(s=>modelPattern.test(s))]);
let reset=0, count=0;
createServer(async(req,res)=>{
 const send=(status,body={})=>res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(body));
 try {
  const path=req.url.split('?')[0].slice(1)||'v16.html';
  if(req.method==='GET' && assets.has(path)){
   const content=await readFile(new URL(path,import.meta.url));
   return res.writeHead(200,{'Content-Type':assets.get(path),'Cache-Control':'no-cache'}).end(content);
  }
  if(!['api/assistant','api/speech','api/realtime/call'].includes(path)||req.method!=='POST')return send(404);
  if(!key||!token||token.length<32||key===token||!modelPattern.test(model))return send(503);
  const got=Buffer.from(req.headers.authorization||''),expected=Buffer.from('Bearer '+token);
  if(got.length!==expected.length||!timingSafeEqual(got,expected))return send(401);
  if(req.headers['content-type']!==(path==='api/realtime/call'?'application/sdp':'application/json'))return send(415);
  if(Date.now()>reset){reset=Date.now()+60000;count=0}
  if(++count>20)return send(429);
  let length=0,chunks=[];
  for await(const chunk of req){
   length+=chunk.length;
   if(length>64000)return send(413);
   chunks.push(chunk);
  }
  if(path==='api/realtime/call'){
   const sdp=Buffer.concat(chunks).toString();
   if(!sdp.startsWith('v=0'))return send(400);
   const form=new FormData();
   form.set('sdp',sdp);
   form.set('session',JSON.stringify({type:'realtime',model:process.env.OPENAI_REALTIME_MODEL||'gpt-realtime',instructions:'به فارسی طبیعی، کوتاه و روان پاسخ بده. ادعای اجرای عملیات انجام نشده نکن.',audio:{output:{voice:'marin'}}}));
   const r=await fetch('https://api.openai.com/v1/realtime/calls',{method:'POST',headers:{Authorization:'Bearer '+key},body:form,signal:AbortSignal.timeout(25000),redirect:'error'});
   if(!r.ok)return send(r.status===429?429:502);
   return res.writeHead(200,{'Content-Type':'application/sdp','Cache-Control':'no-store'}).end(await r.text());
  }
  let data;
  try{data=JSON.parse(Buffer.concat(chunks).toString())}catch{return send(400)}
  if(path==='api/speech'){
   if(typeof data?.text!=='string'||!data.text.trim()||data.text.length>350)return send(400);
   const {speech}=await import('./speech.mjs');
   const wav=await speech(data.text,data.voice,key);
   return res.writeHead(200,{'Content-Type':'audio/wav','Cache-Control':'no-store'}).end(wav);
  }
  if(typeof data?.user!=='string'||!data.user.trim()||typeof data.sys!=='string'||(data.model!==undefined&&typeof data.model!=='string'))return send(400);
  const selected=data.model||model;
  if(!models.has(selected))return send(422);
  const json=data.json===true;
  const r=await fetch('https://api.openai.com/v1/responses',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(40000),
   headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
   body:JSON.stringify({model:selected,instructions:json?data.sys+' Return valid JSON.':data.sys,input:data.user,store:false,max_output_tokens:1500,...(json?{text:{format:{type:'json_object'}}}:{})})
  });
  if(!r.ok)return send(r.status===429?429:[400,401,403,404].includes(r.status)?424:502);
  const result=await r.json();
  const answer=result.output?.flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n');
  return answer?send(200,{answer,model:selected}):send(502);
 }catch(e){return send(e.code==='ENOENT'?404:e.name==='TimeoutError'?504:502)}
}).listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1');
