/* Compact menu only: synthetic account, no real records or device side effects. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs');
const root=path.resolve(__dirname,'..'),server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.statusCode=404;return res.end()}res.setHeader('content-type',f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.js')?'application/javascript':f.endsWith('.json')?'application/json':'application/octet-stream');res.end(fs.readFileSync(f))});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;let browser;try{
 browser=await chromium.launch({headless:true,executablePath:process.env.BANAGAR_CHROME||undefined,args:['--no-sandbox']});
 const dir=path.join(root,'ui-test-output');fs.mkdirSync(dir,{recursive:true});
 for(const viewport of [{width:320,height:640},{width:393,height:873},{width:1280,height:800}]){
  const c=await browser.newContext({viewport,reducedMotion:'reduce',serviceWorkers:'block'}),p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());await p.goto(origin+'/index.html',{waitUntil:'domcontentloaded'});
  await p.evaluate(()=>{U={u:'qa-menu',n:'آزمون',role:'admin',pg:[]};$('lock').hidden=true;$('app').hidden=false;D.s.simple=false;D.s.a4=0;D.s.a5=1;go('home')});
  assert.equal(await p.locator('#bn33Top').isVisible(),true);assert.equal(await p.locator('#app header>.bn17hero').isVisible(),false);const oldHome=await p.locator('#bnHome32').count();assert.equal(await p.locator('#bn33Current').innerText(),'داشبورد مدیریت');
  await p.locator('#bn33Rail button').click();await p.locator('#bn33Top').waitFor({state:'visible'});assert.equal(await p.evaluate(()=>CUR),'mods');
  assert.equal(await p.locator('#app header>.bn17hero').isVisible(),false);assert.equal(await p.locator('#mods>.sh').isVisible(),false);assert.equal(await p.locator('#bn33Top #ttl').innerText(),'ماژول‌ها');
  assert.equal(await p.locator('#bn33Top').evaluate(e=>e.scrollWidth<=e.clientWidth+2),true,'header overflow');
  assert.equal(await p.locator('#bn33Top #bkb').count(),1);assert.equal(await p.locator('#bn33Top').evaluate(e=>e.firstElementChild.id),'bkb');
  assert.equal(await p.locator('#lcw .lc-g').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),4);
  const a=await p.locator('#lcw .lc-a').count();assert.ok(a>=16,'at least 16 allowed modules');assert.equal(await p.locator('#lcw .lc-a>small').count(),a);
  assert.deepEqual(await p.locator('#lcw .lc-a').evaluateAll(es=>es.slice(0,4).map(x=>x.dataset.id)),['aic','voice','bkp','settings']);
  await p.locator('#bn33Top .bn33-switch[data-caption="صدا"]').click();await p.waitForFunction(()=>D.s.a4===1);assert.equal(await p.locator('#bn33Top .bn33-switch[data-caption="صدا"]').getAttribute('aria-pressed'),'true');
  await p.locator('#bn33Top .bn33-switch[data-caption="اعلان"]').click();await p.waitForFunction(()=>D.s.a5===0);assert.equal(await p.locator('#bn33Top .bn33-switch[data-caption="اعلان"]').getAttribute('aria-pressed'),'false');
  await p.locator('#lcq').fill('پرونده کارفرما');assert.equal(await p.locator('#lcw .lc-a[data-id="bnProposal32"]').count(),1);await p.locator('#lcq').fill('');
  await p.locator('#lcw .lc-t').filter({hasText:'کار روزانه'}).click();assert.ok(await p.locator('#lcw .lc-a').count()<a);await p.locator('#lcw .lc-t').filter({hasText:'همه'}).click();assert.equal(await p.locator('#lcw .lc-a').count(),a);
  await p.locator('#bn33Chapter select').selectOption('proj');assert.equal(await p.locator('#lcw .lc-a[data-id="projects"]').count(),1);await p.locator('#lcw .lc-a[data-id="projects"]').click();assert.equal(await p.locator('#bn33Current').innerText(),'پروژه‌ها');assert.equal(await p.locator('#bn33Chapter select').inputValue(),'proj');assert.ok(await p.locator('#bn33Top').isVisible());const plus=await p.locator('#bn33Rail button').boundingBox(),dock=await p.locator('nav.bn30-nav').boundingBox();assert.ok(Math.abs(plus.x+plus.width/2-viewport.width/2)<3&&plus.y+plus.height<=dock.y+2);
  await p.evaluate(()=>go('mods'));await p.screenshot({path:path.join(dir,'menu33-'+viewport.width+'.png')});
  await p.evaluate(()=>go('home'));assert.equal(await p.locator('#bn33Top').isVisible(),true);assert.equal(await p.locator('#app header>.bn17hero').isVisible(),false);assert.equal(await p.locator('#bn33Top .bn33-switch').count(),2);assert.equal(await p.locator('#bnHome32').count(),oldHome);
  await p.evaluate(()=>{U={u:'qa-staff',n:'همکار',role:'user',pg:['tasks']};go('mods')});assert.equal(await p.locator('#lcw .lc-a[data-id="projects"]').count(),0);assert.equal(await p.locator('#lcw .lc-a[data-id="bnProposal32"]').count(),0);
  assert.ok(errors.length===0,'page errors: '+errors.join('; '));await c.close();
 }
 console.log('PASS menu33: shared header, four columns, short captions, real switches, search, categories, scoped access and DOM restoration');}finally{await browser?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
