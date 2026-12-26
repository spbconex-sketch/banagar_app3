'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),http=require('node:http');
const {business,endpoint}=require('./business-services.cjs'),{createGateway}=require('../integrations/gateway.cjs');
const listen=(s,p=0)=>new Promise((ok,no)=>{s.once('error',no);s.listen(p,'127.0.0.1',()=>ok(s.address().port))});
const close=s=>new Promise(r=>s.close(r));
test('private gateway, Persian Jarvis, account isolation, WACRM read-only and no arbitrary tools',async()=>{
 const requests=[],key='a'.repeat(64),jkey='b'.repeat(64),ckey='c'.repeat(64);
 const j=http.createServer(async(req,res)=>{
  assert.equal(req.headers.authorization,'Bearer '+jkey);let data='';for await(const b of req)data+=b;
  requests.push(req.url);res.setHeader('content-type','application/json');
  if(req.url==='/health')return res.end(JSON.stringify({status:'ok'}));
  if(req.url==='/v1/models')return res.end(JSON.stringify({data:[{id:'qwen2.5:7b'}]}));
  assert.equal(req.url,'/v1/chat/completions');const q=JSON.parse(data);
  assert.match(q.messages[0].content,/هادی/);assert.equal(q.messages[1].content,'سلام');assert.equal(q.tools,null);
  res.end(JSON.stringify({choices:[{message:{content:'سلام، من هادی هستم.'}}]}));
 });
 const c=http.createServer((req,res)=>{assert.equal(req.headers.authorization,'Bearer '+ckey);requests.push(req.url);res.setHeader('content-type','application/json');
  if(req.url==='/api/v1/me')return res.end(JSON.stringify({data:{account:{id:'banagar',name:'بناگر'},key:{scopes:['contacts:read','conversations:read','messages:read']}}}));
  assert.equal(req.method,'GET');assert.match(req.url,/^\/api\/v1\/contacts\?/);res.end(JSON.stringify({data:[{id:'1',name:'مشتری آزمایشی',phone:'+1234567',private:'do not expose'}],meta:{next_cursor:null}}));
 });
 const port=await listen(c),config={workspace:'main',gatewayKey:key,jarvis:{enabled:true,key:jkey,model:'qwen2.5:7b'},crm:{base:'http://127.0.0.1:'+port,key:ckey,accountId:'banagar'}};
 await listen(j,17829);const g=createGateway(async()=>config),gp=await listen(g);
 const post=(op,workspace='main',access=key,origin='https://spbconex-sketch.github.io',body={})=>fetch('http://127.0.0.1:'+gp+'/v1/business',{method:'POST',headers:{Authorization:'Bearer '+access,'Content-Type':'application/json',Origin:origin},body:JSON.stringify({op,workspace,body})});
 try{
  assert.throws(()=>endpoint('http://example.org'));assert.equal((await post('status','main','wrong')).status,401);
  assert.equal((await post('status','main',key,'https://evil.example')).status,403);
  assert.equal((await post('status','wother')).status,400);
  const out=await (await post('status')).json();assert.equal(out.jarvis.provider,'OpenJarvis');assert.equal(out.crm.name,'بناگر');
  assert.equal((await (await post('chat','main',key,undefined,{text:'سلام'})).json()).answer,'سلام، من هادی هستم.');
  assert.deepEqual((await (await post('contacts')).json()).items,[{id:'1',name:'مشتری آزمایشی',phone:'+1234567',company:''}]);
  assert.equal((await post('send')).status,400);assert.equal((await post('broadcast')).status,400);
  config.crm.accountId='other';assert.equal((await post('contacts')).status,400);
  assert.ok(!requests.some(r=>r.includes('/messages')||r.includes('broadcast')));
 }finally{await close(g);await close(j);await close(c)}
});
