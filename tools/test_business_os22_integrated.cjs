'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const f=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname);
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}
 res.setHeader('content-type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.webp':'image/webp','.gif':'image/gif','.png':'image/png'})[path.extname(f)]||'application/octet-stream');
 fs.createReadStream(f).pipe(res);
});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.BANAGAR_CHROME||undefined,args:['--no-sandbox']});
try{for(const width of [320,360,393,430,1280]){
 const ctx=await browser.newContext({viewport:{width,height:820},deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await p.goto(origin+'/index.html',{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>{U={u:'qa-bos-owner',n:'مدیر آزمون',role:'admin',pg:[]};$('lock').hidden=true;$('app').hidden=false;D.p=[{id:'p1',n:'پروژه آزمایشی',s:P[0],p:40}];D.t=[{id:'t1',t:'اقدام آزمایشی',x:false}];go('home')});
 const before=await p.evaluate(()=>JSON.stringify([D.p,D.t,D.fl,D.f]));
 await p.locator('#bnCockpit13 .bos-launch22').click();const panel=p.locator('#bnBusinessOS22');await panel.waitFor({state:'visible'});assert.equal(await panel.locator('.bos-card').count(),9);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
 await panel.locator('.bos-card').first().click();await panel.getByLabel('وضعیت موجود',{exact:true}).fill('ثبت نمونه');await panel.getByRole('button',{name:'ذخیره این بخش'}).click();
 assert.equal(await p.evaluate(()=>D.bnBusinessOS22.blocks.customer.current),'ثبت نمونه');assert.equal(await p.evaluate(()=>JSON.stringify([D.p,D.t,D.fl,D.f])),before);
 assert.equal(await p.evaluate(()=>BanagarRouteVoice22.open('گالری را باز کن')),true);await p.locator('#gal').waitFor({state:'visible'});assert.equal(await p.evaluate(()=>CUR),'gal');
 await p.evaluate(()=>go('bnBusinessOS22'));await panel.waitFor({state:'visible'});
 fs.mkdirSync(path.join(root,'ui-test-output'),{recursive:true});await p.screenshot({path:path.join(root,'ui-test-output','business-os22-'+width+'.png'),fullPage:true});
 await p.evaluate(()=>{U={u:'qa-limited',n:'کاربر محدود',role:'user',pg:['tasks']};go('home');render()});assert.equal(await p.evaluate(()=>can('bnBusinessOS22')),false);assert.equal(await p.locator('#bnCockpit13 .bos-launch22').isVisible(),false);await p.evaluate(()=>go('bnBusinessOS22'));assert.equal(await panel.isVisible(),false);assert.deepEqual(errors,[]);
 console.log('PASS production shell integration',width);await ctx.close()
 }}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
