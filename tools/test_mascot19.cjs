'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const f=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname);
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
 res.setHeader('content-type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.webp':'image/webp','.gif':'image/gif','.png':'image/png'})[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res);
});
(async()=>{let b;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 b=await chromium.launch({executablePath:process.env.BANAGAR_CHROME||undefined,args:['--no-sandbox']});
 for(const width of [320,360,393,430,1440]){
  const ctx=await b.newContext({viewport:{width,height:844},serviceWorkers:'block',reducedMotion:width===320?'reduce':'no-preference'}),p=await ctx.newPage(),errs=[];p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  await p.goto(origin+'/index.html',{waitUntil:'domcontentloaded'});
  await p.evaluate(()=>{U={u:'qa-mascot',n:'آزمون',role:'admin',pg:[]};$('lock').hidden=true;$('app').hidden=false;go('business185')});
  const float=p.locator('#bnHadiFloat1863'),robot=float.locator('.bnMascot19'),guide=p.locator('#bnHadiGuide19');
  await robot.waitFor({state:'visible'});assert.equal(await float.count(),1);
  assert.equal(await robot.locator('.bn19-helmet').count(),1);
  assert.ok((await robot.boundingBox()).width>=44);
  await robot.click();await float.getByRole('button',{name:'راهنمای تصویری بخش‌ها'}).click();await guide.waitFor({state:'visible'});
  assert.match(await guide.innerText(),/هادی و جارویس/);
  const pick=guide.getByRole('combobox');await pick.selectOption('sales');assert.match(await guide.innerText(),/پیش‌فاکتور/);
  await p.waitForTimeout(100);
  assert.ok(await p.locator('.bn19-target').count()<=1);
  const g=await guide.boundingBox();assert.ok(g.x>=0&&g.x+g.width<=width+1&&g.y>=0&&g.y+g.height<=845);
  if(width===320)assert.equal(await robot.locator('.bn19-robot').evaluate(n=>getComputedStyle(n).animationName),'none');
  await guide.getByRole('button',{name:'ورود به بخش'}).click();assert.ok(await p.locator('#sales').isVisible());
  assert.match(await guide.locator('.bn19-progress').innerText(),/مرحله ۱ از ۶/);
  await guide.getByRole('button',{name:'مرحله بعد',exact:true}).click();
  assert.match(await guide.locator('.bn19-progress').innerText(),/مرحله ۲ از ۶/);
  await p.waitForFunction(()=>document.querySelector('#sales button[data-t="pf"].bn19-target'));
  await guide.getByRole('button',{name:'مرحله بعد',exact:true}).click();
  assert.match(await guide.locator('.bn19-progress').innerText(),/مرحله ۳ از ۶/);
  await p.waitForFunction(()=>document.querySelector('#pfc.bn19-target'));
  assert.equal(await p.locator('.bn19-target').count(),1);
  assert.equal(await p.locator('#pfc').inputValue(),'');
  await guide.getByRole('button',{name:'مرحله قبل'}).click();
  assert.match(await guide.locator('.bn19-progress').innerText(),/مرحله ۲ از ۶/);

  await guide.getByRole('button',{name:'بستن راهنمای هادی'}).click();assert.equal(await p.locator('.bn19-target').count(),0);
  await robot.click();await float.getByRole('textbox',{name:'پیام دستیار شناور'}).fill('فروش کجاست؟');await float.getByRole('button',{name:'ارسال متن'}).click();await guide.waitFor({state:'visible'});assert.equal(await pick.inputValue(),'sales');
  // Explicit local speech invocation, no provider connection, using a synthetic voice adapter.
  await p.evaluate(()=>{window.__guideSpeech=[];window.BanagarDesktopVoice={stop(){},async speak(t){window.__guideSpeech.push(t);return {ok:true}}}});
  await guide.getByRole('button',{name:'توضیح صوتی'}).click();await p.waitForFunction(()=>window.__guideSpeech.length>0);
  assert.match(await p.evaluate(()=>window.__guideSpeech.join(' ')),/محصولات/);
  if(width===393){fs.mkdirSync(path.join(root,'ui-test-output'),{recursive:true});await p.screenshot({path:path.join(root,'ui-test-output','mascot-393.png')})}
  await p.evaluate(()=>{U={u:'qa-limited',n:'همکار',role:'user',pg:['tasks']};go('home');render()});
  assert.equal(await guide.isVisible(),false);assert.equal(await p.locator('.bn19-target').count(),0);
  await robot.click();await float.getByRole('button',{name:'راهنمای تصویری بخش‌ها'}).click();assert.equal(await pick.locator('option[value="fin"]').count(),0);assert.equal(await pick.locator('option[value="sales"]').count(),0);
  await p.evaluate(()=>lockUI());assert.equal(await robot.isVisible(),false);assert.equal(await guide.isVisible(),false);assert.equal(await p.locator('.bn19-target').count(),0);
  assert.deepEqual(errs,[]);await ctx.close();console.log('PASS mascot',width,'single control, permissions, route, text/speech, lock, responsive');
 }
}finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
