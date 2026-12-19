/* Synthetic contacts and mocked Android bridge only: no real contacts, no device access. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{const file=path.join(root,new URL(req.url,'http://127.0.0.1').pathname);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}const ext=path.extname(file);res.setHeader('content-type',ext==='.html'?'text/html; charset=utf-8':ext==='.js'?'text/javascript; charset=utf-8':ext==='.json'?'application/json':'application/octet-stream');fs.createReadStream(file).pipe(res)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({...(process.env.BANAGAR_CHROME?{executablePath:process.env.BANAGAR_CHROME}:{}),args:['--no-sandbox']});
 try{
 for(const width of [320,393,900]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce',serviceWorkers:'block'});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await page.addInitScript(()=>{window.confirm=()=>true;window.BanagarTTS={postMessage(s){const m=JSON.parse(s);if(m.action==='hadiPickContact'||m.action==='hadiListContacts'){const r={type:'hadiContact',requestId:m.requestId,ok:true,name:'نمونه فرد',phone:'09000000001',contacts:[{name:'نمونه فرد',phone:'09000000001'},{name:'نمونه شرکت',phone:'02112345678',company:'شرکت نمونه',email:'qa@example.invalid'}]};setTimeout(()=>this.onmessage({data:JSON.stringify(r)}),0)}if(m.action==='bioStatus')setTimeout(()=>this.onmessage({data:JSON.stringify({type:'biometric',requestId:m.requestId,ok:true,enabled:false})}),0)}}});
 await page.goto(origin+'/index.html',{waitUntil:'domcontentloaded'});
 await page.evaluate(()=>{U={u:'office-test',n:'مدیر آزمایش',role:'admin',pg:[]};document.getElementById('lock').hidden=true;document.getElementById('app').hidden=false;go('hadiOffice')});
 await page.locator('#bnOffice1824').waitFor();
 const tiles=page.locator('#bnOffice1824 .of-desk');assert.ok(await tiles.count()>=8);
 assert.equal(await page.locator('#bnOffice1824').evaluate(el=>el.scrollWidth>el.clientWidth),false);
 const old=await page.locator('[data-route=tasks] .of-number').innerText();
 await page.evaluate(()=>{D.t.unshift({id:'office-test-task',t:'اقدام نمونه',by:U.u,x:0,d:''});sv();render()});
 await page.waitForFunction(old=>document.querySelector('[data-route=tasks] .of-number').textContent!==old,old);
 assert.match(await page.locator('.of-log').innerText(),/میز اقدامات/);
 if(width===393){fs.mkdirSync('ui-test-output',{recursive:true});await page.screenshot({path:'ui-test-output/office-393.png'});}
 await page.locator('#bnOffice1824 [data-route=pc]').click();assert.equal(await page.evaluate(()=>CUR),'pc');
 await page.evaluate(()=>{window.confirm=()=>false;return pcPick()});
 assert.equal(await page.evaluate(()=>D.pc.some(c=>c.o===U.u&&c.ph==='09000000001')),false);
 await page.evaluate(()=>{window.confirm=()=>true;return pcPick()});
 assert.equal(await page.evaluate(()=>D.pc.filter(c=>c.o===U.u&&c.ph==='09000000001').length),1);
 await page.getByRole('button',{name:'فراخوانی کل دفترچه گوشی',exact:true}).click();
 await page.waitForFunction(()=>D.pc.some(c=>c.o===U.u&&c.company==='شرکت نمونه'));
 assert.equal(await page.evaluate(()=>D.pc.filter(c=>c.o===U.u&&c.ph==='09000000001').length),1);
 await page.locator('#bnOfficeContact1824 input[type=file]').setInputFiles({name:'fixture.vcf',mimeType:'text/vcard',buffer:Buffer.from('BEGIN:VCARD\r\nVERSION:3.0\r\nFN:نمونه تازه\r\nORG:شرکت آزمایش\r\nTEL:09000000002\r\nTEL:09000000001\r\nEND:VCARD\r\n')});
 await page.waitForFunction(()=>D.pc.some(c=>c.o===U.u&&c.ph==='09000000002'));
 assert.equal(await page.evaluate(()=>D.pc.filter(c=>c.o===U.u&&c.ph==='09000000001').length),1);
 await page.getByRole('button',{name:'ثبت گروهی در CRM شرکت',exact:true}).click();
 await page.waitForFunction(()=>D.c.some(c=>c.ph==='09000000002'));
 await page.evaluate(()=>{U={u:'other-test',n:'کاربر آزمایش',role:'member',pg:['tasks','pc']};go('hadiOffice')});
 await page.waitForTimeout(100);
 assert.equal(await page.locator('#bnOffice1824 [data-route=projects]').count(),0);
 assert.equal(await page.locator('#bnOffice1824 [data-route=pc] .of-number').innerText(),'۰');
 assert.equal(await page.locator('#bnOffice1824 .of-log').innerText(),'هنوز تغییر تازه‌ای در داده‌های ثبت‌شده مشاهده نشده است.');
 assert.deepEqual(errors,[]);
 console.log('Office/contact/role/sizing test OK',width);await page.close();
 }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
