/* Private LAN catalogue bridge. Native cache originals stay intact; app records are additive. */
(function(){
'use strict';
const E=window.BanagarSales26;if(!E)return;
const validMime=m=>E.TYPES.includes(m);
const admin=()=>!!U&&U.role==='admin',session=()=>({u:U,d:D}),same=s=>admin()&&s.u===U&&s.d===D;
const check=(s)=>{if(!same(s))throw Error('حساب کاربری تغییر کرد.');};
const id=()=>crypto.randomUUID?.()||uid(), digest=async b=>bnCoreHash17419(b);
const state=()=>D.bnSalesSync26&&typeof D.bnSalesSync26==='object'?D.bnSalesSync26:{};
async function publish(write,known,progress=()=>{}){
 if(!admin())throw Error('ورود مدیر لازم است.');const s=session(),products=(D.pr||[]).map(E.product),attachments=[],unavailable=[];
 if(products.length>3000)throw Error('فهرست محصولات بیش از سقف ۳۰۰۰ رکورد است.');
 const add=async (blob,a)=>{
  check(s);if(!blob?.size||blob.size>E.MAX||!validMime(E.mimeFor(a.name,blob.type||a.mime)))throw Error('فایل فروش نامعتبر یا بیش از ۴۰ مگابایت: '+a.name);
  const sha=await digest(blob),mime=E.mimeFor(a.name,blob.type||a.mime);check(s);if(a.expected&&sha!==a.expected)throw Error('هش سند قطعی تغییر کرده است: '+a.name);
  if(!known.has(sha)){progress('ثبت '+a.name);const result=await write(blob,a.name,mime);if(result.id!==sha)throw Error('هش ذخیره در بانک متفاوت است.');known.add(sha)}attachments.push({...a,sha,mime,size:blob.size});delete attachments.at(-1).expected;
 };
 const gallery=(D.gi||[]).filter(g=>E.ID.test(g?.id||'')&&(!g.pid||products.some(p=>p.id===g.pid)));
 const docs=bnCoreList17419().filter(x=>x.category==='plans'||x.m.bnCore17419?.approved&&x.m.bnCore17419?.share||x.kind==='catalog');
 if(gallery.length+docs.length>1000)throw Error('بیش از ۱۰۰۰ پیوست؛ ابتدا بخش کوچک‌تری از کتابخانه را آماده کنید.');
 for(const g of gallery){try{const b=(await IDB.get('imgs',g.id))?.blob;if(!b)throw Error('اصل تصویر موجود نیست');await add(b,{kind:'photo',id:g.id,pid:g.pid||'',name:E.clean(g.n)||'تصویر محصول',category:'other'})}catch(e){check(s);unavailable.push(E.clean(g.n,80)+': '+E.clean(e.message,80))}}
 for(const x of docs){try{const b=await fileGet(x.id);if(!b)throw Error('اصل سند موجود نیست');if(!validMime(E.mimeFor(x.name,b.type||x.mime)))throw Error('نوع فایل برای بانک فروش پشتیبانی نمی‌شود');const drawing=(D.dw||[]).find(d=>d.fid===x.id);await add(b,{kind:'file',id:x.id,name:x.name,mime:x.mime,category:x.category,title:drawing?.title||'',code:drawing?.code||'',catalogType:x.kind==='catalog'?x.m.kind:'',expected:x.m.bnCore17419?.sha256||''})}catch(e){check(s);unavailable.push(E.clean(x.name,80)+': '+E.clean(e.message,80))}}
 let source=L('bn26_catalog_source','');if(!E.ID.test(source)){source=id();S('bn26_catalog_source',source)}
 const previous=L('bn26_catalog_publish',{}), content=JSON.stringify({products,attachments}),fingerprint=await digest(new Blob([content]));
 const warning=unavailable.length?' · '+fa(unavailable.length)+' فایل انتقال نیافت: '+unavailable.slice(0,3).join('، '):'';if(previous.fingerprint===fingerprint&&known.has(previous.sha)){progress('بانک فروش بدون تغییر است.'+warning);return}
 const sequence=Math.max(Date.now(),(+previous.sequence||0)+1),manifest=E.parseManifest({schema:'banagar-sales-catalog-v1',source,sequence,products,attachments}),blob=new Blob([JSON.stringify(manifest)],{type:E.MIME});
 if(blob.size>2*1024*1024)throw Error('فهرست فروش بیش از ۲ مگابایت است.');check(s);const result=await write(blob,E.NAME,E.MIME);check(s);S('bn26_catalog_publish',{fingerprint,sha:result.id,sequence});progress('بانک فروش ثبت شد؛ '+fa(products.length)+' محصول و '+fa(attachments.length)+' پیوست.'+warning);
}
async function readOriginal(item,native,s){
 if(!E.SHA.test(item?.id||'')||!Number.isSafeInteger(item.size)||item.size<1||item.size>E.MAX)throw Error('مشخصات فایل دریافت‌شده معتبر نیست.');
 const parts=[];for(let offset=0;offset<item.size;offset+=196608){check(s);const length=Math.min(196608,item.size-offset),r=await native.hadiLan('hadiLanRead',{id:item.id,offset,length},90000);check(s);if(!r?.ok||r.offset!==offset||r.size!==item.size||typeof r.data!=='string')throw Error(r?.error||'خواندن اصل فایل از حافظه گوشی ممکن نشد.');const bytes=Uint8Array.from(atob(r.data),c=>c.charCodeAt(0));if(bytes.length!==length)throw Error('اندازه قطعه سند تطبیق ندارد.');parts.push(bytes)}
 const blob=new Blob(parts,{type:item.mime});if(await digest(blob)!==item.id)throw Error('هش سند با اصل ویندوز تطبیق ندارد.');check(s);return blob;
}
async function apply(items,native,progress=()=>{},all=false){
 if(!admin())throw Error('ورود مدیر لازم است.');const s=session(),saved=state(),manifestItem=items.filter(m=>m.mime===E.MIME&&m.name===E.NAME).sort((a,b)=>String(b.at).localeCompare(String(a.at)))[0];
 let manifest=null,source=null,merge=null;
 if(manifestItem&&manifestItem.size<=2*1024*1024){
  const b=await readOriginal(manifestItem,native,s);manifest=E.parseManifest(JSON.parse(await b.text()));source=manifest.source;const prev=saved.source===source?saved:null;
  if(prev&&manifest.sequence<prev.sequence)throw Error('فهرست قدیمی‌تر است؛ اطلاعات جاری تغییر نمی‌کند.');
  if(saved.source&&saved.source!==source&&!confirm('بانک فروش از رایانه دیگری است. فقط رکوردهای جدید و نسخه‌های بدون تداخل ادغام شوند؟'))return;
  merge=E.mergeProducts(D.pr,manifest.products,prev?.bases||{});
 }
 const requested=manifest?manifest.attachments.slice():[];
 if(all)for(const m of items.filter(x=>validMime(x.mime)&&x.size<=E.MAX))if(!requested.some(a=>a.sha===m.id))requested.push({kind:'file',id:m.id,sha:m.id,name:m.name,mime:m.mime,size:m.size,category:/نقشه|drawing/i.test(m.name)?'plans':'other'});
 let count=0,missing=[],fail=[];
 // Merge metadata first only after validation; never remove records or overwrite independently edited products.
 if(merge){const old=D.pr,oldSync=D.bnSalesSync26;D.pr=merge.rows;D.bnSalesSync26={...saved,source,sequence:manifest.sequence,bases:merge.bases,conflicts:merge.conflicts};try{sv()}catch(e){D.pr=old;D.bnSalesSync26=oldSync;throw e}}
 for(const a of requested){check(s);const item=items.find(m=>m.id===a.sha&&m.mime===a.mime&&m.size===a.size);if(!item){missing.push(a.name);continue}progress('تطبیق '+a.name);
  try{
   if(a.kind==='photo'){
    if(a.pid&&!D.pr.some(p=>p.id===a.pid)){missing.push(a.name);continue}
    const existing=(D.gi||[]).find(g=>g.bn26Sha===a.sha&&g.pid===a.pid);if(existing&&(await IDB.get('imgs',existing.id))?.blob)continue;
    const blob=await readOriginal(item,native,s),gid='lanimg-'+id();const thumb=await imgScale(new File([blob],a.name,{type:a.mime}),320,.7);check(s);await IDB.put('imgs',{id:gid,blob});await IDB.put('thumbs',{id:gid,th:thumb.url});check(s);
    const old=D.gi;D.gi=[{id:gid,pid:a.pid,n:a.name,ts:Date.now(),bn26Sha:a.sha},...old];GT[gid]=thumb.url;try{sv()}catch(e){D.gi=old;delete GT[gid];await IDB.del('imgs',gid);await IDB.del('thumbs',gid);throw e}count++;
   }else{
    const catalogType=a.catalogType&&a.size<=30*1024*1024?a.catalogType:'';let existing=bnCoreList17419().find(x=>(!catalogType||x.kind==='catalog')&&(x.m.bn26Sha===a.sha||x.m.bnCore17419?.sha256===a.sha));
    if(existing&&!(await fileGet(existing.id)))existing=null;
    let fid=existing?.id;
    if(!fid){const blob=await readOriginal(item,native,s);const f=new File([blob],a.name,{type:a.mime});fid=catalogType?await catStorePDF17413(f,catalogType,a.name.replace(/\.pdf$/i,''),false):await bnCoreStore17419(f,a.category||'other',false,false,bnCoreCategory17419(a.category||'other'));check(s);const row=(catalogType?D.catPDFs:D.fl).find(x=>x.id===fid);if(row)row.bn26Sha=a.sha;sv();count++}
    if(a.category==='plans'&&!D.dw.some(d=>d.fid===fid)){const before=D.dw;D.dw=[{id:id(),title:a.title||a.name.replace(/\.[^.]+$/,''),code:a.code||'',ty:'نقشه روتین',fid,nt:''},...before];try{sv()}catch(e){D.dw=before;throw e}}
   }
  }catch(e){check(s);fail.push(a.name+': '+E.clean(e.message,110))}
 }
 check(s);render();progress(fa(count)+' اصل جدید ثبت شد؛ '+fa(merge?.added||0)+' محصول جدید، '+fa(merge?.updated||0)+' به‌روزرسانی، '+fa(merge?.conflicts?.length||0)+' تداخل (نسخه محلی حفظ شد)، '+fa(missing.length+fail.length)+' پیوست ناقص.'+(merge?.conflicts?.length?' تداخل: '+merge.conflicts.slice(0,4).join('، '):'')+(fail.length?' خطا: '+fail.slice(0,2).join('، '):''));
 return {count,missing,fail,conflicts:merge?.conflicts||[]};
}
window.BanagarLanSales26=Object.freeze({publish,apply});
})();
