/* Banagar private sales catalogue, deterministic merge and follow-up helpers. */
(function(root){
'use strict';
const MIME='application/vnd.banagar.catalog+json', NAME='BANAGAR-SALES26.json', MAX=40*1024*1024, ID=/^[a-zA-Z0-9_-]{1,120}$/, SHA=/^[a-f0-9]{64}$/;
const clean=(x,n=200)=>String(x??'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,n);
const TYPES=Object.freeze(['application/pdf','image/png','image/jpeg','image/webp','application/vnd.banagar.dwg','application/vnd.banagar.dxf']);
const mimeFor=(name,mime)=>/\.dwg$/i.test(name)?'application/vnd.banagar.dwg':/\.dxf$/i.test(name)?'application/vnd.banagar.dxf':mime;
const array=v=>Array.isArray(v)?v:[];
function product(p){if(!p||!ID.test(String(p.id||''))||['__proto__','constructor','prototype'].includes(p.id))throw Error('شناسه محصول معتبر نیست.');const o={id:p.id,n:clean(p.n),c:clean(p.c,120),u:clean(p.u,40),d:clean(p.d,1600),dim:clean(p.dim,160)};for(const k of ['p','s','m','ar']){const n=Number(p[k]);o[k]=Number.isFinite(n)&&n>=0?Math.min(n,1e15):0}if(!o.n)throw Error('نام محصول لازم است.');return o}
function parseManifest(v){
 if(!v||v.schema!=='banagar-sales-catalog-v1'||!ID.test(v.source||'')||!Number.isSafeInteger(v.sequence)||v.sequence<1||!Array.isArray(v.products)||v.products.length>3000||!Array.isArray(v.attachments)||v.attachments.length>1000)throw Error('فهرست فروش معتبر نیست.');
 const seen=new Set(),products=v.products.map(product);for(const p of products){if(seen.has(p.id))throw Error('محصول تکراری');seen.add(p.id)}
 const attachments=v.attachments.map(x=>{if(!x||!SHA.test(x.sha||'')||!ID.test(x.id||'')||!['file','photo'].includes(x.kind)||!TYPES.includes(x.mime)||!Number.isSafeInteger(x.size)||x.size<1||x.size>MAX)throw Error('مشخصات پیوست معتبر نیست.');if(x.kind==='photo'&&!x.mime.startsWith('image/'))throw Error('نوع تصویر معتبر نیست.');if(x.kind==='photo'&&x.pid&&!seen.has(x.pid))throw Error('محصول تصویر در فهرست نیست.');return {id:x.id,sha:x.sha,kind:x.kind,pid:x.pid||'',name:clean(x.name,160)||'مدرک',mime:x.mime,size:x.size,category:['general','catalog','plans','administration','other'].includes(x.category)?x.category:'other',title:clean(x.title,160),code:clean(x.code,80),catalogType:x.mime==='application/pdf'&&x.kind==='file'&&['general','resume','product'].includes(x.catalogType)?x.catalogType:''}});
 if(new Set(attachments.map(x=>x.kind+':'+x.id)).size!==attachments.length)throw Error('پیوست تکراری');
 return{schema:v.schema,source:v.source,sequence:v.sequence,products,attachments}
}
const canon=p=>JSON.stringify(product(p));
function mergeProducts(local,remote,bases={}){
 const rows=array(local).slice(),next=Object.assign(Object.create(null),bases),conflicts=[];let added=0,updated=0;
 for(const p of remote){const i=rows.findIndex(x=>x.id===p.id),key=p.id,now=canon(p);
  if(i<0){rows.push(p);next[key]=now;added++;continue}
  let old;try{old=canon(rows[i])}catch{conflicts.push(p.n);continue}
  if(old===now){next[key]=now;continue}
  if(Object.hasOwn(bases,key)&&bases[key]===old){rows[i]={...rows[i],...p};next[key]=now;updated++}
  else conflicts.push(p.n)
 }
 return{rows,bases:next,conflicts,added,updated}
}
function followupDay(now=new Date()){const d=new Date(now);d.setDate(d.getDate()+2);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function invoiceKey(f){return clean(f?.no,80)+'|'+clean(f?.crm,40)+'|'+clean(f?.iso||f?.date,40)}
function followKey(f,id){return invoiceKey(f)+'|'+clean(id,120)}
function validRecipient(c){return !!c&&ID.test(c.id||'')&&!!clean(c.n)&&/^\+?[0-9۰-۹٠-٩ ()-]{7,24}$/.test(String(c.ph||''))}
function packageKeys(items){if(!Array.isArray(items)||items.length<1||items.length>50)throw Error('۱ تا ۵۰ مورد انتخاب کنید.');return [...new Set(items.map(x=>{if(!/^(?:lib|file26|photo26|product26|quote26):[a-zA-Z0-9_-]{1,120}$/.test(x))throw Error('شناسه بسته معتبر نیست.');return x}))]}
root.BanagarSales26=Object.freeze({MIME,NAME,MAX,ID,SHA,TYPES,mimeFor,clean,product,parseManifest,mergeProducts,followupDay,invoiceKey,followKey,validRecipient,packageKeys});if(typeof module==='object')module.exports=root.BanagarSales26;
})(typeof window==='object'?window:globalThis);
