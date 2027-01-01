/* BANAGAR Business OS — additive, workspace-scoped model and action links. */
;(()=>{
'use strict';
const RID='bnBusinessOS22', KEY='bnBusinessOS22';
const app=$('app'),home=$('home');if(!app||!home||$(RID))return;
const blocks=[
 ['customer','مشتریان هدف','چه کسی دقیقاً به ما نیاز دارد؟','مشتریان، نیاز، بخش بازار، اعتبارسنجی','contacts','mkt'],
 ['value','ارزش پیشنهادی','چرا مشتری ما را انتخاب می‌کند؟','مسئله، راهکار، مزیت و وعده قابل سنجش','sales','catalog','gal'],
 ['channels','کانال‌ها','چگونه به مشتری می‌رسیم؟','کانال جذب، فروش، تحویل و بازخورد','mkt','sales'],
 ['relations','ارتباط با مشتری','چگونه مشتری را حفظ می‌کنیم؟','تجربه مشتری، پیگیری، وفاداری و رضایت','contacts','workflow30','tasks'],
 ['revenue','درآمد','از چه چیزی و چگونه درآمد داریم؟','قیمت، جریان درآمد، وصول و سود','sales','fin'],
 ['resources','منابع کلیدی','برای انجام کار به چه منابعی نیاز داریم؟','نیرو، سرمایه، دانش، تجهیزات و ظرفیت','org','team','vault'],
 ['activities','فعالیت‌های کلیدی','چه کارهایی باید درست انجام شوند؟','فرایندها، کنترل کیفیت، پروژه و مسئولیت','projects','workflow30','tasks','orgIntel25'],
 ['partners','شرکای کلیدی','با چه کسانی باید همکاری کنیم؟','تأمین‌کنندگان، پیمانکاران و توافقات','contacts','sales','contracts'],
 ['costs','ساختار هزینه','چه چیزهایی هزینه ایجاد می‌کنند؟','هزینه ثابت، متغیر، بودجه و ریسک نقدینگی','fin','projects']
];
const statusNames={unknown:'بررسی نشده',assumption:'فرضیه',evidence:'دارای شواهد',approved:'تأیید مدیر'};
const faN=n=>new Intl.NumberFormat('fa-IR').format(n);
const el=(tag,txt,cls)=>{let n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
const btn=(txt,fn,cls)=>{let n=el('button',txt,cls||'');n.type='button';n.onclick=fn;return n};
const canOpen=id=>!!U&&U.role==='admin'&&can(id)&&!!$(id)?.classList.contains('pgx');
const oldCan=can;can=function(id){if(id===RID&&U?.role!=='admin')return false;return oldCan.apply(this,arguments)};
const allowed=()=>!!U&&U.role==='admin'&&can(RID);
const plain=(v,max=2500)=>String(v??'').trim().slice(0,max);
const flash=t=>{try{toast(t)}catch{}};
const page=el('section',null,'pgx bos22');page.id=RID;
const sheet=document.createElement('style');sheet.textContent=`
#bnBusinessOS22{--bosbg:#101b28;--bospanel:#1a293a;--bostext:#eef5ff;--bossub:#afc3d7;--bosedge:#42576d;--bosaccent:#ffb660;--boscold:#81d5ff;padding:12px;box-sizing:border-box;max-width:1260px;margin:0 auto;color:var(--bostext);direction:rtl}
#bnBusinessOS22[data-theme=light]{--bosbg:#eef3f8;--bospanel:#fff;--bostext:#192737;--bossub:#526879;--bosedge:#9cabb9;--bosaccent:#9a4a00;--boscold:#005d91}
#bnBusinessOS22 *{box-sizing:border-box;min-width:0}#bnBusinessOS22 h2,#bnBusinessOS22 h3,#bnBusinessOS22 p{margin:0}#bnBusinessOS22 h2{font-size:clamp(20px,4vw,27px);line-height:1.55}#bnBusinessOS22 h3{font-size:16px;line-height:1.6}#bnBusinessOS22 p,#bnBusinessOS22 small{font-size:13px;line-height:1.8;color:var(--bossub)}#bnBusinessOS22 .bos-layout{display:grid;grid-template-columns: minmax(0,1fr);gap:10px}
#bnBusinessOS22 .bos-panel{background:var(--bospanel);border:1px solid var(--bosedge);border-radius:16px;padding:12px;display:grid;gap:10px}
#bnBusinessOS22 .bos-hero{background:linear-gradient(145deg,var(--bospanel),var(--bosbg));border:1px solid var(--bosedge);border-radius:18px;padding:14px;display:grid;gap:12px}
#bnBusinessOS22 .bos-row{display:flex;flex-wrap:wrap;align-items:center;gap:7px}#bnBusinessOS22 .bos-row>*{min-width:0}#bnBusinessOS22 .bos-spread{justify-content:space-between}
#bnBusinessOS22 button{font:inherit;font-weight:650;font-size:13px;line-height:1.45;min-height:44px;background:var(--bosbg);color:var(--bostext);border:1px solid var(--bosedge);border-radius:11px;padding:7px 10px;overflow-wrap:anywhere;white-space:normal;cursor:pointer}
#bnBusinessOS22 button:focus-visible,#bnBusinessOS22 input:focus-visible,#bnBusinessOS22 textarea:focus-visible,#bnBusinessOS22 select:focus-visible{outline:2px solid var(--boscold);outline-offset:2px}
#bnBusinessOS22 button.bos-primary{background:var(--bosaccent);color:#18202a;border-color:var(--bosaccent)}#bnBusinessOS22[data-theme=light] button.bos-primary{color:#fff}
#bnBusinessOS22 button[aria-current=true]{border:2px solid var(--bosaccent);color:var(--bosaccent)}
#bnBusinessOS22 .bos-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
#bnBusinessOS22 .bos-card{display:flex;flex-direction:column;justify-content:space-between;align-items:stretch;text-align:right;gap:5px;min-height:114px;background:var(--bospanel);border-radius:14px;padding:10px}
#bnBusinessOS22 .bos-card span{font-size:12px;color:var(--bossub)}#bnBusinessOS22 .bos-card strong{font-size:14px}#bnBusinessOS22 .bos-card[data-ok=true]{border-color:var(--boscold)}#bnBusinessOS22 .bos-num{font-size:22px;color:var(--bosaccent);font-weight:800;font-variant-numeric:tabular-nums}
#bnBusinessOS22 .bos-meter{background:var(--bosbg);height:9px;border-radius:20px;overflow:hidden}#bnBusinessOS22 .bos-meter>span{display:block;height:100%;background:var(--bosaccent);border-radius:20px;transition:width .25s ease}
#bnBusinessOS22 .bos-field{display:grid;gap:4px;font-size:13px;color:var(--bostext)}#bnBusinessOS22 input,#bnBusinessOS22 select,#bnBusinessOS22 textarea{width:100%;min-height:44px;padding:10px;border:1px solid var(--bosedge);border-radius:10px;background:var(--bosbg);color:var(--bostext);font:inherit;font-size:14px}
#bnBusinessOS22 textarea{min-height:86px;resize:vertical}#bnBusinessOS22 .bos-formgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
#bnBusinessOS22 .bos-list{display:grid;gap:7px}#bnBusinessOS22 .bos-entry{display:grid;gap:6px;border:1px solid var(--bosedge);border-radius:11px;padding:9px;overflow-wrap:anywhere}
#bnBusinessOS22 .bos-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}#bnBusinessOS22 .bos-tabs button{font-size:12px;padding:6px}
#bnBusinessOS22 .bos-note{border-inline-start:3px solid var(--boscold);padding-inline-start:9px}#bnBusinessOS22 .bos-error{color:#ffb5a8}
#bnBusinessOS22 .bos-commands{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
#bnBusinessOS22 .bos-chip{display:inline-block;color:var(--boscold);font-size:12px}#bnBusinessOS22 .bos-detail-title{display:flex;align-items:center;gap:8px;justify-content:space-between}
#bnCockpit13 .bos-launch22{background:#ffb660;color:#172331;border:1px solid #ffd08e;border-radius:12px;padding:8px 13px;font:inherit;font-weight:800;min-height:44px;max-width:100%;text-align:right;grid-column:1/-1}
@media(min-width:850px){#bnBusinessOS22 .bos-layout{grid-template-columns:minmax(0,1.4fr) minmax(280px,.8fr)}#bnBusinessOS22 .bos-card{min-height:128px}}
@media(max-width:350px){#bnBusinessOS22{padding:7px}#bnBusinessOS22 .bos-card{min-height:105px;padding:7px}#bnBusinessOS22 .bos-card strong{font-size:12px}#bnBusinessOS22 .bos-tabs button{font-size:11px;padding:5px}#bnBusinessOS22 .bos-formgrid{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){#bnBusinessOS22 *{transition:none!important}}
`;document.head.append(sheet);
home.after(page);
if(!PG.some(p=>p[0]===RID))PG.push([RID,'مدل کسب‌وکار']);
PGN2[RID]='مدل کسب‌وکار';
if(!MM[RID])MM[RID]={id:RID,t:'مدل کسب‌وکار',ic:'chart',d:'بوم ۹ بخشی، استراتژی، اقدامات و شواهد',c:'or'};
if(!MODS.some(m=>m[0]===RID))MODS.push([RID,'chart','مدل کسب‌وکار','بوم ۹ بخشی و برنامه اجرا','or']);
const launch=btn('مدل کسب‌وکار · بوم ۹ بخشی',()=>{if(allowed())go(RID)},'bos-launch22');launch.hidden=true;
const cockpit=$('bnCockpit13'),banner=cockpit?.querySelector('.bc13-banner');(banner||cockpit||home).append(launch);
let tab='canvas',selected='',scope=null;
function model(create=false){
 if(!allowed())return null;
 const cur=D[KEY];if(cur&&cur.schema===1&&cur.blocks&&typeof cur.blocks==='object')return cur;
 if(cur!==undefined)return null; // incompatible schema: preserve, don't replace
 if(!create)return {schema:1,profile:{},blocks:{},review:{}};
 const m={schema:1,profile:{},blocks:{},review:{},created:new Date().toISOString()};D[KEY]=m;return m
}
function mutate(fn){if(!allowed()||scope?.user!==U.u||scope?.data!==D)return false;const m=model(true);if(!m){flash('نسخه دادهٔ این مدل قابل ویرایش نیست');return false}fn(m);m.updated=new Date().toISOString();sv();return true}
const list=(m,id)=>Array.isArray(m.blocks[id]?.docs)?m.blocks[id].docs:[];
function links(id){return Array.isArray(D.t)?D.t.filter(t=>t&&t.bos22?.block===id&&t.bos22?.schema===1):[]}
function docs(){try{return typeof bnCoreList17419==='function'?bnCoreList17419().filter(x=>bnCoreAllowed17419(x)):[]}catch{return []}}
const field=(label,kind,val='',opts=[])=>{const l=el('label',label,'bos-field');let n=el(kind==='textarea'?'textarea':kind==='select'?'select':'input');if(kind==='select'){for(const [v,t] of opts){const o=el('option',t);o.value=v;n.append(o)}}else if(kind!=='textarea')n.type=kind; n.value=val??'';l.append(n);return [l,n]};
const panel=(title)=>{let p=el('section',null,'bos-panel');if(title)p.append(el('h3',title));return p};
const row=(...children)=>{const r=el('div',null,'bos-row');r.append(...children);return r};
function nav(id){if(canOpen(id))go(id)}
function routeBtn(id){return btn(PGN2[id]||MM[id]?.t||id,()=>nav(id))}
function prog(m){return blocks.filter(([id])=>m.blocks[id]?.status==='approved').length}
function draw(){
 if(!allowed()||CUR!==RID){page.replaceChildren();return}
 scope={user:U.u,data:D};const m=model();page.replaceChildren();page.dataset.theme=$('bnCommand30')?.dataset.theme||'dark';
 if(!m){page.append(el('p','دادهٔ مدل با این نسخه سازگار نیست؛ حفظ شده و هیچ تغییری اعمال نشد.'));return}
 const head=el('div',null,'bos-hero'),h=el('div',null,'bos-row bos-spread');h.append(el('h2','مدل عملیاتی کسب‌وکار'),btn('بازگشت',()=>{if(selected){selected='';draw()}else go('home')}));head.append(h);
 const total=prog(m),count=blocks.reduce((a,[id])=>a+links(id).filter(t=>!t.x).length,0),stats=row(el('strong',faN(total)+' از ۹ بخش تأییدشده','bos-num'),el('small',faN(count)+' اقدام باز'));
 const meter=el('div',null,'bos-meter'),fill=el('span');fill.style.width=(total/9*100)+'%';meter.setAttribute('role','progressbar');meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax','9');meter.setAttribute('aria-valuenow',String(total));meter.append(fill);
 head.append(el('p',m.profile?.name||'ابتدا کسب‌وکار و اولویت خود را مشخص کنید.'),stats,meter);
 const tabs=el('nav',null,'bos-tabs');for(const [id,title] of [['canvas','بوم'],['strategy','استراتژی'],['actions','اقدامات'],['files','اسناد و ابزار']]){let b=btn(title,()=>{tab=id;selected='';draw()});b.setAttribute('aria-current',String(tab===id));tabs.append(b)}head.append(tabs);page.append(head);
 if(tab==='canvas'&&selected){drawBlock(m,selected);return}
 if(tab==='canvas'){let layout=el('div',null,'bos-layout'),left=panel('بوم ۹ بخشی'),grid=el('div',null,'bos-grid');
  for(const [i,b] of blocks.entries()){const [id,title]=b,rec=m.blocks[id]||{},card=btn('',()=>{selected=id;draw()},'bos-card');card.dataset.ok=String(rec.status==='approved');card.append(el('span',faN(i+1)),el('strong',title),el('span',statusNames[rec.status]||statusNames.unknown));grid.append(card)}left.append(grid);layout.append(left);
  const next=blocks.find(b=>m.blocks[b[0]]?.status!=='approved');let right=panel('مسیر پیشنهادی');
  right.append(el('p','وضع موجود ← شواهد ← تصمیم ← اقدام ← بازبینی'));if(next)right.append(btn('ادامه: '+next[1],()=>{selected=next[0];draw()},'bos-primary'));
  right.append(btn('تعریف و تحلیل کسب‌وکار',()=>{tab='strategy';draw()}),el('p','هر تصمیم به اقدام واقعی، شاخص و مدرک متصل می‌شود. هیچ دادهٔ موجود حذف یا کپی نمی‌شود.','bos-note'));layout.append(right);page.append(layout);return
 }
 if(tab==='strategy'){drawStrategy(m);return}
 if(tab==='actions'){drawActions(m);return}
 drawFiles(m)
}
function drawStrategy(m){
 const p=panel('تصویر وضعیت موجود و هدف');const form=el('form');form.className='bos-list';const specs=[['name','نام کسب‌وکار','text'],['purpose','هدف و دلیل فعالیت','textarea'],['current','وضعیت فعلی و شواهد','textarea'],['strength','نقاط قوت و فرصت‌ها','textarea'],['risk','موانع، ضعف‌ها و تهدیدها','textarea'],['future','نتیجهٔ مطلوب قابل سنجش','textarea'],['priority','اولویت راهبردی ۹۰ روزه','textarea'],['review','تاریخ بازبینی','date']];const values={};
 for(const [id,title,kind] of specs){const [l,n]=field(title,kind,m.profile?.[id]);values[id]=n;form.append(l)}
 const sub=el('button','ذخیره تحلیل و هدف','bos-primary');sub.type='submit';form.append(sub);form.onsubmit=e=>{e.preventDefault();if(!plain(values.name.value,160)){flash('نام کسب‌وکار لازم است');return}if(mutate(mm=>{const profile={...mm.profile};for(const [id,n] of Object.entries(values))profile[id]=plain(n.value,id==='name'?160:2500);mm.profile=profile})){flash('تحلیل ذخیره شد');draw()}};
 const q=el('p','پرسش راهنما: واقعاً چه نتیجه‌ای می‌خواهید، چه شواهدی دارید و نخستین اقدام قابل سنجش چیست؟','bos-note');p.append(q,form);const a=panel('ابزارهای مرتبط');const r=row(...['bnOkr13','pmd','fin','orgIntel25'].filter(canOpen).map(routeBtn));a.append(r);page.append(p,a)
}
function drawBlock(m,id){
 const b=blocks.find(x=>x[0]===id);if(!b)return;const [,title,question,desc,...routes]=b,rec=m.blocks[id]||{};
 const layout=el('div',null,'bos-layout'),p=panel(title);p.append(el('p',question,'bos-note'),el('p',desc));let form=el('form');form.className='bos-list';
 const specs=[['current','وضعیت موجود','textarea'],['hypothesis','فرضیه / نیاز و مسئله','textarea'],['evidence','شواهد و نتیجهٔ آزمون','textarea'],['decision','تصمیم و راهبرد','textarea'],['metric','شاخص سنجش','text'],['unit','واحد شاخص','text'],['baseline','مقدار فعلی','text'],['target','هدف کمی','text'],['owner','مسئول','text'],['review','تاریخ بازبینی','date'],['status','وضعیت اعتبارسنجی','select']];
 const inputs={};let compact=el('div',null,'bos-formgrid');for(const [key,t,k] of specs){let [l,n]=field(t,k,rec[key]??(key==='status'?'unknown':''),Object.entries(statusNames));inputs[key]=n;(k==='textarea'?form:compact).append(l)}form.append(compact);
 const sub=el('button','ذخیره این بخش','bos-primary');sub.type='submit';form.append(sub);form.onsubmit=e=>{e.preventDefault();const values={};for(const [k,n] of Object.entries(inputs))values[k]=plain(n.value,2500);if(values.status==='approved'&&(!values.evidence||!values.decision||!values.owner||!values.metric||!values.target||!values.review)){flash('برای تأیید: شواهد، تصمیم، مسئول، شاخص، هدف و بازبینی را کامل کنید');return}if(mutate(mm=>{mm.blocks[id]={...mm.blocks[id],...values,updated:new Date().toISOString()}})){flash('بخش ذخیره شد');draw()}};
 p.append(form);layout.append(p);
 const side=el('div',null,'bos-list'),tools=panel('ابزارهای همین بخش');tools.append(row(...routes.filter(canOpen).map(routeBtn)));side.append(tools);
 const evidence=panel('پیوند به اسناد موجود'),available=docs(),saved=list(m,id);const pick=field('انتخاب از کتابخانه','select','',[['','انتخاب سند'],...available.map(x=>[x.id,x.name])]);evidence.append(pick[0],btn('اتصال سند',()=>{const doc=available.find(x=>x.id===pick[1].value);if(!doc)return;if(mutate(mm=>{const old=mm.blocks[id]||{};mm.blocks[id]={...old,docs:[...new Set([...(Array.isArray(old.docs)?old.docs:[]),doc.id])]}})){flash('سند پیوند خورد');draw()}}));
 for(const k of saved){const doc=available.find(x=>x.id===k),line=el('div',null,'bos-entry');line.append(el('strong',doc?.name||'سند ارجاع‌شده (در دسترس نیست)'),btn('قطع پیوند بدون حذف اصل',()=>{if(mutate(mm=>{mm.blocks[id].docs=mm.blocks[id].docs.filter(x=>x!==k)}))draw()}));evidence.append(line)}side.append(evidence);
 const task=panel('تبدیل تصمیم به اقدام واقعی');task.append(el('p','اقدام در دفتر اقدامات فعلی ثبت می‌شود؛ فهرست مستقل ساخته نمی‌شود.'));
 const titleInput=field('عنوان اقدام','text'),ownerInput=field('مسئول','text',rec.owner||''),due=field('موعد','date',rec.review||''),tf=el('form',null,'bos-list');tf.append(titleInput[0],ownerInput[0],due[0]);let tb=el('button','ثبت اقدام','bos-primary');tb.type='submit';tf.append(tb);tf.onsubmit=e=>{e.preventDefault();if(!allowed()||!can('tasks')||scope?.data!==D||scope?.user!==U.u)return;const t=plain(titleInput[1].value,220),o=plain(ownerInput[1].value,120),d=due[1].value;if(!t||!o||!d){flash('عنوان، مسئول و موعد را تکمیل کنید');return}if(!Array.isArray(D.t)){flash('دفتر اقدامات در دسترس نیست');return}if(links(id).some(x=>!x.x&&x.t===t&&x.o===o&&x.d===d)){flash('این اقدام قبلاً ثبت شده');return}if(mutate(mm=>{if(!mm.blocks[id])mm.blocks[id]={};D.t.unshift({id:globalThis.crypto?.randomUUID?.()||'bos-'+Date.now()+'-'+Math.random().toString(36).slice(2),by:U.u,t,o,d,r:'',p:'',lm:15,x:0,imp:0,n:0,rp:'',bos22:{schema:1,block:id}})})){flash('در اقدامات ثبت شد');draw()}};
 task.append(tf);showTasks(task,links(id));side.append(task);layout.append(side);page.append(layout)
}
function showTasks(p,arr){for(const t of arr){const c=el('div',null,'bos-entry');c.append(el('strong',t.t),el('small',[t.x?'انجام شده':'باز',t.o,t.d].filter(Boolean).join(' · ')));p.append(c)}if(arr.length&&canOpen('tasks'))p.append(routeBtn('tasks'));if(!arr.length)p.append(el('p','هنوز اقدامی ثبت نشده است.'))}
function drawActions(m){const p=panel('اقدامات متصل به بوم'),all=blocks.flatMap(([id,title])=>links(id).map(t=>({t,title,id})));for(const {t,title,id} of all){const c=el('div',null,'bos-entry');c.append(el('span',title,'bos-chip'),el('strong',t.t),el('small',[t.x?'انجام شده':'باز',t.o,t.d].filter(Boolean).join(' · ')),btn('بخش مرتبط',()=>{tab='canvas';selected=id;draw()}));p.append(c)}if(!all.length)p.append(el('p','از صفحه هر بخش، یک تصمیم را به اقدام تبدیل کنید.'));if(canOpen('tasks'))p.append(routeBtn('tasks'));page.append(p)}
function drawFiles(m){const p=panel('کتابخانه واحد؛ بدون نسخه تکراری'),available=docs(),used=new Set(blocks.flatMap(([id])=>list(m,id)));p.append(el('p',faN(available.length)+' سند مجاز موجود؛ '+faN(used.size)+' ارجاع یکتا در مدل.'));const [fl,search]=field('جستجوی سند','search');const results=el('div',null,'bos-list');function refresh(){results.replaceChildren();const q=plain(search.value,120);const matches=available.filter(x=>!q||x.name.includes(q)).slice(0,60);for(const x of matches){let c=el('div',null,'bos-entry');c.append(el('strong',x.name),el('small',used.has(x.id)?'پیوند داده شده':'در کتابخانه اصلی'));results.append(c)}if(!matches.length)results.append(el('p','سندی یافت نشد.'))}search.oninput=refresh;p.append(fl,results);p.append(row(...['vault','catalog','bkp'].filter(canOpen).map(routeBtn)));refresh();page.append(p);
 const commands=panel('فرمان‌ها و ابزارهای یکپارچه'),[ql,q]=field('جستجو در ابزارها','search'),out=el('div',null,'bos-commands');
 const unique=[...new Set(blocks.flatMap(b=>b.slice(4)).concat(['bnOkr13','cal','meet','settings','business185','bkp','vault','letters','tools','gal','promo36026','plab','invest','pmd']))].filter(canOpen);
 function renderTools(){out.replaceChildren();for(const id of unique){let label=PGN2[id]||MM[id]?.t||id;if(!q.value||label.includes(q.value))out.append(routeBtn(id))}if(!out.childElementCount)out.append(el('p','ابزاری یافت نشد.'))}q.oninput=renderTools;commands.append(ql,out);renderTools();page.append(commands)}
const oldGo=go;go=function(id){if(id===RID&&!allowed())return;const r=oldGo.apply(this,arguments);launch.hidden=!allowed();if(CUR===RID)draw();else {page.replaceChildren();scope=null}return r};
const oldRender=render;render=function(){const r=oldRender.apply(this,arguments);launch.hidden=!allowed();if(CUR===RID&&(!allowed()||scope?.user!==U?.u||scope?.data!==D))draw();return r};
const oldLock=lockUI;lockUI=function(){page.replaceChildren();launch.hidden=true;tab='canvas';selected='';scope=null;return oldLock.apply(this,arguments)};
// Exact read-only navigation; no guessing, no writes, no external model.
const aliases={
 'خانه':'home','داشبورد':'home','گالری':'gal','گالری محصولات':'gal','پروژه ها':'projects','پروژه':'projects','اقدامات':'tasks','کارها':'tasks','تقویم':'cal','مشتریان':'contacts','مخاطبین':'contacts','فروش':'sales','پیش فاکتور':'sales','مالی':'fin','امور مالی':'fin','اسناد':'vault','کتابخانه':'vault','کاتالوگ':'catalog','سازمان':'org','همکاران':'team','گردش کار':'workflow30','بازاریابی':'mkt','جلسات':'meet','تنظیمات':'settings','پشتیبان گیری':'bkp','هادی و جارویس':'business185','مدل کسب و کار':RID,'بوم کسب و کار':RID,'بوم مدل کسب و کار':RID,'مدل عملیاتی کسب و کار':RID,'شاخص های عملکرد':'bnOkr13'
};
function voiceRoute(raw){
 const q=String(raw||'').normalize('NFKC').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[‌‍]/g,' ').replace(/[؟?!،.؛]/g,' ').replace(/\s+/g,' ').trim().replace(/^(?:هادی|بناگر)\s+/,'').replace(/^لطفاً?\s+/,'').replace(/\s+لطفاً?$/,'');
 let m=q.match(/^(?:باز کن|باز کنید|برو به|بریم به|نمایش بده|نشون بده|نشان بده)\s+(?:صفحه\s+)?(.+)$/)||q.match(/^(?:صفحه\s+)?(.+?)\s+(?:(?:را|رو)\s+)?(?:باز کن|باز کنید|نمایش بده|نشون بده|نشان بده)$/);
 let name=m?.[1]||'';if(!name&&['مدل کسب و کار','بوم کسب و کار','بوم مدل کسب و کار','مدل عملیاتی کسب و کار'].includes(q))name=q;
 return Object.prototype.hasOwnProperty.call(aliases,name)?aliases[name]:null
}
function voiceNavigate(raw){const id=voiceRoute(raw);if(!id)return false;if(!U||!can(id)||!$(id)?.classList.contains('pgx')||(id===RID&&!allowed())){flash('به این بخش دسترسی ندارید');return true}go(id);flash((PGN2[id]||MM[id]?.t||'صفحه')+' باز شد');return true}
window.BanagarRouteVoice22=Object.freeze({resolve:voiceRoute,open:voiceNavigate});
if(typeof nlu==='function'){const oldNLU=nlu;nlu=function(q){const id=voiceRoute(q);if(id){if(!U||!can(id)||!$(id)?.classList.contains('pgx')||(id===RID&&!allowed()))return {reply:'به این بخش دسترسی ندارید.',actions:[]};return {reply:'',actions:[{type:'go',page:id}]}}return oldNLU.apply(this,arguments)}}
if(typeof vproc==='function'){const oldProc=vproc;vproc=async function(q){if(voiceNavigate(q))return;return oldProc.apply(this,arguments)}}
if(typeof vcmd==='function'){const oldCmd=vcmd;vcmd=async function(){if(!U)return;if(typeof VB!=='undefined'&&!VB&&!confirm('میکروفون برای تشخیص فرمان فارسی فعال شود؟ می‌توانید هر زمان آن را متوقف کنید.'))return;return oldCmd.apply(this,arguments)}}
launch.hidden=!allowed();
})();
