/* Local browser checks; entirely synthetic fixtures, no real account or data. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;const browser=await chromium.launch({executablePath:process.env.BANAGAR_CHROME||undefined,args:['--no-sandbox']});
try{for(const width of [393,1440,1920]){
 const context=await browser.newContext({viewport:{width,height:width<500?852:960},deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await page.goto(origin+'/index.html',{waitUntil:'domcontentloaded'});
 await page.evaluate(()=>{U={u:'office-fixture',n:'آزمون',role:'admin',pg:[]};$('lock').hidden=true;$('app').hidden=false;go('hadiOffice')});
 await page.locator('#bnOfficeHub186').waitFor({state:'visible'});await page.waitForTimeout(600);
 const rect=await page.locator('#bnOffice1824').evaluate(e=>({width:e.clientWidth,scroll:e.scrollWidth,desk:e.querySelectorAll('.of-desk').length,text:e.querySelector('.of-room').textContent}));
 assert.ok(rect.scroll<=rect.width+2,JSON.stringify(rect));assert.ok(rect.desk>=9);assert.ok(rect.text.includes('ایجنت قراردادها'));
 assert.equal(await page.locator('#bnOffice1824').getAttribute('data-motion'),'on');
 assert.equal(await page.locator('.of186core').evaluate(e=>getComputedStyle(e,':before').animationName),'none');
 await page.evaluate(()=>{$('bnCommand30').dataset.theme='light'});await page.waitForFunction(()=>$('bnOffice1824').dataset.officeTheme==='light');assert.equal(await page.locator('#bnOffice1824').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(233, 239, 248)');
 await page.evaluate(async()=>{const blob=new Blob(['شرایط نمونه: تحویل پس از بررسی.'],{type:'text/plain'});const hash=await bnCoreHash17419(blob);await IDB.put('files',{id:'office-fixture-file',blob});D.fl=[...(D.fl||[]),{id:'office-fixture-file',n:'نمونه آزمایشی.txt',ty:'text/plain',sz:blob.size,bnCore17419:{approved:true,sha256:hash}}]});
 await page.waitForFunction(()=>Array.from(document.querySelectorAll('#bn186References select option')).some(x=>x.value==='office-fixture-file'));
 await page.locator('#bn186References select').selectOption('office-fixture-file');
 await page.getByRole('button',{name:'خواندن اصل و نسخه',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#bn186References textarea').value.includes('شرایط نمونه'));
 assert.match(await page.evaluate(()=>window.BanagarOfficeReference186.citation()),/SHA-256: [a-f0-9]{64}/);
 await page.getByRole('button',{name:'درج رفرنس در پیش‌نویس قرارداد',exact:true}).click();
 assert.match(await page.locator('#ctx').inputValue(),/office-fixture-file/);
 await page.evaluate(()=>go('hadiOffice'));await page.evaluate(()=>{U={u:'second',n:'کاربر دیگر',role:'user',pg:['tasks']};go('hadiOffice')});
 await page.waitForFunction(()=>window.BanagarOfficeReference186.citation()===null);
 assert.ok(!(await page.locator('#bn186References').isVisible()));
 assert.equal(await page.locator('.of-desk[data-route=contracts]').count(),0);
 if(width===1440){await page.evaluate(()=>{U={u:'office-fixture',n:'آزمون',role:'admin',pg:[]};$('bnCommand30').dataset.theme='dark';go('hadiOffice')});await page.waitForTimeout(700);const dir=process.env.BANAGAR_TEST_SCREENSHOTS;if(dir){fs.mkdirSync(dir,{recursive:true});await page.locator('#bnOffice1824').screenshot({path:path.join(dir,path.basename(root)+'-office.png')})}}
 assert.deepEqual(errors,[]);await context.close();console.log(path.basename(root),'office layout, theme, reduced motion, scoped references, contract draft:',width,'PASS');
}}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
