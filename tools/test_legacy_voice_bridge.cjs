'use strict';
const assert=require('node:assert/strict'),http=require('node:http');
const {business}=require('../desktop/business-services.cjs');
let statusCode=404,pcm=[],routeCalls=[];
const fixture=http.createServer(async(req,res)=>{
 assert.equal(req.headers.host,'127.0.0.1:17827');
 assert.equal(req.headers.origin,'http://127.0.0.1:17827');
 assert.equal(req.headers['x-banagar'],'1');
 const chunks=[];for await(const b of req)chunks.push(b);
 routeCalls.push(req.url);
 if(req.url==='/voice-health'){res.writeHead(statusCode).end();return}
 if(req.url==='/listen'){assert.equal(req.headers['content-type'],'application/octet-stream');pcm.push(Buffer.concat(chunks));res.end('سلام بناگر');return}
 res.writeHead(404).end();
});
(async()=>{try{
 await new Promise((ok,no)=>fixture.listen(17827,'127.0.0.1',ok).once('error',no));
 const cfg={workspace:'main'},run=(op,body)=>business(cfg,'main',op,body);
 const cap=await run('voice-status');assert.equal(cap.mode,'legacy');assert.equal(cap.streaming,false);
 const {id}=await run('listen-start');assert.equal(id.length,32);
 const bytes=Buffer.from([1,0,2,0]);await run('listen-chunk',{id,pcm:bytes.toString('base64')});
 assert.equal((await run('listen-finish',{id})).text,'سلام بناگر');
 assert.deepEqual(pcm.at(-1),bytes);await assert.rejects(run('listen-finish',{id}));
 const other=await run('listen-start');await run('listen-cancel',{id:other.id});await assert.rejects(run('listen-chunk',{id:other.id,pcm:'AAA='}));
 await assert.rejects(business(cfg,'wrong','listen-start'));
 statusCode=403;const before=pcm.length;assert.equal((await run('voice-status')).mode,'unavailable');assert.equal(pcm.length,before);
 console.log('PASS: legacy PCM compatibility, cancellation, workspace and no auth fallback');
 }finally{fixture.close()}})().catch(e=>{console.error(e);process.exitCode=1});
