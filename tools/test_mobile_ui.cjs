/* Browser regression for synthetic data. No actual user account, business records or device playback. */
const {chromium}=require('playwright');
const http=require('node:http'), fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'test_command30.cjs')],{stdio:'inherit'});
const root=path.resolve(__dirname,'..'), sizes=[[320,640],[360,800],[393,873],[430,932],[740,360]];
const releaseManifest=JSON.parse(fs.readFileSync(path.join(root,'version.json'),'utf8'));
const historyTag=fs.readFileSync(path.join(root,'index.html'),'utf8').match(/<script type="application\/json" id="bnReleaseHistory1822">([^]*?)<\/script>/);
assert.ok(historyTag);assert.deepEqual(JSON.parse(historyTag[1]),releaseManifest.releaseHistory);assert.equal(releaseManifest.releaseHistory[0].version,releaseManifest.version);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{let f=path.join(root,new URL(req.url,'http://127.0.0.1').pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end()}res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const options={args:['--no-sandbox']};if(process.env.BANAGAR_CHROME)options.executablePath=process.env.BANAGAR_CHROME;
 const browser=await chromium.launch(options);
 try{
 for(const [width,height] of sizes){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block',userAgent:'Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile Safari/537.36'});
 const page=await context.newPage();let errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 const future=releaseManifest.version.replace(/\d+$/,n=>String(Number(n)+1));
 await page.addInitScript(({current,future})=>{localStorage.setItem("bn1749_auto_update","false");window.BanagarTTS={postMessage(s){const m=JSON.parse(s);if(m.action==='hadiPickContact'||m.action==='hadiSaveContact'){(window.__hadiContactFixture||=[]).push(m);setTimeout(()=>this.onmessage({data:JSON.stringify({type:'hadiContact',requestId:m.requestId,ok:true,name:'مخاطب آزمایشی هادی',phone:'09000000001'})}),0)}if(m.action.startsWith('hadiLan')){(window.__hadiLanFixture||=[]).push(m);const items=[{id:'a'.repeat(64),name:'نقشه آزمایشی.pdf',size:256,mime:'application/pdf',ext:'.pdf'},{id:'b'.repeat(64),name:'کاتالوگ آزمایشی.pdf',size:512,mime:'application/pdf',ext:'.pdf'}],local=(window.__hadiLanLocal||=[]),r={type:'hadiLan',requestId:m.requestId,ok:true};if(m.action==='hadiLanProbe'){r.fingerprint='A1B2-C3D4-E5F6-7890'}else if(m.action==='hadiLanPairShort'){if(m.code!=='123456'||m.fingerprint!=='A1B2-C3D4-E5F6-7890'){r.ok=false;r.error='کد اشتباه'}else{window.__hadiLanPaired=true;r.items=items}}else if(m.action==='hadiLanLocal'){r.items=local;r.paired=!!window.__hadiLanPaired;r.availableBytes=10000000}else if(m.action==='hadiLanChat'){if(!window.__hadiLanPaired){r.ok=false;r.error='بدون جفت‌سازی'}else{r.answer='پاسخ آزمایشی مدل مرکزی';r.model='qwen2.5:7b'}}else if(m.action==='hadiLanList'){if(window.__hadiLanOffline){r.ok=false;r.error='شبکه قطع است'}else r.items=items}else if(m.action==='hadiLanDownload'){const item=items.find(x=>x.id===m.id);if(!local.some(x=>x.id===m.id))local.push(item);r.item=item}else if(m.action==='hadiLanDisconnect'){window.__hadiLanPaired=false}setTimeout(()=>this.onmessage({data:JSON.stringify(r)}),0)}if(m.action.startsWith('notification')){(window.__notifyFixture||=[]).push(m);setTimeout(()=>this.onmessage({data:JSON.stringify({type:'nativeNotification',ok:true,granted:true,posted:m.action==='notificationTest',scheduled:m.action==='notificationPlan'?m.times.length:0,message:'وضعیت آزمایشی اعلان'})}),0)}if(m.action==='capabilities')setTimeout(()=>this.onmessage({data:JSON.stringify({type:'amirCapabilities',nativeBridge:true,documentShare:true,rawFileShare:true,ttsBundled:true,persianStt:true,publicSiteRead:true,ttsSynthesisSucceeded:false,offlineSttVerified:false,offlineLanguageModel:false,systemTtsService:true,qaBuild:false})}),0);if(m.action==='publicSiteRead'){(window.__siteFixture||=[]).push(m);setTimeout(()=>this.onmessage({data:JSON.stringify({type:'publicSite',requestId:m.requestId,ok:true,data:{schema:1,visibility:'public',source:m.url,title:'نمونه عمومی',sections:[{category:'products',title:'محصول عمومی',summary:'شرح عمومی',url:'https://www.banagar.com/products'},{category:'private',title:'نباید نمایش داده شود',summary:'محرمانه'},{category:'news',title:'<script>invalid</script>',summary:'plain',url:'https://evil.example/'}]}})}),0)}if(m.action.startsWith('update')&&m.action!=='updateCancel'){const st=window.__updateFixture||(window.__updateFixture={type:'androidUpdate',current,version:future,size:173000000,notes:'آزمایش به‌روزرسانی',state:'idle',message:'آماده بررسی',progress:0});if(m.action==='updateCheck'){st.state='available';st.message='نسخهٔ جدید آماده دریافت است.'}if(m.action==='updateDownload'){st.state='ready';st.progress=100;st.message='فایل و امضا تأیید شد.'}if(m.action==='updateInstall'){st.message='تأیید نصب در اندروید'}setTimeout(()=>this.onmessage({data:JSON.stringify(st)}),0)}if(m.action.startsWith('docShare')){(window.__shareFixture||=[]).push(m);setTimeout(()=>this.onmessage({data:JSON.stringify({type:'documentShare',ok:true,session:'fixture'})}),0)}if(m.action.startsWith('bio'))setTimeout(()=>this.onmessage({data:JSON.stringify({type:'biometric',requestId:m.requestId,ok:true,enabled:false})}),0);if(m.action==='listen'){const transcript=(window.__speechFixture||[]).shift()||'';setTimeout(()=>this.onmessage({data:JSON.stringify({type:'speechResult',transcript,error:transcript?'':'mock no match'})}),0)}if(m.action==='speak')setTimeout(()=>this.onmessage({data:JSON.stringify([m.id,''])}),0)}}},{current:releaseManifest.version,future});
 await page.goto(origin+'/index.html',{waitUntil:'domcontentloaded'});
 assert.equal(await page.locator('#bn19Sound').getAttribute('aria-pressed'),'false');
 assert.equal(await page.locator('#bn19Skip').isVisible(),false,'reduced motion respected');
 await page.locator('#bn19Replay').click();
 assert.equal(await page.locator('#bn19Skip').isVisible(),false);

 await page.evaluate(()=>{U={u:'ui-fixture',n:'آزمون',role:'admin',pg:[]};document.getElementById('lock').hidden=true;document.getElementById('app').hidden=false;mr10()});
 await page.waitForTimeout(380);
 assert.equal(await page.locator('html').getAttribute('data-hadi-theme'),'graphic');
 assert.ok(await page.locator('#rm').isVisible());

 const test=await page.evaluate(()=>{
 const root=document.getElementById('rm').getBoundingClientRect(),st=document.getElementById('rmst').getBoundingClientRect(),compact=document.getElementById('rmst').classList.contains('compact');
 const nodes=[...document.querySelectorAll('#rmi .rm-it,#rmi em,#rmc .rm-ct')],bad=nodes.map(e=>({label:e.textContent,rect:e.getBoundingClientRect().toJSON()})).filter(x=>x.rect.left<-1||x.rect.right>root.width+1||x.rect.top<0||x.rect.bottom>root.height+1);
 const hub=document.querySelector('.rm-hub').getBoundingClientRect(),count=document.querySelectorAll('#rmi .rm-it').length;
 return {compact,bad,count,offset:Math.abs(hub.x+hub.width/2-st.x-st.width/2)+Math.abs(hub.y+hub.height/2-st.y-st.height/2)}
 });
 if(!test.compact){assert.equal(test.bad.length,0,JSON.stringify(test));assert.ok(test.offset<2,JSON.stringify(test));}
 assert.ok(test.count>0);
 if(width>=360&&width<=430)assert.ok(test.count>=9,'compact menu should keep more modules on a portrait screen');
 assert.ok(await page.locator('#rmi .mi>svg').first().evaluate(e=>e.getBoundingClientRect().width>=22),'radial icon too small');
 console.log('mobile layout',width,height,JSON.stringify(test));
 if(width===393){
 const dir=path.join(root,'ui-test-output');fs.mkdirSync(dir,{recursive:true});
 await page.screenshot({path:path.join(dir,'radial-393.png')});
 // Exercise all categories and pagination, including a long synthetic category.
 const checks=await page.evaluate(()=>{const cat=CATS[0],original=cat.ids.slice();cat.ids=[...new Set(CATS.flatMap(c=>c.ids))].slice(0,20);rmCat(0);const seen=[];let pages=0;do{seen.push(...Array.from(document.querySelectorAll('#rmi .rm-it'),b=>b.dataset.id));pages++;if(document.querySelector('#rmPager button:last-child').disabled)break;rmPage(1)}while(pages<20);const total=catsOk()[0].ids.length;cat.ids=original;rmCat(0);return {total,seen:seen.length,unique:new Set(seen).size,pages}});
 assert.ok(checks.pages>1);assert.equal(checks.seen,checks.total);assert.equal(checks.unique,checks.total);
 await page.evaluate(()=>{rmClose(1);window.testAction={type:'task',title:'تماس با مشتری',due:'2026-12-19',time:'10:00',imp:0};window.testConfirm=confirmVoiceAction1748(testAction,U,bnVoiceEpoch17)});
 await page.locator('#voiceConfirm1748').waitFor({state:'visible'});
 await page.screenshot({path:path.join(dir,'command-review-393.png')});
 await page.locator('#voiceConfirm1748 input[name=title]').fill('تماس با مشتری نمونه');
 await page.locator('#voiceConfirm1748 button[type=submit]').click();
 assert.equal(await page.evaluate(async()=>await testConfirm),true);
 assert.equal(await page.evaluate(()=>testAction.title),'تماس با مشتری نمونه');
 await page.evaluate(()=>{window.testConfirm=confirmVoiceAction1748({type:'finance',kind:'out',amount:123000,desc:'داده ساختگی'},U,bnVoiceEpoch17)});
 await page.locator('#voiceConfirm1748 button.s').click();assert.equal(await page.evaluate(async()=>await testConfirm),false);
 await page.evaluate(()=>{assistant168('mdl')});
 await page.locator('#voiceSetup129').waitFor({state:'visible'});
 await page.locator('#voiceSetup129').scrollIntoViewIfNeeded();
 await page.waitForTimeout(650);
 assert.equal(await page.locator('#aic .seg.wide button').count(),6);
 await page.screenshot({path:path.join(dir,'amir-settings-393.png')});
 assert.equal(await page.locator('#voiceSetup129 select').count(),2);
 await page.locator('#voiceSetup129 button').first().click();
 await page.locator('#amir-test-state').getByText('پخش نمونه پایان یافت.',{exact:false}).waitFor({timeout:4000}).catch(async()=>assert.match(await page.locator('#amir-test-state').innerText(),/پایان یافت/));
 await page.evaluate(()=>go('upd'));
 await page.locator('#nativeUpdate1749').waitFor({state:'visible'});
 assert.equal(await page.locator('#legacyUpdate1749').isVisible(),false);
 await page.locator('#nuCheck').click();
 await page.locator('#bnVersion1822').waitFor({state:'visible'});
 assert.match(await page.locator('#bnVersion1822Title').innerText(),/به‌روزرسانی دارید/);
 await page.locator('#bnVersion1822').getByRole('button',{name:'به‌روزرسانی',exact:true}).click();
 await page.locator('#nuInstall').waitFor({state:'visible'});
 assert.ok((await page.locator('#nuVersion').innerText()).includes(future));
 await page.waitForTimeout(600);
 await page.screenshot({path:path.join(dir,'android-updater-393.png')});

 await page.locator('#nuInstall').waitFor({state:'visible'});
 await page.locator('#nuInstall').click();
 await page.waitForFunction(()=>document.getElementById('nuStatus').textContent.includes('تأیید نصب'));
 assert.equal(await page.evaluate(()=>window.__updateFixture.state),'ready');
 // The document bridge transfers actual file bytes rather than a message-only link.
 const share=await page.evaluate(async()=>{
  const blob=await docPng('<div style="background:white;color:black">سند نمونه</div>');
  const external=new File(['%PDF-1.4 sample bytes'],'sample.pdf',{type:'application/pdf'});
  await sndNativeShare([{blob,ext:'png'},{blob:external,ext:'pdf'}],'pdf','پیام نمونه','گیرنده نمونه','wa');
  const chunks=window.__shareFixture.filter(r=>r.action==='docShareChunk');
  const finish=window.__shareFixture.at(-1);
  return {bytes:blob.size,chunkCount:chunks.length,ext:window.__shareFixture.filter(r=>r.action==='docShareFile').map(r=>r.ext),finish,freeEnabled:!!getAI().keys.free}
 });
 assert.ok(share.bytes>0&&share.chunkCount>=2);
 assert.deepEqual(share.ext,['png','pdf']);
 assert.equal(share.finish.format,'pdf');
 assert.equal(share.finish.text,'پیام نمونه');
 assert.equal(share.freeEnabled,false);
 const catalog=await page.evaluate(async()=>{
 const host=document.createElement('div');host.id='catPDFPanelHost';document.body.append(host);host.innerHTML=catPDFPanel();
 for(const kind of ['resume','product','general']){
  const dt=new DataTransfer();dt.items.add(new File(['%PDF-1.4 synthetic bytes'],'fixture.pdf',{type:'application/pdf'}));$('catPDFInput').files=dt.files;$('catPDFKind').value=kind;await catPDFAdd(host.querySelector('button[onclick^="catPDFAdd"]'));
 }
 const a=catPDFList(),b=await catalogPDFBlob(a[0].id);host.remove();
 return {kinds:a.map(x=>x.kind),defaultName:catPDFDefault().name,size:b.blob.size}
 });
 assert.deepEqual(catalog.kinds,['general','resume','product']);assert.equal(catalog.defaultName,'General');assert.ok(catalog.size>0);
 // Exercise General settings, real image bytes, product preview and sequential process execution.
 await page.evaluate(async()=>{
  D.pr.unshift({id:'fixture-product',n:'محصول نمونه کتابخانه',d:'مشخصات نمونه',dim:'۱۰',u:'عدد',p:123,c:'نمونه'});
  D.sop.unshift({id:'fixture-sop',t:'فرآیند نمونه کتابخانه',u:'sales',steps:['مرحله اول','مرحله دوم']});
  const c=document.createElement('canvas');c.width=64;c.height=48;c.getContext('2d').fillRect(0,0,64,48);
  const b=await new Promise(r=>c.toBlob(r,'image/png'));window.__catalogImage=new File([b],'fixture.png',{type:'image/png'});
  await catLibAttach17413('product','fixture-product',__catalogImage);await catLibAttach17413('process','fixture-sop',__catalogImage);
  go('catalog');catGeneralOpen17413();
  const pdf=new DataTransfer();pdf.items.add(new File(['%PDF-1.4 new synthetic bytes'],'general.pdf',{type:'application/pdf'}));$('cl13-g-file').files=pdf.files;$('cl13-g-name').value='General Updated';
  const im=new DataTransfer();im.items.add(__catalogImage);$('cl13-g-cover').files=im.files;$('cl13-g-message').value='جنرال نمونه';$('cl13-g-channel').value='bl';
 });
 await page.locator('#cl13-g-save').click();await page.waitForFunction(()=>catPDFDefault()?.name==='General Updated'&&!document.querySelector('#cl13-dialog[open]'));
 const library=await page.evaluate(async()=>{
 const n=catPDFList().length,g=catPDFDefault(),hasCover=!!catLibThumb17413('general','general'),product=!!catLibThumb17413('product','fixture-product'),process=!!catLibThumb17413('process','fixture-sop');
 // Verify out-of-order steps cannot be marked, and the original SOP is not altered.
 const before=JSON.stringify(D.sop.find(x=>x.id==='fixture-sop'));const confirm0=window.confirm;window.confirm=()=>true;
 catLibStart17413('fixture-sop');let r=catLibRuns17413()[0];catLibStep17413(r.id,1);const blocked=r.done.length===0;catLibStep17413(r.id,0);catLibStep17413(r.id,1);window.confirm=confirm0;
 if($('cl13-dialog')){$('cl13-dialog').close();$('cl13-dialog')?.remove()}
 const done=r.done.length===2&&!!r.finished,unchanged=before===JSON.stringify(D.sop.find(x=>x.id==='fixture-sop'));
 go('snd');sndGeneralPick17413();const selection=[...SND.sel],message=$('sndx').value,channel=catLibSettings17413().channel;
 return {n,hasCover,product,process,done,unchanged,blocked,selection,expected:'lib:'+g.id,message,channel};
 });
 assert.equal(library.n,4);assert.ok(library.hasCover&&library.product&&library.process&&library.done&&library.unchanged&&library.blocked);assert.deepEqual(library.selection,[library.expected]);assert.equal(library.message,'جنرال نمونه');assert.equal(library.channel,'bl');
 await page.evaluate(()=>{go('catalog');CATLIB17413.tab='products';catLibR17413(true)});
 await page.screenshot({path:path.join(dir,'catalog-library-393.png')});
 await page.evaluate(()=>catGeneralOpen17413());await page.screenshot({path:path.join(dir,'general-settings-393.png')});await page.locator('#cl13-dialog [data-close]').click();
 // Guided pre-invoice: synthetic conversation, no mutation before explicit issue, correct area and rate.
 const agent=await page.evaluate(async()=>{
  D.pr.unshift({id:'agent-fixture-product',n:'محصول ویژه آزمایش',d:'شرح نمونه',dim:'',u:'مترمربع',p:1000,c:'آزمون'});
  const before=D.pf.length,byBefore=JSON.stringify(D.by),s=agOpen17414(false);
  const a=agDims17414('دوازده در سه'),bad=agDims17414('12×0')===null,ambig=Number.isNaN(agNum17414('دو سه'));
  const all=['مشتری آزمایشی','09000000000','ندارد','ندارد','agent-fixture-product','۱۲×۳','۲','sqm','۱۰۰۰','پیش‌نمایش'].every(x=>agInput17414(s,x));
  const pending=s.step==='review'&&D.pf.length===before;
  $('ag14-vat').value='10';$('ag14-valid').value='3';s.vat=10;s.valid=3;
  const old=window.confirm;window.confirm=()=>false;agIssue17414(s);const cancelled=D.pf.length===before;window.confirm=()=>true;agIssue17414(s);window.confirm=old;
  const f=s.issued,issued=D.pf.length===before+1&&f?.b.mob==='09000000000'&&f?.b.nid===''&&f?.b.eco==='';
  const total=f?.tot,area=f?.items[0]?.ar,unitPrice=f?.items[0]?.p,quantity=f?.items[0]?.q,byUnchanged=byBefore===JSON.stringify(D.by);
  window.__shareFixture=[];window.confirm=()=>true;await agSend17414(s,'wa');window.confirm=old;
  const finish=window.__shareFixture.at(-1),landscape=window.__shareFixture.find(x=>x.action==='docShareFile')?.landscape;s.dialog.close();
  return {a,bad,ambig,all,pending,cancelled,issued,total,area,unitPrice,quantity,byUnchanged,finish,landscape}
 });
 assert.equal(agent.a.area,36);assert.ok(agent.bad&&agent.ambig&&agent.all&&agent.pending&&agent.cancelled&&agent.issued&&agent.byUnchanged);assert.equal(agent.area,36);assert.equal(agent.unitPrice,360000);assert.equal(agent.quantity,2);assert.equal(agent.total,792000);assert.ok(agent.landscape);assert.equal(agent.finish.channel,'wa');assert.match(agent.finish.recipient,/09000000000/);
 await page.evaluate(()=>{window.__speechFixture=['شرکت صوتی نمونه','ندارد','ندارد','ندارد'];agOpen17414(true)});
 await page.waitForFunction(()=>AG17414.session?.step==='product'&&AG17414.session?.buyer.name==='شرکت صوتی نمونه'&&!AG17414.session?.voice,{timeout:10000});
 await page.evaluate(()=>{const s=AG17414.session;s.dialog.close()});
 await page.evaluate(()=>agOpen17414(false));await page.screenshot({path:path.join(dir,'amir-agent-393.png')});await page.locator('#agent17414 #ag14-close').click();
 // Local command center: actual stage journal, role prioritization, consent-gated public feed.
 const control=await page.evaluate(async()=>{
  const completed=c15Mine().find(x=>x.ref&&x.status==='shared');
  const summary=c15Summary(),noPrivate=!JSON.stringify(c15Mine()).includes('09000000000');
  const old=window.confirm;window.confirm=()=>false;window.__siteFixture=[];await c15ReadSite();const cancelled=window.__siteFixture.length===0;
  window.confirm=()=>true;await c15ReadSite();window.confirm=old;
  const feed=c15Feed(),out=window.__siteFixture[0];
  c15RoleSet('website');const websiteFirst=c15Tools()[0].id==='site';c15RoleSet('executive');
  return {completed:!!completed&&completed.events.length>=10,summary,noPrivate,cancelled,out,feed,websiteFirst,blocked:!c15URL('https://banagar.com.evil.example/feed')&&!c15URL('https://www.banagar.com/feed?token=abc')&&!c15URL('http://banagar.com/'),escaped:!c15SiteCards(feed).includes('<script>'),answer:c15SiteAnswer('سایت محصولات')};
 });
 assert.ok(control.completed&&control.summary.done>=1&&control.noPrivate&&control.cancelled&&control.websiteFirst&&control.blocked&&control.escaped);
 assert.deepEqual(Object.keys(control.out).sort(),['action','requestId','url']);assert.equal(control.feed.sections.length,2);assert.equal(control.feed.sections[1].url,'');assert.match(control.answer,/محصول عمومی/);
 await page.evaluate(()=>assistant168('chat'));await page.locator('#c15-chain').waitFor({state:'visible'});await page.locator('#c15-chain').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(dir,'amir-control-393.png')});
 await page.evaluate(()=>c15SiteDialog());await page.locator('#c15-site-status').waitFor({state:'visible'});await page.screenshot({path:path.join(dir,'amir-public-site-393.png')});await page.locator('#cl13-dialog [data-close]').click();
 const landscape=await page.evaluate(async()=>{
  window.__shareFixture=[];const b=await docPng(pfOfficial({v:2,items:[{n:'محصول نمونه',dim:'۱۰',q:1,ar:1,p:100000,d:0}],vat:10,crm:'1',date:'1405/09/27',no:'نمونه',cust:'آزمون',s:{name:'فروشنده نمونه'},b:{name:'خریدار نمونه'},notes:[]}),true);
  const image=await createImageBitmap(b);await sndNativeShare([{blob:b,ext:'png',landscape:true}],'pdf','پیام','گیرنده','save','Sample');
  return {width:image.width,height:image.height,landscape:window.__shareFixture.find(r=>r.action==='docShareFile').landscape,end:window.__shareFixture.at(-1)}
 });
 assert.equal(landscape.width,1680);assert.ok(landscape.height>0);assert.equal(landscape.landscape,true);assert.equal(landscape.end.channel,'save');
 const readOnly=await page.evaluate(async()=>{D.rs.about='رزومه نمونه';$('rs_about').value='فرم ذخیره نشده';const before=JSON.stringify(D.rs);const d=await sndDoc('rs:0');return {unchanged:JSON.stringify(D.rs)===before,document:d.h.includes('رزومه نمونه')}});
 assert.deepEqual(readOnly,{unchanged:true,document:true});
 const free=await page.evaluate(async()=>{S('bn3_ai',{p:'free',keys:{free:'free'}});let denied=false;try{await freeAI('openai','sample','sample')}catch{denied=true}return {denied,enabled:!!getAI().keys.free}});
 assert.deepEqual(free,{denied:true,enabled:false});
 // Non-admin cannot use the app-layer download/install UI.
 await page.evaluate(()=>{U.role='member';nativeUpdatePaint()});
 assert.equal(await page.locator('#nuInstall').isVisible(),false);
 await page.evaluate(()=>{U.role='admin'});

 }
 // Kinetic menu: all permitted modules, usable on portrait/landscape, preserves classic navigation.
 await page.evaluate(()=>{rmClose(1);U.role='admin';go('home');S('bn182_menu','kinetic');navReset17418();mr10()});
 await page.locator('#bnKinetic17418').waitFor({state:'visible'});
 assert.ok(await page.locator('#bk18List .bk18-node').count()>0);
 assert.ok(await page.locator('#bnKinetic17418 .bk18-panel').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 assert.equal(await page.locator('#app').evaluate(e=>e.inert),true);
 assert.equal(await page.locator('#bk18Tabs [aria-pressed=true]').innerText(),'فعالیت‌های اصلی');
 const reversal=await page.evaluate(()=>{const target=$('bk18Scroll');bk18SwipeStart({touches:[{clientX:80,clientY:100}],target});bk18SwipeEnd({changedTouches:[{clientX:170,clientY:102}]});const next=bk18Group;bk18SwipeStart({touches:[{clientX:180,clientY:100}],target});bk18SwipeEnd({changedTouches:[{clientX:80,clientY:102}]});return {next,previous:bk18Group}});
 assert.deepEqual(reversal,{next:1,previous:0});
 await page.waitForTimeout(330);

 await page.locator('#bk18Next').click();
 assert.equal(await page.locator('#bk18Tabs [aria-pressed=true]').innerText(),await page.evaluate(()=>bk18Groups()[1].n));
 await page.locator('#bk18Search').fill('پروژه');
 assert.ok(await page.locator('#bk18List .bk18-node').count()>0);
 await page.locator('#bk18Search').fill('');
 await page.evaluate(()=>{bk18Group=0;bk18Render()});
 if(width===393){const dir=path.join(root,'ui-test-output');await page.screenshot({path:path.join(dir,'kinetic-393.png')});}
 await page.locator('#bk18List [data-route="tasks"]').click();
 assert.equal(await page.evaluate(()=>CUR),'tasks');
 assert.equal(await page.locator('#app').evaluate(e=>e.inert),false);
 await page.evaluate(()=>go('projects'));
 await page.evaluate(()=>goBack());await page.waitForFunction(()=>CUR==='tasks');
 await page.evaluate(()=>goForward());await page.waitForFunction(()=>CUR==='projects');
 await page.evaluate(()=>{mr10();goBack()});
 assert.equal(await page.locator('#bnKinetic17418').isVisible(),false);
 assert.equal(await page.evaluate(()=>CUR),'projects');
 if(width===393){
 const raw=await page.evaluate(async()=>{window.__shareFixture=[];const bytes=new Uint8Array([0,17,255,90]);await bnRawFile17419(new Blob([bytes]),'sample.docx','save');const request=window.__shareFixture;return {begin:request.find(x=>x.action==='docShareBegin'),file:request.find(x=>x.action==='docShareFile'),chunk:request.find(x=>x.action==='docShareChunk'),finish:request.find(x=>x.action==='docShareFinish')}});
 assert.equal(raw.begin.raw,true);assert.equal(raw.file.ext,'docx');assert.equal(raw.file.size,4);assert.equal(raw.chunk.data,Buffer.from([0,17,255,90]).toString('base64'));assert.equal(raw.finish.format,'raw');assert.equal(raw.finish.channel,'save');
 await page.evaluate(async()=>{go('fx10');await fxCheck()});
 assert.ok(await page.locator('#bnFileTest17419').innerText().then(s=>s.includes('پل اندروید آماده است')));
 const core=await page.evaluate(async()=>{go('vault');const id=await bnCoreStore17419(new File(['fixture office bytes'],'minutes-test.docx',{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),'administration',true,true);bnCorePaint17419();const blob=await fileGet(id),items=await bnCoreExport17419();return {bytes:await blob.text(),pinned:bnCorePinned17419(id),exported:items.some(x=>x.name==='minutes-test.docx')}});
 assert.deepEqual(core,{bytes:'fixture office bytes',pinned:true,exported:true});
 assert.ok(await page.locator('#bnCore17419').innerText().then(s=>s.includes('minutes-test.docx')));
 assert.equal(await page.locator('#bpJoin17419').count(),1);
 const invite=await page.evaluate(()=>{go('team');teamR();$('tvn').value='همکار نمونه';for(const el of document.querySelectorAll('#tvp input'))el.checked=el.value==='tasks';bpInvite();const packet=JSON.parse($('tvl1').value);return {kind:packet.kind,hasToken:!!packet.token,hasCode:Object.hasOwn(packet,'code'),pin:BNPair19.digits($('bpPinOut').textContent)}});
 assert.equal(invite.kind,'invite');assert.equal(invite.hasToken,true);assert.equal(invite.hasCode,false);assert.match(invite.pin,/^\d{10}$/);

 }
 const limited=await page.evaluate(()=>{U.role='member';U.pg=['tasks'];const ids=bk18Groups().flatMap(c=>c.items.map(x=>x[0]));U.role='admin';U.pg=[];return ids.includes('tasks')&&!ids.includes('fin')});
 assert.equal(limited,true);
 // 17.4.19: permission-filtered journey and safe empty process flow.
 await page.evaluate(()=>{rmClose(1);U.role='admin';bnRenderRoute17416();go('home')});
 assert.ok(await page.locator('#bnRoute17416 .bn17416-step').count()>0);
 assert.ok(await page.locator('#bnRoute17416').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 await page.evaluate(()=>{D.k10.proc=[];LAB.sel='';LAB.tab='map';LAB.ai='';go('plab');plabR(1)});
 assert.ok(await page.locator('#plab button[onclick="labAI()"]').isDisabled());
 assert.ok(await page.locator('#plab button[onclick="labExport()"]').isDisabled());
 await page.locator('#plab .bn17416-empty button').first().click();
 await page.locator('#pf_n').fill('فرایند آزمایشی');
 await page.locator('#pf_steps').fill('ثبت درخواست\nارجاع کار');
 await page.locator('#o10 button[onclick="prcSave(-1)"]').click();
 await page.evaluate(()=>{go('plab');plabR(1)});
 assert.equal(await page.locator('#plab select').first().inputValue(),await page.evaluate(()=>D.k10.proc[0].id));
 await page.locator('#plab button[onclick="labAI()"]').click();
 assert.ok(await page.getByText('این بررسی قاعده‌محور محلی است',{exact:false}).isVisible());
 assert.equal(await page.evaluate(()=>D.k10.proc.length),1);
 // Native reminder flow: synthetic data only. No task title or contact leaves the web layer.
 await page.evaluate(()=>{D.s.nativeReminder17417=true;D.s.a5=1;D.t=[{t:'متن محرمانه آزمایشی',d:new Date(Date.now()+86400000).toLocaleDateString('en-CA'),r:'12:00',x:0,n:0},{t:'تکمیل‌شده',d:new Date(Date.now()+86400000).toLocaleDateString('en-CA'),r:'13:00',x:1}];go('settings');bnNotificationUi17417()});
 assert.equal(await page.locator('#bnNativeNotification17417').isVisible(),true);
 assert.equal(await page.locator('#bnPwaInstall17417').isVisible(),false);
 const plan=await page.evaluate(()=>bnReminderTimes17417());assert.equal(plan.length,1);assert.equal(typeof plan[0],'number');
 await page.evaluate(()=>bnNotificationRequest17417('notificationPlan',{times:bnReminderTimes17417()}));
 const nativePlan=await page.evaluate(()=>window.__notifyFixture.filter(x=>x.action==='notificationPlan').at(-1));assert.deepEqual(Object.keys(nativePlan).sort(),['action','times']);assert.equal(JSON.stringify(nativePlan).includes('محرمانه'),false);
 await page.locator('#bnNativeNotification17417 button[onclick="bnNotificationTest17417()"]').click();
 await page.waitForFunction(()=>window.__notifyFixture.some(x=>x.action==='notificationTest'));
 await page.evaluate(()=>{D.s.nativeReminder17417=false;window.bnQueueReminder17417(true)});

 await page.evaluate(()=>go('bkp'));
 assert.ok(await page.locator('#bnHub181').isVisible());
 assert.ok(await page.getByRole('button',{name:'دریافت نسخه مرجع',exact:true}).isVisible());
 assert.ok(await page.getByRole('button',{name:'ساخت بسته ثبت اطلاعات گوشی',exact:true}).isVisible());

 // Original icon launcher is the default, with the grid and identical proportions in all palettes.
 await page.evaluate(()=>{rmClose(1);go('mods');lcQ('دفتر کار')});
 assert.ok(await page.locator('#lcw .lc-a[data-id="hadiOffice"]').isVisible());
 const tile=page.locator('#lcw .lc-a[data-id="hadiOffice"] .lc-i');
 const size=await tile.boundingBox();
 assert.ok(size.width>=48&&size.width<=56);
 for(const palette of ['corporate','modern','graphic']){
  await page.evaluate(value=>{S('bn182_theme',value);document.documentElement.dataset.hadiTheme=value},palette);
  assert.equal(await tile.boundingBox().then(b=>b.width),size.width);
  assert.equal(await page.locator('#lcw .lc-a[data-id="hadiOffice"]').evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
  if(width===393){await page.evaluate(()=>lcQ(''));await page.waitForTimeout(300);await page.screenshot({path:path.join(root,'ui-test-output','grid-'+palette+'-393.png')});await page.evaluate(()=>lcQ('دفتر کار'));}
  await page.evaluate(()=>{rmOpen()});
  await page.waitForTimeout(100);
  assert.ok(await page.locator('#rm .rm-it').first().evaluate(e=>e.getBoundingClientRect().width>=44));
  if(width===393){await page.evaluate(()=>rmCat(catsOk().findIndex(c=>c.id==='sys')));await page.waitForTimeout(100);await page.screenshot({path:path.join(root,'ui-test-output','orbit-'+palette+'-393.png')});await page.evaluate(()=>rmCat(0));}
  await page.evaluate(()=>rmClose(1));
 }
 await page.evaluate(()=>{lcQ('کتابخانه شبکه');});
 assert.ok(await page.locator('#lcw .lc-a[data-id="hadiLan"]').isVisible());
 await page.evaluate(()=>{lcQ('');S('bn182_menu','grid');mr10()});
 assert.equal(await page.evaluate(()=>CUR),'mods');
 // Local guide shows previous versions, opens the correct section, and does not offer restricted routes.
 await page.evaluate(()=>{window.bnShowVersionHistory()});
 assert.ok(await page.locator('#bnVersion1822').isVisible());
 assert.equal(await page.locator('#bnVersion1822Title').innerText(),'تازه‌های نسخه '+releaseManifest.version);
 await page.locator('#bnVersion1822 select').selectOption('18.2.1');
 await page.locator('#bnVersion1822').getByRole('button',{name:'باز کردن سه تم با چیدمان یکسان',exact:true}).click();
 assert.equal(await page.evaluate(()=>CUR),'settings');
 await page.evaluate(()=>{window.bnShowVersionHistory()});
 await page.locator('#bnVersion1822 select').selectOption('18.2.0');
 await page.locator('#bnVersion1822').getByRole('button',{name:'باز کردن دفتر کار مجازی و چت هادی',exact:true}).click();
 assert.equal(await page.evaluate(()=>CUR),'hadiOffice');
 await page.evaluate(()=>{U.role='member';U.pg=['tasks'];window.bnShowVersionHistory()});
 await page.locator('#bnVersion1822 select').selectOption('18.2.0');
 assert.equal(await page.locator('#bnVersion1822').getByRole('button',{name:'باز کردن کتابخانه شبکه هادی',exact:true}).count(),0);
 await page.locator('#bnVersion1822 .bn-v-head button').click();
 await page.evaluate(()=>{U.role='admin';U.pg=[];go('mods')});

 assert.equal(await page.evaluate(()=>CUR),'mods');
 await page.evaluate(()=>{S('bn182_menu','compact');go('hadiOffice');mr10()});
 assert.ok(await page.locator('#hadiCompact').isVisible());
 assert.ok(await page.locator('#hadiCompact').getByRole('button',{name:'دفتر کار مجازی'}).isVisible());
 await page.locator('#hadiCompact').getByRole('button',{name:'بستن'}).click();
 await page.locator('#hadiChat textarea').fill('امروز چه اقداماتی دارم؟');
 await page.locator('#hadiChat').getByRole('button',{name:'پاسخ سریع',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('.hadi-messages')?.textContent.includes('اقدامات باز مجاز'));
 await page.evaluate(()=>go('pc'));await page.evaluate(async()=>{const old=window.confirm;window.confirm=()=>true;try{await pcPick()}finally{window.confirm=old}});
 assert.ok(await page.evaluate(()=>D.pc.some(c=>c.n==='مخاطب آزمایشی هادی'&&c.o===U.u)));
 await page.locator('#hadiSaveContact select').selectOption({label:'مخاطب آزمایشی هادی — 09000000001'});
 await page.locator('#hadiSaveContact button').click();
 await page.waitForFunction(()=>window.__hadiContactFixture.some(x=>x.action==='hadiSaveContact'));
 await page.evaluate(()=>go('hadiLan'));assert.ok(await page.locator('#hadiLan').isVisible());
 await page.waitForTimeout(100);
 await page.locator('#bnLanAddress1823').fill('https://192.168.10.2:8443');
 await page.locator('#bnLanPin1823').fill('۱۲۳۴۵۶');
 await page.evaluate(()=>{window.__hadiConfirmOriginal=window.confirm;window.confirm=()=>false});
 await page.locator('#hadiLan').getByRole('button',{name:'بررسی و ثبت اتصال',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#hadiLan .bn-lan-state')?.textContent.includes('کد ارسال نشد'));
 assert.equal(await page.evaluate(()=>window.__hadiLanFixture.some(x=>x.action==='hadiLanPairShort')),false);
 await page.evaluate(()=>window.confirm=()=>true);
 await page.locator('#hadiLan').getByRole('button',{name:'بررسی و ثبت اتصال',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#hadiLan .bn-lan-state')?.textContent.includes('اتصال خصوصی تأیید شد'));
 assert.equal(await page.evaluate(()=>window.__hadiLanFixture.find(x=>x.action==='hadiLanPairShort').code),'123456');
 assert.equal(await page.evaluate(()=>L('bn1823_lan_address','')),'https://192.168.10.2:8443');
 assert.equal(await page.locator('#bnLanPin1823').inputValue(),'');
 await page.evaluate(()=>{go('home');window.bnReset29();window.BanagarLegacyTools1852?.()});
 assert.ok(await page.locator('#manager29 summary').isVisible());
 await page.locator('#manager29').getByRole('button',{name:'گفت‌وگو با هادی',exact:true}).click();
 await page.locator('#hadiChat textarea').fill('سلام هادی');
 await page.locator('#hadiChat').getByRole('button',{name:'ارسال به هادی',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('.hadi-messages')?.textContent.includes('پاسخ آزمایشی مدل مرکزی'));
 assert.ok(await page.evaluate(()=>window.__hadiLanFixture.some(x=>x.action==='hadiLanChat'&&x.text==='سلام هادی')));
 await page.evaluate(()=>{U.role='member';window.bnReset29()});
 assert.equal(await page.locator('#manager29 summary').isVisible(),false);
 await page.evaluate(()=>{U.role='admin';window.bnReset29();go('hadiLan')});
 await page.locator('#hadiLan').getByRole('button',{name:'ذخیره همه روی گوشی',exact:true}).click();
 await page.waitForFunction(()=>window.__hadiLanLocal?.length===2&&document.querySelector('#hadiLan .bn-lan-state')?.textContent.includes('آماده آفلاین'));
 assert.equal(await page.locator('#hadiLan').getByText('● آماده مطالعه آفلاین',{exact:true}).count(),2);
 if(width===393)await page.screenshot({path:path.join(root,'ui-test-output','lan-paired-library-393.png')});
 await page.evaluate(()=>{window.__hadiLanOffline=true});
 await page.locator('#hadiLan').getByRole('button',{name:'تازه‌سازی فهرست',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#hadiLan .bn-lan-state')?.textContent.includes('سرور در دسترس نیست'));
 assert.equal(await page.locator('#hadiLan').getByText('● آماده مطالعه آفلاین',{exact:true}).count(),2);
 await page.locator('#hadiLan').getByRole('button',{name:'باز کردن نسخه محلی',exact:true}).first().click();
 await page.waitForFunction(()=>window.__hadiLanFixture.some(x=>x.action==='hadiLanOpen'));
 await page.locator('#hadiLan').getByRole('button',{name:'قطع اتصال',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#hadiLan .bn-lan-state')?.textContent.includes('فایل‌های ذخیره‌شده باقی ماندند'));
 assert.equal(await page.locator('#hadiLan').getByText('● آماده مطالعه آفلاین',{exact:true}).count(),2);
 await page.evaluate(()=>{window.confirm=window.__hadiConfirmOriginal});

 await page.evaluate(()=>go('settings'));await page.locator('#hadiPreferences select').first().selectOption('modern');
 assert.equal(await page.locator('html').getAttribute('data-hadi-theme'),'modern');
 if(width===393){
  await page.evaluate(()=>window.bnOrgOpen25('sales'));
  assert.equal(await page.evaluate(()=>CUR),'orgIntel25');
  assert.match(await page.locator('#orgIntel25').innerText(),/راهنمای اجرایی فروش/);
  const pdfResult=await page.evaluate(async()=>{
   const p=await import('./bn-pdf25.js');p.GlobalWorkerOptions.workerSrc=new URL('./bn-pdf-worker25.js',location.href).href;
   const stream='BT /F1 14 Tf 50 700 Td (customer quote sample) Tj ET';
   const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream'];
   let s='%PDF-1.4\n',offs=[];objects.forEach((v,i)=>{offs.push(s.length);s+=(i+1)+' 0 obj\n'+v+'\nendobj\n'});const x=s.length;s+='xref\n0 6\n0000000000 65535 f \n'+offs.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+x+'\n%%EOF\n';
   return BanagarOrgEngine25.pdfText(p,new TextEncoder().encode(s));
  });
  assert.equal(pdfResult.status,'extracted');assert.match(pdfResult.pages[0].text,/customer quote sample/);
  await page.evaluate(()=>window.bnOrgOpen25('roles'));
  assert.match(await page.locator('#orgIntel25').innerText(),/مرجع پیشین سازمان/);
  const ref={schema:'banagar-org-reference-v1',source:'UI fixture',sourceDate:'2026-01-01',units:[{id:'qa-unit',name:'واحد نمونه',duties:['ثبت مشتری آزمایشی']}],procedures:[{id:'qa-sop',code:'QA',title:'فرایند آزمایشی',unit:'qa-unit',steps:['ثبت مشتری آزمایشی']}]};
  await page.evaluate(()=>{window.__confirmOrgFixture=window.confirm;window.confirm=()=>true});
  await page.locator('#orgIntel25 input[aria-label="بسته مرجع سازمانی"]').setInputFiles({name:'reference.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(ref))});
  await page.locator('#orgIntel25').getByRole('button',{name:'ثبت مرجع تاریخی',exact:true}).click();
  await page.waitForFunction(()=>D.bnOrgKnowledge25?.reference?.source==='UI fixture');
  await page.evaluate(()=>window.bnOrgOpen25('docs'));
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jC/kAAAAASUVORK5CYII=','base64');
  await page.locator('#orgIntel25 input[aria-label="وارد کردن اصل مدارک"]').setInputFiles({name:'org-fixture.png',mimeType:'image/png',buffer:png});
  await page.locator('#orgIntel25').getByRole('button',{name:'ثبت فایل‌های انتخابی در کتابخانه',exact:true}).click();
  await page.waitForFunction(()=>D.fl.some(f=>f.n==='org-fixture.png'));
  await page.locator('#orgIntel25 .oi-row').filter({hasText:'org-fixture.png'}).getByRole('button',{name:'فرم ارسال مشتری',exact:true}).click();
  assert.equal(await page.evaluate(()=>CUR),'snd');
  const prepared=await page.evaluate(async()=>{const f=await sndFiles([...SND.sel],[]);return {count:f.length,ext:f[0].ext,size:f[0].blob.size}});
  assert.deepEqual(prepared,{count:1,ext:'png',size:png.length});
  await page.evaluate(async()=>{const f=D.fl.find(f=>f.n==='org-fixture.png');if(f){await IDB.del('files',f.id);D.fl=D.fl.filter(x=>x.id!==f.id)}SND.sel.clear();SND.rc.clear();SND.owner=null;});

  // Actual LAN-import logic on synthetic originals, using the same read protocol as the native bridge.
  const sales26=await page.evaluate(async()=>{
    const bytes=new TextEncoder().encode('%PDF-1.4\n%%EOF\n'),pdf=new Blob([bytes],{type:'application/pdf'}),sha=await bnCoreHash17419(pdf);
    const cat=new Blob(['%PDF-1.4\n% catalogue fixture\n%%EOF\n'],{type:'application/pdf'}),ch=await bnCoreHash17419(cat);const m={schema:'banagar-sales-catalog-v1',source:'qa-desktop-sales',sequence:1,products:[{id:'qa-sales-product26',n:'محصول فروش آزمایشی',p:1234,c:'آزمون',u:'عدد',dim:'۱۲ × ۳'}],attachments:[{id:'qa-plan26',sha,kind:'file',name:'qa-plan26.pdf',mime:'application/pdf',size:pdf.size,category:'plans',title:'نقشه آزمایشی فروش'},{id:'qa-cat26',sha:ch,kind:'file',name:'qa-cat26.pdf',mime:cat.type,size:cat.size,category:'catalog',catalogType:'resume'}]};
    const manifest=new Blob([JSON.stringify(m)],{type:BanagarSales26.MIME}),mh=await bnCoreHash17419(manifest),items=[{id:sha,mime:pdf.type,size:pdf.size,name:'qa-plan26.pdf'},{id:ch,mime:cat.type,size:cat.size,name:'qa-cat26.pdf'},{id:mh,mime:manifest.type,size:manifest.size,name:BanagarSales26.NAME,at:'2026-01-01'}],blobs={[sha]:pdf,[ch]:cat,[mh]:manifest};
    const mock={hadiLan:async(action,args)=>{if(action!=='hadiLanRead')throw Error('invalid fixture action');const b=await blobs[args.id].slice(args.offset,args.offset+args.length).arrayBuffer();return{ok:true,offset:args.offset,size:blobs[args.id].size,data:btoa(String.fromCharCode(...new Uint8Array(b)))}}};
    const first=await BanagarLanSales26.apply(items,mock),again=await BanagarLanSales26.apply(items,mock);
    const f=D.fl.find(x=>x.bn26Sha===sha),blob=await fileGet(f.id);return{first:first.count,again:again.count,sha:await bnCoreHash17419(blob)===sha,plan:D.dw.some(x=>x.fid===f.id),product:D.pr.some(x=>x.id==='qa-sales-product26'),catalog:catPDFList().some(x=>x.bn26Sha===ch&&x.kind==='resume')};
  });
  assert.deepEqual(sales26,{first:2,again:0,sha:true,plan:true,product:true,catalog:true});
  await page.evaluate(()=>{go('sales');stab('pr')});
  await page.locator('#prl input[aria-label="جست‌وجوی محصولات"]').fill('محصول فروش آزمایشی');
  assert.match(await page.locator('#prl .b26-card').innerText(),/۱۲ × ۳/);
  await page.locator('#prl .b26-card').getByRole('button',{name:'کاتالوگ محصول',exact:true}).click();
  assert.equal(await page.evaluate(()=>CUR),'snd');
  assert.deepEqual(await page.evaluate(()=>[...SND.sel]),['product26:qa-sales-product26']);
  await page.evaluate(()=>go('promo36026'));
  await page.locator('#promo36026 input[aria-label="جست‌وجوی محتوای بسته"]').fill('محصول فروش آزمایشی');
  await page.locator('#promo36026 .b26-choice input').check();
  await page.locator('#promo36026').getByRole('button',{name:'ذخیره بسته',exact:true}).click();
  assert.deepEqual(await page.evaluate(()=>D.bnPromo36026.keys),['product26:qa-sales-product26']);
  await page.evaluate(()=>{go('home');go('promo36026')});
  assert.equal(await page.locator('#promo36026 .b26-choice').filter({hasText:'محصول فروش آزمایشی'}).locator('input').isChecked(),true);
  await page.evaluate(()=>{go('sales');stab('pf')});
  const follow=await page.evaluate(()=>{D.c.unshift({id:'qa-follow26',n:'مخاطب پیگیری آزمایشی',ph:'09000000009',by:U.u});sv();render();return D.pf.length});
  assert.ok(follow>0);
  await page.locator('#pfa').getByRole('button',{name:'ثبت یادآوری ۲ روزه',exact:true}).first().click();
  await page.locator('dialog select[aria-label="گیرنده پیش‌فاکتور"]').selectOption('qa-follow26');
  await page.locator('dialog').getByRole('button',{name:'ثبت پس از تأیید ارسال',exact:true}).click();
  assert.equal(await page.evaluate(()=>D.bnInvoiceFollow26.some(x=>x.recipient==='qa-follow26'&&x.due===BanagarSales26.followupDay()&&D.t.some(t=>t.id===x.task))),true);
  await page.evaluate(()=>{window.confirm=window.__confirmOrgFixture;delete window.__confirmOrgFixture;delete D.bnOrgKnowledge25;sv();go('home')});
 }

 assert.deepEqual(errors,[]);
 await context.close();
 }
 }finally{await browser.close();server.close()}
 console.log('PASS: responsive orbit, pagination, editable confirmation and native mock settings.');
 require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'test_office_logic1824.cjs')],{cwd:root,stdio:'inherit'});
 require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'test_office1824.cjs')],{cwd:root,stdio:'inherit'});
 require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'test_org_logic25.cjs')],{cwd:root,stdio:'inherit'});
 require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'test_sales26.cjs')],{cwd:root,stdio:'inherit'});
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
