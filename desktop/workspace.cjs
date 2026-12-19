'use strict';
// Folder backup schema 1: metadata and each attachment independently streamed + checksummed.
const fs=require('node:fs/promises'),p=require('node:path'),c=require('node:crypto'),core=require('./core.cjs'),{hashFile}=require('./lan.cjs');
const HEX=/^[a-f0-9]{64}$/;
function migration(){if(!globalThis.BanagarMigration){try{require('./web/banagar-migration.js')}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;require('../banagar-migration.js')}}return globalThis.BanagarMigration}
function header(text,entries){
 const raw=JSON.parse(core.backupBytes(text).toString('utf8')),v=migration().parse(text);
 if(raw.ai!==undefined||raw.users.some(x=>x.cred!==undefined)||raw.idb.files.length||raw.idb.imgs.length)throw Error('سرآیند پشتیبان نامعتبر است.');
 const sets={files:new Set(),imgs:new Set()};for(const e of entries){if(!Object.hasOwn(sets,e.store)||!['string','number'].includes(typeof e.id)||String(e.id).length>300||sets[e.store].has(String(e.id))||!Number.isSafeInteger(e.size)||e.size<=0||typeof e.mime!=='string'||e.mime.length>120)throw Error('فهرست پیوست نامعتبر است.');sets[e.store].add(String(e.id))}
 for(const x of [...(v.data.fl||[]),...(v.data.catPDFs||[])])if(x.id&&!sets.files.has(String(x.id)))throw Error('اصل فایل یا کاتالوگ ناقص است.');
 for(const x of v.data.dw||[])if(x.fid&&!sets.files.has(String(x.fid)))throw Error('اصل نقشه موجود نیست.');
 for(const x of [...(v.data.gi||[]),...(v.data.catLibPhotos17413||[])])if(x.id&&!sets.imgs.has(String(x.id)))throw Error('اصل تصویر موجود نیست.');
 return raw
}
const fname=i=>'attachment-'+String(i+1).padStart(9,'0')+'.bin';
async function syncWrite(file,b){const h=await fs.open(file,'wx',0o600);try{await h.writeFile(b);await h.sync()}finally{await h.close()}}
class Workspace {
 constructor(){this.w=null;this.r=null}
 async begin(root,text,entries){
  if(this.w)throw Error('پشتیبان قبلی هنوز باز است.');if(!Array.isArray(entries)||entries.length>100000)throw Error('فهرست پیوست بیش از حد مجاز.');
  header(text,entries);const status=await core.inspectRoot(root);if(!status.ok)throw Error(status.message);
  const name='BANAGAR-full-folder-'+new Date().toISOString().replace(/[:.]/g,'-')+'-'+c.randomUUID(),partial=p.join(root,name+'.partial'),final=p.join(root,name);
  await fs.mkdir(partial);await syncWrite(p.join(partial,'data.json'),text);this.w={partial,final,entries:entries.map((e,i)=>({store:e.store,id:e.id,mime:e.mime,size:e.size,file:fname(i)})),headerHash:core.hash(Buffer.from(text)),index:0,fd:null,n:0,hash:null,busy:false};return {ok:true};
 }
 async chunk(data){const w=this.w;if(!w||w.busy||w.index>=w.entries.length)throw Error('ثبت قطعه آماده نیست.');if(typeof data!=='string'||data.length>360000||!/^[A-Za-z0-9+/=]+$/.test(data))throw Error('قطعه نامعتبر.');const b=Buffer.from(data,'base64'),e=w.entries[w.index];if(!b.length||w.n+b.length>e.size)throw Error('قطعه بیش از اندازه فایل است.');w.busy=true;try{if(!w.fd){w.fd=await fs.open(p.join(w.partial,e.file),'wx',0o600);w.hash=c.createHash('sha256');}await w.fd.writeFile(b);w.n+=b.length;w.hash.update(b);return {ok:true}}finally{w.busy=false}}
 async next(){const w=this.w;if(!w||w.busy||!w.fd)throw Error('فایل ناتمام است.');w.busy=true;try{const e=w.entries[w.index];if(w.n!==e.size)throw Error('اندازه اصل پیوست تطبیق ندارد.');await w.fd.sync();await w.fd.close();w.fd=null;e.sha256=w.hash.digest('hex');if(await hashFile(p.join(w.partial,e.file))!==e.sha256)throw Error('بازخوانی پیوست ناموفق.');w.index++;w.n=0;return {ok:true}}finally{w.busy=false}}
 async finish(){const w=this.w;if(!w||w.busy||w.index!==w.entries.length||w.fd)throw Error('پشتیبان کامل نشده است.');w.busy=true;try{if(await hashFile(p.join(w.partial,'data.json'))!==w.headerHash)throw Error('بازخوانی اطلاعات ناموفق.');await syncWrite(p.join(w.partial,'COMPLETE.json'),JSON.stringify({schema:1,dataSha256:w.headerHash,entries:w.entries,at:new Date().toISOString()}));await fs.rename(w.partial,w.final);this.w=null;return {ok:true,path:w.final,count:w.entries.length}}finally{w.busy=false}}
 async cancel(){const w=this.w;if(!w||w.busy)return {ok:false};if(w.fd)await w.fd.close().catch(()=>{});this.w=null;/* Never recursively remove a user folder; partial clearly marked. */return {ok:true}}
 async open(dir){const m=JSON.parse(await fs.readFile(p.join(dir,'COMPLETE.json'),'utf8'));if(m.schema!==1||!HEX.test(m.dataSha256)||!Array.isArray(m.entries)||m.entries.length>100000)throw Error('پشتیبان پوشه‌ای کامل نیست.');const text=await core.readBackup(p.join(dir,'data.json'));if(core.hash(Buffer.from(text))!==m.dataSha256)throw Error('هش داده تطبیق ندارد.');header(text,m.entries);
  for(let i=0;i<m.entries.length;i++){const e=m.entries[i];if(e.file!==fname(i)||!HEX.test(e.sha256))throw Error('نام یا هش پیوست نامعتبر.');const file=p.join(dir,e.file),st=await fs.lstat(file);if(!st.isFile()||st.size!==e.size||await hashFile(file)!==e.sha256)throw Error('اصل پیوست آسیب دیده است.')}
  this.r={dir,entries:m.entries};return {ok:true,text,entries:m.entries}
 }
 async read(i,offset){const e=this.r?.entries[i];if(!e||!Number.isSafeInteger(offset)||offset<0||offset>=e.size)throw Error('درخواست خواندن نامعتبر.');const length=Math.min(196608,e.size-offset),buf=Buffer.alloc(length),f=await fs.open(p.join(this.r.dir,e.file),'r');try{let n=0;while(n<length){const x=await f.read(buf,n,length-n,offset+n);if(!x.bytesRead)throw Error('فایل ناقص است.');n+=x.bytesRead}return {ok:true,data:buf.toString('base64')}}finally{await f.close()}}
 async recheck(i){const e=this.r?.entries[i];if(!e||await hashFile(p.join(this.r.dir,e.file))!==e.sha256)throw Error('فایل هنگام بازیابی تغییر کرد.');return {ok:true}}
}
module.exports={Workspace};
