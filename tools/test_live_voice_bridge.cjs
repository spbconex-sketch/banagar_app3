'use strict';
const assert=require('node:assert/strict'),http=require('node:http');
const {business}=require('../desktop/business-services.cjs');
const id='A'.repeat(32),calls=[];
const fixture=http.createServer(async(req,res)=>{
 assert.equal(req.headers.host,'127.0.0.1:17827');
 assert.equal(req.headers['x-banagar'],'1');
 const chunks=[];for await(const b of req)chunks.push(b);
 calls.push(req.url);
 const payload=req.url==='/voice-health'?{ok:true,streaming:true,recognition:true,speech:true}:req.url==='/listen/start'?{ok:true,id}:{ok:true,text:'سلام'};
 res.setHeader('content-type','application/json');res.end(JSON.stringify(payload));
});
(async()=>{try{
 await new Promise((ok,no)=>fixture.listen(17827,'127.0.0.1',ok).once('error',no));
 const cfg={workspace:'main'};
 assert.equal((await business(cfg,'main','voice-status')).streaming,true);
 assert.equal((await business(cfg,'main','listen-start')).id,id);
 assert.equal((await business(cfg,'main','listen-chunk',{id,pcm:'AAA='})).text,'سلام');
 await assert.rejects(business(cfg,'main','listen-chunk',{id,pcm:'x'.repeat(16001)}));
 await assert.rejects(business(cfg,'wrong','listen-start'));
 await business(cfg,'main','listen-finish',{id});
 assert.deepEqual(calls,['/voice-health','/voice-health','/listen/start','/listen/chunk','/listen/finish']);
 console.log('PASS: scoped business bridge, loopback and size limits (mock voice service)');
 }finally{fixture.close()}})().catch(e=>{console.error(e);process.exitCode=1});
