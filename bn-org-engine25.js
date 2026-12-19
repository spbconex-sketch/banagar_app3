/* BANAGAR local organization knowledge engine. No network, evaluation or auto-execution. */
(function(root){
'use strict';
const MAX_BYTES=40*1024*1024,MAX_PAGES=100,MAX_TEXT=24000,MAX_TOTAL=320000,MAX_RECORDS=120;
const arr=v=>Array.isArray(v)?v:[];
const clean=(v,n=240)=>String(v??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').trim().slice(0,n);
const norm=v=>clean(v,MAX_TEXT).normalize('NFKC').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\u200d]/g,' ').replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).toLowerCase().replace(/\s+/g,' ');
const tokens=v=>[...new Set(norm(v).match(/[\p{L}\p{N}]+/gu)||[])].filter(x=>x.length>1&&!['از','به','در','با','را','که','این','یک','برای','چه','است','شود','کن','من','هم','های','شده','هست'].includes(x)).slice(0,20);
function classify(v){
 const t=norm(v);let tags=[];
 const rules=[['sales',/فروش|پیش[ -]?فاکتور|استعلام|مشتری|crm|quote|invoice|customer/],['engineering',/مهندسی|نقشه|محاسبات|سازه|ابعاد|متراژ|technical|drawing/],['production',/تولید|کنترل کیفیت|انبار|مصالح|تامین|تأمین|production|quality/],['finance',/مالی|تسویه|پرداخت|مطالبات|بودجه|financial|payment/],['project',/پروژه|تحویل|حمل|نصب|زمان بندی|project|delivery/],['organization',/نظام نامه|نظامنامه|دستورالعمل|مسئول|واحد|فرایند|آیین نامه|سازمان|policy|procedure/]];
 for(const [id,re] of rules)if(re.test(t))tags.push(id);return tags
}
function routeFor(v,unit=''){
 const t=norm(v),u=norm(unit);
 if(/بکاپ|پشتیبان|امنیت/.test(t))return {id:'bkp',label:'پشتیبان‌گیری و انتقال',tab:null};
 if(/crm|ثبت.*مشتری|مشخصات مشتری|آخرین ارتباط|تماس.*مشتری/.test(t))return {id:'contacts',label:'CRM / مخاطبین',tab:null};
 if(/پیگیری|معوق|اقدام/.test(t)&&!/پیش فاکتور.*صدور|ثبت.*تراکنش/.test(t))return {id:'tasks',label:'اقدامات و پیگیری',tab:null};
 if(/نقشه|تایید فنی|تأیید فنی|طراحی|محاسبات|مهندسی/.test(t))return {id:'sales',label:'فروش / نقشه‌ها',tab:'dw'};
 if(/محصول|متریال|موجودی|تامین|تأمین|خرید/.test(t))return {id:'sales',label:'فروش / محصولات و تأمین',tab:/تامین|تأمین|خرید|موجودی/.test(t)?'sc':'pr'};
 if(/پیش[ -]?فاکتور|استعلام|فروش/.test(t))return {id:'sales',label:'فروش / فرم پیش‌فاکتور',tab:'pf'};
 if(/قرارداد/.test(t))return {id:'contracts',label:'قراردادها',tab:null};
 if(/تراکنش|تراز|تسویه|پرداخت|درآمد|هزینه|مطالبات/.test(t) )return {id:'fin',label:'مالی',tab:null};
 if(/تولید|کنترل کیفیت|بارگیری|حمل|تحویل|سفارش/.test(t) )return {id:'otd12',label:'مسیر سفارش تا تحویل',tab:null};
 if(/پروژه|پیشرفت|زمان بندی/.test(t) )return {id:'pmd',label:'کنترل و پایش پروژه',tab:null};
 
 if(/نامه|مکاتب/.test(t))return {id:'letters',label:'نامه‌ها',tab:null};
 if(/سند|بایگانی|pdf|کاتالوگ/.test(t))return {id:'vault',label:'اسناد و کتابخانه',tab:null};
 if(u==='fin')return {id:'fin',label:'مالی',tab:null};if(u==='prod')return {id:'otd12',label:'مسیر سفارش تا تحویل',tab:null};if(u==='pm')return {id:'pmd',label:'کنترل و پایش پروژه',tab:null};if(u==='eng')return {id:'sales',label:'فروش / نقشه‌ها',tab:'dw'};if(u==='sales')return {id:'sales',label:'فروش / فرم پیش‌فاکتور',tab:'pf'};return {id:'org',label:'ساختار سازمانی',tab:null}
}
function normalizeReference(raw){
 if(!raw||raw.schema!=='banagar-org-reference-v1')throw Error('بسته مرجع سازمانی معتبر نیست.');
 if(!Array.isArray(raw.units)||!Array.isArray(raw.procedures)||raw.units.length>60||raw.procedures.length>200)throw Error('فهرست مرجع معتبر نیست.');
 const used=new Set();
 const unique=(v,p)=>{const id=clean(v,100);if(!id||used.has(p+id))throw Error('شناسه خالی یا تکراری در مرجع');used.add(p+id);return id};
 const units=raw.units.map(u=>({id:unique(u.id,'u'),name:clean(u.name),duties:arr(u.duties).slice(0,60).map(x=>clean(x,700)).filter(Boolean)}));
 const procedures=raw.procedures.map(s=>({id:unique(s.id,'s'),code:clean(s.code,100),title:clean(s.title),unit:clean(s.unit,100),steps:arr(s.steps).slice(0,100).map(x=>clean(x,700)).filter(Boolean)}));
 return {schema:raw.schema,source:clean(raw.source,150),sourceDate:clean(raw.sourceDate,30),units,procedures,stages:arr(raw.stages).slice(0,100).map(s=>clean(s,200)).filter(Boolean),
   documentCatalog:arr(raw.documentCatalog).slice(0,200).map(d=>({name:clean(d.name),category:clean(d.category),mime:clean(d.mime,100),bytes:Number.isSafeInteger(d.bytes)&&d.bytes>=0?d.bytes:0})),
   note:'مرجع تاریخی مستقل؛ اصل فایل‌ها داخل این بسته نیست و هیچ داده عملیاتی را بازنویسی نمی‌کند.'}
}
function procedureRows(data,ref){
 const live=arr(data?.sop).map(s=>({id:'live:'+clean(s.id,100),code:clean(s.no,100),title:clean(s.t),unit:clean(s.u,100),steps:arr(s.steps).map(x=>clean(x,700)).filter(Boolean),source:'دستورالعمل جاری برنامه'}));
 const old=arr(ref?.procedures).map(s=>({id:'ref:'+s.id,code:s.code,title:s.title,unit:s.unit,steps:s.steps,source:'مرجع تاریخی '+(ref.sourceDate||'')}));
 return [...live,...old.filter(s=>!live.some(x=>x.code===s.code&&norm(x.title)===norm(s.title)&&JSON.stringify(x.steps.map(norm))===JSON.stringify(s.steps.map(norm))))].filter(s=>s.title&&s.steps.length)
}
function unitRows(data,ref){
 const live=arr(data?.org?.units).map(u=>({id:clean(u.id,100),name:clean(u.n),duties:arr(u.d).map(x=>clean(x,700)).filter(Boolean),head:clean(u.head,100),source:'چارت جاری'}));
 const historical=arr(ref?.units).filter(u=>!live.some(x=>x.id===u.id)).map(u=>({...u,head:'',source:'مرجع تاریخی'}));
 return [...live,...historical].filter(u=>u.id&&u.name)
}
function search(query,records,max=12){
 const q=tokens(query);if(!q.length)return [];
 return arr(records).map(r=>{const title=norm(r.title),body=norm(r.text),points=q.reduce((n,w)=>n+(title.includes(w)?5:0)+(body.includes(w)?2:0),0);let ix=body.length;for(const w of q){const i=body.indexOf(w);if(i>=0)ix=Math.min(ix,i)};return {...r,points,excerpt:clean(String(r.text||'').slice(Math.max(0,ix-50),Math.max(0,ix-50)+380),380)}}).filter(x=>x.points>0).sort((a,b)=>b.points-a.points).slice(0,max)
}
async function pdfText(pdfjs,bytes,{active=()=>true,maxPages=MAX_PAGES,maxText=MAX_TEXT}={}){
 const task=pdfjs.getDocument({data:bytes,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,useWorkerFetch:false,useWasm:false,isOffscreenCanvasSupported:false,isImageDecoderSupported:false,stopAtErrors:true,disableAutoFetch:true,disableStream:true,disableRange:true});
 let timeout;
 try{
  const result=async()=>{const doc=await task.promise;let pages=[],total=0,truncated=doc.numPages>maxPages;
   for(let p=1;p<=Math.min(doc.numPages,maxPages);p++){
    if(!active())throw Error('جلسه تغییر کرد یا بررسی لغو شد.');
    const page=await doc.getPage(p),t=await page.getTextContent(),raw=t.items.map(x=>typeof x.str==='string'?x.str+(x.hasEOL?'\n':' '):'').join('').trim();
    if(raw){if(total>=maxText){truncated=true;break}const text=clean(raw,maxText-total);if(raw.length>text.length)truncated=true;total+=text.length;if(text)pages.push({page:p,text})}
    page.cleanup();
   }
   return {pages,pageCount:doc.numPages,truncated,status:pages.length?'extracted':'needs-text',method:'PDF.js'};
  };
  return await Promise.race([result(),new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('زمان بررسی PDF به پایان رسید. فایل را به چند قسمت تقسیم کنید.')),45000)})]);
 }finally{clearTimeout(timeout);await task.destroy().catch(()=>{})}
}
function keepRecords(old,record){
 const items=arr(old);const prior=items.find(r=>r.store===record.store&&r.fileId===record.fileId);
 if(prior?.sha===record.sha&&prior.status==='reviewed'&&['extracted','needs-text','unsupported'].includes(record.status))return items;
 const next=[record,...items.filter(r=>r.store!==record.store||r.fileId!==record.fileId)];
 const textSize=next.reduce((n,r)=>n+arr(r.pages).reduce((a,p)=>a+clean(p.text,MAX_TEXT).length,0),0);
 if(next.length>MAX_RECORDS||textSize>MAX_TOTAL)throw Error('ظرفیت نمایه محلی پر است؛ ابتدا یک نمایه را خارج کنید. اصل مدارک محفوظ است.');
 return next
}
function approvedTask(input,existing){
 const draftId=clean(input?.draftId,100),title=clean(input?.title,240),assignee=clean(input?.assignee,100),due=clean(input?.due,10);
 if(!draftId||!title||!assignee||!/^\d{4}-\d{2}-\d{2}$/.test(due)||!Number.isFinite(Date.parse(due+'T12:00:00')))throw Error('عنوان، مسئول و تاریخ معتبر لازم است.');
 if(arr(existing).some(t=>t.bnOrg25?.draftId===draftId))throw Error('این پیش‌نویس قبلاً به اقدام تبدیل شده است.');
 return {draftId,title,assignee,due}
}
/* Store-only ZIP, UTF-8 filenames, CRC32; source bytes are unchanged. */
const zipCrcTable=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function zipCRC(bytes){let crc=0xffffffff;for(const b of bytes)crc=zipCrcTable[(crc^b)&255]^(crc>>>8);return (crc^0xffffffff)>>>0}
async function zipOriginals(files,{active=()=>true}={}){
 if(!Array.isArray(files)||files.length<1||files.length>10||files.some(f=>!(f.blob instanceof Blob)||f.blob.size<1)||files.reduce((n,f)=>n+f.blob.size,0)>80*1024*1024)throw Error('۱ تا ۱۰ اصل فایل و مجموع حداکثر ۸۰ مگابایت انتخاب کنید.');
 const entries=[],central=[],used=new Set(),enc=new TextEncoder();let offset=0,cs=0;
 const h=(size)=>{const a=new Uint8Array(size),v=new DataView(a.buffer);return [a,v]};
 for(const f of files){
  if(!active())throw Error('جلسه تغییر کرد.');
  let name=clean(f.name,160).replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g,'_').replace(/^\.+/,'').trim()||'file.bin',base=name,k=1;
  while(used.has(name.toLowerCase())){const dot=base.lastIndexOf('.');name=dot>0?base.slice(0,dot)+' ('+(++k)+')'+base.slice(dot):base+' ('+(++k)+')'}used.add(name.toLowerCase());
  const n=enc.encode(name),bytes=new Uint8Array(await f.blob.arrayBuffer());if(!active())throw Error('جلسه تغییر کرد.');
  const crc=zipCRC(bytes),size=bytes.length,[a,v]=h(30);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,33,true);v.setUint32(14,crc,true);v.setUint32(18,size,true);v.setUint32(22,size,true);v.setUint16(26,n.length,true);
  const [b,w]=h(46);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint16(14,33,true);w.setUint32(16,crc,true);w.setUint32(20,size,true);w.setUint32(24,size,true);w.setUint16(28,n.length,true);w.setUint32(42,offset,true);
  entries.push(a,n,bytes);central.push(b,n);offset+=a.length+n.length+size;cs+=b.length+n.length;
 }
 const [end,v]=h(22);v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,cs,true);v.setUint32(16,offset,true);
 return new Blob([...entries,...central,end],{type:'application/zip'});
}
const engine={MAX_BYTES,MAX_PAGES,MAX_TEXT,MAX_TOTAL,MAX_RECORDS,clean,norm,classify,routeFor,normalizeReference,procedureRows,unitRows,search,pdfText,keepRecords,approvedTask,zipOriginals};root.BanagarOrgEngine25=Object.freeze(engine);if(typeof module==='object')module.exports=engine;
})(typeof window==='object'?window:globalThis);
