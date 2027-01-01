'use strict';
const {app,BrowserWindow,protocol,session,ipcMain,dialog,shell,Menu,net}=require('electron');
const fs=require('node:fs/promises'),p=require('node:path'),{spawn}=require('node:child_process');
const core=require('./core.cjs'),hub=require('./hub.cjs'),lan=require('./lan.cjs');
const hadiCore=require('./hadi-core.cjs'),businessServices=require('./business-services.cjs');
const gateway=new lan.Gateway(),library=new lan.Library(),workspace=new (require("./workspace.cjs").Workspace)();
const {createHash}=require('node:crypto');
const trust=require('./update-trust.json');
const ORIGIN='https://app.banagar.invalid', ENTRY=ORIGIN+'/index.html',RELEASE='https://github.com/spbconex-sketch/banagar_app3/releases';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.css':'text/css; charset=utf-8'};
// Use an intercepted reserved HTTPS origin: Chromium CacheStorage requires HTTP(S). No DNS or server.
app.setPath('userData',p.join(app.getPath('appData'),'BanagarAutomation'));
app.setAppUserModelId('ir.banagar.automation.windows');
let win,config={},installing=false,voiceChild=null,voiceBusy=false,selectedUpdate=null,updateBusy=false,stagedUpdate=null,lastBackupVerified=null;
const voiceRoot=()=>p.join(app.getPath('userData'),'AmirVoice');
const python=()=>p.join(voiceRoot(),'.venv','Scripts','python.exe');
const unpacked=name=>p.join(app.isPackaged?app.getAppPath().replace(/app\.asar$/,'app.asar.unpacked'):__dirname,name);
const cfgPath=()=>p.join(app.getPath('userData'),'desktop-settings.json');
const root=()=>typeof config.backupRoot==='string'?config.backupRoot:core.DEFAULT_BACKUP_ROOT;
const failure=e=>({ok:false,error:e?.message||String(e)});
const validURL=url=>{try{const u=new URL(url);return u.protocol==='https:'&&u.hostname==='app.banagar.invalid'&&!u.port&&!u.username&&!u.password&&/^\/(?:[A-Za-z0-9._-]+)?$/.test(u.pathname)&&!u.pathname.includes('..')}catch{return false}};
const grokTokenRequest=(url,method)=>url==='https://api.grok.com/v1/realtime/client_secrets'&&['POST','OPTIONS'].includes(method);
const indexURL=url=>validURL(url)&&['/','/index.html'].includes(new URL(url).pathname);
function handle(name,fn){ipcMain.handle('bn18:'+name,async(event,...args)=>{if(!win||event.sender!==win.webContents||!event.senderFrame||event.senderFrame!==win.webContents.mainFrame||!indexURL(event.senderFrame.url))return {ok:false,error:'دسترسی نامعتبر'};try{return await fn(...args)}catch(e){return failure(e)}})}
async function confirm(message,detail=''){const r=await dialog.showMessageBox(win,{type:'question',title:'بناگر',message,detail,buttons:['انجام شود','لغو'],defaultId:1,cancelId:1,noLink:true});return r.response===0}
function run(file,args,{input='',timeout=120000,max=32*1024*1024,voice=false,extraEnv={}}={}){
 return new Promise((resolve,reject)=>{
  const child=spawn(file,args,{cwd:app.getPath('userData'),windowsHide:true,stdio:['pipe','pipe','pipe'],shell:false,env:{...process.env,PYTHONUTF8:'1',PYTHONNOUSERSITE:'1',PIP_DISABLE_PIP_VERSION_CHECK:'1',...extraEnv}});
  if(voice)voiceChild=child;
  let out=[],length=0,settled=false;
  const finish=(e,b)=>{if(settled)return;settled=true;clearTimeout(timer);if(voice&&voiceChild===child)voiceChild=null;e?reject(e):resolve(b)};
  const timer=setTimeout(()=>{child.kill();finish(Error('مهلت اجرای عملیات پایان یافت.'))},timeout);
  child.on('error',e=>finish(Error(e.code==='ENOENT'?'Python 3.12 نسخه ۶۴ بیتی نصب نیست.':'اجرای موتور ممکن نشد.')));
  child.stdout.on('data',b=>{length+=b.length;if(length>max){child.kill();finish(Error('خروجی بیش از حد مجاز است.'))}else out.push(b)});
  child.stderr.resume();child.stdin.on('error',()=>{});
  child.on('close',code=>code===0?finish(null,Buffer.concat(out).toString('utf8')):finish(Error('فرایند محلی پایان موفق نداشت.')));
  child.stdin.end(input);
 })
}
async function voiceReady(kind='all'){try{
 const required=[python(),p.join(voiceRoot(),'installed-v1')];
 if(kind!=='listen')required.push(p.join(voiceRoot(),'fa.onnx'),p.join(voiceRoot(),'fa.onnx.json'));
 if(kind!=='speak')required.push(p.join(voiceRoot(),'vosk-model-small-fa-0.42','am','final.mdl'));
 for(const n of required)await fs.access(n);return true
}catch{return false}}
async function voiceRun(request){if(voiceBusy||installing)throw Error('موتور در حال انجام درخواست دیگری است.');if(!await voiceReady(request.action))throw Error('ابتدا بسته فارسی هادی را نصب کنید.');voiceBusy=true;try{return JSON.parse(await run(python(),[unpacked('voice_runtime.py'),voiceRoot()],{input:JSON.stringify(request),voice:true,timeout:90000}))}finally{voiceBusy=false}}
async function saveSettings(){const name=cfgPath(),tmp=name+'.tmp';await fs.writeFile(tmp,JSON.stringify(config),'utf8');await fs.rename(tmp,name)}
async function verifySigner(file,expected){
 const script="$s=Get-AuthenticodeSignature -LiteralPath $env:BANAGAR_VERIFY_PATH; if($s.Status -ne 'Valid' -or -not $s.SignerCertificate){exit 2}; $h=[Security.Cryptography.SHA256]::Create().ComputeHash($s.SignerCertificate.RawData); [BitConverter]::ToString($h).Replace('-','').ToLowerInvariant()";
 const actual=(await run('powershell.exe',['-NoProfile','-NonInteractive','-Command',script],{extraEnv:{BANAGAR_VERIFY_PATH:file},timeout:60000})).trim();
 if(actual!==expected)throw Error('امضای نصب‌کننده با گواهی مورد اعتماد بناگر تطبیق ندارد.');
}
function registerHandlers(){
 handle('window',action=>{if(action==='fullscreen')win.setFullScreen(!win.isFullScreen());else if(action==='minimize')win.minimize();else if(action==='close')win.close();else throw Error('فرمان نامعتبر');return {ok:true}});
 handle('backupStatus',()=>core.inspectRoot(root()));
 handle('chooseBackupRoot',async()=>{const r=await dialog.showOpenDialog(win,{title:'انتخاب پوشه خصوصی پشتیبان بناگر',defaultPath:root(),properties:['openDirectory']});if(r.canceled)return {ok:false,error:'لغو شد.'};const st=await core.inspectRoot(r.filePaths[0]);if(st.ok){gateway.stop();config.backupRoot=st.root;await saveSettings()}return st});
 handle('backupSave',async text=>{const st=await core.inspectRoot(root());if(!st.ok)throw Error(st.message);if(!await confirm('ذخیره پشتیبان کامل در پوشه انتخاب‌شده؟',root()+'\nفایل شامل داده‌های خصوصی و گواه حساب‌هاست. پوشه باید فقط برای کاربران مجاز قابل دسترس باشد.'))return {ok:false,error:'ذخیره لغو شد.'};const saved=await core.writeBackup(root(),text);lastBackupVerified={...saved,at:Date.now()};return saved});
 handle('backupRead',async()=>{const r=await dialog.showOpenDialog(win,{title:'انتخاب پشتیبان کامل بناگر',defaultPath:root(),properties:['openFile'],filters:[{name:'Banagar backup',extensions:['banagar','json']}]});if(r.canceled)return {ok:false,error:'انتخاب لغو شد.'};return {ok:true,text:await core.readBackup(r.filePaths[0])}});
 handle('hubStatus',()=>hub.status(root()));
 handle('hubLatest',async()=>{if(!await confirm('باز کردن نسخه مرجع خصوصی بانک؟','فقط برای مدیر مجاز؛ فایل شامل حساب‌ها و اطلاعات کاری است.'))return {ok:false,error:'لغو شد.'};return hub.latest(root())});
 handle('hubPublish',async(expected,text)=>{if(!await confirm('ثبت نسخه جدید در بانک اصلی بناگر؟','هر نسخه مستقل ذخیره می‌شود؛ در صورت تغییر مبنا عملیات متوقف می‌شود. پوشه باید فقط برای مدیران مجاز در دسترس باشد.'))return {ok:false,error:'لغو شد.'};return hub.publish(root(),expected,text)});
 handle('hubSafety',async text=>{const r=await core.inspectRoot(root());if(!r.ok)throw Error(r.message);return core.writeBackup(root(),text)});
 handle('lanInterfaces',()=>({ok:true,items:lan.interfaces()}));
 handle('lanStart',async host=>{if(!await confirm('فعال کردن کتابخانه خصوصی شبکه؟','تنها فایل‌های PDF و تصاویر که مدیر صریحاً در کتابخانه شبکه ثبت کرده است از طریق TLS و کد جفت‌سازی قابل دریافت هستند. کد را در پیام‌رسان عمومی نفرستید.'))return {ok:false,error:'لغو شد.'};const shareChat=await confirm('گفت‌وگوی هادی برای گوشی جفت‌شده فعال شود؟','گوشی مجاز می‌تواند پرسش خود را به هسته خصوصی ویندوز بفرستد و پاسخ مبتنی بر حافظه مشترک و کتابخانه هسته دریافت کند. فقط با دستگاه خودتان جفت شوید. لغو فقط دسترسی گفت‌وگو را غیرفعال می‌کند.');const shareBusiness=await confirm('دسترسی خواندن CRM و OpenJarvis برای گوشی جفت‌شده فعال شود؟','مدیر گوشی جفت‌شده می‌تواند فهرست مخاطبین و گفتگوهای همین حساب و پاسخ هادی را دریافت کند. هیچ ارسال پیام یا اجرای فرمان فعال نمی‌شود.');return gateway.start(root(),host,0,shareChat?hadiCore.chat:null,shareBusiness?async(w,op,b)=>businessServices.business(await businessServices.settings(),w,op,b):null)});
 handle('hadiCoreStatus',()=>hadiCore.status());
 handle('hadiCoreChat',text=>hadiCore.chat(text));
 handle('lanPairCode',()=>gateway.makePairCode());
 handle('lanStop',()=>gateway.stop());
 handle('lanList',async()=>({ok:true,items:await lan.list(await lan.ensure(root()))}));
 handle('lanBegin',meta=>library.begin(root(),meta));
 handle('lanChunk',data=>library.chunk(data));
 handle('lanCommit',()=>library.commit());
 handle('lanCancel',async()=>{await library.cancel();return {ok:true}});
 handle('lanArchive',async()=>{if(!await confirm('پشتیبان پوشه‌ای کتابخانه شبکه ساخته شود؟','اصل فایل‌ها به صورت جریانی کپی و پس از کپی هش بررسی می‌شود؛ فضای آزاد درایو را بررسی کنید.'))return {ok:false,error:'لغو شد.'};return lan.archive(root())});
 handle('lanOpen',async id=>{const f=await lan.fileFor(root(),id);const e=await shell.openPath(f);if(e)throw Error('نمایشگر مناسب در دسترس نیست.');return {ok:true}});
 handle('lanRestore',async()=>{const r=await dialog.showOpenDialog(win,{title:'انتخاب پوشه پشتیبان کتابخانه شبکه',defaultPath:root(),properties:['openDirectory']});if(r.canceled)return {ok:false,error:'لغو شد.'};if(!await confirm('ادغام اصل فایل‌های کتابخانه؟','فایل‌های موجود بازنویسی نمی‌شوند؛ اصل هر سند بررسی می‌شود.'))return {ok:false,error:'لغو شد.'};return lan.restoreLibrary(root(),r.filePaths[0])});
 handle('openHost',async value=>{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.hash||u.search||u.port)throw Error('فقط نشانی HTTPS معتبر بدون رمز و درگاه سفارشی پذیرفته می‌شود.');if(!await confirm('باز کردن هاست تنظیم‌شده؟',u.origin))return {ok:false,error:'لغو شد.'};await shell.openExternal(u.href);return {ok:true}});
 handle('folderBegin',(text,entries)=>workspace.begin(root(),text,entries));
 handle('folderChunk',data=>workspace.chunk(data));
 handle('folderNext',()=>workspace.next());
 handle('folderFinish',()=>workspace.finish());
 handle('folderCancel',()=>workspace.cancel());
 handle('folderOpen',async()=>{const r=await dialog.showOpenDialog(win,{title:'انتخاب پوشه پشتیبان کامل بناگر',defaultPath:root(),properties:['openDirectory']});if(r.canceled)return {ok:false,error:'لغو شد.'};return workspace.open(r.filePaths[0])});
 handle('folderRead',(index,offset)=>workspace.read(index,offset));
 handle('folderRecheck',index=>workspace.recheck(index));
 handle('voiceRecognitionStatus',async()=>({ok:true,recognitionReady:!installing&&await voiceReady('listen')}));
 handle('voiceStatus',async()=>{
   const [localSpeechReady,recognitionReady,hubReady]=await Promise.all([voiceReady('speak'),voiceReady('listen'),hadiCore.status().then(()=>true,()=>false)]);
   return {ok:true,ready:hubReady||localSpeechReady,installing,hubReady,localSpeechReady,recognitionReady,source:hubReady?'HADI-HUB':localSpeechReady?'HADI-LOCAL':'NONE'}
 });
 handle('voiceInstall',async()=>{
   if(installing||voiceBusy)throw Error('عملیات قبلی هنوز در حال اجرا است.');
   if(!await confirm('دریافت و نصب موتور فارسی هادی؟','نیازمند Python 3.12 x64 و اینترنت برای دریافت اولیه مدل‌ها و کتابخانه‌ها است. اطلاعات کاری ارسال نمی‌شود. پس از نصب، صدا آفلاین اجرا می‌شود.'))return {ok:false,error:'نصب لغو شد.'};
   installing=true;
   try{await fs.mkdir(voiceRoot(),{recursive:true});await fs.unlink(p.join(voiceRoot(),'installed-v1')).catch(()=>{});await run('py.exe',['-3.12','-m','venv',p.join(voiceRoot(),'.venv')],{timeout:180000});await run(python(),['-m','pip','install','piper-tts==1.9.2','vosk==0.3.45'],{timeout:600000});await run(python(),[unpacked('setup_voice.py'),voiceRoot()],{timeout:900000});const st=JSON.parse(await run(python(),[unpacked('voice_runtime.py'),voiceRoot()],{input:JSON.stringify({action:'status'})}));if(!st.ok||!await voiceReady())throw Error('نصب یا بررسی کتابخانه‌ها کامل نشد.');return {ok:true,ready:true}}
   finally{installing=false}
 });
 handle('voiceSpeak',async text=>{
   if(typeof text!=='string'||!text.trim()||text.length>1800)throw Error('متن صوتی نامعتبر است.');
   try{return await hadiCore.speak(text)}catch(e){
     if(!await voiceReady('speak'))throw e;
     const r=await voiceRun({action:'speak',text,rate:1});return {...r,source:'HADI-LOCAL'}
   }
 });
 handle('voiceRecognize',pcm=>{if(typeof pcm!=='string'||pcm.length>520000||!/^[A-Za-z0-9+/=]+$/.test(pcm))throw Error('ضبط نامعتبر است.');return voiceRun({action:'listen',pcm})});
 handle('voiceStop',()=>{if(voiceChild)voiceChild.kill();return {ok:true}});
 handle('checkUpdate',async()=>{
   // Only the public release metadata is queried. No credentials or business data.
   selectedUpdate=null;
   const res=await fetch('https://api.github.com/repos/spbconex-sketch/banagar_app3/releases/latest',{headers:{Accept:'application/vnd.github+json','User-Agent':'Banagar-Windows'},redirect:'error',signal:AbortSignal.timeout(15000)});
   if(!res.ok)throw Error('دریافت وضعیت انتشار رسمی ممکن نشد.');
   selectedUpdate=core.releaseCandidate(await res.json(),app.getVersion());
   return {ok:true,current:app.getVersion(),available:!!selectedUpdate,downloadEnabled:!!selectedUpdate&&/^[a-f0-9]{64}$/i.test(trust.signerCertificateSha256||''),version:selectedUpdate?.version||null,message:selectedUpdate?'نسخه جدید در انتشار رسمی موجود است؛ قبل از نصب، امضای ویندوز و بکاپ را بررسی کنید.':'نسخه جدید رسمی و دارای فایل ویندوزِ هش‌دار پیدا نشد.'};
 });
 handle('downloadUpdate',async()=>{
   if(updateBusy||!selectedUpdate)throw Error('ابتدا نسخه رسمی جدید را بررسی کنید.');
   const cert=String(trust.signerCertificateSha256||'').toLowerCase();
   if(!/^[a-f0-9]{64}$/.test(cert))throw Error('گواهی دائمی ناشر ویندوز هنوز ثبت نشده؛ نصب خودکار متوقف است.');
   const u=selectedUpdate; if(!await confirm('دریافت نصب‌کننده رسمی ویندوز '+u.version+'؟','هش و امضای ناشر پیش از ارائه گزینه نصب بررسی می‌شود.'))return {ok:false,error:'دریافت لغو شد.'};
   updateBusy=true;stagedUpdate=null;
   const dir=p.join(app.getPath('userData'),'updates');await fs.mkdir(dir,{recursive:true});
   const file=p.join(dir,u.name),temp=file+'.partial.exe';
   let fd;
   try{
    await fs.unlink(temp).catch(()=>{});
    let url=new URL(u.url),response;
    for(let i=0;i<5;i++){
     if(url.protocol!=='https:'||(!['github.com','release-assets.githubusercontent.com','objects.githubusercontent.com'].includes(url.hostname))||url.username||url.password||url.port)throw Error('نشانی دریافت نامعتبر است.');
     response=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(600000),headers:{'User-Agent':'Banagar-Windows'}});
     if([301,302,303,307,308].includes(response.status)){const next=response.headers.get('location');await response.body?.cancel();if(!next)throw Error('نشانی دریافت ناقص است.');url=new URL(next,url);continue}break
    }
    if(!response?.ok||!response.body)throw Error('دریافت فایل انجام نشد.');
    fd=await fs.open(temp,'wx');const h=createHash('sha256');let n=0;
    for await(const b of response.body){n+=b.length;if(n>u.size)throw Error('حجم بیش از مقدار رسمی است.');h.update(b);await fd.write(b)}
    await fd.sync();await fd.close();fd=null;
    if(n!==u.size||h.digest('hex')!==u.sha256)throw Error('هش یا اندازه فایل مطابقت ندارد.');
    await verifySigner(temp,cert);
    await fs.unlink(file).catch(()=>{});await fs.rename(temp,file);
    stagedUpdate={...u,file,cert};return {ok:true,version:u.version,message:'هش و گواهی ناشر تأیید شد؛ اکنون پشتیبان کامل بگیرید و نصب را انتخاب کنید.'}
   }finally{if(fd)await fd.close().catch(()=>{});await fs.unlink(temp).catch(()=>{});updateBusy=false}
 });
 handle('installUpdate',async()=>{
  if(updateBusy||!stagedUpdate)throw Error('فایل تأییدشده برای نصب آماده نیست.');
  const u=stagedUpdate;
  if(!lastBackupVerified||Date.now()-lastBackupVerified.at>10*60*1000||core.hash(await fs.readFile(lastBackupVerified.file))!==lastBackupVerified.sha256)throw Error('ابتدا در ده دقیقه اخیر پشتیبان کامل و معتبر بسازید.');
  if(!await confirm('نصب نسخه '+u.version+'؟','پیش از ادامه پشتیبان کامل را در پوشه خصوصی ذخیره و بازخوانی کنید. برنامه فعلی را حذف نکنید.'))return {ok:false,error:'نصب لغو شد.'};
  if(core.hash(await fs.readFile(u.file))!==u.sha256)throw Error('فایل نصب تغییر کرده است.');
  await verifySigner(u.file,u.cert);
  const e=await shell.openPath(u.file);if(e)throw Error('باز کردن نصب‌کننده ممکن نشد.');
  return {ok:true,message:'نصب‌کننده ویندوز باز شد. تکمیل نصب را در پنجره نصب بررسی کنید.'}
 });
 handle('openRelease',async()=>{if(!await confirm('باز کردن صفحه رسمی انتشار بناگر؟','دانلود و نصب فایل ویندوز فقط با تأیید شما انجام می‌شود. فایل نامزد آزمایشی یا بدون امضای معتبر را روی اطلاعات واقعی نصب نکنید.'))return {ok:false,error:'لغو شد.'};await shell.openExternal(RELEASE);return {ok:true}});
}
function create(){
 win=new BrowserWindow({title:'Banagar | بناگر',show:false,width:1440,height:950,minWidth:900,minHeight:620,fullscreen:true,backgroundColor:'#10161a',autoHideMenuBar:true,webPreferences:{preload:p.join(__dirname,'preload.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false,webSecurity:true,webviewTag:false,allowRunningInsecureContent:false}});
 win.webContents.setWindowOpenHandler(({url})=>{if(!validURL(url)&&/^https:\/\//.test(url))confirm('باز کردن پیوند خارجی؟',url).then(ok=>{if(ok)shell.openExternal(url)});return {action:'deny'}});
 win.webContents.on('will-navigate',(e,url)=>{if(!validURL(url)){e.preventDefault();if(/^https:\/\//.test(url))confirm('باز کردن پیوند خارجی؟',url).then(ok=>{if(ok)shell.openExternal(url)})}});
 win.webContents.on('will-attach-webview',e=>e.preventDefault());
 win.webContents.on('before-input-event',(event,input)=>{if(input.type==='keyDown'&&input.key==='F11'){event.preventDefault();win.setFullScreen(!win.isFullScreen())}});
 win.once('ready-to-show',()=>win.show());win.loadURL(ENTRY);
 win.on('closed',()=>{gateway.stop();library.cancel().catch(()=>{});if(voiceChild)voiceChild.kill();win=null});
}
if(!app.requestSingleInstanceLock())app.quit();else{
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
 app.whenReady().then(async()=>{
  try{config=JSON.parse(await fs.readFile(cfgPath(),'utf8'))||{}}catch{config={}}
  Menu.setApplicationMenu(null);
  protocol.handle('https',async request=>{
   if(grokTokenRequest(request.url,request.method))return net.fetch(request,{bypassCustomProtocolHandlers:true,redirect:'error'});
   if(!validURL(request.url)||request.method!=='GET')return new Response('Not found',{status:404});
   const name=new URL(request.url).pathname.slice(1)||'index.html',type=types[p.extname(name)];
   if(!type)return new Response('Not found',{status:404});
   try{return new Response(await fs.readFile(p.join(__dirname,'web',name)),{headers:{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})}catch{return new Response('Not found',{status:404})}
  });
  // Desktop data remains offline; explicitly opened public links leave this isolated renderer.
  session.defaultSession.webRequest.onBeforeRequest((d,cb)=>cb({cancel:!validURL(d.url)&&!d.url.startsWith('blob:https://app.banagar.invalid/')&&!d.url.startsWith('data:')&&!(d.webContentsId===win?.webContents.id&&(grokTokenRequest(d.url,d.method)||(d.resourceType==='webSocket'&&(d.url==='wss://api.x.ai/v1/realtime?agent_id=agent_JeoUmNm06WdfEpJB'||d.url==='wss://api.grok.com/v1/realtime?model=grok-voice-latest'))))}));
  session.defaultSession.setPermissionCheckHandler((wc,permission,origin,detail)=>wc===win?.webContents&&permission==='media'&&indexURL(detail?.requestingUrl||wc.getURL())&&detail?.mediaType==='audio');
  session.defaultSession.setPermissionRequestHandler((wc,permission,cb,detail)=>{if(wc!==win?.webContents||permission!=='media'||!indexURL(detail.requestingUrl||wc.getURL())||!Array.isArray(detail.mediaTypes)||detail.mediaTypes.some(t=>t!=='audio'))return cb(false);confirm('اجازه ضبط میکروفون برای فرمان فارسی؟','در حالت محلی، صدا به هادی می‌رسد؛ در حالت Grok با اجازه جداگانه شما به سرویس آنلاین xAI ارسال می‌شود.').then(cb,()=>cb(false))});
  session.defaultSession.on('will-download',(event,item,wc)=>{if(wc!==win?.webContents||!item.getURL().startsWith('blob:https://app.banagar.invalid/')){event.preventDefault();return}item.setSaveDialogOptions({defaultPath:p.join(app.getPath('downloads'),p.basename(item.getFilename()))})});
  registerHandlers();create();
 });
 app.on('window-all-closed',()=>app.quit());
}

