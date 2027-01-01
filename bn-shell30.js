/* Banagar 18.2.11 – local, permission-filtered navigation and diagnostics. */
;(()=>{
'use strict';
const nav=document.querySelector('#app nav'),header=document.querySelector('#app header'),login=$('lkmain');
if(!nav||!header||!login)return;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const btn=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.addEventListener('click',fn);return b};
const style=el('style');style.textContent=`
:root{--bn30-glass:rgba(25,41,62,.94);--bn30-edge:rgba(176,207,242,.23);--bn30-ink:#e4edf9;--bn30-accent:#ffad59;--bn30-active:#ffa74d}
#app .bn30-top{display:flex;align-items:center;gap:6px;padding:5px 8px;overflow-x:auto;scrollbar-width:thin;direction:rtl;border-top:1px solid var(--bn30-edge);background:var(--bn30-glass);border-radius:0 0 15px 15px;max-width:100%;isolation:isolate}
#app nav.bn30-nav{background:linear-gradient(140deg,rgba(32,48,70,.97),rgba(12,21,34,.97));border:1px solid var(--bn30-edge);box-shadow:0 8px 26px #060e1a60;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);display:flex!important;align-items:stretch;gap:3px;overflow-x:auto;scrollbar-width:thin;padding:5px 7px;isolation:isolate;direction:rtl}
#app .bn30-top[hidden]{display:none!important}
#app .bn30-top button,#app nav.bn30-nav button{flex:0 0 auto;min-width:44px;min-height:44px;margin:0;padding:7px 9px;border:1px solid transparent;border-radius:12px;background:transparent;color:var(--bn30-ink);box-shadow:none;display:flex;align-items:center;justify-content:center;gap:5px;line-height:1.35;white-space:nowrap;transition:background .16s ease,color .16s ease,border-color .16s ease;touch-action:manipulation}
#app nav.bn30-nav button{flex:1 1 0;min-width:44px;flex-direction:column;font-size:12px;min-height:52px;padding:4px 3px}
#app .bn30-top button span,#app nav.bn30-nav button span{font-size:12px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#app .bn30-top button i,#app nav.bn30-nav button i{display:flex;align-items:center;justify-content:center;width:22px;height:22px;color:inherit}
#app .bn30-top button i svg,#app nav.bn30-nav button i svg{width:21px;height:21px}
#app .bn30-top button.on,#app nav.bn30-nav button.on{color:var(--bn30-accent);border-color:#ffad596b;background:rgba(255,157,63,.10)}
#app .bn30-top button:active,#app nav.bn30-nav button:active,#app .bn30-top button.bn30-held,#app nav.bn30-nav button.bn30-held{color:#151c27;background:var(--bn30-active);border-color:#ffe0bf;box-shadow:0 3px 14px #ff983950}
#app .bn30-top button:focus-visible,#app nav.bn30-nav button:focus-visible,#bn30Menu button:focus-visible,#bn30Menu select:focus-visible,#bn30Test button:focus-visible,#bn30Role button:focus-visible{outline:2px solid #ffc48d;outline-offset:2px}
#bn30Menu,#bn30Test{direction:rtl;overflow-wrap:anywhere;min-width:0}
#bn30Menu button,#bn30Test button,#bn30Role button,#bn30Google{min-height:44px}
#bn30Menu .bn30-line,#bn30Test .bn30-line{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:9px 0;border-bottom:1px solid var(--ln)}
#bn30Menu .bn30-line strong,#bn30Test .bn30-line strong{flex:1 1 124px;min-width:0}
#bn30Menu .bn30-controls,#bn30Test .bn30-controls{display:flex;gap:5px;flex-wrap:wrap}
#bn30Menu select{min-height:44px;width:100%;font-size:14px}
#bn30Menu button,#bn30Test button{font-size:13px;padding:8px 10px}
#bn30Role{display:flex;gap:7px;direction:rtl;margin:8px 0}#bn30Role button{flex:1;padding:8px 4px;color:#e5eaf2;background:#18273a;border:1px solid #62738c;font-weight:700}#bn30Role button[aria-pressed=true]{color:#ffbe80;border-color:#ffab59;background:#2c2930}
@media (prefers-reduced-motion:reduce){#app .bn30-top button,#app nav.bn30-nav button{transition:none}}
@media (max-width:900px),(max-height:700px){#app header{position:sticky!important;top:0!important;z-index:20}html{scroll-padding-bottom:110px}#app main :is(button,input,select,textarea,a){scroll-margin-bottom:105px}}
@media(max-height:475px){#app header{position:relative!important;top:auto!important}}
#app nav.bn30-nav[data-expanded=true]{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));overflow:visible}
@media (max-width:359px){#app .bn30-top button span,#app nav.bn30-nav button span{font-size:11px}}
`;document.head.append(style);
const top=el('div',null,'bn30-top');top.setAttribute('role','navigation');top.setAttribute('aria-label','میانبرهای این بخش');header.append(top);
const baseBottom=['home','tasks','projects','aic','workflow30','gal','cal'];
const baseTop=['home','pmd','projects','fin','sales','vault','org10'];
const groups=[
 ['sales','wa185','workflow30','contacts','catalog','gal','promo36026','mkt','snd','bnProposal32'],
 ['projects','pmx','pmd','fin','tools','bnProposal32'],
 ['vault','shr','hadiLan','org10','letters','contracts','std','orgIntel25','adm','circ'],
 ['business185','hadiOffice','aic','ai','voice','lrn'],
 ['tasks','cal','meet','desk27','imp','pc'],
 ['settings','bnVip31','bkp','upd','plab','fx10','team','ws12','desktop']
];
const has=id=>typeof id==='string'&&id!=='mods'&&!!$(id)&&(id==='home'||!!MM[id]||PG.some(p=>p[0]===id))&&can(id);
const name=id=>id==='home'?'خانه':SHN[id]||PGN2[id]||MM[id]?.t||PG.find(p=>p[0]===id)?.[1]||id;
const shortName=id=>({home:'خانه',cal:'تقویم',tasks:'اقدامات',projects:'پروژه‌ها',aic:'هادی',ai:'هسته',workflow30:'تأییدها',gal:'گالری',pmd:'مدیریت',fin:'مالی',vault:'اسناد',org10:'سازمان',bnProposal32:'پرونده کارفرما',orgIntel25:'مرکز دانش',hadiOffice:'دفتر کار',hadiLan:'کتابخانه',catalog:'کاتالوگ',contacts:'مخاطبان',promo36026:'کمپین',upd:'به‌روزرسانی',bn30Test:'آزمایش',bnVip31:'VIP',settings:'تنظیمات'})[id]||name(id);
const defaults=(side,route)=>{
 if(side==='bottom')return baseBottom;
 const related=groups.find(g=>g.includes(route));
 return related?[...related.filter(id=>id!==route),route,...baseTop]:baseTop;
};
const key=()=>`bn30_nav_${U?.u||'locked'}`;
function prefs(){try{const p=L(key(),{});return p&&typeof p==='object'&&!Array.isArray(p)?p:{}}catch{return {}}}
function clean(arr){return Array.isArray(arr)?[...new Set(arr.filter(has))].slice(0,8):[]}
function list(side,route){const p=prefs(),r=p[route];return clean(r&&Array.isArray(r[side])?r[side]:Array.isArray(p['*']?.[side])?p['*'][side]:defaults(side,route))}
function save(side,route,ids){if(!U||!has(route))return;const p=prefs();p[route]={...(p[route]||{}),[side]:clean(ids)};S(key(),p);draw()}
function navButton(id,act){const b=btn('',act);const icon=el('i');icon.dataset.i=({home:'home',cal:'cal',tasks:'check',projects:'building',aic:'brain'})[id]||MM[id]?.ic||'menu';icon.setAttribute('aria-hidden','true');b.append(icon,el('span',id==='mods'?'بیشتر':shortName(id)));b.setAttribute('aria-label',id==='mods'?'بیشتر':name(id));b.dataset.p=id;b.classList.toggle('on',CUR===id);if(CUR===id)b.setAttribute('aria-current','page');
 const hold=()=>b.classList.add('bn30-held'),release=()=>b.classList.remove('bn30-held');b.addEventListener('pointerdown',hold);for(const t of ['pointerup','pointercancel','pointerleave','lostpointercapture','blur'])b.addEventListener(t,release);return b;}
let lastDraw='';function draw(force=false){if(!U){top.replaceChildren();top.hidden=true;lastDraw='';return}const route=has(CUR)?CUR:'home',down=list('bottom',route),up=list('top',route).filter(id=>!down.includes(id)),sig=[U.u,CUR,up.join(','),down.join(',')].join('|');if(!force&&sig===lastDraw&&nav.classList.contains('bn30-nav'))return;lastDraw=sig;top.hidden=false;top.replaceChildren(...up.map(id=>navButton(id,()=>{if(can(id))go(id)})));const edit=btn('چیدمان',()=>openMenu(route),'bn30-config');edit.setAttribute('aria-label','تنظیم میانبرهای بالا و پایین این بخش');if(can('settings'))top.append(edit);nav.className='n10 bn30-nav';nav.dataset.expanded=String(!!L('bn32_dock_'+U.u,false));nav.setAttribute('aria-label','منوی پایین');nav.replaceChildren(...down.map(id=>navButton(id,()=>{if(can(id))go(id)})),navButton('mods',()=>mr10()));hyd()}
window.bn32RefreshNav=()=>draw(true);
const menu=el('div',null,'pn');menu.id='bn30Menu';const settings=$('settings');settings?.prepend(menu);
let editRoute='home',editSide='top';
function openMenu(route){if(!U||!can('settings'))return;editRoute=has(route)?route:'home';go('settings');menuPaint();menu.scrollIntoView({block:'start',behavior:'instant'})}
function selectWith(label,options,value,fn){const l=el('label',label),s=el('select');for(const [v,t] of options)s.add(new Option(t,v));s.value=value;s.addEventListener('change',()=>fn(s.value));l.append(s);return l}
function menuPaint(){menu.replaceChildren();if(!U)return;const routes=[...new Set(['home','aic',...Object.keys(MM),...PG.map(p=>p[0])])].filter(has);if(!routes.includes(editRoute))editRoute='home';menu.append(el('h3','چیدمان میانبرهای هر بخش'),el('p','فقط میانبرها تغییر می‌کنند؛ هیچ بخش یا داده‌ای حذف نمی‌شود. «بیشتر» همیشه در پایین می‌ماند.','mu'),selectWith('بخش مورد نظر',routes.map(r=>[r,name(r)]),editRoute,v=>{editRoute=v;menuPaint()}),selectWith('منو',[['top','بالای صفحه'],['bottom','پایین صفحه']],editSide,v=>{editSide=v;menuPaint()}));const current=list(editSide,editRoute);for(let i=0;i<current.length;i++){const id=current[i],row=el('div',null,'bn30-line'),ctrl=el('div',null,'bn30-controls');const move=(delta)=>{const a=list(editSide,editRoute),j=a.indexOf(id),k=j+delta;if(j<0||k<0||k>=a.length)return;[a[j],a[k]]=[a[k],a[j]];save(editSide,editRoute,a);menuPaint()};const a=btn('بالاتر',()=>move(-1),'s'),b=btn('پایین‌تر',()=>move(1),'s');a.disabled=i===0;b.disabled=i===current.length-1;ctrl.append(a,b,btn('حذف میانبر',()=>{save(editSide,editRoute,list(editSide,editRoute).filter(x=>x!==id));menuPaint()},'s'));row.append(el('strong',name(id)),ctrl);menu.append(row)}const candidates=routes.filter(id=>!current.includes(id));if(candidates.length&&current.length<8){const add=selectWith('افزودن میانبر',[['','انتخاب بخش'],...candidates.map(r=>[r,name(r)])],'',v=>{if(has(v)){save(editSide,editRoute,[...list(editSide,editRoute),v]);menuPaint()}});menu.append(add)}menu.append(btn('اعمال به همه صفحات',()=>{if(!confirm('همین چیدمان برای همه صفحات جایگزین شود؟'))return;const p=prefs();p['*']={...(p['*']||{}),[editSide]:list(editSide,editRoute)};for(const k of Object.keys(p))if(k!=='*')delete p[k][editSide];S(key(),p);draw(true);menuPaint()},'s'));menu.append(btn('بازنشانی همین منو',()=>{if(!U)return;const p=prefs();if(p[editRoute])delete p[editRoute][editSide];S(key(),p);draw(true);menuPaint()},'s'))}
const oldGo=go;go=function(){const r=oldGo.apply(this,arguments);if(U){draw();if(CUR==='settings')menuPaint();if(CUR==='bn30Test')testPaint()}return r};
const oldNav=nav10;nav10=function(){oldNav.apply(this,arguments);draw(true)};
const oldLock=lockUI;lockUI=function(){const r=oldLock.apply(this,arguments);top.replaceChildren();top.hidden=true;menu.replaceChildren();lastDraw='';return r};
// Separate entry affordance, but delegate password/KDF/lockout to the existing authentication gate.
const roles=el('div',null);roles.id='bn30Role';roles.setAttribute('role','group');roles.setAttribute('aria-label','نوع ورود');let role='';
function mode(next,fill=true){role=next;for(const b of roles.children)b.setAttribute('aria-pressed',String(b.dataset.role===role));if(fill&&US.length){const match=US.filter(a=>(a.role==='admin')===(role==='admin'));if(match.length===1){$('un').value=match[0].u;$('un').dispatchEvent(new Event('input',{bubbles:true}))}}}
for(const [r,t] of [['staff','ورود همکاران'],['admin','ورود ادمین']]){const b=btn(t,()=>{mode(r);$('pw').focus()});b.dataset.role=r;roles.append(b)}login.querySelector('#un').before(roles);const loginAction=$('go').onclick;$('go').onclick=function(){const account=US.find(a=>a.u===$('un').value.trim().toLowerCase());if(role&&account&&(account.role==='admin')!==(role==='admin')){ $('err').textContent='نوع ورود را مطابق حساب انتخاب کنید.';return}return loginAction.apply(this,arguments)};mode('',false);
const google=Array.from(login.querySelectorAll('button')).find(b=>/ورود با گوگل/.test(b.textContent));if(google){google.disabled=false;google.id='bn30Google';google.style.opacity='1';google.textContent='ورود با Google · تنظیم نشده';google.addEventListener('click',()=>{$('err').textContent='ورود گوگل هنوز به شناسه OAuth و تأیید امن حساب روی سرور نیاز دارد. ورود فعلی با رمز محفوظ است.'})}
// Diagnostics report real conditions, with specific local repair/next-step action; no self-modifying code.
const prevCan=can;can=function(id){return id==='bn30Test'?!!U&&prevCan('plab'):prevCan.apply(this,arguments)};
reg12('bn30Test','check','آزمایش و رفع ایراد','بررسی واقعی منو، هسته، کتابخانه و به‌روزرسانی','or','work',null);SIMPLE9.add('bn30Test');
const testPage=$('bn30Test');
function testPaint(){testPage.replaceChildren();if(!U||!can('bn30Test'))return;const listBox=el('div',null,'pn');const tests=[
 ['منوهای بالا و پایین',nav.querySelectorAll('button').length>0&&top.querySelectorAll('button').length>0,'بازسازی منو',()=>{draw(true);testPaint()}],
 ['کتابخانه محلی',typeof fileGet==='function'&&typeof bnCoreList17419==='function','باز کردن کتابخانه',()=>go('vault')],
 ['هسته هادی و رابط دستگاه',!!(window.BanagarAmir?.isNative||window.BanagarDesktop),'آزمایش هادی',()=>go('hadiOffice')],
 ['به‌روزرسانی درون‌برنامه‌ای',!!$('upd')&&can('upd'),'بررسی به‌روزرسانی',()=>go('upd')],
 ['دسترسی شبکه',navigator.onLine,'بررسی مجدد',()=>testPaint()]];testPage.append(el('h2','آزمایش و رفع ایراد'),el('p','این بررسی وضعیت رابط و قابلیت‌ها را نشان می‌دهد؛ سلامت موتور صدا، امضا و نصب واقعی نیاز به آزمون دستگاه دارد.','mu'));for(const [label,ok,action,run] of tests){const row=el('div',null,'bn30-line'),c=el('div',null,'bn30-controls');c.append(el('span',ok?'در دسترس':'نیازمند بررسی','pill'),btn(action,run,'s'));row.append(el('strong',label),c);listBox.append(row)}testPage.append(listBox,btn('اجرای دوباره بررسی‌ها',testPaint),btn('ثبت پیشنهاد رفع ایراد',()=>{if(!can('tasks'))return toast('دسترسی اقدامات لازم است.');go('desk27')},'s'))}
if(settings){const link=btn('آزمایش و رفع ایراد',()=>go('bn30Test'),'s');menu.before(link)}
draw(true);
})();

