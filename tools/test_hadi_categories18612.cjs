'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(process.env.BANAGAR_TEST_ROOT||path.join(__dirname,'..'));
const server=http.createServer((req,res)=>{
 const rel=new URL(req.url,'http://127.0.0.1').pathname.slice(1);
 if(!rel||rel.includes('..'))return res.writeHead(404).end();
 const file=path.join(root,rel);if(!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.setHeader('content-type',rel.endsWith('.html')?'text/html; charset=utf-8':rel.endsWith('.js')?'text/javascript; charset=utf-8':rel.endsWith('.json')?'application/json':'application/octet-stream');fs.createReadStream(file).pipe(res);
});
(async()=>{let b;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 b=await chromium.launch({executablePath:process.env.BANAGAR_CHROME||undefined,args:['--no-sandbox']});
 const ctx=await b.newContext({serviceWorkers:'block'}),p=await ctx.newPage(),errors=[],sockets=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('websocket',s=>sockets.push(s.url()));
 await p.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 for(const width of [390,1440]){
  await p.setViewportSize({width,height:844});await p.goto(origin+'/index.html',{waitUntil:'domcontentloaded'});
  await p.evaluate(w=>{U={u:'category-fixture-'+w,n:'آزمون',role:'admin',pg:[]};$('lock').hidden=true;$('app').hidden=false;go('business185')},width);
  const tabs=p.locator('#bn18612Tabs');await tabs.waitFor({state:'visible'});
  assert.equal(await tabs.getByRole('tab').count(),4);assert.equal(await p.locator('#bn18612-tab-voice').getAttribute('aria-selected'),'true');
  assert.ok(await p.locator('#bnHadiNatural18611').isVisible());assert.equal(await p.locator('#bnGrok1866').isVisible(),false);
  for(const id of ['private','conversation','grok','voice']){
   await p.locator('#bn18612-tab-'+id).click();assert.equal(await p.locator('#business185 .bn18612-group:visible').count(),1);
   assert.equal(await p.locator('#bn18612-tab-'+id).getAttribute('aria-selected'),'true');
   assert.ok(await p.locator('#bn18612-'+id).isVisible());
  }
  assert.ok(await tabs.evaluate(e=>e.scrollWidth<=e.clientWidth+2));assert.equal(sockets.length,0);
  for(const id of ['home','sales','projects','vault','business185']){
   await p.evaluate(id=>go(id),id);
   const upper=await p.locator('#app .bn30-top [data-p]').evaluateAll(ns=>ns.map(n=>n.dataset.p)),lower=await p.locator('#app nav.bn30-nav [data-p]').evaluateAll(ns=>ns.map(n=>n.dataset.p));
   assert.equal(upper.filter(x=>lower.includes(x)).length,0,id+' duplicated shortcut');
  }
  await p.locator('#bn18612-tab-private').click();await p.locator('#bn185Key').fill('fixture-not-a-real-key');
  await p.locator('#bn18612-tab-voice').click();await p.locator('#bn18612-tab-private').click();
  assert.equal(await p.locator('#bn185Key').inputValue(),'fixture-not-a-real-key');
  await p.locator('#bn18612-tab-grok').click();await p.evaluate(()=>{go('home');go('business185')});
  assert.equal(await p.locator('#bn18612-tab-grok').getAttribute('aria-selected'),'true');
  await p.evaluate(()=>{U={u:'different-account',n:'آزمون',role:'admin',pg:[]};go('business185')});
  assert.equal(await p.locator('#bn18612-tab-voice').getAttribute('aria-selected'),'true');
  // No duplicate overlay microphone, and menu routes are unique in the shared list.
  assert.equal(await p.locator('#bnHadiFloat1863').count(),1);
  await p.evaluate(()=>go('mods'));const ids=await p.locator('#mods .lc-g [data-id]').evaluateAll(ns=>ns.map(n=>n.dataset.id));
  assert.equal(new Set(ids).size,ids.length);
  assert.ok(await p.locator('#bn33Chapter select').locator('option[value="smart"]').count());
 }
 assert.equal(errors.length,0,errors.join(';'));console.log('PASS: responsive four assistant categories, explicit choice, scoped preference, no automatic WebSocket, retained inputs, unique global modules');
}finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
