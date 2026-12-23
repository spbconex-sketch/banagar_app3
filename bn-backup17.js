/* BANAGAR local-only rolling backup, binary archive v1. No attachment-size ceiling. */
(function(root){
'use strict';
const CHUNK=4*1024*1024, INTERVAL=48*60*60*1000, MAX_META=64*1024*1024;
const magic=new TextEncoder().encode('BNBACKUP1\n'), HEAD=magic.length+4+32, enc=new TextEncoder(), dec=new TextDecoder('utf-8',{fatal:true});
const fail=m=>{throw Error(m)}, sha=async x=>new Uint8Array(await crypto.subtle.digest('SHA-256',x)), hex=x=>Array.from(x,n=>n.toString(16).padStart(2,'0')).join(''), digest=async b=>hex(await sha(await b.arrayBuffer()));
const due=(last,now=Date.now())=>!last||now-last>=INTERVAL;
function safe(v,depth=0){if(depth>70)fail('ساختار بکاپ نامعتبر است');if(v&&typeof v==='object')for(const k of Object.keys(v)){if(['__proto__','prototype','constructor'].includes(k))fail('کلید نامعتبر در بکاپ');safe(v[k],depth+1)}}
const idOK=x=>['string','number'].includes(typeof x)&&String(x).length>0&&String(x).length<=300&&(typeof x!=='number'||Number.isSafeInteger(x));
const storeOK=x=>x==='files'||x==='imgs';
const hashes=async b=>{const out=[];for(let off=0;off<b.size;off+=CHUNK)out.push(await digest(b.slice(off,off+CHUNK)));return out};
async function createArchive(backup,records){
 const entries=[],parts=[],seen=new Set();safe(backup);
 for(const r of records){const key=r.store+':'+String(r.id);if(!storeOK(r.store)||!idOK(r.id)||seen.has(key)||!(r.blob instanceof Blob)||!r.blob.size)fail('اصل پیوست نامعتبر است');seen.add(key);entries.push({store:r.store,id:r.id,mime:r.blob.type,size:r.blob.size,hashes:await hashes(r.blob)});parts.push(r.blob)}
 const m=enc.encode(JSON.stringify({schema:1,backup,entries}));if(m.length>MAX_META)fail('فهرست اطلاعات بکاپ بسیار بزرگ است؛ فایل‌های پیوست محدودیت حجم ندارند.');
 const h=new Uint8Array(HEAD);h.set(magic);new DataView(h.buffer).setUint32(magic.length,m.length,true);h.set(await sha(m),magic.length+4);
 return new Blob([h,m,...parts],{type:'application/octet-stream'});
}
async function inspect(blob,verify=true){
 if(!(blob instanceof Blob)||blob.size<HEAD)fail('فایل پشتیبان نامعتبر است');
 const h=new Uint8Array(await blob.slice(0,HEAD).arrayBuffer());
 if(!magic.every((x,i)=>h[i]===x))fail('قالب بکاپ نامعتبر است');
 const n=new DataView(h.buffer).getUint32(magic.length,true);
 if(!n||n>MAX_META||HEAD+n>blob.size)fail('فهرست بکاپ ناقص است');
 const bytes=await blob.slice(HEAD,HEAD+n).arrayBuffer(), fingerprint=hex(await sha(bytes));
 if(fingerprint!==hex(h.slice(magic.length+4)))fail('هش فهرست بکاپ مطابقت ندارد');
 const m=JSON.parse(dec.decode(bytes));safe(m);
 if(m.schema!==1||!m.backup||!Array.isArray(m.entries))fail('ساختار بکاپ نامعتبر است');
 let off=HEAD+n;const seen=new Set(),records=[];
 for(const e of m.entries){const key=e.store+':'+String(e.id);if(!storeOK(e.store)||!idOK(e.id)||seen.has(key)||typeof e.mime!=='string'||e.mime.length>200||!Number.isSafeInteger(e.size)||e.size<=0||e.size>blob.size-off||!Array.isArray(e.hashes)||e.hashes.length!==Math.ceil(e.size/CHUNK)||!e.hashes.every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)))fail('فهرست پیوست نامعتبر است');seen.add(key);const b=blob.slice(off,off+e.size,e.mime);off+=e.size;if(verify&&(await hashes(b)).some((x,i)=>x!==e.hashes[i]))fail('اصل پیوست آسیب دیده: '+String(e.id));records.push({...e,blob:b})}
 if(off!==blob.size)fail('اندازه بکاپ مطابقت ندارد');return {backup:m.backup,records,fingerprint,size:blob.size};
}
async function writeVerified(handle,blob){
 const w=await handle.createWritable();try{await w.write(blob);await w.close()}catch(e){try{await w.abort()}catch{}throw e}
 const a=await inspect(await handle.getFile(),true), b=await inspect(blob,false);
 if(a.fingerprint!==b.fingerprint||a.size!==b.size)fail('بازخوانی بکاپ مطابقت ندارد');return a;
}
async function sameFile(dir,entry,verify){try{const file=await(await dir.getFileHandle(entry.name)).getFile(),a=await inspect(file,verify);return a.size===entry.size&&a.fingerprint===entry.fingerprint}catch{return false}}
async function saveRolling(dir,blob,history,persist,now=Date.now()){
 const name='BANAGAR-auto-'+new Date(now).toISOString().replace(/[:.]/g,'-')+'-'+crypto.randomUUID()+'.bnbackup';
 const handle=await dir.getFileHandle(name,{create:true});
 let a;try{a=await writeVerified(handle,blob)}catch(e){try{await dir.removeEntry(name)}catch{}throw e}
 const entry={name,size:a.size,fingerprint:a.fingerprint,at:now};
 // Commit the new verified archive to the journal BEFORE any deletion.
 let list=[entry,...history.filter(x=>x.name!==name)].sort((a,b)=>b.at-a.at);
 await persist(list,now);
 // Confirm two usable copies exist; only remove files known to this journal.
 const keep=[];for(const old of list){if(await sameFile(dir,old,true))keep.push(old.name);if(keep.length===2)break}
 if(keep.length===2)for(const old of list.slice())if(!keep.includes(old.name)&&/^BANAGAR-auto-.*\.bnbackup$/.test(old.name)&&await sameFile(dir,old,false)){try{await dir.removeEntry(old.name);list=list.filter(x=>x.name!==old.name)}catch{}}
 await persist(list,now);return {entry,list};
}
const api=Object.freeze({CHUNK,INTERVAL,due,createArchive,inspect,hashes,writeVerified,saveRolling});
if(typeof module==='object'&&module.exports){module.exports=api;return}
root.BanagarRollingBackup=api;
if(typeof document==='undefined'||root.BanagarDesktop||root.BanagarAmir?.isNative)return;
const panel=document.createElement('div');panel.className='pn';panel.id='bnAutoBackup17';
panel.innerHTML='<b>پشتیبان‌گیری خودکار | هر ۴۸ ساعت</b><p class="mu">دو نسخه سالم آخر، شامل اصل اسناد و تصاویر. فقط پس از بازخوانی و تأیید بکاپ جدید، نسخه‌های قدیمی مدیریت می‌شوند. نسخه‌های دستی حذف نمی‌شوند.</p><label class="ci"><input type="checkbox" id="bnAutoBackupEnabled17" checked> فعال (در زمان باز بودن برنامه و با ورود مدیر)</label><p class="mu" id="bnAutoBackupStatus17" aria-live="polite">در حال بررسی تنظیمات…</p><div class="row"><button id="bnAutoBackupFolder17">انتخاب پوشه پشتیبان (درایو K)</button><button class="s" id="bnAutoBackupNow17">پشتیبان همین حالا</button></div><p class="mu" id="bnAutoBackupInfo17"></p><div class="row"><button class="s" id="bnAutoBackupShare17" hidden>اشتراک فایل آماده</button></div>';
const page=document.getElementById('bkp');if(!page)return;page.insertBefore(panel,page.children[1]);
const el=id=>document.getElementById(id), status=t=>el('bnAutoBackupStatus17').textContent=t, enabled=el('bnAutoBackupEnabled17'), admin=()=>typeof U!=='undefined'&&U?.role==='admin', key='workspace:'+WS12, lockName='banagar-backup:'+WS12;
const legacyImport=bkImport;let busy=false,prepared=null,dbPromise,checking=false,lastAttempt=0;
const db=()=>dbPromise||(dbPromise=new Promise((res,rej)=>{const r=indexedDB.open('banagar-rolling-backup-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('settings');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
async function get(){const d=await db();return new Promise((res,rej)=>{const r=d.transaction('settings').objectStore('settings').get(key);r.onsuccess=()=>res(r.result||{enabled:true,history:[],last:0});r.onerror=()=>rej(r.error)})}
async function put(s){const d=await db();return new Promise((res,rej)=>{const t=d.transaction('settings','readwrite');t.objectStore('settings').put(s,key);t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}
const date=t=>t?new Date(t).toLocaleString('fa-IR',{dateStyle:'medium',timeStyle:'short'}):'هنوز ثبت نشده';
const size=n=>(n/1024/1024).toLocaleString('fa-IR',{maximumFractionDigits:1})+' مگابایت';
function display(s){enabled.checked=s.enabled!==false;el('bnAutoBackupInfo17').textContent='پوشه: '+(s.dir?.name||'انتخاب نشده')+' | آخرین: '+date(s.last)+' | بعدی: '+date(s.last?s.last+INTERVAL:0)+(s.history?.length?' | آخرین حجم: '+size(s.history[0].size):'');if(!busy)status(!admin()?'ورود مدیر برای بکاپ لازم است.':s.enabled===false?'پشتیبان خودکار خاموش است.':!s.dir?'یک بار پوشه امن خود را انتخاب کنید.':'پشتیبان خودکار آماده است؛ برنامه باید باز و دسترسی پوشه برقرار باشد.')}
async function refresh(){try{display(await get())}catch(e){status('تنظیمات پشتیبان در دسترس نیست: '+e.message)}}
async function exclusive(fn){if(!admin())return toast('ورود مدیر لازم است.');if(busy)return;busy=true;const owner=U;try{if(!navigator.locks)throw Error('مرورگر از قفل امن پشتیبان‌گیری پشتیبانی نمی‌کند.');return await navigator.locks.request(lockName,async()=>{if(U!==owner)throw Error('حساب تغییر کرد.');return await fn(owner)})}catch(e){status('پشتیبان‌گیری انجام نشد: '+e.message);toast(e.message)}finally{busy=false}}
function validateBackup(p,records){if(!p||p.ai||!Array.isArray(p.users)||!p.data||p.app!=='banagar'||p.v!==2||p.full!==1)fail('محتوای بکاپ معتبر نیست');if(p.idb?.files?.length||p.idb?.imgs?.length)fail('پیوست‌های بکاپ باید اصل باینری باشند');BanagarMigration.parse(JSON.stringify(p));
 const f=new Set(records.filter(r=>r.store==='files').map(r=>String(r.id))),g=new Set(records.filter(r=>r.store==='imgs').map(r=>String(r.id))),d=p.data;
 for(const x of [...(d.fl||[]),...(d.catPDFs||[])])if(x.id&&!f.has(String(x.id)))fail('اصل یک سند موجود نیست');
 for(const x of d.dw||[])if(x.fid&&!f.has(String(x.fid)))fail('اصل یک نقشه موجود نیست');
 for(const x of [...(d.gi||[]),...(d.catLibPhotos17413||[])])if(x.id&&!g.has(String(x.id)))fail('اصل یک تصویر موجود نیست');
}
async function snapshot(owner){
 status('در حال بررسی و گردآوری اصل فایل‌ها…');const stamp=JSON.stringify(D),accounts=JSON.stringify(US),logo=L('bn5_logo',null),snap=await bnFullAttachmentSnapshot17419();
 const p={app:'banagar',v:2,full:1,ts:Date.now(),users:JSON.parse(accounts).map(x=>{delete x.cred;return x}),data:JSON.parse(stamp),logo,idb:{files:[],imgs:[],thumbs:snap.thumbs}};
 const records=['files','imgs'].flatMap(store=>snap[store].map(x=>({store,id:x.id,blob:x.blob})));validateBackup(p,records);
 status('در حال ساخت فایل بکاپ و محاسبه هش پیوست‌ها…');const blob=await createArchive(p,records);
 if(U!==owner||JSON.stringify(D)!==stamp||JSON.stringify(US)!==accounts||L('bn5_logo',null)!==logo)fail('اطلاعات هنگام پشتیبان‌گیری تغییر کرد؛ دوباره تلاش کنید.');
 return blob;
}
async function rolling(owner,manual=false){
 const s=await get();if(!manual&&(s.enabled===false||!due(s.last)))return;
 if(!s.dir){if(manual)fail('ابتدا پوشه پشتیبان را انتخاب کنید.');return}
 if(await s.dir.queryPermission({mode:'readwrite'})!=='granted'){status('دسترسی پوشه منقضی شده؛ برای تأیید دوباره «انتخاب پوشه» را بزنید.');return}
 const blob=await snapshot(owner);if(U!==owner)fail('حساب تغییر کرد.');
 status('در حال ذخیره و بازخوانی کامل فایل…');
 const r=await saveRolling(s.dir,blob,s.history||[],async(history,last)=>{await put({...s,history,last})});
 status('پشتیبان سالم تأیید شد: '+size(r.entry.size)+'؛ '+r.list.length.toLocaleString('fa-IR')+' نسخه در فهرست مدیریت.');display({...s,last:r.entry.at,history:r.list});toast('پشتیبان کامل بناگر تأیید شد.');
}
el('bnAutoBackupFolder17').onclick=async()=>{if(!admin())return toast('ورود مدیر لازم است.');if(!root.showDirectoryPicker)return status('این مرورگر انتخاب پوشه دائمی ندارد؛ از ذخیره فایل دستی استفاده کنید.');try{const rootDir=await root.showDirectoryPicker({mode:'readwrite',id:'banagar-auto-backup'});await exclusive(async owner=>{const s=await get();const tag=(await digest(new Blob([key]))).slice(0,12),dir=await rootDir.getDirectoryHandle('BANAGAR-Automatic-Backups-'+tag,{create:true});if(U!==owner)fail('حساب تغییر کرد.');const same=s.dir&&await s.dir.isSameEntry(dir);await put({...s,dir,history:same?s.history:[],last:same?s.last:0});await rolling(owner,true)})}catch(e){if(e.name!=='AbortError')status(e.message)}};
enabled.onchange=()=>{const value=enabled.checked;exclusive(async()=>{const s=await get();await put({...s,enabled:value});display({...s,enabled:value});status(value?'پشتیبان خودکار فعال شد.':'پشتیبان خودکار خاموش شد.')})};
el('bnAutoBackupNow17').onclick=()=>exclusive(owner=>rolling(owner,true));
async function manual(share=false){
 if(!admin())return toast('ورود مدیر لازم است.');if($('bkk')?.checked)return toast('کلیدهای API در بکاپ عادی ذخیره نمی‌شوند.');
 if(!confirm('بکاپ کامل شامل اطلاعات خصوصی سازمان و حساب‌هاست. فایل را فقط در محل امن نگه دارید. ادامه؟'))return;
 const name='BANAGAR-full-'+new Date().toISOString().replace(/[:.]/g,'-')+'.bnbackup';let handle;
 try{if(!share&&root.showSaveFilePicker)handle=await root.showSaveFilePicker({suggestedName:name,types:[{description:'BANAGAR Backup',accept:{'application/octet-stream':['.bnbackup']}}]})}catch(e){if(e.name==='AbortError')return;status(e.message);return}
 return exclusive(async owner=>{const blob=await snapshot(owner);await inspect(blob,true);if(U!==owner)fail('حساب تغییر کرد.');const f=new File([blob],name,{type:'application/octet-stream'});
 if(handle){await writeVerified(handle,blob);status('فایل کامل ذخیره و بازخوانی شد: '+size(blob.size));}
 else{dl(f,name);status('فایل '+size(blob.size)+' آماده و به دانلود ارسال شد؛ محل ذخیره را بررسی کنید.')}
 if(share){prepared={file:f,owner};el('bnAutoBackupShare17').hidden=false;status('فایل کامل برای دانلود و اشتراک آماده است؛ محدودیت سرویس مقصد جداگانه است.')}
 });
}
el('bnAutoBackupShare17').onclick=async()=>{if(!admin()||prepared?.owner!==U)return;const f=prepared.file;try{if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f],title:'بکاپ خصوصی بناگر'});else{dl(f,f.name);status('اشتراک مستقیم این فایل در مرورگر/سرویس مقصد ممکن نیست؛ فایل کامل برای ارسال دستی ذخیره شد.')}}catch(e){if(e.name!=='AbortError'){dl(f,f.name);status('اشتراک مستقیم انجام نشد؛ فایل کامل برای ارسال دستی ذخیره شد.')}}};
bkExport=manual;fullBackup=()=>manual(false);exp=()=>manual(false);bnFullBackup17419=manual;
const importInput=page.querySelector('input[type=file]');if(importInput)importInput.accept='.bnbackup,.banagar,.json,application/json,application/octet-stream';
bkImport=function(file){if(!file)return;if(!/\.bnbackup$/i.test(file.name))return legacyImport(file);return exclusive(async owner=>{
 status('در حال بررسی کامل فایل انتخابی…');const a=await inspect(file,true);validateBackup(a.backup,a.records);const s=await get();if(!s.dir||await s.dir.queryPermission({mode:'readwrite'})!=='granted')fail('برای ذخیره نسخه ایمنی قبل از بازیابی، پوشه پشتیبان را انتخاب کنید.');
 const existing={};for(const store of ['files','imgs'])existing[store]=new Map((await IDB.all(store)).map(x=>[String(x.id),x.blob]));
 for(const e of a.records){const b=existing[e.store].get(String(e.id));if(b&&(b.size!==e.size||(await hashes(b)).some((x,i)=>x!==e.hashes[i])))fail('تداخل شناسه اصل فایل؛ هیچ داده‌ای بازنویسی نشد.')}
 if(!confirm('بازیابی '+a.records.length.toLocaleString('fa-IR')+' اصل فایل؟ ابتدا نسخه ایمنی جداگانه ذخیره می‌شود.'))return;
 const safety=await snapshot(owner);await writeVerified(await s.dir.getFileHandle('BANAGAR-before-restore-'+crypto.randomUUID()+'.bnbackup',{create:true}),safety);
 const before=JSON.stringify(D),users=JSON.stringify(US),logo=L('bn5_logo',null),added=[];let attempted=false;
 try{for(const e of a.records){if(U!==owner)fail('حساب تغییر کرد.');if(existing[e.store].has(String(e.id)))continue;await IDB.put(e.store,{id:e.id,blob:e.blob});added.push(e);const b=(await IDB.all(e.store)).find(x=>x.id===e.id)?.blob;if(!b||b.size!==e.size||(await hashes(b)).some((x,i)=>x!==e.hashes[i]))fail('بازخوانی پیوست بازیابی‌شده ناموفق بود.')}
 if(U!==owner||JSON.stringify(D)!==before)fail('اطلاعات در زمان بازیابی تغییر کرد.');attempted=true;const result=await mergeBackup(a.backup,file.name);if(!result)fail('ادغام لغو شد.');await bnFullAttachmentSnapshot17419();status('اصل فایل‌ها و اطلاعات ادغام شدند؛ بکاپ ایمنی جداگانه محفوظ است.');}
 catch(e){for(const x of added)try{await IDB.del(x.store,x.id)}catch{}if(attempted&&U===owner){Object.keys(D).forEach(k=>delete D[k]);Object.assign(D,JSON.parse(before));US=JSON.parse(users);S('bn3_users',US);S('bn5_logo',logo);normD();sv();render()}throw e}
 })};
async function tick(){if(checking||busy||!admin()||document.hidden||Date.now()-lastAttempt<60000)return;checking=true;try{const s=await get();if(s.enabled!==false&&s.dir&&due(s.last)){lastAttempt=Date.now();await exclusive(owner=>rolling(owner))}}catch(e){status(e.message)}finally{checking=false}}
const prev=go;go=function(id){const r=prev.apply(this,arguments);if(id==='bkp')refresh();tick();return r};
const oldLock=lockUI;lockUI=function(){prepared=null;el('bnAutoBackupShare17').hidden=true;return oldLock.apply(this,arguments)};
document.addEventListener('visibilitychange',tick);setInterval(tick,60000);refresh();setTimeout(tick,1500);
})(typeof window==='object'?window:globalThis);
