'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(process.env.BANAGAR_TEST_ROOT||path.join(__dirname,'..'));
const overlay=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const rel=new URL(req.url,'http://127.0.0.1').pathname.slice(1);
 if(!rel||rel.includes('..'))return res.writeHead(404).end();
 const file=fs.existsSync(path.join(overlay,rel))?path.join(overlay,rel):path.join(root,rel);
 if(!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.setHeader('content-type',rel.endsWith('.html')?'text/html; charset=utf-8':rel.endsWith('.js')?'text/javascript; charset=utf-8':rel.endsWith('.json')?'application/json':'application/octet-stream');fs.createReadStream(file).pipe(res);
});
(async()=>{let b;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 b=await chromium.launch({executablePath:process.env.BANAGAR_CHROME||undefined,args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 const ctx=await b.newContext({permissions:['microphone'],serviceWorkers:'block'}),p=await ctx.newPage();
 const seen=[];p.on('dialog',d=>d.accept());
 await p.route('**/*',route=>{
  const url=route.request().url();
  if(url.startsWith(origin))return route.continue();
  if(url==='http://127.0.0.1:17828/v1/business'){
   if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':origin,'access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'POST, OPTIONS'}});
   const op=route.request().postDataJSON().op;seen.push(op);
   const payload=op==='status'?{ok:true,jarvis:{ok:true,model:'qwen2.5:7b',models:['qwen2.5:7b']},crm:{ok:false}}:op==='voice-status'?{ok:true,streaming:true,recognition:true,speech:true}:op==='listen-start'?{ok:true,id:'0'.repeat(32)}:{ok:true,text:'سلام'};
   return route.fulfill({json:payload,headers:{'access-control-allow-origin':origin}});
  }
  return route.abort();
 });
 await p.goto(origin+'/index.html',{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>{U={u:'voice-fixture',n:'آزمون',role:'admin',pg:[]};$('lock').hidden=true;$('app').hidden=false;go('business185')});
 assert.equal(await p.locator('#bnFloat162').count(),0);assert.equal(await p.locator('#bnHadiFloat1863').count(),1);
 await p.setViewportSize({width:390,height:844});
 await p.getByRole('tab',{name:/جارویس و اتصال خصوصی/}).click();
 await p.locator('#bn185Key').fill('x'.repeat(64));
 await p.getByRole('button',{name:'بررسی و اتصال',exact:true}).click();
 await p.waitForFunction(()=>window.BanagarBusiness185.ready());
 await p.getByRole('tab',{name:/مکالمه و فرمان‌ها/}).click();
 await p.getByRole('button',{name:'بررسی موتور صوتی فارسی',exact:true}).click();
 await p.locator('#business185').getByText('✓ تشخیص زنده فارسی و صدای محلی آماده‌اند.').waitFor();
 await p.getByRole('button',{name:'🎙 شروع گفت‌وگوی زنده',exact:true}).click();
 await p.locator('#business185').getByText('در حال گوش دادن به فارسی…').waitFor();
 await p.waitForFunction(()=>[...document.querySelectorAll('#business185 p')].some(e=>e.textContent==='سلام'));
 await p.evaluate(()=>go('home'));
 await p.locator('#bnHadiFloat1863 > button').click();
 await p.locator('#bnHadiFloat1863').getByText('در حال گوش دادن به فارسی…').waitFor();
 await p.locator('#bnHadiFloat1863').getByRole('button',{name:'توقف',exact:true}).click();
 await p.locator('#bnHadiFloat1863').getByText('گفت‌وگو متوقف شد.',{exact:true}).waitFor();
 assert.ok(seen.includes('listen-start'));assert.ok(seen.includes('listen-chunk'));
 await p.waitForTimeout(300);assert.ok(seen.includes('listen-cancel'));await p.evaluate(()=>lockUI());await p.locator('#bnHadiFloat1863').waitFor({state:'hidden'});console.log('PASS: authenticated voice UI, live partial, stop and cancel (mock audio and service)');
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});

