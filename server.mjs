import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {timingSafeEqual} from 'node:crypto';

const assets = new Map(Object.entries({
 'v16.html':'text/html; charset=utf-8','portal16.js':'text/javascript','central.js':'text/javascript','ideas.html':'text/html; charset=utf-8',
 'index.html':'text/html; charset=utf-8','manifest.json':'application/manifest+json',
 'sw.js':'text/javascript','sale-config.json':'application/json','version.json':'application/json',
 'icon.svg':'image/svg+xml','icon-192.png':'image/png','icon-512.png':'image/png'
}));
const {OPENAI_API_KEY:key,BANAGAR_TEAM_TOKEN:token,OPENAI_MODEL:model='gpt-4.1-mini'}=process.env;
let reset=0, count=0;
createServer(async(req,res)=>{
 const send=(status,body={})=>res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(body));
 try {
  const path=req.url.split('?')[0].slice(1)||'v16.html';
  if(req.method==='GET' && assets.has(path)){
   const content=await readFile(new URL(path,import.meta.url));
   return res.writeHead(200,{'Content-Type':assets.get(path),'Cache-Control':'no-cache'}).end(content);
  }
  if(!['api/assistant','api/speech'].includes(path)||req.method!=='POST')return send(404);
  if(!key||!token||token.length<32||key===token)return send(503);
  const got=Buffer.from(req.headers.authorization||''),expected=Buffer.from('Bearer '+token);
  if(got.length!==expected.length||!timingSafeEqual(got,expected))return send(401);
  if(req.headers['content-type']!=='application/json')return send(415);
  if(Date.now()>reset){reset=Date.now()+60000;count=0}
  if(++count>20)return send(429);
  let length=0,chunks=[];
  for await(const chunk of req){
   length+=chunk.length;
   if(length>64000)return send(413);
   chunks.push(chunk);
  }
  let data;
  try{data=JSON.parse(Buffer.concat(chunks).toString())}catch{return send(400)}
  if(path==='api/speech'){
   if(typeof data?.text!=='string'||!data.text.trim()||data.text.length>350)return send(400);
   const {speech}=await import('./speech.mjs');
   const wav=await speech(data.text,data.voice,key);
   return res.writeHead(200,{'Content-Type':'audio/wav','Cache-Control':'no-store'}).end(wav);
  }
  if(typeof data?.user!=='string'||!data.user.trim()||typeof data.sys!=='string')return send(400);
  const r=await fetch('https://api.openai.com/v1/responses',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(40000),
   headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
   body:JSON.stringify({model,instructions:data.sys,input:data.user,store:false,max_output_tokens:1500})
  });
  if(!r.ok)return send(r.status===429?429:502);
  const result=await r.json();
  const answer=result.output?.flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n');
  return answer?send(200,{answer}):send(502);
 }catch(e){return send(e.code==='ENOENT'?404:e.name==='TimeoutError'?504:502)}
}).listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1');
