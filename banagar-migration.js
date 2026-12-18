/* Local-only Banagar v2 backup validation. Never sends the backup over a network. */
(function(root){
"use strict";
const LIMIT=128*1024*1024;
const DATA_KEYS=["t","p","c","f","l"];
const plain=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const fail=m=>{throw new Error(m)};
const banned=new Set(["__proto__","prototype","constructor"]);
function safeTree(v,depth=0){
 if(depth>70)fail("ساختار فایل بیش از حد عمیق است");
 if(v&&typeof v==="object")for(const k of Object.keys(v)){if(banned.has(k))fail("کلید نامعتبر در فایل");safeTree(v[k],depth+1)}
}
function decodeDataURL(s){
 if(typeof s!=="string")fail("فایل پیوست نامعتبر");
 const m=/^data:([^;,\r\n]*);base64,([A-Za-z0-9+/=]+)$/.exec(s);
 if(!m)fail("پیوست باید درون خود بکاپ باشد؛ لینک خارجی پذیرفته نیست");
 if(m[1].length>150)fail("نوع پیوست نامعتبر است");
 let decoded;
 try{decoded=atob(m[2])}catch{fail("پیوست خراب است")}
 const bytes=new Uint8Array(decoded.length);
 for(let i=0;i<decoded.length;i++)bytes[i]=decoded.charCodeAt(i);
 return new Blob([bytes],{type:m[1]||"application/octet-stream"});
}
function parse(text){
 if(typeof text!=="string"||text.length>LIMIT)fail("حجم فایل بیشتر از حد آزمون ۱۲۸ مگابایت است");
 let p;try{p=JSON.parse(text)}catch{fail("فایل پشتیبان JSON معتبر نیست")}
 if(!plain(p)||p.app!=="banagar"||p.v!==2||p.full!==1||!plain(p.data)||!DATA_KEYS.every(k=>Array.isArray(p.data[k])))fail("فقط فایل کامل پشتیبان نسخه ۲ بناگر پذیرفته می‌شود");
 safeTree(p);
 if(!Array.isArray(p.users)||!p.users.length||!p.users.some(u=>u?.role==="admin"))fail("حساب مدیر در بکاپ پیدا نشد");
 const ids=new Set();
 const users=p.users.map(u=>{
  if(!plain(u)||typeof u.u!=="string"||!u.u.trim()||typeof u.h!=="string"||typeof u.salt!=="string"||!u.h||!u.salt||ids.has(u.u))fail("حساب کاربری نامعتبر یا تکراری");
  try{if(atob(u.h).length!==32||atob(u.salt).length!==16)fail("گواه حساب نامعتبر است")}catch{fail("گواه حساب نامعتبر است")}
  ids.add(u.u);
  const c={...u};delete c.cred;return c;
 });
 if(p.idb!==undefined&&!plain(p.idb))fail("ساختار پیوست نامعتبر است");
 const records={files:[],imgs:[],thumbs:[]};
 let bytes=0;
 for(const store of Object.keys(records)){
  const input=p.idb?.[store]??[];
  if(!Array.isArray(input))fail("فهرست پیوست نامعتبر است");
  const seen=new Set();
  for(const x of input){
   if(!plain(x)||!["string","number"].includes(typeof x.id)||String(x.id).length>300||seen.has(String(x.id)))fail("شناسه پیوست نامعتبر یا تکراری");
   seen.add(String(x.id));
   if(store==="thumbs"){
    if(typeof x.th!=="string"||!x.th.startsWith("data:image/"))fail("پیش‌نمایش تصویر نامعتبر است");
    const b=decodeDataURL(x.th);bytes+=b.size;
    records[store].push({...x});
   }else{
    const b=decodeDataURL(x.d);bytes+=b.size;records[store].push({id:x.id,blob:b});
   }
   if(bytes>LIMIT)fail("حجم پیوست‌ها بیش از حد آزمون است");
  }
 }
 if(p.logo){if(typeof p.logo!=="string"||!p.logo.startsWith("data:image/"))fail("لوگوی فایل نامعتبر است");decodeDataURL(p.logo)}
 const d=p.data, count=k=>Array.isArray(d[k])?d[k].length:0;
 const summary={projects:count("p"),tasks:count("t"),openTasks:d.t.filter(x=>x&&!x.x).length,contacts:count("c"),finance:count("f"),products:count("pr"),invoices:count("pf"),users:users.length,documents:records.files.length,images:records.imgs.length,thumbnails:records.thumbs.length,attachmentBytes:bytes,hasAttachments:!!p.idb};
 return {data:d,users,logo:p.logo||null,records,summary,aiOmitted:!!p.ai};
}
root.BanagarMigration=Object.freeze({parse,LIMIT});
})(typeof window==="object"?window:globalThis);
