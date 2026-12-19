'use strict';
// Append-only, single-writer snapshots on a private Windows/SMB share.
// A .json commit marker is written last. No in-place overwrite of prior data.
const fs=require('node:fs/promises'),p=require('node:path'),crypto=require('node:crypto'),core=require('./core.cjs');
const migration=()=>{if(!globalThis.BanagarMigration){try{require('./web/banagar-migration.js')}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;require('../banagar-migration.js')}}return globalThis.BanagarMigration};
const id=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/.test(x);
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const folder=root=>p.join(root,'BANAGAR-HUB','revisions');
function marker(n){return String(n).padStart(12,'0')+'.json'}
function parse(text){
 const raw=JSON.parse(core.backupBytes(text).toString('utf8')),v=migration().parse(text);
 if(raw.ai!==undefined||raw.users.some(u=>u.cred!==undefined))throw Error('کلید API و داده بیومتریک در بانک مشترک مجاز نیست.');
 const have=Object.fromEntries(['files','imgs'].map(k=>[k,new Map(v.records[k].map(x=>[String(x.id),x.blob]))]));
 for(const x of [...(v.data.fl||[]),...(v.data.catPDFs||[])])if(x.id&&!have.files.has(String(x.id)))throw Error('اصل فایل یا کاتالوگ ناقص است.');
 for(const x of v.data.dw||[])if(x.fid&&!have.files.has(String(x.fid)))throw Error('اصل نقشه موجود نیست.');
 for(const x of [...(v.data.gi||[]),...(v.data.catLibPhotos17413||[])])if(x.id&&!have.imgs.has(String(x.id)))throw Error('اصل تصویر موجود نیست.');
 return {raw,v,have};
}
async function validated(text){
 const x=parse(text);
 for(const m of [...(x.v.data.fl||[]),...(x.v.data.catPDFs||[])])if(m.bnCore17419?.approved){
  const b=x.have.files.get(String(m.id));
  if(!b||core.hash(Buffer.from(await b.arrayBuffer()))!==m.bnCore17419.sha256)throw Error('هش سند قطعی تطبیق ندارد.');
 }
 return x.raw;
}
async function ensure(root){const r=await core.inspectRoot(root);if(!r.ok)throw Error(r.message);await fs.mkdir(folder(root),{recursive:true});return folder(root)}
async function history(dir){
 const names=(await fs.readdir(dir)).filter(n=>/^\d{12}\.json$/.test(n)).sort();
 let previous=null;const out=[];
 for(const n of names){
  const x=JSON.parse(await fs.readFile(p.join(dir,n),'utf8'));
  if(!id(x.id)||!digest(x.sha256)||!Number.isSafeInteger(x.seq)||x.seq!==out.length+1||n!==marker(x.seq)||x.parent!==(previous?.id??null)||x.file!==x.id+'.banagar'||!Number.isSafeInteger(x.size)||x.size<=0||x.size>core.MAX)throw Error('تاریخچه بانک ناقص یا آسیب‌دیده است؛ ثبت متوقف شد.');
  out.push(x);previous=x;
 }
 return out;
}
async function read(dir,m){const text=await core.readBackup(p.join(dir,m.file));if(Buffer.byteLength(text)!==m.size||core.hash(Buffer.from(text))!==m.sha256)throw Error('هش نسخه مرجع مطابقت ندارد.');const data=await validated(text);if(data.hub?.revision!==m.id||data.hub?.parent!==m.parent||data.hub?.sequence!==m.seq)throw Error('شناسه نسخه مرجع تطبیق ندارد.');return text}
async function status(root){const dir=await ensure(root),h=await history(dir),head=h.at(-1)||null;if(head)await read(dir,head);return {ok:true,root,head,history:h.slice(-25).reverse()}}
async function latest(root){const dir=await ensure(root),h=await history(dir),head=h.at(-1);if(!head)throw Error('هنوز نسخه مرجع ثبت نشده است.');return {ok:true,head,text:await read(dir,head)}}
async function exclusive(dir,fn){
 const lock=p.join(dir,'write.lock');let f;
 try{f=await fs.open(lock,'wx',0o600)}catch(e){if(e.code==='EEXIST')throw Error('بانک در حال ثبت یا نیازمند بررسی قفل باقی‌مانده است. هیچ فایلی حذف نشد.');throw e}
 try{return await fn()}finally{await f.close();await fs.unlink(lock)}
}
async function atomic(dir,name,bytes){
 const dest=p.join(dir,name),tmp=p.join(dir,'.'+crypto.randomUUID()+'.partial');
 try{const h=await fs.open(tmp,'wx',0o600);try{await h.writeFile(bytes);await h.sync()}finally{await h.close()}
  if(core.hash(await fs.readFile(tmp))!==core.hash(bytes))throw Error('بازخوانی فایل موقت ناموفق.');
  try{await fs.access(dest);throw Error('فایل مقصد از قبل موجود است.')}catch(e){if(e.code!=='ENOENT')throw e}
  await fs.rename(tmp,dest);
  if(core.hash(await fs.readFile(dest))!==core.hash(bytes))throw Error('بازخوانی فایل مقصد ناموفق.');
 }finally{await fs.unlink(tmp).catch(()=>{})}
}
async function publish(root,expected,text){
 if(expected!==null&&!id(expected))throw Error('شناسه مبنا نامعتبر است.');
 const raw=await validated(text);
 const dir=await ensure(root);
 return exclusive(dir,async()=>{
  const hist=await history(dir),head=hist.at(-1)||null,actual=head?.id??null;
  if(actual!==expected)return {ok:false,conflict:true,head,error:'نسخه مرجع تغییر کرده است. ابتدا آخرین نسخه را دریافت و ادغام کنید؛ اطلاعات هیچ دستگاهی پاک نشد.'};
  if(head)await read(dir,head);
  const revision=crypto.randomUUID(),seq=hist.length+1;
  raw.hub={schema:1,revision,parent:actual,sequence:seq};
  const b=core.backupBytes(JSON.stringify(raw)),m={id:revision,parent:actual,seq,at:new Date().toISOString(),file:revision+'.banagar',sha256:core.hash(b),size:b.length};
  await atomic(dir,m.file,b);await read(dir,m);
  await atomic(dir,marker(seq),Buffer.from(JSON.stringify(m)));
  return {ok:true,head:m,root};
 })
}
module.exports={status,latest,publish,validated};
