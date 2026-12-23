'use strict';
const fs=require('node:fs/promises'), path=require('node:path'), crypto=require('node:crypto');
const MAX=128*1024*1024;
const DEFAULT_BACKUP_ROOT='K:\\بک آپ های بناگر و سرور اپ';
function hash(b){return crypto.createHash('sha256').update(b).digest('hex')}
function version(s){return typeof s==='string'&&/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(s)?s.split('.').map(Number):null}
function newer(a,b){const x=version(a),y=version(b);if(!x||!y)return false;for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]>y[i]}return false}
function backupBytes(s){
  if(typeof s!=='string')throw Error('فایل پشتیبان نامعتبر است.');
  const b=Buffer.from(s,'utf8');
  if(b.length>MAX)throw Error('حد مجاز انتقال این نسخه ۱۲۸ مگابایت است.');
  const p=JSON.parse(s);
  if(p?.app!=='banagar'||p.v!==2||p.full!==1||!p.data||!Array.isArray(p.users)||!p.users.some(u=>u?.role==='admin')||!p.idb||!['files','imgs','thumbs'].every(k=>Array.isArray(p.idb[k])))throw Error('فقط پشتیبان کامل دارای حساب مدیر و پیوست‌ها مجاز است.');
  return b;
}
async function inspectRoot(root){
  try{
    const stat=await fs.stat(root);if(!stat.isDirectory())throw Error('not dir');
    await fs.access(root);
    const probe=path.join(root,'.banagar-probe-'+crypto.randomUUID());
    await fs.writeFile(probe,'BANAGAR',{flag:'wx'});
    try{if(await fs.readFile(probe,'utf8')!=='BANAGAR')throw Error('readback')}finally{await fs.unlink(probe)}
    return {ok:true,root};
  }catch{return {ok:false,root,message:'پوشه در دسترس خواندن و نوشتن نیست؛ اتصال درایو و مجوزها را بررسی کنید.'}}
}
async function writeBackup(root,s){
  const b=backupBytes(s);
  // A new name for every backup; never replace a prior snapshot.
  const name='Banagar-full-'+new Date().toISOString().replace(/[:.]/g,'-')+'-'+crypto.randomUUID()+'.banagar';
  const file=path.join(root,name),temp=file+'.partial';
  const digest=hash(b);
  let committed=false;
  try{
    const f=await fs.open(temp,'wx',0o600);
    try{await f.writeFile(b);await f.sync()}finally{await f.close()}
    if(hash(await fs.readFile(temp))!==digest)throw Error('هش فایل پشتیبان مطابقت ندارد.');
    // Unique UUID and exclusive destination check prevent normal overwrites.
    try{await fs.access(file);throw Error('فایل مقصد وجود دارد.')}catch(e){if(e.code!=='ENOENT')throw e}
    await fs.rename(temp,file);
    if(hash(await fs.readFile(file))!==digest)throw Error('بازخوانی نهایی فایل تطبیق ندارد.');
    committed=true;
    return {ok:true,name,file,sha256:digest,size:b.length};
  }finally{if(!committed){await fs.unlink(temp).catch(()=>{})}}
}
async function readBackup(file){
  const h=await fs.open(file,'r');
  try{const st=await h.stat();if(!st.isFile()||st.size>MAX)throw Error('فایل نامعتبر یا بیش از ۱۲۸ مگابایت.');
    const b=Buffer.alloc(st.size);let at=0;while(at<b.length){const r=await h.read(b,at,b.length-at,at);if(!r.bytesRead)throw Error('فایل ناقص است.');at+=r.bytesRead}
    if((await h.stat()).size!==st.size)throw Error('فایل در حال تغییر است.');
    const s=new TextDecoder('utf-8',{fatal:true}).decode(b);backupBytes(s);return s;
  }finally{await h.close()}
}
function releaseCandidate(r,current,allowTest=false){
  if(!r||r.draft)return null;
  const tagName=String(r.tag_name||'');
  const isTest=!!r.prerelease&&/^banagar-windows-test-v\d+\.\d+\.\d+$/.test(tagName);
  if(r.prerelease&&!(allowTest===true&&isTest))return null;
  const v=tagName.replace(/^(?:banagar-windows-test-v|banagar-android-v|v)/,'');
  if(!newer(v,current))return null;
  const a=(r.assets||[]).find(x=>x.name==='Banagar-Windows-'+v+'-Setup.exe'&&/^sha256:[a-f0-9]{64}$/i.test(x.digest||''));
  if(!a)return null;
  const tag=encodeURIComponent(r.tag_name);
  const expected='https://github.com/spbconex-sketch/banagar_app3/releases/download/'+tag+'/'+encodeURIComponent(a.name);
  if(a.browser_download_url!==expected||!Number.isSafeInteger(a.size)||a.size<=0||a.size>1024*1024*1024)return null;
  return {version:v,name:a.name,url:expected,sha256:a.digest.slice(7).toLowerCase(),size:a.size,test:isTest};
}
function pickRelease(releases,current,allowTest=false){
 if(!Array.isArray(releases))return null;
 return releases.reduce((best,r)=>{const a=releaseCandidate(r,current,allowTest);return a&&(!best||newer(a.version,best.version)||(a.version===best.version&&best.test&&!a.test))?a:best},null);
}
module.exports={MAX,DEFAULT_BACKUP_ROOT,hash,version,newer,backupBytes,inspectRoot,writeBackup,readBackup,releaseCandidate,pickRelease};
