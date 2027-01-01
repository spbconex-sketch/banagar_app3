'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('content-type',({'.html':'text/html; charset=utf-8','.js':'application/javascript','.json':'application/json','.webp':'image/webp'})[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)});
(async()=>{let b;try{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;b=await chromium.launch({executablePath:process.env.BANAGAR_CHROME||undefined,args:['--no-sandbox']});
 for(const width of [393,1440]){
  const c=await b.newContext({viewport:{width,height:844},serviceWorkers:'block',reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>console.error(e));await p.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  const login=async(name='guide-once')=>p.evaluate(name=>{window.__guideSpeech=[];window.BanagarDesktopVoice={stop(){},async speak(t){window.__guideSpeech.push(t);return {ok:true}}};U={u:name,n:'آزمون',role:'admin',pg:[]};$('lock').hidden=true;$('app').hidden=false;D.s.a4=1;D.s.a5=0;D.s.a6=0;V.cfg.guideOn=true;go('projects')},name);
  await p.goto(origin+'/index.html',{waitUntil:'domcontentloaded'});await login();await p.waitForFunction(()=>window.__guideSpeech.length===1);assert.match((await p.evaluate(()=>window.__guideSpeech))[0],/پروژه/);
  await p.evaluate(()=>go('tasks'));await p.waitForFunction(()=>window.__guideSpeech.length===2);await p.evaluate(()=>go('projects'));await p.waitForTimeout(1000);assert.equal(await p.evaluate(()=>window.__guideSpeech.length),2,'return to visited page is silent');
  await p.evaluate(()=>V14.guidePlay('projects'));assert.equal(await p.evaluate(()=>window.__guideSpeech.length),3,'explicit replay stays enabled');
  await p.evaluate(()=>{go('sales');go('projects')});await p.waitForTimeout(1000);assert.equal(await p.evaluate(()=>window.__guideSpeech.length),3,'rapid navigation cancels stale auto guidance');
  await p.reload({waitUntil:'domcontentloaded'});await login();await p.waitForTimeout(1000);assert.equal(await p.evaluate(()=>window.__guideSpeech.length),0,'reload stays silent');
  await p.evaluate(()=>V14.guidePlay('projects'));assert.equal(await p.evaluate(()=>window.__guideSpeech.length),1,'manual replay after reload');
  await login('second-user');await p.waitForFunction(()=>window.__guideSpeech.length===1);await p.evaluate(()=>{D.s.a4=0;go('tasks')});await p.waitForTimeout(1000);assert.equal(await p.evaluate(()=>window.__guideSpeech.length),1,'sound off respected');
  await p.evaluate(()=>{D.s.a4=1;V.cfg.guideOn=false;go('contacts')});await p.waitForTimeout(1000);assert.equal(await p.evaluate(()=>window.__guideSpeech.length),1,'guide toggle off respected');
  await c.close();console.log('PASS once-only page guidance',width,'persistent per user, manual replay, mute and rapid navigation');
 }
}finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
