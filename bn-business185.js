/* BANAGAR 18.5 | Shared permission-aware command system and explicit private integrations. */
;(()=>{
'use strict';
const home=$('home'),app=$('app');if(!home||!app||$('business185'))return;
const E=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const B=(text,action,cls)=>{const n=E('button',text,cls);n.type='button';n.onclick=action;return n};
const route=id=>!!U&&!!$(id)?.classList.contains('pgx')&&can(id);
const admin=()=>!!U&&U.role==='admin'&&can('business185');
const workspace=()=>typeof WS12==='string'?WS12:'main';
const brand=()=>typeof BRAND12==='function'?BRAND12():'بناگر';
const style=E('style');style.textContent=`
#lcw .lc-g{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:8px 4px!important}
#lcw .lc-a{min-width:0;white-space:normal;overflow-wrap:anywhere;padding:4px 1px}
#lcw .lc-a .lc-i{width:clamp(48px,12vw,56px);height:clamp(48px,12vw,56px)}
#lcw .lc-a>b{font-size:clamp(10px,2.7vw,14px);line-height:1.55}#lcw .lc-a>small{font-size:10px;line-height:1.4}
#bnCommand30 .cc-mobile-stations{grid-template-columns:repeat(4,minmax(0,1fr))!important}
#bnCommand30 .cc-mobile-stations button{display:grid;justify-items:center;min-height:60px;font-size:clamp(10px,1.1vw,13px)}
#bnControl185,#business185{direction:rtl;color:var(--tx,#edf3fd);min-width:0}
#bnControl185{padding:12px;border:1px solid var(--cc-line,var(--ln,#34455a));background:var(--cc-surface,var(--cd,#13243b));color:var(--cc-ink,var(--tx));border-radius:16px;margin:10px 0}
#bnControl185 h3{margin:0 0 8px;font-size:15px;color:inherit}#bnControl185 h4{margin:12px 0 6px;font-size:12px;color:inherit}
#bnControl185 .bn185grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}
#bnControl185 .bn185grid button{font:inherit;font-size:11px;min-height:63px;font-weight:650;display:grid;align-content:center;justify-items:center;gap:5px;text-align:center;padding:5px 2px;border-radius:12px;border:1px solid var(--cc-line,var(--ln,#415474));background:var(--cc-surface,var(--cd2,#18314b));color:inherit;white-space:normal;overflow-wrap:anywhere}
#bnControl185 .bn185icon{width:23px;height:23px;color:var(--or,#fb9425)}#bnControl185 svg{width:100%;height:100%;stroke:currentColor;fill:none}#bnControl185 .toggler{min-height:38px;margin-top:8px}
#business185 .bn185panel{border:1px solid var(--ln,#334a65);border-radius:18px;padding:14px;margin:12px 0;background:var(--cd,#13243b)}
#business185 h3{margin:0 0 12px;color:inherit}#business185 .bn185row{display:flex;flex-wrap:wrap;gap:7px}#business185 .bn185row button{flex:1;min-width:110px}
#business185 input,#business185 textarea{width:100%;max-width:100%;box-sizing:border-box;font:inherit}
#business185 .bn185list{display:grid;gap:6px;max-height:52vh;overflow:auto;overflow-wrap:anywhere}
#business185 .bn185item{padding:10px;border:1px solid var(--ln,#334a65);border-radius:9px;text-align:right;white-space:pre-wrap;background:var(--cd2,#162b42);color:inherit}
#business185 .bn185status{font-size:13px;line-height:1.8;white-space:pre-wrap;overflow-wrap:anywhere}
@media(min-width:900px){#bnControl185 .bn185grid button{font-size:13px;min-height:68px}#bnControl185 .bn185icon{width:27px;height:27px}}
`;document.head.append(style);
const panel=E('section',null,'pgx');panel.id='business185';app.querySelector('main').append(panel);
PGN2.business185='کنترل فرمان‌های کسب‌وکار';
if(Array.isArray(PG)&&!PG.some(x=>x[0]==='business185'))PG.push(['business185',PGN2.business185]);
if(typeof MM==='object')MM.business185={id:'business185',ic:'org',t:PGN2.business185,d:'هادی، جارویس و CRM واتساپ',c:'or'};
if(typeof MODS!=='undefined'&&!MODS.some(m=>m[0]==='business185'))MODS.push(['business185','org',PGN2.business185,'هادی و CRM واتساپ','or']);
const oldCan=can;can=id=>id==='business185'?!!U&&U.role==='admin'&&oldCan(id):oldCan(id);
const head=E('div',null,'sh'),title=E('h2','کنترل فرمان‌های کسب‌وکار'),back=B('اتاق فرمان',()=>go('home'),'sm s');head.append(title,back);panel.append(head);
let session=null,seq=0,currentUser=null,currentData=null;
const status=E('p','هنوز به سرویس خصوصی متصل نشده‌اید.','bn185status');status.setAttribute('role','status');
const settings=E('section',null,'bn185panel'),key=E('input'),keyLabel=E('label','کلید اتصال خصوصی محلی');
key.type='password';key.autocomplete='off';key.placeholder='کلید سرویس روی ویندوز';key.id='bn185Key';keyLabel.htmlFor=key.id;
const connect=B('بررسی و اتصال',async()=>{
 if(!admin())return;const token=key.value.trim();if(token.length<32){status.textContent='کلید اتصال را از ویندوز دریافت کنید.';return}
 if(!confirm('اتصال به سرویس خصوصی روی همین رایانه؟ کلید فقط تا پایان نشست در حافظه می‌ماند.'))return;
 clear(false);session={token,workspace:workspace(),who:U,data:D,mode:'loopback'};key.value='';await refresh();
},'p');
const nativeConnect=B('استفاده از اتصال جفت‌شده گوشی',async()=>{
 if(!admin()||workspace()!=='main'||!window.BanagarHadi?.isNative)return;
 if(!confirm('استفاده از سرویس کسب‌وکار ویندوز جفت‌شده؟ فقط مدیر مجاز.'))return;
 clear(false);session={workspace:workspace(),who:U,data:D,mode:'native'};await refresh();
},'p');nativeConnect.hidden=!window.BanagarHadi?.isNative;
const end=B('قطع اتصال',()=>clear(true),'s');
const guide=E('p','در ویندوز سرویس خصوصی را اجرا کنید. در اپ Android، اتصال امن کتابخانه شبکه و اجازه گفت‌وگو/CRM ویندوز لازم است. کلیدهای اصلی WhatsApp و OpenJarvis هرگز وارد اپ یا GitHub نمی‌شوند.','mu');
const row=E('div',null,'bn185row');row.append(connect,nativeConnect,end);settings.append(E('h3','اتصال خصوصی و برند'),guide,keyLabel,key,row,status);
panel.append(settings);
const chat=E('section',null,'bn185panel'),q=E('textarea');q.rows=3;q.maxLength=3500;q.placeholder='پیام به هادی یا درخواست پیش‌نویس پاسخ…';q.setAttribute('aria-label','پیام به هادی');
const answer=E('p','','bn185status');answer.setAttribute('aria-live','polite');
const generate=B('پاسخ هادی',async()=>{if(!q.value.trim())return;await work(async()=>{const r=await call('chat',{text:q.value.trim()});if(typeof r.answer!=='string')throw Error('پاسخ نامعتبر');return ()=>{answer.textContent=r.answer}})},'p');
const copy=B('کپی پیش‌نویس',async()=>{if(!admin()||!answer.textContent)return;try{await navigator.clipboard.writeText(answer.textContent);toast('پیش‌نویس کپی شد')}catch{toast('کپی در دسترس نیست')}},'s');
const speech=B('خواندن پاسخ با صدای هادی',async()=>{if(!admin()||!answer.textContent)return;try{if(typeof speakSharedAmir==='function')await speakSharedAmir(answer.textContent);else toast('موتور گفتار را از تنظیمات فعال کنید')}catch{toast('صدای هادی در دسترس نیست')}},'s');
const chatRow=E('div',null,'bn185row');chatRow.append(generate,copy,speech);chat.append(E('h3','هادی – OpenJarvis'),q,chatRow,answer);panel.append(chat);
const crm=E('section',null,'bn185panel'),crmTitle=E('h3','CRM واتساپ | '+brand()),crmStatus=E('p','اتصال رسمی WACRM هنوز تأیید نشده است.','mu'),list=E('div',null,'bn185list');
let dashboard='',next='',listOp='',listBody={};
const loadList=(op,body={},append=false)=>work(async()=>{const r=await call(op,body);if(!Array.isArray(r.items))throw Error('فهرست نامعتبر');return ()=>{if(!append)list.replaceChildren();listOp=op;listBody=body;next=r.next||'';for(const item of r.items){if(op==='conversations'){const btn=B([item.name||item.phone||'گفتگو',item.status].filter(Boolean).join(' · '),()=>loadList('messages',{id:item.id}),'bn185item');list.append(btn)}else if(op==='messages'){list.append(E('div',[(item.direction==='inbound'?'دریافتی':'ارسالی'),item.text||'['+(item.type||'پیام')+']',item.status].filter(Boolean).join('\n'),'bn185item'))}else list.append(E('div',[item.name||'بدون نام',item.phone,item.company].filter(Boolean).join(' · '),'bn185item'))}if(!list.childElementCount)list.append(E('p','موردی برای نمایش نیست.','mu'));more.hidden=!next}});
const contacts=B('مخاطبین',()=>loadList('contacts'),'s'),inbox=B('صندوق گفتگو',()=>loadList('conversations'),'s'),more=B('صفحه بعد',()=>{if(next&&listOp)loadList(listOp,{...listBody,cursor:next},true)},'s');more.hidden=true;
const openCRM=B('پنل اپراتورها، فروش و کمپین‌ها',()=>{if(!admin()||!dashboard)return;let u;try{u=new URL(dashboard)}catch{return}if(u.protocol!=='https:'&&!(u.protocol==='http:'&&['127.0.0.1','localhost'].includes(u.hostname)))return;if(!confirm('پنل رسمی همین حساب WACRM باز شود؟'))return;if(window.BanagarDesktop?.openHost&&u.protocol==='https:')window.BanagarDesktop.openHost(u.origin);else window.open(u.origin,'_blank','noopener,noreferrer')},'p');openCRM.disabled=true;
const crmRow=E('div',null,'bn185row');crmRow.append(contacts,inbox,openCRM);crm.append(crmTitle,crmStatus,crmRow,list,more,E('p','ارسال انبوه، پاسخ خودکار، تعیین اپراتور و مراحل فروش در پنل رسمی WACRM پس از اتصال حساب و تأیید مدیر؛ هادی از این صفحه فقط پیش‌نویس تهیه می‌کند.','mu'));panel.append(crm);
const business=E('section',null,'bn185panel');business.append(E('h3','مدیریت برند و گردش کار'),E('p','فضای کاری هر برند نسخه و اطلاعات مستقل دارد؛ داده جاری را پاک نکنید.'),B('کسب‌وکارها / برند مستقل',()=>{if(route('ws12'))go('ws12')},'s'),B('بازاریابی ۳۶۰ درجه',()=>{if(route('promo36026'))go('promo36026')},'s'),B('پشتیبان‌گیری',()=>{if(route('bkp'))go('bkp')},'s'));panel.append(business);
function clear(show){seq++;session=null;dashboard='';next='';listOp='';key.value='';q.value='';answer.textContent='';list.replaceChildren();more.hidden=true;openCRM.disabled=true;crmStatus.textContent='اتصال رسمی WACRM هنوز تأیید نشده است.';if(show)status.textContent='اتصال قطع شد.'}
function valid(s=session){return !!s&&s===session&&admin()&&s.workspace===workspace()&&s.who===U&&s.data===D}
async function call(op,body={}){
 const s=session;if(!valid(s))throw Error('ابتدا اتصال خصوصی را برقرار کنید.');
 let r;
 if(s.mode==='native'){r=await window.BanagarHadi.hadiLan('hadiLanBusiness',{op,workspace:s.workspace,body},270000)}
 else{
  const result=await fetch('http://127.0.0.1:17828/v1/business',{method:'POST',headers:{Authorization:'Bearer '+s.token,'Content-Type':'application/json'},body:JSON.stringify({workspace:s.workspace,op,body}),cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(250000)});
  if(!result.ok)throw Error('اتصال محلی ناموفق است.');r=await result.json();
 }
 if(!valid(s)||!r?.ok)throw Error('اتصال، مجوز یا فضای کاری معتبر نیست.');return r;
}
let pending=false;
async function work(task){if(pending||!admin())return;const n=seq;pending=true;status.textContent='در حال بررسی…';try{const apply=await task();if(n===seq&&valid()){apply();status.textContent='پاسخ سرویس خصوصی دریافت شد.'}}catch(e){if(n===seq)status.textContent=e.message||'اتصال ناموفق است.'}finally{pending=false}}
async function refresh(){await work(async()=>{const r=await call('status');return ()=>{status.textContent='اتصال بررسی شد.';dashboard=r.crm?.ok?r.crm.dashboard:'';openCRM.disabled=!dashboard;crmStatus.textContent=r.crm?.ok?'حساب: '+r.crm.name+' · اتصال تأیید شد':'WACRM هنوز نصب یا تنظیم نشده است.';generate.disabled=!r.jarvis?.ok;guide.textContent=r.jarvis?.ok?'OpenJarvis آماده است: '+r.jarvis.model:'OpenJarvis هنوز آماده نیست؛ تنظیمات ویندوز و مدل را بررسی کنید.'}})}
window.BanagarBusiness185=Object.freeze({async ask(text){if(!valid()||!confirm('همین پیام به OpenJarvis خصوصی ارسال شود؟'))return null;const r=await call('chat',{text});return r.answer},ready:()=>valid()});
const groups=[
 ['فروش و توسعه بازار',[['sales','فروش','receipt'],['contacts','مشتریان','users'],['mkt','بازاریابی','mega'],['promo36026','بازاریابی ۳۶۰','target'],['catalog','کاتالوگ','file'],['business185','CRM واتساپ','org'],['gal','گالری','image'],['imp','ورود CRM','download']]],
 ['مدیریت و عملیات',[['projects','پروژه‌ها','building'],['tasks','اقدامات','check'],['desk27','برنامه روزانه','cal'],['hadiOffice','دفتر مجازی','org'],['orgIntel25','مهندسی و دانش','layers'],['vault','کتابخانه','folder'],['contracts','قراردادها','file'],['fin','مالی','chart']]],
 ['هسته و سازمان',[['aic','هادی','mic'],['business185','کنترل فرمان','org'],['hadiLan','شبکه خصوصی','share'],['ws12','برندها','swap'],['team','ادمین و تیم','users'],['settings','تنظیمات','gear'],['bkp','پشتیبان','folder'],['upd','به‌روزرسانی','spark']]]
];
const squad=E('section');squad.id='bnControl185';squad.append(E('h3','تمام امکانات اتاق فرمان'));
const cards=E('div'),allWrap=E('div');let expanded=false;allWrap.hidden=true;
const moreModules=B('همه امکانات',()=>{expanded=!expanded;allWrap.hidden=!expanded;moreModules.textContent=expanded?'نمایش کمتر':'همه امکانات'},'toggler');
squad.append(cards,moreModules,allWrap);
const mount=()=>{const room=$('bnCommand30');if(room&&home.firstElementChild!==room)home.prepend(room);const dest=room?.querySelector('.cc-center')||home;if(squad.parentNode!==dest){if(dest===home)dest.prepend(squad);else{const lower=dest.querySelector('.cc-bottom');if(lower)dest.insertBefore(squad,lower);else dest.append(squad)}}};
function tile(id,label,ico){const b=B('',()=>{if(route(id))go(id)}),icoEl=E('span',null,'bn185icon');icoEl.setAttribute('aria-hidden','true');icoEl.innerHTML=ic(ico||'grid');b.append(icoEl,E('span',label));return b}
let signature='';
function sync(){if(!U){clear(false);signature='';squad.hidden=true;return}if(currentUser!==U||currentData!==D){clear(false);currentUser=U;currentData=D;signature=''}mount();squad.hidden=false;
 const seen=new Set(),shown=groups.map(([name,items])=>[name,items.filter(x=>{if(!route(x[0])||seen.has(x[0]))return false;seen.add(x[0]);return true})]).filter(x=>x[1].length);
 const rest=Object.entries(PGN2).filter(([id])=>!seen.has(id)&&!['home','mods'].includes(id)&&route(id));const sig=JSON.stringify([shown,rest,brand()]);if(sig===signature)return;signature=sig;
 cards.replaceChildren();for(const [label,items] of shown){const grid=E('div',null,'bn185grid');for(const x of items)grid.append(tile(...x));cards.append(E('h4',label),grid)}
 allWrap.replaceChildren();const grid=E('div',null,'bn185grid');for(const [id,label] of rest)grid.append(tile(id,String(label),typeof MM==='object'?MM[id]?.ic:'grid'));allWrap.append(grid);moreModules.hidden=!rest.length;
 title.textContent='کنترل فرمان‌های '+brand();crmTitle.textContent='CRM واتساپ | '+brand();nativeConnect.hidden=!window.BanagarHadi?.isNative||workspace()!=='main';
}
const oldGo=go;go=function(){const r=oldGo.apply(this,arguments);sync();return r};
const oldRender=render;render=function(){const r=oldRender.apply(this,arguments);sync();return r};
const oldLock=lockUI;lockUI=function(){clear(false);signature='';currentUser=currentData=null;return oldLock.apply(this,arguments)};
sync();
})();
