/* Synthetic browser test of the integrated dashboard. Never uses customer data. */
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..'),types={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 const file=path.join(root,new URL(req.url,'http://127.0.0.1').pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 res.setHeader('content-type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res)
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;try{
 const config={args:['--no-sandbox']};if(process.env.BANAGAR_CHROME)config.executablePath=process.env.BANAGAR_CHROME;browser=await chromium.launch(config);
 const origin='http://127.0.0.1:'+server.address().port,shots=path.join(root,'ui-test-output');fs.mkdirSync(shots,{recursive:true});
 for(const [width,height] of [[320,640],[393,873],[740,360],[1024,768],[1440,900]]){
  const c=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'}),page=await c.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  await page.goto(origin+'/index.html',{waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'تغییر تم ورود'}).click();assert.equal(await page.locator('#lock').getAttribute('data-entry-theme'),'light');await page.getByRole('button',{name:'تغییر تم ورود'}).click();
  await page.evaluate(()=>{
   U={u:'qa-command',n:'آزمون بناگر',role:'admin',pg:[]};$('lock').hidden=true;$('app').hidden=false;
   D.t=[{id:'one',t:'بررسی نقشه آزمایشی',d:tdy(),o:'آزمون',by:U.u,x:0,unit27:'projects'},{id:'two',t:'پیگیری آزمایشی',d:'2001-01-01',o:'آزمون',by:U.u,x:0}];
   D.p=[{n:'پروژه آزمایشی',p:60,s:P[0],by:U.u}];D.su=[{n:'تأمین‌کننده آزمایشی'}];D.pf=[{iso:tdy(),no:'QA-1',cust:'آزمون',items:[],tot:0,st:0,by:U.u}];D.hadi182Drafts=[{q:'پیش‌نویس آزمایشی مدیر',st:'نیازمند تأیید',by:U.u}];
   D.k10.log=[{a:'test',x:'گزارش آزمایشی',ts:Date.now()}];window.bnReset29?.();document.querySelectorAll('[data-p]').forEach(b=>b.hidden=!can(b.dataset.p));go('home');
  });
  const room=page.locator('#bnCommand30');await room.waitFor({state:'visible'});
  await page.waitForFunction(()=>document.querySelector('#bnCommand30 .cc-gauge-value')?.textContent==='۶۰٪');
  assert.equal(await room.locator('.cc-gauge-value').textContent(),'۶۰٪');
  assert.equal(await room.locator('.cc-kpi strong').first().textContent(),'۱');
  const control=page.locator('#bnControl185');await control.waitFor({state:'visible'});
  assert.equal(await control.locator('.bn185grid').first().evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length),4);
  assert.ok(await control.getByRole('button',{name:'بازاریابی ۳۶۰',exact:true}).isVisible());
  await control.getByRole('button',{name:'CRM واتساپ',exact:true}).click();
  assert.ok(await page.locator('#wa185').isVisible());assert.match(await page.locator('#wa185').innerText(),/ارسال اسناد/);assert.equal(await page.locator('#wa185 details').count(),6);await page.locator('#wa185').getByRole('button',{name:'اتصال و تأیید حساب'}).click();assert.ok(await page.locator('#business185').isVisible());assert.ok(await page.locator('#bn185Model').isVisible());assert.ok(await page.getByRole('button',{name:'آزمون واقعی اتصال و پاسخ فارسی'}).isVisible());
  assert.equal(await page.locator('#bn185Key').getAttribute('type'),'password');
  await page.evaluate(()=>go('home'));

  await room.getByRole('button',{name:'تغییر تم روشن یا تاریک'}).click();assert.equal(await room.getAttribute('data-theme'),'light');
  if(width===393)await page.screenshot({path:path.join(shots,'command-room-light-'+width+'.png')});
  await room.getByRole('button',{name:'تغییر تم روشن یا تاریک'}).click();
  assert.match(await room.locator('.cc-rail').textContent(),/پیش‌نویس آزمایشی مدیر/);
  const layout=await room.evaluate(n=>({outliers:[...n.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>n.getBoundingClientRect().right+2||e.getBoundingClientRect().left<n.getBoundingClientRect().left-2).map(e=>[e.className,e.textContent?.slice(0,40)]).slice(0,15),width:n.getBoundingClientRect().width,scroll:n.scrollWidth,client:n.clientWidth,body:document.documentElement.scrollWidth,view:innerWidth,core:n.querySelector('.cc-core').getBoundingClientRect().toJSON()}));
  if(width===1440||width===393||layout.scroll>layout.client+2){await page.locator('#toast').waitFor({state:'hidden',timeout:6000});await page.screenshot({path:path.join(shots,'command-room-'+width+'.png')})}
  assert.ok(layout.scroll<=layout.client+2,JSON.stringify(layout));assert.ok(layout.core.width>70);if(width>=1050)assert.equal(await page.locator('#app>nav').isVisible(),false);
  assert.equal(await control.locator('.bn185grid').first().locator('button').count(),20);assert.equal(await room.locator('.cc-mobile-stations').isVisible(),false);assert.equal(await page.locator('#home > #manager29').isVisible(),false);assert.ok(await room.locator('.cc-soft-nav').evaluate(e=>e.getBoundingClientRect().top<document.querySelector('.cc-banner').getBoundingClientRect().top));await control.locator('[data-route=projects]').click();assert.ok(await page.locator('#projects').isVisible());await page.evaluate(()=>go('home'));
  await room.locator('#bnCockpitGrok').click();assert.ok(await page.locator('#bnGrok1866').isVisible());assert.ok(await page.locator('#bn185Model').isVisible());await page.evaluate(()=>go('home'));
  assert.ok(await room.locator('#bnCockpitUpdate').isVisible());
  await room.locator('.cc-core').click();assert.ok(await page.locator('#business185').isVisible());
  await page.evaluate(()=>go('home'));
  await room.locator('input[type=search]').fill('پروژه');
  assert.ok(await room.locator('.cc-search-list button').count()>0);const projectName=await page.evaluate(()=>PGN2.projects);await room.locator('.cc-search-list').getByRole('button',{name:projectName,exact:true}).click();
  assert.ok(await page.locator('#projects').evaluate(x=>x.classList.contains('on')));
  await page.evaluate(()=>{go('home');U={u:'qa-staff',n:'کاربر آزمایشی',role:'user',scope:'own',pg:['tasks']};window.bnReset29?.();go('home')});
  await page.waitForFunction(()=>document.querySelector('#bnCommand30 .cc-rail .cc-card').hidden);
  assert.equal(await room.locator('.cc-kpi strong').first().textContent(),'—');
  assert.equal(await room.locator('.cc-gauge-card').first().isVisible(),false);assert.doesNotMatch(await room.locator('.cc-rail').textContent(),/پیش‌نویس آزمایشی مدیر/);
  assert.equal(await room.locator('.cc-nav [data-route=projects]').isVisible(),false);
  assert.equal(await page.evaluate(()=>can('business185')||can('wa185')),false);assert.equal(await room.locator('#bnCockpitGrok').isVisible(),false);assert.equal(await room.locator('#bnCockpitUpdate').isVisible(),false);
  assert.equal(await control.getByRole('button',{name:'CRM واتساپ',exact:true}).count(),0);
  assert.equal(errors.length,0,errors.join('\n'));console.log('command room OK',width,height);
  await c.close();
 }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
