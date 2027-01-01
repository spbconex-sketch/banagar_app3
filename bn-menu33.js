/* BANAGAR 18.2.16 — shared navigation, chapter selector and compact four-column launcher. */
;(()=>{
'use strict';
const app=$('app'),page=$('mods'),header=app?.querySelector('header'),nav=app?.querySelector('nav');
if(!app||!page||!header||!nav)return;
const el=(tag,txt,cls)=>{const a=document.createElement(tag);if(txt!=null)a.textContent=txt;if(cls)a.className=cls;return a};
const button=(name,icon,fn,cls)=>{const b=el('button',null,cls);b.type='button';b.setAttribute('aria-label',name);b.title=name;b.innerHTML=ic(icon);b.addEventListener('click',fn);return b};
const style=el('style');style.textContent=`
#bn33Top,#bn33Rail{display:none}
#app.bn33-shared header{padding:calc(env(safe-area-inset-top,0px) + 7px) 7px 5px!important;border:0!important;gap:0;max-width:100%;background:var(--navy,#0c1724)}
#app.bn33-shared header>.bn17hero,#app.bn33-shared header>.top,#app.bn33-shared header>.b26-toolbar,#app.bn33-mods #mods>.sh{display:none!important}
#app.bn33-shared #bn33Top{box-sizing:border-box;display:flex;direction:rtl;align-items:center;justify-content:space-between;gap:3px;min-height:53px;padding:4px 5px;background:linear-gradient(115deg,#182637,#101b28 49%,#30271e);border:1px solid #71859d66;border-radius:16px;margin-bottom:6px;color:#f5f7fc;min-width:0}
#bn33Top>*{min-width:0;flex-shrink:0;box-sizing:border-box}
#bn33Top .bn33-brand{display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.04;color:#ffb36b;padding:0 3px;border-inline-end:1px solid #ffffff24;min-height:34px}
#bn33Top .bn33-brand b{font-size:clamp(15px,4.2vw,20px);color:#ffb36b}
#bn33Top .bn33-brand small{font:700 8px Arial,sans-serif;letter-spacing:.65px;color:#ffb36b;margin-top:3px}
#bn33Top #ttl{flex:1 1 auto;min-width:35px;font-size:clamp(12px,3.8vw,19px)!important;font-weight:850;text-align:center;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:0;padding:0 1px;color:#fff!important}
#bn33Top button{position:relative;display:grid;place-items:center;flex:none;width:36px;min-width:36px!important;min-height:44px!important;height:44px;padding:3px!important;margin:0!important;border:0;border-radius:10px;background:transparent!important;box-shadow:none!important;color:#e5edf8!important;line-height:1}
#bn33Top button svg{width:21px;height:21px;stroke:currentColor;fill:none}
#bn33Top button:active,#bn33Top button:focus-visible{background:#ffad5928!important;color:#ffb36b!important;outline:2px solid #ffb36b;outline-offset:-2px}
#bn33Top #bkb{visibility:visible!important}
#bn33Top #bdg{font-size:9px;min-width:16px;height:16px;padding:2px;position:absolute;top:2px;right:0;background:#f58b27;color:white}
#bn33Top .bn33-switch{width:45px;min-width:45px!important;display:flex!important;flex-direction:column;justify-content:center;gap:3px;align-items:center;border:1px solid #6f83984b!important;border-radius:11px;font-size:0!important;padding:3px 1px!important}
#bn33Top .bn33-switch::before{content:attr(data-caption);font-size:10px;font-weight:750;color:#c5d0df;line-height:1.05}
#bn33Top .bn33-switch::after{content:'';display:block;width:28px;height:15px;border-radius:20px;border:1px solid #8997aa;background:radial-gradient(circle at 7px 50%,#f0f3f8 0 5px,transparent 5.7px),#445568}
#bn33Top .bn33-switch[aria-pressed=true]::before{color:#ffb36b}
#bn33Top .bn33-switch[aria-pressed=true]::after{background:radial-gradient(circle at 21px 50%,#fff5e7 0 5px,transparent 5.7px),linear-gradient(100deg,#df781e,#ffb15e);border-color:#ffb36b}
#bn33Top .bn33-switch:disabled{opacity:.55}
#app.bn33-shared .bn30-top{border:1px solid #71859d66;border-radius:13px;padding:3px 5px;min-height:48px;gap:3px}
#app.bn33-shared .bn30-top button{min-height:40px;padding:4px 8px}
#app.bn33-shared main{padding-top:7px!important;padding-inline:8px!important;padding-bottom:calc(var(--bn33-dock,80px) + 70px + env(safe-area-inset-bottom,0px))!important}
#app.bn33-mods #mods{padding-bottom:0!important;max-width:100%}
#mods #lcw{margin:0;min-width:0}
#mods #lcw .lc-s{min-height:44px;margin:0;padding:2px 8px}
#mods #lcw #lcq{min-width:0;padding:7px 3px!important}
#mods #lcw .lc-tabs.bn33-cats{display:flex;align-items:center;gap:6px;padding:7px 0 8px;scrollbar-width:thin;margin:0;overflow-x:auto;max-width:100%;direction:rtl}
#mods #lcw .bn33-cats button{display:flex;align-items:center;justify-content:center;gap:4px;flex:none;min-height:38px;white-space:nowrap;max-width:none;padding:5px 9px;border-radius:20px;font-size:11.5px}
#mods #lcw .bn33-cats button.on{background:#aa5c16!important;color:#fff!important;border-color:#ffb368;box-shadow:none}
#mods #lcw .bn33-cats .mi{width:22px;height:22px}
#mods #lcw .bn33-cats .bn33-fast{background:linear-gradient(120deg,#b45e17,#8c420c);color:#fff;border:1px solid #c57d2e;border-radius:20px;box-shadow:none}
#mods #lcw .bn33-cats .bn33-fast.bn33-gallery{background:linear-gradient(120deg,#8052df,#5935bd);border-color:#ad86fd}
#mods #lcw .bn33-cats .bn33-fast svg{width:15px;height:15px}
#mods #lcw .lc-g{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:12px 4px!important;padding:4px 0 12px!important;max-width:100%}
#mods #lcw .lc-a{display:flex;min-width:0;max-width:100%;width:100%;align-items:center;justify-content:flex-start;gap:4px;min-height:94px;padding:4px 0!important;animation:none;background:transparent!important;border:0!important}
#mods #lcw .lc-a .lc-i{width:52px!important;height:52px!important;min-width:48px;border-radius:15px!important;flex:none;box-shadow:0 4px 9px #0003,inset 0 1px 2px #ffffff90,inset 0 -7px 14px #0004;border:1px solid #e6e9f045}
#mods #lcw .lc-a .lc-i svg{width:26px;height:26px;stroke-width:1.8}
#mods #lcw .lc-a>b{font-size:clamp(10.5px,2.95vw,13px)!important;line-height:1.3!important;font-weight:800;max-width:100%;margin:1px 0 0;text-align:center;overflow-wrap:anywhere}
#mods #lcw .lc-a>small{font-size:clamp(9px,2.45vw,11px)!important;line-height:1.3;max-width:100%;padding-inline:1px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-align:center;color:var(--mu,#bac9da)!important}
#mods #lcw .lc-a:active .lc-i{transform:scale(.94);box-shadow:0 0 14px #ffae5960}
#mods #lcw .lc-a:focus-visible{outline:2px solid #ffb367;outline-offset:1px;border-radius:10px}
#mods #lcw .bn33-empty{grid-column:1/-1;text-align:center;color:var(--mu)}
#app.bn33-shared #bn33Rail{position:fixed;inset:auto 0 var(--bn33-dock,78px) 0;display:flex;justify-content:center;align-items:center;pointer-events:none;z-index:19;padding:2px 0;margin-inline:auto;width:62px}
#bn33Rail button{pointer-events:auto;background:linear-gradient(135deg,#ffc478,#ff9425 65%,#df760c)!important;border:1px solid #ffda9d;border-radius:50%;box-shadow:0 4px 14px #e7762e55;color:white;width:44px;height:44px;min-width:44px;min-height:44px;margin:0;padding:0;display:grid;place-items:center}
#bn33Rail svg{width:23px;height:23px;stroke:white;fill:none}
body:has(#app.bn33-shared:not([hidden])) #sd{display:none!important}
body:has(#app.bn33-shared:not([hidden])):has(:is(#rm.on,#o10:not([hidden]),#gd.on,dialog[open],#fab:not([hidden]),#pk:not([hidden]),#dr:not([hidden]),#dv:not([hidden]))) #bn33Rail{visibility:hidden}
#bn33Options{max-width:min(90vw,340px);direction:rtl;padding:14px;border:1px solid var(--ln);border-radius:16px;background:var(--cd);color:var(--tx)}
#bn33Options button{display:block;width:100%;min-height:44px;margin:6px 0}
#bn33Options::backdrop{background:#07101acc}
@media(min-width:650px){#app.bn33-shared #bn33Top{max-width:900px;margin-inline:auto;gap:8px;justify-content:space-between}#bn33Top button{width:44px}#bn33Top .bn33-switch{width:72px;flex-direction:row}#bn33Top .bn33-switch::before{font-size:12px}#bn33Top .bn33-brand b{font-size:21px}#mods #lcw .lc-a{min-height:110px}}
@media(max-width:365px){#bn33Top #hgd{display:none!important}#bn33Top{gap:2px!important}#bn33Top .bn33-brand small{font-size:7px}#bn33Top .bn33-brand b{font-size:14px}#bn33Top button{width:34px;min-width:34px!important}#bn33Top .bn33-switch{width:42px;min-width:42px!important}#mods #lcw .lc-g{gap:9px 2px!important}}
#bn33Chapter{display:none}
#app.bn33-shared #bn33Chapter{display:flex;align-items:center;gap:7px;min-width:0;margin:0 auto 6px;max-width:900px;color:var(--tx);font-size:12px}
#bn33Chapter label{display:flex;align-items:center;gap:6px;flex:0 1 50%;min-width:0;margin:0;font-weight:700}
#bn33Chapter select{margin:0!important;padding:5px!important;width:100%;min-width:0;min-height:36px;font-size:12px!important;border-radius:10px}
#bn33Chapter #bn33Current{flex:1;min-width:0;text-align:start;font-weight:800;color:#ffb36b;overflow-wrap:anywhere}
#bn33Rail button{width:53px;height:53px;background:linear-gradient(135deg,#ffc478,#ff9425 65%,#df760c)!important;animation:bn33Glow 2.8s ease-in-out infinite}
@keyframes bn33Glow{50%{box-shadow:0 5px 25px #ff8e4a95}}
@media(prefers-reduced-motion:reduce){#bn33Rail button{animation:none}}
#bn33Rail button:focus-visible{outline:2px solid white;outline-offset:3px}
#app.bn33-shared #bn33Top #bkb[disabled]{opacity:.4}
#app.bn33-shared .bn30-top button.on{color:#ffb36b!important;border-color:#ffad596b!important}
#bn33Rail[hidden]{display:none!important}

@media(prefers-reduced-motion:reduce){#mods #lcw .lc-a .lc-i{transition:none}}
`;document.head.append(style);
const toolbar=el('div');toolbar.id='bn33Top';toolbar.setAttribute('role','toolbar');toolbar.setAttribute('aria-label','سربرگ مشترک بناگر');
const brand=el('div',null,'bn33-brand');brand.append(el('b','بناگر'),el('small','BANAGAR'));
const options=el('dialog');options.id='bn33Options';options.setAttribute('aria-label','منوهای بناگر');document.body.append(options);
const option=(text,action)=>{const b=el('button',text,'s');b.type='button';b.onclick=()=>{options.close();action()};return b};
const menu=button('گزینه‌های منو','menu',()=>{if(!U)return;options.replaceChildren(el('h3','گزینه‌های منو'),option('همه ماژول‌ها',()=>go('mods')),option('افزودن سریع',()=>fab(1)),option('منوی گرد',()=>rmOpen()),option('راهنمای این صفحه',()=>gdOpen(CUR)),option('حالت راهنمای ماژول‌ها',()=>{go('mods');lcHelp()}));if(can('settings'))options.append(option('تنظیم ظاهر و منو',()=>go('settings')));options.append(option('بستن',()=>{}));options.showModal()});
header.prepend(toolbar);
const chapter=el('div');chapter.id='bn33Chapter';
const chapterLabel=el('label','سرفصل'),chapterSelect=el('select');chapterSelect.setAttribute('aria-label','انتخاب سرفصل');
const current=el('span');current.id='bn33Current';current.setAttribute('aria-live','polite');chapterLabel.append(chapterSelect);chapter.append(chapterLabel,current);toolbar.after(chapter);
const sectionName=id=>id==='home'?'داشبورد مدیریت':id==='mods'?'همه ماژول‌ها':SHN[id]||PGN2[id]||MM[id]?.t||$('ttl')?.textContent||'بناگر';
let chapterSig='';
// A single category owner for every permitted module; source registrations and permissions remain intact.
function organizedCategories(){
 const src=catsOk(),seen=new Set(),preferred={business185:'smart',aic:'smart',ai:'smart',voice:'smart',hadiOffice:'smart',wa185:'sale',hadiLan:'docs'};
 const smart={id:'smart',n:'دستیار و هوش مصنوعی',ic:'spark',c:'or',ids:[]};
 const buckets=src.map(c=>({...c,ids:[]}));if(!buckets.some(c=>c.id==='smart'))buckets.push(smart);
 const registered=src.flatMap(c=>c.ids.map(id=>[id,c.id]));
 // These registered application routes may be created by add-on modules after the original menu.
 for(const id of ['business185','wa185'])if(MM[id]&&can(id)&&$(id)&&(!D.s.simple||typeof SIMPLE9==='undefined'||SIMPLE9.has(id))&&!registered.some(r=>r[0]===id))registered.push([id,preferred[id]]);
 for(const [id,original] of registered){if(seen.has(id)||!MM[id]||!can(id)||!$(id))continue;seen.add(id);const dest=buckets.find(c=>c.id===(preferred[id]||original))||buckets.find(c=>c.id===original);if(dest)dest.ids.push(id)}
 return buckets.filter(c=>c.ids.length);
}

function chapterSync(){const cs=organizedCategories();const cid=CUR==='mods'?category:cs.find(c=>c.ids.includes(CUR))?.id||'all';const items=[['all','همه ماژول‌ها'],...cs.map(c=>[c.id,c.n])];if(CUR==='home')items.unshift(['home','خانه']);
 const sig=JSON.stringify(items);if(sig!==chapterSig){chapterSig=sig;chapterSelect.replaceChildren(...items.map(([v,t])=>new Option(t,v)))}chapterSelect.value=CUR==='home'?'home':items.some(([v])=>v===cid)?cid:'all';
 current.textContent=sectionName(CUR);$('ttl').title=sectionName(CUR);
}
chapterSelect.onchange=()=>{if(!U)return;const id=chapterSelect.value;if(id==='home')return go('home');go('mods');category=id;LCQ='';if($('lcq'))$('lcq').value='';if($('lcd'))$('lcd').dataset.s='';lcDraw();chapterSync()};
const rail=el('div');rail.id='bn33Rail';rail.setAttribute('role','group');rail.setAttribute('aria-label','دسترسی سریع');
rail.append(button('منوی اصلی / افزودن سریع','plus',()=>{if(!U)return;if(CUR==='mods')fab(1);else go('mods')}));app.append(rail);
// Reuse the actual existing controls, not simulated copies. Placeholders restore the original DOM.
const moved=[];
function move(node,desc){if(!node)return;const anchor=document.createComment('bn33 original '+(node.id||desc||'control'));node.before(anchor);moved.push({node,anchor,desc});if(desc){node.classList.add('bn33-switch');node.dataset.caption=desc}toolbar.append(node)}
function revert(){for(const {node,anchor,desc} of moved){if(desc){node.classList.remove('bn33-switch');delete node.dataset.caption}if(anchor.parentNode)anchor.replaceWith(node)}moved.length=0;toolbar.replaceChildren()}
let active=false,owner='';
function dock(){const height=Math.max(58,Math.ceil(innerHeight-nav.getBoundingClientRect().top+6));app.style.setProperty('--bn33-dock',height+'px')}
function sync(){const on=!!U;app.classList.toggle('bn33-mods',on&&CUR==='mods');if(on&&!active){active=true;owner=U.u;app.classList.add('bn33-shared');const top=header.querySelector('.top'),controls=header.querySelectorAll('.b26-toolbar button');move($('bkb'));toolbar.append(brand);move($('ttl'));move(controls[1],'اعلان');move(controls[0],'صدا');move(top?.querySelector('button[aria-label="یادآوری مهم"]'));move($('hgd'));toolbar.append(menu);dock()}
else if(!on&&active){if(options.open)options.close();revert();active=false;owner='';app.classList.remove('bn33-shared','bn33-mods');app.style.removeProperty('--bn33-dock')}
if(on){dock();chapterSync();const bk=$('bkb');if(bk)bk.disabled=CUR==='home'&&(typeof NAVH==='undefined'||!NAVH.length)&&!window.BanagarCockpit13?.backAvailable?.();const q=$('lcq');if(q){q.placeholder='جستجو در ماژول‌ها';q.setAttribute('aria-label','جستجو در ماژول‌ها')}if(owner!==U.u){owner=U.u;category='all';LCQ='';if(q)q.value='';if($('lcd'))$('lcd').dataset.s='';if(CUR==='mods')lcDraw()}}}
if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(()=>{if(active)dock()});observer.observe(nav)}addEventListener('resize',()=>{if(active)dock()});
const featured=['aic','voice','bkp','settings','team','upd','lrn','ai','org10','gal','sales','projects','bnProposal32','vault','fin','pmd'];
const captions={aic:['هسته هوشمند','دستیار هادی','or','spark'],voice:['صداگذار','صدا و یادآوری','pu','speaker'],bkp:['پشتیبان','نسخه و بازیابی','sl','cloud'],settings:['تنظیمات','حساب و ظاهر','sl','sun'],team:['همکاران','مدیریت اعضا','or','users'],upd:['به‌روزرسانی','نسخه جدید','or','rocket'],lrn:['آموزش','راهنما و مراحل','pu','book'],ai:['هوش مصنوعی','تحلیل و گفتگو','ye','brain'],org10:['نظام‌نامه','فرایندها','bl','book'],gal:['گالری','آلبوم تصاویر','pu','image'],sales:['فروش','مشتری و محصول','bl','receipt'],projects:['پروژه‌ها','پایش و اجرا','or','building'],bnProposal32:['پرونده کارفرما','بررسی و پیشنهاد','or','folder'],vault:['اسناد','مدارک و فایل‌ها','ye','folder'],fin:['مالی','حساب و بودجه','bl','wallet'],pmd:['گزارش پروژه','پایش عملکرد','sl','chart']};
const norm=x=>String(x||'').trim().replace(/ي/g,'ی').replace(/ك/g,'ک').toLowerCase();
const accessible=()=>[...new Set(organizedCategories().flatMap(c=>c.ids))].filter(id=>MM[id]&&can(id)&&!!$(id));
function order(ids){const set=new Set(ids);return [...featured.filter(x=>set.delete(x)),...set]}
let category='all',filterOwner='',tabKeys=[];
function tile(id,k){const m=MM[id],c=captions[id],label=c?.[0]||SHN[id]||m.t,caption=c?.[1]||String(m.d||'باز کردن بخش').trim().slice(0,42),color=c?.[2]||m.c||'sl',icon=c?.[3]&&Object.hasOwn(IC,c[3])?c[3]:m.ic;
 const n=bdg(id);return '<button type="button" class="lc-a" data-id="'+esc(id)+'" style="--d:'+k+'" aria-label="'+esc(label+'، '+caption)+'"><span class="lc-i m-'+esc(color)+'">'+ic(icon)+(n?'<b class="rb">'+fa(n>99?'99+':n)+'</b>':'')+'<u class="hi">'+ic('info')+'</u></span><b>'+esc(label)+'</b><small>'+esc(caption)+'</small></button>'}
const previousDraw=lcDraw;
lcDraw=function(){if(!U)return;lcInit();const w=$('lcd');if(!w)return;const allowed=accessible(),allow=new Set(allowed),cs=organizedCategories();if(filterOwner!==U.u){filterOwner=U.u;category='all';w.dataset.s=''}
 const recent=RECENT().filter(id=>allow.has(id)),q=norm(LCQ),groups=[{id:'all',n:'همه',ic:'check',c:'or',ids:allowed},...cs];if(recent.length)groups.push({id:'recent',n:'اخیراً',ic:'clock',c:'sl',ids:recent});if(!groups.some(c=>c.id===category))category='all';
 tabKeys=groups.map(x=>x.id);const activeGroup=groups.find(c=>c.id===category)||groups[0],items=q?allowed.filter(id=>norm([MM[id].t,MM[id].d,SHN[id],...(captions[id]||[]),HELP[id]?.[0]].join(' ')).includes(q)):activeGroup.ids.filter(id=>allow.has(id));const ids=order(items);const sig=[U.u,LCQ,category,allowed.join('|'),recent.join('|'),ids.map(bdg).join()].join('~');if(w.dataset.s===sig)return;w.dataset.s=sig;
 const entry=(id,label,cls)=>allow.has(id)?'<button type="button" class="lc-rc bn33-fast '+cls+'" data-id="'+esc(id)+'">'+ic(MM[id].ic)+'<span>'+esc(label)+'</span></button>':'';
 let bar='<div class="lc-tabs bn33-cats" aria-label="دسته‌بندی ماژول‌ها">';
 groups.forEach((g,i)=>{bar+='<button type="button" class="lc-t'+(category===g.id&&!q?' on':'')+'" data-i="'+i+'" aria-pressed="'+String(category===g.id&&!q)+'"><span class="mi m-'+esc(g.c)+'">'+ic(g.ic)+'</span>'+esc(g.n)+'</button>';if(g.id==='sale'){bar+=entry('workflow30','CRM · ERP · XRM','')+entry('gal','گالری','bn33-gallery')}});
 bar+='</div>';w.innerHTML=bar+'<div class="lc-g" aria-label="ماژول‌های قابل دسترسی">'+(ids.map(tile).join('')||'<p class="bn33-empty">موردی پیدا نشد.</p>')+'</div>';
};
lcTab=function(i){if(!U||!tabKeys[i])return;category=tabKeys[i];LCQ='';if($('lcq'))$('lcq').value='';$('lcd').dataset.s='';lcDraw();chapterSync();const selected=$('lcd').querySelector('.lc-t.on');selected?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})};
lcMark=function(){if(CUR!=='mods')return};
const oldGo=go;go=function(id){const prior=CUR,r=oldGo.apply(this,arguments);if(CUR==='mods'&&prior!=='mods'){category='all';LCQ='';if($('lcq'))$('lcq').value='';if($('lcd'))$('lcd').dataset.s='';lcDraw()}sync();return r};
const oldLock=lockUI;lockUI=function(){if(options.open)options.close();if(active){revert();active=false;app.classList.remove('bn33-shared','bn33-mods');app.style.removeProperty('--bn33-dock')}category='all';filterOwner='';owner='';return oldLock.apply(this,arguments)};
if(U){if(CUR==='mods')lcDraw();sync()}
})();

/* Windows-only, fluid desktop workspace. Mobile layout remains unchanged. */
;(()=>{
'use strict';
const pwa=!window.BanagarDesktop&&!window.BanagarAmir?.isNative&&(/Windows/i.test(navigator.userAgentData?.platform||'')||/Windows/i.test(navigator.userAgent));
if(!window.BanagarDesktop&&!pwa)return;
if(pwa){document.body.classList.add('bn18desktop');const bar=document.createElement('div');bar.id='bn18Winbar';bar.dir='rtl';bar.style.cssText='position:fixed;z-index:10001;display:flex;align-items:center;gap:8px;background:#141b21ee;border-bottom:1px solid #6f563c';const version=document.createElement('span');version.id='bn34Version';version.textContent='بناگر وب ویندوز · '+APP_VERSION;const b=document.createElement('button');b.type='button';b.dataset.act='update34';b.textContent='بررسی به‌روزرسانی';b.onclick=()=>window.V14?.updtChk(true);bar.append(version,b);document.body.append(bar)}
const css=document.createElement('style');css.id='bn34DesktopLayout';css.textContent=`
body.bn18desktop #app{width:100%;max-width:none!important;margin:0!important}
body.bn18desktop #app header{padding:53px clamp(12px,1.5vw,28px) 9px!important;max-width:none!important;width:100%;box-sizing:border-box}
body.bn18desktop #app.bn33-shared :is(#bn33Top,#bn33Chapter,.bn30-top){width:100%;max-width:none!important;margin-inline:0!important}
body.bn18desktop #app #bn33Chapter label{flex:0 1 36%;max-width:390px}
body.bn18desktop #app main{box-sizing:border-box;width:100%;max-width:none!important;margin:0!important;padding-inline:clamp(14px,1.7vw,34px)!important}
body.bn18desktop #app main .pgx{width:100%;max-width:none!important;min-width:0}
body.bn18desktop #app main .pgx>.pn,body.bn18desktop #app main .pgx>.g{max-width:none;min-width:0}
body.bn18desktop #app nav.bn30-nav{left:16px!important;right:16px!important;width:auto!important;max-width:none!important;margin-inline:0!important}
body.bn18desktop #bn18Winbar{box-sizing:border-box;top:0;left:0;right:0;width:100%;border-radius:0;min-height:44px;padding:5px clamp(12px,1.5vw,28px);justify-content:flex-end;direction:ltr}
body.bn18desktop #bn18Winbar button{direction:rtl}
body.bn18desktop #bn18Winbar #bn34Version{margin-right:auto;direction:rtl;color:#ffb36b;font-size:13px;font-weight:800;white-space:nowrap}
body.bn18desktop #bn18Winbar [data-act=update34]{background:#e58b27;color:#131b24;font-weight:800}
body.bn18desktop #bn18Winbar button:focus-visible{outline:2px solid #ffbd7c;outline-offset:2px}
body.bn18desktop #app #mods #lcw .lc-g{grid-template-columns:repeat(auto-fit,minmax(125px,1fr))!important;gap:12px!important}
body.bn18desktop #app #mods #lcw .lc-a{min-height:112px;padding:10px 6px!important;border-radius:14px!important;border:1px solid #8da3c12b!important;background:#263b522b!important}
body.bn18desktop #mods #lcw .lc-a:hover{border-color:#ffad596b!important;background:#ffad5912!important}
body.bn18desktop #mods #lcw .lc-a .lc-i{width:59px!important;height:59px!important}
body.bn18desktop #bnHome32{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
body.bn18desktop #bnHome32>*{grid-column:1/-1;min-width:0}
body.bn18desktop #bnHome32>.bn32-chart{grid-column:auto}
body.bn18desktop #bnHome32 .bn32-hero{min-height:200px;padding:26px 30px;background-position:center}
body.bn18desktop #bnHome32 .bn32-scroll{grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:12px}
body.bn18desktop #bnHome32 .bn32-card strong{font-size:clamp(20px,2vw,32px)}
body.bn18desktop .bn32-album img{height:clamp(210px,29vh,460px)}
body.bn18desktop #gg{display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:12px}
body.bn18desktop #app :is(#projects,#fin,#cal,#gal).pgx.on{display:grid;grid-template-columns:minmax(0,1fr);align-items:start;gap:16px}
body.bn18desktop #app :is(#projects,#fin,#cal,#gal).pgx.on>*{min-width:0;margin-top:0!important}
body.bn18desktop #app :is(#projects,#fin,#cal,#gal).pgx.on>.sh{grid-column:1/-1}
body.bn18desktop #app #fin #fs{grid-column:1/-1;grid-template-columns:repeat(3,minmax(0,1fr))}
body.bn18desktop #app #gal #bnAlbum32Gallery{grid-column:1/-1}
@media(min-width:1050px){
 body.bn18desktop #app :is(#projects,#fin,#cal,#gal).pgx.on{grid-template-columns:minmax(330px,0.85fr) minmax(0,1.35fr)}
 body.bn18desktop #app #cal.pgx.on{grid-template-columns:minmax(0,1.35fr) minmax(300px,.85fr)}
 body.bn18desktop #bnHome32{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media(min-width:1600px){body.bn18desktop #bnHome32 .bn32-scroll{grid-template-columns:repeat(auto-fit,minmax(195px,1fr))}}
@media(max-width:850px){body.bn18desktop #bnHome32{grid-template-columns:minmax(0,1fr)}body.bn18desktop #bnHome32>.bn32-chart{grid-column:1/-1}body.bn18desktop #app #fin #fs{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;document.head.append(css);
const bar=document.getElementById('bn18Winbar'),dialog=document.getElementById('bn18Console');
if(!bar||!dialog)return;
const version=document.createElement('span');version.id='bn34Version';version.textContent='بناگر ویندوز · '+APP_VERSION;bar.prepend(version);
const update=document.createElement('button');update.type='button';update.dataset.act='update34';update.textContent='به‌روزرسانی';update.title='بررسی و دریافت نسخه از داخل برنامه';
update.onclick=()=>{window.bn18DesktopPanel?.();document.getElementById('bn18UpdateState')?.scrollIntoView({block:'center'});window.bn18DesktopCheck?.(true)};
bar.insertBefore(update,bar.querySelector('[data-act=fullscreen]'));
const check=dialog.querySelector('[data-act=check]');if(check){
 const test=document.createElement('button');test.type='button';test.textContent='بررسی نسخه آزمایشی امضاشده';test.id='bn34TestUpdate';
 test.onclick=async()=>{if(U?.role!=='admin'){document.getElementById('bn18UpdateState').textContent='بررسی کانال آزمایشی فقط برای مدیر مجاز است.';return}test.disabled=true;try{await window.bn18DesktopCheck?.(true,true)}finally{test.disabled=false}};
 check.after(test)
}
})();

