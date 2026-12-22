'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),http=require('node:http'),https=require('node:https'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),hadi=require('./hadi-core.cjs'),{Gateway}=require('./lan.cjs');
test('fixed loopback Hub relay, exact text, supported model and private authenticated gateway',async()=>{
 let seen=[],model='qwen2.5:7b';
 const fake=http.createServer(async(req,res)=>{
  assert.equal(req.headers.host,'127.0.0.1:17827');assert.equal(req.headers.origin,'http://127.0.0.1:17827');assert.equal(req.headers['x-banagar'],'1');
  if(req.url==='/health')return res.end(JSON.stringify({chat:true,model}));
  if(req.url==='/voice'){let raw='';for await(const chunk of req)raw+=chunk;assert.equal(raw,'سلام من هادی هستم');assert.match(req.headers['content-type'],/^text\/plain/);const wav=Buffer.alloc(44);wav.write('RIFF',0);wav.write('WAVE',8);return res.end(wav)}
  assert.equal(req.url,'/chat');let raw='';for await(const b of req)raw+=b;seen.push(JSON.parse(raw));res.end('سلام، من هادی هستم.');
 });
 await new Promise((ok,no)=>{fake.once('error',no);fake.listen(17827,'127.0.0.1',ok)});
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'hadi-core-')),gateway=new Gateway(()=>['127.0.0.1']);
 try{
  assert.deepEqual(await hadi.status(),{ok:true,model:'qwen2.5:7b'});assert.equal((await hadi.chat('سلام')).answer,'سلام، من هادی هستم.');assert.deepEqual(seen,[ [{role:'user',content:'سلام'}] ]);
  assert.equal(Buffer.from((await hadi.speak('سلام من هادی هستم')).wav,'base64').toString('ascii',0,4),'RIFF');await assert.rejects(hadi.speak('x'.repeat(1801)));
  await assert.rejects(hadi.chat('x'.repeat(4001)));model='qwen2.5:3b';assert.equal((await hadi.chat('آزمون پشتیبان')).model,model);
  model='untrusted';await assert.rejects(hadi.chat('نامعتبر'));model='qwen2.5:7b';
  let s=await gateway.start(root,'127.0.0.1',0,null);
  function post(pair,body,auth=true){const d=Buffer.from(JSON.stringify(body));return new Promise((ok,no)=>{const r=https.request({hostname:'127.0.0.1',port:s.port,path:'/v1/hadi/chat',method:'POST',rejectUnauthorized:false,agent:false,headers:{'Content-Type':'application/json','Content-Length':d.length,...(auth?{Authorization:'Bearer '+pair.token}:{})}},res=>{assert.equal(crypto.createHash('sha256').update(res.socket.getPeerCertificate().raw).digest('hex'),pair.pin);let b='';res.on('data',x=>b+=x);res.on('end',()=>ok({status:res.statusCode,body:b}))});r.on('error',no);r.end(d)})}
  const pair=()=>JSON.parse(Buffer.from(s.code.slice(6),'base64url'));
  assert.equal((await post(pair(),{text:'آزمون'})).status,403);gateway.stop();
  s=await gateway.start(root,'127.0.0.1',0,hadi.chat);
  assert.equal((await post(pair(),{text:'آزمون'},false)).status,401);
  assert.equal((await post(pair(),{text:'آزمون',path:'/any'})).status,400);
  const x=await post(pair(),{text:'آزمون گوشی'});assert.equal(x.status,200);assert.equal(JSON.parse(x.body).model,'qwen2.5:7b');
  assert.deepEqual(seen.at(-1),[{role:'user',content:'آزمون گوشی'}]);
 }finally{gateway.stop();await new Promise(ok=>fake.close(ok));await fs.rm(root,{recursive:true,force:true})}
});
