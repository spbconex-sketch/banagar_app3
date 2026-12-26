'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),os=require('node:os'),fs=require('node:fs/promises'),path=require('node:path');
const {createGateway}=require('./gateway.cjs'),{Gateway,Library}=require('../desktop/lan.cjs');
const crypto=require('node:crypto'),https=require('node:https');
test('loopback gateway rejects invalid origin, key and workspace; PIN-only response, approved data path and stop',async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'bn186-'));const gateway=new Gateway(()=>['127.0.0.1']),library=new Library(),key='a'.repeat(64);
 const server=createGateway(async()=>({gatewayKey:key,workspace:'main'}),{gateway,library,interfaces:()=>['127.0.0.1'],rootPath:()=>root});
 await new Promise((ok,no)=>{server.once('error',no);server.listen(0,'127.0.0.1',ok)});
 const endpoint='http://127.0.0.1:'+server.address().port+'/v1/pairing';
 const post=(op,body={},workspace='main',token=key,origin='https://spbconex-sketch.github.io')=>fetch(endpoint,{method:'POST',headers:{Origin:origin,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({op,body,workspace})});
 try{
  assert.equal((await post('interfaces',{},'main','x')).status,401);
  assert.equal((await post('interfaces',{},'main',key,'https://evil.invalid')).status,403);
  assert.equal((await post('interfaces',{},'wother')).status,400);
  assert.deepEqual((await (await post('interfaces')).json()).items,['127.0.0.1']);
  assert.equal((await post('start',{host:'8.8.8.8',chat:false})).status,400);
  const started=await (await post('start',{host:'127.0.0.1',chat:false})).json();
  assert.ok(started.ok);assert.match(started.shortCode,/^\d{6}$/);assert.match(started.fingerprint,/^[A-F0-9]{4}(?:-[A-F0-9]{4}){3}$/);assert.equal(started.code,undefined);assert.equal(started.token,undefined);
  const fresh=await (await post('code')).json();assert.ok(fresh.expiresAt>Date.now());assert.equal(fresh.code,undefined);
  const pdf=Buffer.from('%PDF-1.4 fixture only');const begin=await (await post('begin',{meta:{name:'example.pdf',mime:'application/pdf',size:pdf.length}})).json();
  assert.match(begin.upload,/^[0-9a-f]{48}$/);assert.equal((await post('chunk',{upload:'wrong',data:pdf.toString('base64')})).status,400);
  assert.equal((await (await post('chunk',{upload:begin.upload,data:pdf.toString('base64')})).json()).ok,true);
  const result=await (await post('commit',{upload:begin.upload})).json();
  assert.equal(result.item.id,crypto.createHash('sha256').update(pdf).digest('hex'));
  assert.equal((await post('commit',{upload:begin.upload})).status,400);
  // Phone pairing with the actual ephemeral TLS identity; local test only.
  const call=(route,method='GET',headers={})=>new Promise((resolve,reject)=>{const req=https.request(fresh.address+route,{method,headers,rejectUnauthorized:false},res=>{const cert=res.socket.getPeerCertificate();const pin=crypto.createHash('sha256').update(cert.raw).digest('hex').slice(0,16).toUpperCase().match(/.{4}/g).join('-');assert.equal(pin,fresh.fingerprint);let data='';res.on('data',x=>data+=x);res.on('end',()=>resolve({status:res.statusCode,data}))});req.on('error',reject);req.end()});
  assert.equal((await call('/v1/list')).status,401);
  const wrong=(Number(fresh.shortCode)+1)%1000000;assert.equal((await call('/v2/pair','POST',{'x-banagar-pair-code':String(wrong).padStart(6,'0')})).status,401);
  const pair=await call('/v2/pair','POST',{'x-banagar-pair-code':fresh.shortCode});assert.equal(pair.status,200);const token=JSON.parse(pair.data).token;
  assert.equal((await call('/v2/pair','POST',{'x-banagar-pair-code':fresh.shortCode})).status,410);
  const listing=await call('/v1/list','GET',{Authorization:'Bearer '+token});assert.equal(listing.status,200);assert.equal(JSON.parse(listing.data).items[0].id,result.item.id);
  assert.equal((await call('/v1/business/read','POST',{Authorization:'Bearer '+token})).status,403);
  assert.equal((await (await post('monitor-status')).json()).active,false);
  assert.equal((await (await post('monitor-start')).json()).active,true);
  assert.equal((await post('monitor-snapshot',{counts:{customerName:1}})).status,400);
  const mon=await (await post('monitor-snapshot',{counts:{tasks:27,projects:8}})).json();
  assert.equal(mon.lastSnapshot.counts.tasks,27);assert.equal(mon.libraryCount,1);
  assert.equal((await (await post('monitor-stop')).json()).active,false);
  assert.equal((await (await post('stop')).json()).active,false);assert.equal(gateway.server,null);
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));gateway.stop();await fs.rm(root,{recursive:true,force:true})}
});
