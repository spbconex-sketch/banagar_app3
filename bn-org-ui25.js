/* Local organization workbench. Data is kept in the current Banagar workspace/backups. */
(function(){
'use strict';
const E=window.BanagarOrgEngine25;if(!E)return;
const route='orgIntel25',key='bnOrgKnowledge25';
const admin=()=>!!U&&U.role==='admin';
const oldCan=can;can=function(id){if(id===route)return admin()&&oldCan('vault')&&oldCan('org');return oldCan(id)};
const allowed=()=>admin()&&can(route);
reg12(route,'puzzle','مرکز دانش و مهندسی سازمان','بررسی مدارک، نقش‌ها، مسیر فروش و اقدامات تأییدشده','or','sys',null);
SIMPLE9.add(route);
const root=$(route),doc=document,el=(tag,txt,cls)=>{const a=doc.createElement(tag);if(txt!=null)a.textContent=txt;if(cls)a.className=cls;return a};
const css=el('style');css.textContent=`
#orgIntel25{color:var(--tx)}
#orgIntel25 .oi-head{padding:18px;border-radius:20px;background:linear-gradient(130deg,#14263d,#0c1726 65%,#302419);border:1px solid #6b543c;color:#fff}
#orgIntel25 .oi-head h2{color:#ffb46b!important;margin:0 0 8px;font-size:23px}
#orgIntel25 .oi-sub{color:#c1cada;font-size:12px;line-height:1.75}
#orgIntel25 .oi-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}
#orgIntel25 .oi-stat{padding:12px;background:#1a2a3d;border:1px solid #45566d;border-radius:12px;color:#fff}
#orgIntel25 .oi-stat strong{display:block;color:#ffb46b;font-size:23px;font-weight:850}
#orgIntel25 .oi-stat small{color:#bfcee1;font-size:12px}
#orgIntel25 .oi-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:12px 0}
#orgIntel25 .oi-tabs button{min-height:44px;background:var(--cd);color:var(--tx);border:1px solid var(--ln);font-size:13px;font-weight:800}
#orgIntel25 .oi-tabs button[aria-selected="true"]{background:#ffb06a;color:#142235;border-color:#ffc88f}
#orgIntel25 .oi-panel{border:1px solid var(--ln);border-radius:15px;background:var(--cd);padding:13px;margin:10px 0;min-width:0}
#orgIntel25 h3{margin:0 0 10px;font-weight:850;color:var(--tx)}
#orgIntel25 .oi-panel p,#orgIntel25 .oi-panel li{line-height:1.75;font-size:13px;overflow-wrap:anywhere}
#orgIntel25 .oi-actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:8px}
#orgIntel25 .oi-actions button{min-height:44px;font-size:12px;flex:0 1 auto}
#orgIntel25 .oi-row{padding:12px 0;border-bottom:1px solid var(--ln);overflow-wrap:anywhere}
#orgIntel25 .oi-row:last-child{border-bottom:0}
#orgIntel25 .oi-source{display:block;color:var(--mu);font-size:11px;line-height:1.7;margin-top:5px;font-weight:650}
#orgIntel25 .oi-badge{display:inline-block;background:#233b56;border:1px solid #59738c;color:#dfeaff;border-radius:7px;padding:2px 6px;font-size:11px;font-weight:800;margin:3px 0}
#orgIntel25 .oi-badge[data-state="reviewed"]{color:#ffbd79;border-color:#e6a46a}
#orgIntel25 .oi-badge[data-state="missing"],#orgIntel25 .oi-badge[data-state="error"]{color:#ffcb98;border-color:#e69c56}
#orgIntel25 .oi-flow{display:grid;gap:0;counter-reset:none}
#orgIntel25 .oi-step{display:grid;grid-template-columns:33px minmax(0,1fr);gap:10px;padding:10px 0;position:relative}
#orgIntel25 .oi-step:not(:last-child):after{content:"";position:absolute;right:15px;top:43px;bottom:-10px;width:2px;background:#e69a5260}
#orgIntel25 .oi-number{display:grid;place-items:center;align-self:start;z-index:1;width:32px;height:32px;background:#172b44;color:#ffc17e;border:1px solid #ee9d55;border-radius:50%;font-weight:850}
#orgIntel25 .oi-stepbody{min-width:0;border-bottom:1px solid var(--ln);padding-bottom:10px}
#orgIntel25 textarea,#orgIntel25 input,#orgIntel25 select{width:100%;margin:5px 0;font-size:14px}
#orgIntel25 .oi-excerpt{white-space:pre-wrap;overflow-wrap:anywhere;max-height:250px;overflow:auto;background:var(--cd2);padding:9px;border-radius:8px;font-size:12px;line-height:1.7}
#orgIntel25 .oi-status{padding:9px;background:var(--cd2);border-inline-start:1px solid #f4a35c;border-radius:8px;margin:8px 0;font-size:13px;line-height:1.7}
#orgIntel25 .oi-select{display:flex;align-items:flex-start;gap:7px;margin:0;color:var(--tx)}
#orgIntel25 .oi-select input{width:auto;min-width:18px;height:18px;margin:3px 0}
#orgIntel25 .oi-document{border:1px solid var(--ln);border-radius:16px;padding:12px;margin:10px 0;background:var(--cd2);min-width:0}
#orgIntel25 .oi-document:last-child{border-bottom:1px solid var(--ln)}
#orgIntel25 .oi-document-head{display:grid;grid-template-columns:78px minmax(0,1fr);align-items:start;gap:12px}
#orgIntel25 .oi-document-info{min-width:0}
#orgIntel25 .oi-document-info .oi-select{min-height:44px;align-items:center;font-size:13px;font-weight:800;overflow-wrap:anywhere;word-break:normal}
#orgIntel25 .oi-document-info .oi-select b{min-width:0;unicode-bidi:plaintext}
#orgIntel25 .oi-thumb{width:78px;min-height:98px;aspect-ratio:4/5;margin:0;padding:4px;box-sizing:border-box;display:grid;place-items:center;overflow:hidden;border:1px solid #667d984f;border-radius:11px;background:linear-gradient(145deg,#334864,#132235);color:#e6edf7}
#orgIntel25 .oi-thumb canvas{display:block;width:100%;height:auto;max-height:90px;object-fit:contain;border-radius:4px}
#orgIntel25 .oi-thumb-label{font-size:10px;font-weight:800;line-height:1.55;text-align:center;overflow-wrap:anywhere}
#orgIntel25 .oi-doc-meta{font-size:11px;line-height:1.65;color:var(--mu);display:block;overflow-wrap:anywhere;margin-top:3px}
#orgIntel25 .oi-doc-snippet{margin:5px 0 0;font-size:12px!important;line-height:1.65;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;color:var(--tx)}
#orgIntel25 .oi-document .oi-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
#orgIntel25 .oi-document .oi-actions button{width:100%;min-width:0;line-height:1.4;padding:8px 5px}
@media (min-width:650px){#orgIntel25 .oi-document-head{grid-template-columns:96px minmax(0,1fr)}#orgIntel25 .oi-thumb{width:96px;min-height:118px}#orgIntel25 .oi-thumb canvas{max-height:110px}#orgIntel25 .oi-document .oi-actions{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(min-width:650px){#orgIntel25 .oi-metrics{grid-template-columns:repeat(4,minmax(0,1fr))}#orgIntel25 .oi-tabs{grid-template-columns:repeat(5,minmax(0,1fr))}}
`;doc.head.append(css);
const head=el('div',null,'oi-head');head.append(el('h2','مرکز هوشمند سازمان بناگر'),el('p','دانشِ مستند، مسیر فروش، نقش سازمانی و اقدام قابل پیگیری. هیچ دستور داخل سند خودکار اجرا نمی‌شود.','oi-sub'));
const metrics=el('div',null,'oi-metrics'),tabs=el('div',null,'oi-tabs'),status=el('p','','oi-status'),body=el('div');status.setAttribute('role','status');status.setAttribute('aria-live','polite');root.append(head,metrics,tabs,status,body);
const session=()=>({user:U,workspace:WS12,epoch:epoch}),same=s=>allowed()&&s.user===U&&s.workspace===WS12&&s.epoch===epoch;
let previewDialog=null;let docQuery='',docMax=60;let epoch=0,tab='sales',busy=false,selected=new Set(),activeDraft=null,currentDoc=null,pdfModule=null,owner=null,ws=null;
const buttons={};
const state=()=>{const v=D[key];return v&&typeof v==='object'&&!Array.isArray(v)?{records:Array.isArray(v.records)?v.records:[],reference:v.reference||null,drafts:Array.isArray(v.drafts)?v.drafts:[]}:{records:[],reference:null,drafts:[]}};
function save(v){if(!allowed())throw Error('ورود مدیر لازم است.');const before=D[key];D[key]=v;try{sv()}catch(e){if(before===undefined)delete D[key];else D[key]=before;throw Error('ظرفیت ذخیره‌سازی کافی نیست؛ داده‌های قبلی بدون تغییر باقی ماندند.')}return v}
function say(t){status.textContent=t}
function button(t,fn,secondary=false){const b=el('button',t,secondary?'s':'');b.type='button';b.onclick=async()=>{if(!allowed()||b.disabled)return;b.disabled=true;try{await fn()}catch(e){say(E.clean(e.message||'عملیات انجام نشد.',400));toast(E.clean(e.message||'عملیات انجام نشد.',200))}finally{b.disabled=false}};return b}
const act=(...b)=>{const d=el('div',null,'oi-actions');d.append(...b);return d};
const panel=(title)=>{const p=el('div',null,'oi-panel');p.append(el('h3',title));return p};
function badge(t,status=''){const b=el('span',t,'oi-badge');b.dataset.state=status;return b}
function goTo(r){if(!r?.id||!can(r.id)||!$(r.id))throw Error('مسیر در دسترس این حساب نیست.');go(r.id);if(r.id==='sales'&&r.tab)stab(r.tab);if(r.id==='adm'&&r.tab)admTab(r.tab)}
function routeButton(r,label){return button(label||'باز کردن '+r.label,()=>goTo(r),true)}
function documents(){
 if(!allowed())return[];
 const xs=bnCoreList17419().filter(bnCoreAllowed17419).map(x=>({store:'files',id:String(x.id),name:x.name,mime:x.mime,category:x.category,pin:x.m.bnCore17419?.approved===true,pinHash:x.m.bnCore17419?.sha256||''}));
 const known=new Set(xs.map(x=>x.store+':'+x.id));
 for(const x of [...(D.gi||[]),...(D.catLibPhotos17413||[])]){if(typeof x.id!=='string'||!/^[a-zA-Z0-9_-]{1,120}$/.test(x.id)||known.has('imgs:'+x.id))continue;known.add('imgs:'+x.id);const product=(D.pr||[]).find(p=>x.pid&&p.id===x.pid);const displayName=E.clean(x.fileName||x.n||x.name||'تصویر کتابخانه')||'تصویر کتابخانه';xs.push({store:'imgs',id:String(x.id),name:displayName,mime:'image/*',category:'تصاویر',pin:false,pinHash:'',product:product?{name:E.clean(product.n,100),dimension:E.clean(product.dim,100),area:Number(product.ar),description:E.clean(product.d,180)}:null,unlabelled:!x.fileName&&!x.n&&!x.name})}
 return xs
}
const docKey=x=>x.store+':'+x.id;
function getDoc(store,id){return documents().find(x=>x.store===store&&x.id===String(id))}
async function origin(x,s){const blob=x.store==='files'?await fileGet(x.id):(await IDB.get('imgs',x.id))?.blob;if(!same(s))throw Error('جلسه تغییر کرد.');return blob}
async function pdfApi(){if(!pdfModule){pdfModule=import('./bn-pdf25.js').then(p=>{p.GlobalWorkerOptions.workerSrc=new URL('./bn-pdf-worker25.js',location.href).href;return p}).catch(e=>{pdfModule=null;throw Error('جزء PDF محلی بارگذاری نشد؛ بسته کامل نسخه را بررسی کنید.')})}return pdfModule}
/* Ephemeral, lazy previews. Render only original local bytes in the authorized workspace;
   only short-lived raster object URLs, no OCR, network, persistent derived data or changes to approval. */
let previewBatch=null;
function clearDocumentPreviews(){
 const b=previewBatch;previewBatch=null;if(!b)return;b.active=false;b.observer?.disconnect();b.queue.length=0;b.jobs.clear();for(const cancel of [...b.cancel])try{cancel()}catch{}
}
function startDocumentPreviews(){
 clearDocumentPreviews();const b={active:true,session:session(),queue:[],jobs:new Map(),cancel:new Set(),running:0,observer:null};previewBatch=b;
 if(typeof IntersectionObserver==='function')b.observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;b.observer.unobserve(entry.target);const job=b.jobs.get(entry.target);b.jobs.delete(entry.target);if(job)b.queue.push(job)}runDocumentPreviews(b)},{rootMargin:'140px 0px'});
 return b
}
const previewValid=(b,job)=>b.active&&previewBatch===b&&same(b.session)&&root.classList.contains('on')&&job.thumb.isConnected;
function enqueueDocumentPreview(b,job){
 if(b.observer){b.jobs.set(job.thumb,job);b.observer.observe(job.thumb)}else if(b.queue.length<12){b.queue.push(job);setTimeout(()=>runDocumentPreviews(b),0)}
 else job.label.textContent='جزئیات فایل را باز کنید';
}
function runDocumentPreviews(b){
 if(!b.active||b!==previewBatch)return;
 while(b.running<1&&b.queue.length){const job=b.queue.shift();if(!previewValid(b,job))continue;b.running++;buildDocumentPreview(b,job).catch(()=>{if(previewValid(b,job))job.label.textContent='پیش‌نمایش موجود نیست'}).finally(()=>{b.running--;runDocumentPreviews(b)})}
}
const previewBytes=n=>n<1024?fa(n)+' بایت':n<1024*1024?fa((n/1024).toFixed(1))+' کیلوبایت':fa((n/(1024*1024)).toFixed(1))+' مگابایت';
function docMagic(bytes){
 if(new TextDecoder().decode(bytes).includes('%PDF-'))return 'pdf';
 if(bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71&&bytes[4]===13&&bytes[5]===10&&bytes[6]===26&&bytes[7]===10)return 'image/png';
 if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return 'image/jpeg';
 if(bytes[0]===71&&bytes[1]===73&&bytes[2]===70&&bytes[3]===56&&(bytes[4]===55||bytes[4]===57)&&bytes[5]===97)return 'image/gif';
 if(bytes[0]===82&&bytes[1]===73&&bytes[2]===70&&bytes[3]===70&&bytes[8]===87&&bytes[9]===69&&bytes[10]===66&&bytes[11]===80)return 'image/webp';
 return ''
}
function thumbnailCanvas(w,h){if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)throw Error('اندازه نامعتبر');const scale=Math.min(1,180/w,220/h),canvas=el('canvas');canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));canvas.setAttribute('role','img');return canvas}
async function boundedPreview(b,fn,ms=12000){
 let timer,cancel;try{return await Promise.race([Promise.resolve().then(fn),new Promise((_,reject)=>{cancel=()=>reject(Error('پیش‌نمایش متوقف شد'));b.cancel.add(cancel);timer=setTimeout(cancel,ms)})])}finally{clearTimeout(timer);if(cancel)b.cancel.delete(cancel)}
}
async function buildDocumentPreview(b,job){
 const active=()=>previewValid(b,job),{x,thumb,label,meta,snippet}=job;
 if(!active())return;const current=getDoc(x.store,x.id);if(!current)return;
 const source=await origin(current,b.session);if(!active())return;
 if(!source?.size){label.textContent='اصل فایل موجود نیست';meta.textContent='';return}
 const sizeText=previewBytes(source.size);meta.textContent=sizeText;
 if(source.size>E.MAX_BYTES){label.textContent='فایل بزرگ';return}
 // Verify fixed approved documents before displaying their bytes or any metadata derived from them.
 if(current.pinHash&&(await bnCoreHash17419(source))!==current.pinHash){if(active()){label.textContent='عدم تطابق اصل';meta.textContent='پیش‌نمایش مدرک قطعی متوقف شد'}return}
 if(!active())return;
 const bytes=new Uint8Array(await source.slice(0,1024).arrayBuffer());if(!active())return;
 const kind=docMagic(bytes);let canvas=null,details='',excerpt='';
 if(kind==='pdf'){
  const pdf=await pdfApi();if(!active())return;
  const input=new Uint8Array(await source.arrayBuffer());if(!active())return;
  const task=pdf.getDocument({data:input,disableFontFace:false,useSystemFonts:true,isEvalSupported:false,useWorkerFetch:false,useWasm:false,isOffscreenCanvasSupported:false,isImageDecoderSupported:false,disableAutoFetch:true,disableStream:true,disableRange:true,stopAtErrors:true,maxImageSize:16000000,canvasMaxAreaInBytes:64000000});
  let rendering=null;const destroy=()=>{try{rendering?.cancel()}catch{}try{Promise.resolve(task.destroy()).catch(()=>{})}catch{}};b.cancel.add(destroy);
  try{await boundedPreview(b,async()=>{
   const loaded=await task.promise;if(!active())return;const page=await loaded.getPage(1);if(!active())return;
   const original=page.getViewport({scale:1});const scale=Math.min(2,180/original.width,220/original.height);if(!(scale>0&&Number.isFinite(scale)))throw Error('اندازه نامعتبر');
   const viewport=page.getViewport({scale});canvas=el('canvas');canvas.width=Math.max(1,Math.ceil(viewport.width));canvas.height=Math.max(1,Math.ceil(viewport.height));canvas.setAttribute('role','img');
   const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('نمایش PDF در این دستگاه در دسترس نیست');
   rendering=page.render({canvasContext:ctx,canvas,viewport,background:'#fff'});await rendering.promise;if(!active())return;
   details='PDF · '+fa(loaded.numPages)+' صفحه · '+sizeText;
   try{const content=await page.getTextContent();excerpt=E.clean(content.items.map(t=>typeof t.str==='string'?t.str:'').join(' ').replace(/\s+/g,' '),170)}catch{}
   page.cleanup();
  })}finally{b.cancel.delete(destroy);destroy()}
 }else if(kind.startsWith('image/')){
  // Decode only sniffed raster formats. Never use document-supplied SVG/HTML or remote URLs.
  const imageBlob=new Blob([source],{type:kind});let u=URL.createObjectURL(imageBlob),im=el('img');
  try{await boundedPreview(b,async()=>{await new Promise((ok,no)=>{im.onload=ok;im.onerror=()=>no(Error('تصویر معتبر نیست'));im.src=u});if(!active())return;const w=im.naturalWidth,h=im.naturalHeight;if(w*h>50000000)throw Error('تصویر بسیار بزرگ است');canvas=thumbnailCanvas(w,h);const ctx=canvas.getContext('2d');if(!ctx)throw Error('نمایش تصویر در دسترس نیست');ctx.drawImage(im,0,0,canvas.width,canvas.height);details='تصویر · '+fa(w)+' × '+fa(h)+' پیکسل · '+sizeText})}finally{im.onload=im.onerror=null;im.removeAttribute('src');URL.revokeObjectURL(u)}
 }else{label.textContent='نوع فایل: '+(x.name.match(/\.([a-z0-9]{1,10})$/i)?.[1]?.toUpperCase()||'مدرک');return}
 if(!active())return;
 if(!canvas)throw Error('پیش‌نمایش موجود نیست');canvas.setAttribute('aria-label',(kind==='pdf'?'پیش‌نمایش صفحه اول: ':'پیش‌نمایش تصویر: ')+x.name);thumb.replaceChildren(canvas);meta.textContent=details;
 if(excerpt){snippet.textContent='از صفحهٔ اول: '+excerpt;snippet.hidden=false}
}
const statusText={extracted:'متن استخراج شد؛ نیازمند بازبینی',reviewed:'نمایه بازبینی‌شده',missing:'اصل فایل یافت نشد','needs-text':'متن قابل استخراج نیست / نیازمند رونویسی',unsupported:'نوع فایل نیازمند بررسی دستی',error:'بررسی ناموفق'};
async function inspect(x,s,force=false){
 const old=state().records.find(r=>r.store===x.store&&r.fileId===x.id),base={store:x.store,fileId:x.id,name:E.clean(x.name),category:E.clean(x.category),sha:'',pages:[],pageCount:0,truncated:false,method:'فهرست فایل',reviewedAt:0,at:Date.now(),status:'missing',note:''};
 try{
  const blob=await origin(x,s);if(!blob?.size)return {...base,note:'اصل باینری در حافظه این فضای کاری پیدا نشد؛ سند را از پشتیبان ویندوز بازیابی یا وارد کنید.'};
  if(blob.size>E.MAX_BYTES)return {...base,status:'unsupported',note:'فایل بزرگ‌تر از ۴۰ مگابایت؛ برای خواندن متن آن را در چند بخش وارد کنید.'};
  const bytes=new Uint8Array(await blob.arrayBuffer());if(!same(s))throw Error('جلسه تغییر کرد.');
  const hash=await H256(bytes);base.sha=hash;base.bytes=blob.size;
  if(x.pinHash&&x.pinHash!==hash)return {...base,status:'error',note:'هش اصل سند قطعی با نسخه مصوب همخوان نیست؛ ابتدا منبع را بررسی کنید.'};
  if(!force&&old?.sha===hash&&['extracted','reviewed','needs-text','unsupported'].includes(old.status))return old;
  const mime=blob.type||x.mime||'',prefix=new TextDecoder().decode(bytes.slice(0,1024));
  if(mime==='application/pdf'||/\.pdf$/i.test(x.name)||prefix.includes('%PDF-')){
   if(!prefix.includes('%PDF-'))return {...base,status:'error',note:'سربرگ PDF معتبر نیست.'};
   const p=await pdfApi();if(!same(s))throw Error('جلسه تغییر کرد.');const r=await E.pdfText(p,bytes,{active:()=>same(s)});
   return {...base,...r,tags:E.classify(r.pages.map(p=>p.text).join(' ')),note:r.truncated?'نمایه محدود به ۱۰۰ صفحه و ۲۴ هزار نویسه است؛ اصل فایل کامل باقی است.':r.status==='needs-text'?'اسکن یا PDF بدون لایه متنی؛ برای ثبت، رونویسی بازبینی‌شده وارد کنید.':''};
  }
  if(mime.startsWith('text/plain')||/\.(txt|md|csv)$/i.test(x.name)){const raw=new TextDecoder('utf-8').decode(bytes),t=E.clean(raw,E.MAX_TEXT);return {...base,method:'متن UTF-8',pages:t?[{page:1,text:t}]:[],pageCount:1,truncated:raw.length>t.length,status:t?'extracted':'needs-text',tags:E.classify(t)}}
  return {...base,status:/^image\//.test(mime)||x.store==='imgs'?'needs-text':'unsupported',note:'اصل فایل شناسایی شد. OCR یا پردازش Word/CAD خودکار در این نسخه فعال نیست؛ متن بازبینی‌شده را دستی وارد کنید.'};
 }catch(e){if(!same(s))throw Error('جلسه تغییر کرد.');return {...base,status:'error',note:E.clean(e.message,350)}}
}
function persistRecord(r){const v=state();const prior=v.records.find(x=>x.store===r.store&&x.fileId===r.fileId);
 if(prior?.status==='reviewed'&&r.status==='missing'){r={...r,sha:prior.sha,previousReviewed:true,note:r.note+' نمایه قبلی قابل استفاده نیست؛ اصل را بازیابی کنید.'}}
 return save({...v,records:E.keepRecords(v.records,r)})
}
/* Customer transfer uses actual local attachments, not the extracted text. */
const sendKey=x=>'org25_'+x.store+':'+x.id;
function pdfSendable(x){return /\.(pdf|png|jpe?g)$/i.test(x.name)||/^(application\/pdf|image\/(png|jpeg))$/.test(x.mime)||x.store==='imgs'}
async function actualOriginal(x,s){
 const current=getDoc(x.store,x.id);if(!current||!same(s))throw Error('مدرک یا مجوز دسترسی تغییر کرده است.');
 const blob=await origin(current,s);if(!blob?.size)throw Error('اصل فایل «'+current.name+'» موجود نیست؛ از کتابخانه ویندوز بازیابی کنید.');
 if(blob.size>E.MAX_BYTES)throw Error('حجم اصل فایل از سقف ۴۰ مگابایت بیشتر است.');
 if(current.pinHash&&await bnCoreHash17419(blob)!==current.pinHash)throw Error('هش اصل مدرک قطعی مطابقت ندارد.');
 if(!same(s))throw Error('جلسه تغییر کرد.');
 const name=bnCoreOutputName17419(current.name,blob.type||current.mime);
 return {blob,name,current};
}
async function transferOriginals(xs,mode){
 if(busy)return;if(!xs.length||xs.length>10)throw Error('۱ تا ۱۰ اصل مدرک انتخاب کنید.');
 const names=xs.map(x=>x.name).join('، ');
 if(!confirm((mode==='choose'?'آماده‌سازی برای اشتراک با مشتری یا کارفرما':'ذخیره نسخه خروجی')+'؟\n'+names+'\nاز مجاز بودن این اسناد برای دریافت‌کننده مطمئن شوید. ارسال نهایی در برنامه مقصد با شماست.'))return;
 const s=session();busy=true;
 try{
  let files=[],total=0;for(const x of xs){const f=await actualOriginal(x,s);total+=f.blob.size;if(total>80*1024*1024)throw Error('مجموع اصل مدارک بیش از ۸۰ مگابایت است.');files.push(f)}
  let f=files[0];if(files.length>1){say('در حال ساخت ZIP از اصل مدارک…');f={name:'Banagar-Documents-'+new Date().toISOString().slice(0,10)+'.zip',blob:await E.zipOriginals(files,{active:()=>same(s)})}}
  if(!same(s))throw Error('جلسه تغییر کرد.');
  await bnRawFile17419(f.blob,f.name,mode);
  if(same(s))say(mode==='choose'?'درخواست اشتراک یا دریافت اصل آماده شد؛ تحویل را در برنامه مقصد بررسی کنید.':'درخواست ذخیره اصل فایل انجام شد؛ مسیر ذخیره را بررسی کنید.');
 }finally{busy=false}
}
function openCustomerSend(xs){
 if(!can('snd')||!xs.length||xs.length>10||xs.some(x=>!pdfSendable(x)))throw Error('برای ارسال PDF مشترک، ۱ تا ۱۰ PDF یا تصویر PNG/JPEG انتخاب کنید. سایر قالب‌ها از «ارسال اصل» منتقل می‌شوند.');
 if(!confirm('مدارک انتخابی به فرم ارسال مشتری منتقل شوند؟ انتخاب قبلی فرم ارسال جایگزین می‌شود؛ هیچ پیامی خودکار ارسال نمی‌شود.'))return;
 if(SND.busy)throw Error('ارسال قبلی در حال آماده‌سازی است.');
 SND.owner=U;SND.sel.clear();for(const x of xs)SND.sel.add(sendKey(x));SND.rc.clear();SND.external=[];SND.sent={};SND.fmt='pdf';
 $('sndextra').value='';$('sndextraStatus').textContent='';$('sndf').value='pdf';$('sndx').value='سلام {name} عزیز، مدارک درخواستی بناگر به پیوست تقدیم می‌شود.';
 go('snd');sndR();
}
const baseSndList=sndList,baseSndFiles=sndFiles;
sndList=function(){const groups=baseSndList.apply(this,arguments);if(allowed())groups.push(['مدارک کتابخانه شخصی · با تأیید مدیر',documents().filter(pdfSendable).map(x=>[sendKey(x),x.name])]);return groups};
sndFiles=async function(keys,extra){
 const own=keys.filter(k=>k.startsWith('org25_'));if(!own.length)return baseSndFiles(keys,extra);
 if(!allowed()||!can('snd')||SND.owner!==U)throw Error('دسترسی مدیر به مدارک کتابخانه لازم است.');
 const s=session(),other=keys.filter(k=>!k.startsWith('org25_')),files=other.length||extra.length?await baseSndFiles(other,extra):[];
 for(const k of own){const x=documents().find(v=>sendKey(v)===k);if(!x||!pdfSendable(x))throw Error('مدرک قابل ارسال به PDF نیست.');const f=await actualOriginal(x,s);const ext=sndType(new File([f.blob],f.name,{type:f.blob.type}));files.push({blob:f.blob,ext,name:f.name.replace(/\.[^.]+$/,'')})}
 if(!same(s)||!files.length||files.length>80||files.reduce((n,f)=>n+f.blob.size,0)>80*1024*1024)throw Error('مجموعه مدارک یا نشست معتبر نیست.');
 return files;
};
async function importOriginals(fs,folder=false){
 if(busy)return;
 const eligible=fs.filter(f=>f.size>0&&f.size<=E.MAX_BYTES&&/\.(pdf|txt|md|csv|docx?|xlsx?|pptx?|dwg|dxf|zip|odt|ods|png|jpe?g|gif|webp)$/i.test(f.name));
 if(!eligible.length||eligible.length>(folder?120:10)||eligible.reduce((n,f)=>n+f.size,0)>500*1024*1024)throw Error('۱ تا '+fa(folder?120:10)+' مدرک پشتیبانی‌شده انتخاب کنید؛ حداکثر ۴۰ مگابایت برای هر فایل و مجموع ۵۰۰ مگابایت.');
 const excluded=fs.length-eligible.length;
 if(!confirm('ثبت محلی '+fa(eligible.length)+' اصل فایل'+(excluded?'؛ '+fa(excluded)+' فایل نامعتبر یا خارج از محدوده ثبت نمی‌شود':'')+'؟ هیچ فایلی جایگزین یا به اینترنت ارسال نمی‌شود.'))return;
 const s=session();busy=true;let done=0,failed=[];
 try{
  for(const f of eligible){
   if(!same(s))throw Error('جلسه تغییر کرد.');
   say('ثبت اصل فایل '+fa(done+failed.length+1)+' از '+fa(eligible.length));
   const hint=E.norm((f.webkitRelativePath||'')+' '+f.name),category=/کاتالوگ|رزومه|catalog|brochure/.test(hint)?'catalog':/نقشه|drawing|\.(dwg|dxf)$/.test(hint)?'plans':/نظام نامه|ادار|administration|procedure/.test(hint)?'administration':'other';
   try{const id=await bnCoreStore17419(f,category,false,false,bnCoreCategory17419(category));if(!same(s))return;done++;if(!folder)selected.add('files:'+id)}catch(e){if(!same(s))return;failed.push(f.name)}
  }
  say(fa(done)+' اصل ثبت شد؛ '+fa(excluded)+' خارج از محدوده و '+fa(failed.length)+' ناموفق'+(failed.length?' ('+failed.slice(0,5).join('، ')+')':'')+'. فایل‌های قبلی محفوظ‌اند.');
 }finally{busy=false;if(same(s))paint()}
}
function docsPanel(){
 const p=panel('کتابخانه شخصی و بررسی مدارک'),all=documents(),shown=all.filter(x=>!docQuery||E.norm(x.name+' '+x.category).includes(E.norm(docQuery))).slice(0,docMax),v=state(),records=new Map(v.records.map(r=>[r.store+':'+r.fileId,r])),batch=startDocumentPreviews();
 p.append(el('p','فقط فایل‌های همین فضای کاری؛ PDF متن‌دار و TXT/CSV/MD به‌صورت محلی تحلیل می‌شوند. برای اسکن، عکس و قالب‌های دیگر، رونویسی بازبینی‌شده لازم است. حداکثر ۱۰ فایل در هر نوبت.','mu'));
 const upload=el('input');upload.type='file';upload.multiple=true;upload.accept='.pdf,.txt,.md,.csv,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.dwg,.dxf,.zip,.odt,.ods,image/*';upload.setAttribute('aria-label','وارد کردن اصل مدارک');p.append(el('label','افزودن اصل PDF، تصویر، نقشه یا فایل اداری از ویندوز / گوشی'),upload);
 const folder=el('input');folder.type='file';folder.multiple=true;folder.setAttribute('webkitdirectory','');folder.setAttribute('aria-label','انتخاب پوشه ویندوز');
 p.append(act(button('ثبت فایل‌های انتخابی در کتابخانه',()=>importOriginals([...upload.files])),routeButton({id:'hadiLan',label:'کتابخانه شبکه'},'کتابخانه شبکه')));
 p.append(el('label','انتخاب پوشه مدارک (در مرورگر یا ویندوز سازگار)'),folder,button('ثبت مدارک پوشه در کتابخانه',()=>importOriginals([...folder.files],true),true));

 p.append(el('p','فایل شبکه را از کتابخانه شبکه ذخیره کنید و برای نمایه‌سازی، اصل آن را با ورودی بالا وارد کنید؛ نسخه شبکه به‌طور خودکار خوانده نمی‌شود.','mu'));
 const filter=el('input');filter.type='search';filter.value=docQuery;filter.placeholder='جست‌وجوی عنوان و دسته مدرک';filter.setAttribute('aria-label','جست‌وجوی مدارک');p.append(filter,button('اعمال جست‌وجو',()=>{docQuery=filter.value;docMax=60;paint()},true));filter.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();docQuery=filter.value;docMax=60;paint()}};p.append(act(button('انتخاب ۱۰ مورد اول',()=>{selected=new Set(shown.slice(0,10).map(docKey));paint()} ,true),button('بررسی فایل‌های انتخاب‌شده',async()=>{
   if(busy)return;const xs=all.filter(x=>selected.has(docKey(x)));if(!xs.length||xs.length>10)throw Error('از ۱ تا ۱۰ مدرک انتخاب کنید.');if(!confirm('خواندن اصل '+fa(xs.length)+' مدرک در همین دستگاه و ثبت نمایه محلی؟ اطلاعات به سرویس بیرونی ارسال نمی‌شود.'))return;
   const s=session();busy=true;try{for(let i=0;i<xs.length;i++){if(!same(s))throw Error('جلسه تغییر کرد.');say('در حال بررسی '+fa(i+1)+' از '+fa(xs.length)+' … '+xs[i].name);const r=await inspect(xs[i],s);if(!same(s))return;persistRecord(r)}say(fa(xs.length)+' مدرک بررسی شد؛ موارد ناقص یا نیازمند بازبینی مشخص شدند.')}finally{busy=false;if(same(s)){selected.clear();paint()}}
 })));
 p.append(el('p','انتقال به مشتری و کارفرما: اصل هر فایل یا ZIP اصل چند مدرک، یا انتخاب PDF و تصویر در فرم ارسال به مخاطبین CRM. فایل‌های داخلی فقط با تأیید شما منتقل می‌شوند.','mu'),act(
  button('ارسال اصل فایل‌های انتخابی',()=>transferOriginals(all.filter(x=>selected.has(docKey(x))),'choose')),
  button('ذخیره اصل فایل‌های انتخابی',()=>transferOriginals(all.filter(x=>selected.has(docKey(x))),'save'),true),
  button('انتقال انتخاب‌شده به فرم ارسال مشتری',()=>openCustomerSend(all.filter(x=>selected.has(docKey(x)))),true)));
 if(!all.length)p.append(el('p','هنوز سندی در کتابخانه این فضای کاری ثبت نشده است.','mu'));
 for(const x of shown){
  const row=el('div',null,'oi-row oi-document'),r=records.get(docKey(x)),l=el('label',null,'oi-select'),c=el('input');c.type='checkbox';c.checked=selected.has(docKey(x));c.onchange=()=>c.checked?selected.add(docKey(x)):selected.delete(docKey(x));l.append(c,el('b',x.name));
  const card=el('div',null,'oi-document-head'),thumb=el('figure',null,'oi-thumb'),label=el('span','پیش‌نمایش محلی','oi-thumb-label'),info=el('div',null,'oi-document-info'),meta=el('small','','oi-doc-meta'),snippet=el('p','','oi-doc-snippet');snippet.hidden=true;thumb.append(label);
  const category=typeof bnCoreCategory17419==='function'&&x.store==='files'?bnCoreCategory17419(x.category):x.category;
  info.append(l,el('small',category+(x.pin?' / اصل قطعی':' / ثبت‌شده')+(x.unlabelled?' · بدون نام ثبت‌شده':''),'oi-source'),meta,badge(r?statusText[r.status]||r.status:'بررسی نشده',r?.status));
  if(x.product){const v=[x.product.name,x.product.dimension?'ابعاد: '+x.product.dimension:'',Number.isFinite(x.product.area)&&x.product.area>0?'مساحت: '+fa(x.product.area)+' متر مربع':'',x.product.description].filter(Boolean);if(v.length)info.append(el('p','مشخصات ثبت‌شده محصول: '+v.join(' · '),'oi-doc-snippet'))}
  if(r?.note)info.append(el('p',r.note,'mu'));info.append(snippet);card.append(thumb,info);row.append(card);enqueueDocumentPreview(batch,{x,thumb,label,meta,snippet});
  const detail=button('جزئیات و بازبینی',()=>{currentDoc=docKey(x);tab='docs';paint();$('oiDocDetail25')?.scrollIntoView({block:'start',behavior:'smooth'})},true);
  row.append(act(detail,button('ارسال اصل',()=>transferOriginals([x],'choose'),true),button('دریافت اصل',()=>transferOriginals([x],'save'),true),...(pdfSendable(x)?[button('فرم ارسال مشتری',()=>openCustomerSend([x]),true)]:[])));p.append(row)
 }
 if(all.filter(x=>!docQuery||E.norm(x.name+' '+x.category).includes(E.norm(docQuery))).length>shown.length)p.append(button('نمایش مدارک بیشتر',()=>{docMax+=60;paint()},true));
 for(const r of v.records.filter(r=>!all.some(x=>x.store===r.store&&x.id===r.fileId))){const row=el('div',null,'oi-row');row.append(el('b',r.name),badge('منبع در کتابخانه فعلی موجود نیست','missing'),button('خارج کردن نمایه (اصل فایل حذف نمی‌شود)',()=>{if(!confirm('فقط نمایه این سند خارج شود؟'))return;const a=state();save({...a,records:a.records.filter(x=>x!==r&&!(x.store===r.store&&x.fileId===r.fileId))});paint()},true));p.append(row)}
 body.append(p);
 if(currentDoc){const x=all.find(x=>docKey(x)===currentDoc);if(x)paintDoc(x,records.get(currentDoc))}
}
function paintDoc(x,r){
 const p=panel('بازبینی مدرک: '+x.name);p.id='oiDocDetail25';p.append(badge(r?statusText[r.status]||r.status:'بررسی نشده',r?.status),el('p',r?.note||'برای بازبینی، ابتدا اصل مدرک را بررسی کنید.','mu'));
 if(r?.sha)p.append(el('small','SHA-256: '+r.sha,'oi-source'));
 if(r?.pageCount)p.append(el('small','تعداد صفحات اصل: '+fa(r.pageCount)+(r.truncated?' / نمایه جزئی':'')+' · روش: '+r.method,'oi-source'));
 for(const pg of (r?.pages||[])){p.append(el('b','صفحه '+fa(pg.page)),el('div',pg.text,'oi-excerpt'))}
 p.append(act(button('بررسی دوباره اصل',async()=>{if(busy)return;if(!confirm('اصل همین مدرک دوباره خوانده شود؟'))return;const s=session();busy=true;try{const nr=await inspect(x,s,true);if(same(s)){persistRecord(nr);say(statusText[nr.status]||'انجام شد.')}}finally{busy=false;if(same(s))paint()}},true),button('باز کردن اصل فایل',async()=>{if(x.store==='files')return bnCorePresent17419(x.id,'preview');const s=session(),b=await origin(x,s);if(!b)throw Error('اصل تصویر موجود نیست.');const u=URL.createObjectURL(b),d=doc.createElement('dialog'),im=el('img');im.alt=x.name;im.src=u;im.style.cssText='max-width:90vw;max-height:70vh;object-fit:contain';const close=el('button','بستن');close.onclick=()=>d.close();d.append(im,close);doc.body.append(d);d.addEventListener('close',()=>{URL.revokeObjectURL(u);d.remove()},{once:true});previewDialog=d;d.showModal()},true)));
 if(r?.pages?.length&&r.status!=='reviewed')p.append(button('ثبت متن به عنوان نمایه بازبینی‌شده',async()=>{if(!confirm('متن نمایه را با اصل سند مقایسه کرده‌اید؟ این تأیید، تأیید فنی، حقوقی یا مالی سند نیست.'))return;const s=session(),b=await origin(x,s);if(!b||b.size>E.MAX_BYTES||await bnCoreHash17419(b)!==r.sha||!same(s))throw Error('اصل سند عوض شده یا موجود نیست.');persistRecord({...r,status:'reviewed',reviewedAt:Date.now(),reviewedBy:U.u});say('نمایه بازبینی‌شده ذخیره شد.');paint()}));
 const manual=el('textarea');manual.rows=4;manual.maxLength=E.MAX_TEXT;manual.placeholder='رونویسی مجاز از PDF اسکن‌شده، تصویر یا سند؛ متن خود را وارد کنید';manual.setAttribute('aria-label','رونویسی بازبینی‌شده');p.append(el('label','ثبت متن دستی برای مدرک غیرمتنی'),manual,button('ذخیره رونویسی (نیازمند بازبینی)',async()=>{const t=E.clean(manual.value,E.MAX_TEXT);if(!t)throw Error('متن را وارد کنید.');if(!confirm('متن دستی کنار اصل فایل و با عنوان رونویسی ذخیره شود؟'))return;const s=session(),b=await origin(x,s);if(!b||b.size>E.MAX_BYTES)throw Error('اصل مجاز فایل در دسترس نیست.');const sha=await bnCoreHash17419(b);if(!same(s)||x.pinHash&&x.pinHash!==sha)throw Error('هش اصل سند تأیید نشد.');const a={store:x.store,fileId:x.id,name:x.name,category:x.category,sha,bytes:b.size,pages:[{page:0,text:t}],pageCount:0,truncated:false,method:'رونویسی مدیر (بدون OCR)',status:'extracted',tags:E.classify(t),at:Date.now(),note:'شماره صفحه در رونویسی دستی مشخص نشده است.'};const v=state();if(v.records.some(z=>z.store===x.store&&z.fileId===x.id&&z.status==='reviewed')&&!confirm('نمایه بازبینی‌شده قبلی با نسخه رونویسی جدید جایگزین شود؟ اصل فایل باقی می‌ماند.'))return;save({...v,records:E.keepRecords(v.records.filter(z=>!(z.store===x.store&&z.fileId===x.id)),a)});say('رونویسی ذخیره شد؛ پس از مقایسه با اصل، آن را بازبینی کنید.');paint()}));
 if(r)p.append(button('خارج کردن نمایه (بدون حذف اصل)',()=>{if(!confirm('فقط متن نمایه خارج شود؟'))return;const v=state();save({...v,records:v.records.filter(z=>!(z.store===x.store&&z.fileId===x.id))});say('نمایه خارج شد؛ اصل فایل محفوظ است.');paint()},true));
 body.append(p)
}
function referencePanel(){
 const p=panel('مرجع پیشین سازمان'),v=state();p.append(el('p',v.reference?'مرجع تاریخی مستقل: '+v.reference.source+' · '+v.reference.sourceDate:'فایل مرجع استخراج‌شده از پشتیبان قبلی را وارد کنید. دستورالعمل‌های جاری اپ بازنویسی نمی‌شوند.','mu'));
 const f=el('input');f.type='file';f.accept='.json,application/json';f.setAttribute('aria-label','بسته مرجع سازمانی');p.append(f,button('ثبت مرجع تاریخی',async()=>{const file=f.files[0];if(!file||file.size>2*1024*1024)throw Error('فایل مرجع JSON معتبر با حجم حداکثر ۲ مگابایت انتخاب کنید.');const s=session(),ref=E.normalizeReference(JSON.parse(await file.text()));if(!same(s))return;const old=state();if(!confirm('ثبت مرجع تاریخی با '+fa(ref.units.length)+' واحد و '+fa(ref.procedures.length)+' دستورالعمل؟ این عملیات رکوردهای جاری را تغییر نمی‌دهد.'))return;if(old.reference&&!confirm('مرجع تاریخی قبلی در این فضای کاری جایگزین شود؟ دستورالعمل‌های عملیاتی محفوظ هستند.'))return;save({...old,reference:ref});say('مرجع تاریخی به صورت مستقل در داده‌های فعلی ثبت شد.');paint()}));
 if(v.reference){p.append(el('p',fa(v.reference.units.length)+' واحد | '+fa(v.reference.procedures.length)+' دستورالعمل | '+fa(v.reference.stages.length)+' مرحله | '+fa(v.reference.documentCatalog.length)+' عنوان فایل تاریخی'));if(v.reference.documentCatalog.length){const d=el('details'),sum=el('summary','فهرست تاریخی نام فایل‌ها (بدون اصل فایل)');d.append(sum);for(const x of v.reference.documentCatalog)d.append(el('p',x.name+' · '+x.category));p.append(d)}}
 return p
}
function flow(procedure){
 const p=panel(procedure.title);p.append(el('small',procedure.source+' · '+procedure.code,'oi-source'));const steps=el('div',null,'oi-flow');
 procedure.steps.forEach((s,i)=>{const line=el('div',null,'oi-step'),n=el('div',fa(i+1),'oi-number'),content=el('div',null,'oi-stepbody'),r=E.routeFor(s,procedure.unit);content.append(el('b',s),el('small','مسیر در برنامه: '+r.label,'oi-source'),act(routeButton(r),button('پیشنهاد اقدام',()=>draft({title:s,source:procedure.source+' / '+procedure.code+' / گام '+fa(i+1),unit:procedure.unit,ref:procedure.id+':'+i}),true)));line.append(n,content);steps.append(line)});p.append(steps);return p
}
function salesPanel(){
 const p=panel('راهنمای اجرایی فروش');p.append(el('p','از پرونده مشتری تا فرم پیش‌فاکتور و سفارش. هر مرحله را با اطلاعات موجود بررسی و فرم مربوط را مستقیماً باز کنید. صدور، ارسال و تصمیم مالی خودکار نیست.','mu'));
 for(const [t,h,r] of [
 ['ثبت و تکمیل مشتری','نام شخص/شرکت، شماره تماس، مشخصات شناسایی در پرونده؛ مشخصات ناموجود را حدس نزنید.',{id:'contacts',label:'CRM'}],
 ['مشخصات پروژه و نیاز مشتری','شرح محصول، محل، ابعاد و متراژ؛ نقشه موجود را با فایل اصلی مقایسه کنید.',{id:'sales',label:'نقشه‌ها',tab:'dw'}],
 ['انتخاب محصول و برآورد','محصول، مقدار و قیمت ثبت‌شده را بررسی کنید؛ قیمت حدسی صادر نشود.',{id:'sales',label:'محصولات',tab:'pr'}],
 ['فرم پیش‌فاکتور رسمی','اطلاعات خریدار، ردیف محصول، مقدار، قیمت واحد و شرایط پرداخت؛ تأیید فنی مهندسی در صورت نیاز.',{id:'sales',label:'پیش‌فاکتور',tab:'pf'}],
 ['پیگیری سفارش و تحویل','پس از تأیید مشتری، سفارش واقعی، تأمین، تولید، کنترل کیفیت، حمل و تحویل را پیگیری کنید.',{id:'otd12',label:'مسیر سفارش تا تحویل'}],
 ['پیگیری وصول و تسویه','فقط پس از ثبت واقعیت مالی و تأیید مدیر.',{id:'fin',label:'مالی'}]]){
  const row=el('div',null,'oi-row');row.append(el('b',t),el('p',h,'mu'),routeButton(r));p.append(row)
 }
 body.append(p);const v=state(),procedures=E.procedureRows(D,v.reference),sales=procedures.filter(r=>r.unit==='sales'||E.classify(r.title).includes('sales'));for(const s of sales)body.append(flow(s));if(!sales.length)body.append(el('p','دستورالعمل فروش یافت نشد؛ در بخش نقش‌ها، مرجع تاریخی یا دستورالعمل جاری را بررسی کنید.','mu'))
}
function rolesPanel(){
 const v=state(),units=E.unitRows(D,v.reference),p=panel('نقش‌آفرینی طبق چارت سازمان');p.append(el('p','واحدها و وظایف از چارت جاری یا مرجع تاریخی خوانده می‌شوند. مسئول پیشنهادی از مسئول واقعی واحد انتخاب می‌شود؛ در صورت خالی بودن، مدیر باید مسئول را انتخاب کند.','mu'));
 for(const u of units){const row=el('div',null,'oi-row'),head=US.find(x=>x.u===u.head);row.append(el('b',u.name),el('small',u.source+' · مسئول: '+(head?.n||'تعیین نشده'),'oi-source'));for(let i=0;i<u.duties.length;i++){const t=u.duties[i],d=el('div',null,'oi-row');d.append(el('p',t),button('پیشنهاد اقدام',()=>draft({title:t,source:u.source+' / '+u.name,unit:u.id,ref:'unit:'+u.id+':'+i}),true));row.append(d)}p.append(row)}
 p.append(act(routeButton({id:'org',label:'ساختار سازمانی'}),routeButton({id:'eng12',label:'مهندسی کسب‌وکار'}),routeButton({id:'adm',label:'دستورالعمل‌ها',tab:'sp'})));body.append(p,referencePanel());for(const r of E.procedureRows(D,v.reference).filter(x=>x.unit!=='sales'))body.append(flow(r))
}
function corpus(){
 const v=state(),ds=documents(),records=[];
 for(const p of E.procedureRows(D,v.reference))p.steps.forEach((s,i)=>records.push({title:p.title,text:s,source:p.source+' · '+p.code+' · گام '+fa(i+1),unit:p.unit,ref:p.id+':'+i,type:'sop',route:E.routeFor(s,p.unit)}));
 for(const u of E.unitRows(D,v.reference))u.duties.forEach((x,i)=>records.push({title:u.name,text:x,source:u.source,unit:u.id,ref:'unit:'+u.id+':'+i,type:'role',route:E.routeFor(x,u.id)}));
 for(const r of v.records){const x=ds.find(x=>x.store===r.store&&x.id===r.fileId);if(r.status!=='reviewed'||!x||x.pinHash&&x.pinHash!==r.sha)continue;for(const p of r.pages||[])records.push({title:r.name,text:p.text,source:'نمایه محلی بازبینی‌شده · '+(p.page?'صفحه '+fa(p.page):'رونویسی دستی')+' · هش '+r.sha.slice(0,12),unit:'',ref:r.store+':'+r.fileId+':'+p.page,type:'doc',store:r.store,fileId:r.fileId,sha:r.sha,route:E.routeFor(r.name+' '+p.text)})}
 return records
}
let queryText='';
function askPanel(){
 const p=panel('پرسش از هادی سازمانی'),q=el('input');q.type='search';q.value=queryText;q.placeholder='مثلاً: مراحل پیش‌فاکتور، وظیفه مهندسی، پیگیری فروش';q.setAttribute('aria-label','پرسش سازمانی');p.append(el('p','جستجوی محلی در دستورالعمل‌ها، وظایف و متن‌های بازبینی‌شده. این پاسخ مدل زبانی آزاد نیست و از داده ناموجود نتیجه‌گیری نمی‌کند.','mu'),q);
 const answer=el('div');const doSearch=()=>{queryText=q.value;const rs=E.search(queryText,corpus());answer.replaceChildren();if(!rs.length){answer.append(el('p','نتیجه مستندی پیدا نشد. مدرک را بررسی یا عبارت را دقیق‌تر کنید.','mu'));return}for(const r of rs){const row=el('div',null,'oi-row');row.append(el('b',r.title),el('p',r.excerpt),el('small',r.source,'oi-source'),act(routeButton(r.route),button('پیشنهاد اقدام از این منبع',async()=>{if(r.type==='doc'){const x=getDoc(r.store,r.fileId),s=session(),b=x?await origin(x,s):null;if(!b||b.size>E.MAX_BYTES||await bnCoreHash17419(b)!==r.sha||!same(s))throw Error('اصل منبع تغییر کرده یا موجود نیست؛ دوباره بررسی کنید.')}draft({title:r.type==='doc'?'بررسی و پیگیری مدرک: '+r.title:r.text,source:r.source+' / '+r.title,unit:r.unit,ref:r.ref})},true)));answer.append(row)}};
 q.oninput=()=>{queryText=q.value};q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();doSearch()}};p.append(button('جستجوی مستند',doSearch),answer);if(queryText)doSearch();body.append(p)
}
function draft(x){
 if(!allowed())return;const v=state();if(v.drafts.length>=150)throw Error('فهرست پیش‌نویس پر است؛ ابتدا پیش‌نویس‌های استفاده‌نشده را حذف کنید.');
 const unit=E.unitRows(D,v.reference).find(u=>u.id===x.unit),assignee=US.find(u=>u.u===unit?.head);const d=new Date();if(/۳ روز|3 روز|سه روز/.test(x.title))d.setDate(d.getDate()+3);
 const rec={id:uid(),title:E.clean(x.title,240),source:E.clean(x.source,350),ref:E.clean(x.ref,200),unit:E.clean(x.unit,100),assignee:assignee?.u||'',due:d.toLocaleDateString('en-CA'),status:'draft',at:Date.now(),by:U.u};
 save({...v,drafts:[rec,...v.drafts]});activeDraft=rec.id;tab='actions';say('پیش‌نویس ذخیره شد. مسئول و موعد را بررسی و در صورت تأیید، اقدام واقعی ثبت کنید.');paint()
}
function actionsPanel(){
 const v=state(),p=panel('پیش‌نویس‌ها و اقدامات سازمانی');p.append(el('p','هر اقدام از منبع مشخص ایجاد شده است. پیش‌نویس به‌تنهایی نه ارسال پیام است و نه ثبت مالی.','mu'));
 if(!v.drafts.length)p.append(el('p','هنوز پیشنهادی ایجاد نشده است. از مسیر فروش، نقش‌ها یا پرسش هادی «پیشنهاد اقدام» را انتخاب کنید.','mu'));
 for(const d of v.drafts){const row=el('div',null,'oi-row');row.append(el('b',d.title),el('small',d.source,'oi-source'),badge(d.status==='done'?'اقدام ثبت‌شده':'در انتظار بررسی',d.status==='done'?'reviewed':''));
  if(d.status==='done'){row.append(routeButton({id:'tasks',label:'اقدامات'}));p.append(row);continue}
  row.append(button('بازبینی پیش‌نویس',()=>{activeDraft=d.id;paint()},true),button('حذف پیش‌نویس',()=>{if(!confirm('فقط این پیش‌نویس حذف شود؟'))return;const a=state();save({...a,drafts:a.drafts.filter(x=>x.id!==d.id)});if(activeDraft===d.id)activeDraft=null;paint()},true));
  if(activeDraft===d.id){
   const title=el('textarea');title.value=d.title;title.rows=2;title.maxLength=240;title.setAttribute('aria-label','عنوان اقدام');const list=el('select');list.setAttribute('aria-label','مسئول اقدام');const opt=el('option','— مسئول را انتخاب کنید —');opt.value='';list.append(opt);for(const u of US){const o=el('option',u.n||u.u);o.value=u.u;list.append(o)}list.value=d.assignee||'';
   const due=el('input');due.type='date';due.value=d.due;due.setAttribute('aria-label','موعد اقدام');
   row.append(el('label','عنوان اقدام'),title,el('label','مسئول'),list,el('label','موعد'),due);
   row.append(button('ذخیره پیش‌نویس',()=>{const a=state();save({...a,drafts:a.drafts.map(x=>x.id===d.id?{...x,title:E.clean(title.value,240),assignee:list.value,due:due.value}:x)});say('پیش‌نویس به‌روز شد.');paint()},true));
   row.append(button('تأیید مدیر و ثبت اقدام',()=>{
    if(!can('tasks'))throw Error('مجوز اقدامات لازم است.');const ass=US.find(u=>u.u===list.value),a=E.approvedTask({draftId:d.id,title:title.value,assignee:list.value,due:due.value},D.t);if(!ass)throw Error('مسئول معتبر را انتخاب کنید.');
    if(!confirm('ثبت اقدام واقعی به مسئول '+(ass.n||ass.u)+' با موعد '+a.due+'؟'))return;
    const beforeTasks=D.t,beforeState=D[key],next=state(),now=Date.now(),taskId=uid();if(!next.drafts.some(x=>x.id===d.id&&x.status==='draft'))throw Error('پیش‌نویس دیگر در دسترس نیست.');
    D.t=[{id:taskId,by:U.u,t:a.title,o:ass.n||ass.u,d:a.due,p:'',r:'',rp:'',lm:0,x:0,imp:1,n:0,bnOrg25:{draftId:d.id,source:d.source,ref:d.ref,assignee:ass.u,approvedBy:U.u,at:now}},...beforeTasks];
    try{save({...next,drafts:next.drafts.map(x=>x.id===d.id?{...x,title:a.title,assignee:ass.u,due:a.due,status:'done',taskId,approvedAt:now,approvedBy:U.u}:x)})}catch(e){D.t=beforeTasks;if(beforeState===undefined)delete D[key];else D[key]=beforeState;throw e}
    activeDraft=null;say('اقدام واقعی در بخش اقدامات ثبت شد؛ هیچ پیامی خودکار ارسال نشد.');render();paint()
   }))
  }
  p.append(row)
 }body.append(p)
}
const tabsDef=[['sales','مسیر فروش'],['docs','بررسی مدارک'],['roles','نقش‌ها و نظام‌نامه'],['ask','هادی سازمانی'],['actions','اقدامات پیشنهادی']];
for(const [id,title] of tabsDef){const b=button(title,()=>{tab=id;paint()});b.setAttribute('role','tab');buttons[id]=b;tabs.append(b)}
function reset(){clearDocumentPreviews();if(previewDialog?.open)previewDialog.close();previewDialog=null;epoch++;selected.clear();activeDraft=currentDoc=null;queryText='';docQuery='';docMax=60;tab='sales';owner=null;ws=null;body.replaceChildren();metrics.replaceChildren();say('');}
function paint(){
 if(!allowed()){clearDocumentPreviews();body.replaceChildren();root.hidden=true;return}root.hidden=false;
 if(owner!==U||ws!==WS12){reset();owner=U;ws=WS12}
 const v=state(),rows=[['مدارک کتابخانه',documents().length],['نمایه بازبینی‌شده',v.records.filter(r=>r.status==='reviewed'&&getDoc(r.store,r.fileId)).length],['دستورالعمل',E.procedureRows(D,v.reference).length],['پیشنهاد در انتظار',v.drafts.filter(d=>d.status==='draft').length]];
 metrics.replaceChildren();for(const [t,n] of rows){const a=el('div',null,'oi-stat');a.append(el('strong',fa(n)),el('small',t));metrics.append(a)}
 for(const [id,b] of Object.entries(buttons))b.setAttribute('aria-selected',String(id===tab));clearDocumentPreviews();body.replaceChildren();
 if(tab==='sales')salesPanel();else if(tab==='docs')docsPanel();else if(tab==='roles')rolesPanel();else if(tab==='ask')askPanel();else actionsPanel()
}
window.bnOrgOpen25=(t='sales',query='')=>{if(!allowed())return toast('ورود مدیر لازم است.');if(owner!==U||ws!==WS12){reset();owner=U;ws=WS12}if(tabsDef.some(x=>x[0]===t))tab=t;if(t==='ask'&&typeof query==='string'&&query.trim())queryText=query.slice(0,200);go(route);paint()};
const baseGo=go;go=function(id){const r=baseGo.apply(this,arguments);if(id===route&&allowed())paint();else if(!root.classList.contains('on')){clearDocumentPreviews();body.replaceChildren()}for(const n of doc.querySelectorAll('.bnOrgLink25'))n.hidden=!allowed();return r};
const baseLock=lockUI;lockUI=function(){reset();return baseLock.apply(this,arguments)};
for(const [id,label,target] of [['vault','بررسی مدارک با هادی','docs'],['org','مهندسی نقش‌ها و نظام‌نامه','roles'],['adm','مرکز دانش سازمانی','roles'],['sales','راهنمای شفاف مسیر فروش','sales'],['aic','پرسش مستند از هادی','ask'],['ai','موتور بررسی مدارک','ask'],['hadiOffice','مرکز دانش و مهندسی سازمان','sales'],['snd','انتخاب اصل مدارک کتابخانه','docs'],['catalog','مدارک و انتقال به مشتری','docs']]){
 const s=$(id);if(!s)continue;const box=el('div',null,'pn bnOrgLink25'),b=button(label,()=>window.bnOrgOpen25(target));box.hidden=!allowed();box.append(b);const sh=s.querySelector(':scope > .sh');if(sh)sh.after(box);else s.prepend(box)
}
})();
