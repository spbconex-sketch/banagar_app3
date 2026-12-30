/* BANAGAR 18.6.7 — cockpit overlay. No data migration, storage writes or duplicated mic. */
;(()=>{
 'use strict';
 const root=document.getElementById('bnCommand30');
 const mid=root?.querySelector('.cc-middle');
 if(!root||!mid||document.getElementById('bnCockpit187'))return;
 const E=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
 const permit=id=>!!U&&typeof can==='function'&&can(id);
 const owner=()=>!!U&&U.role==='admin'&&(typeof WS12!=='string'||WS12==='main');
 const dock=E('div',null,'bn187-dock');dock.id='bnCockpit187';dock.setAttribute('aria-label','کنترل دستیار و نسخه');
 const badge=E('small','هادی محلی','bn187-state');badge.setAttribute('role','status');
 const B=(label,action,cls)=>{const b=E('button',label,cls);b.type='button';b.onclick=action;return b};
 const grok=B('Grok · گفت‌وگو',()=>{if(!owner()||!permit('business185'))return;go('business185');requestAnimationFrame(()=>document.getElementById('bnGrok1866')?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}))},'bn187-grok');grok.id='bnCockpitGrok';
 const update=B('بررسی نسخه',()=>{if(!owner()||!permit('upd'))return;go('upd');if(typeof updCheck==='function')void updCheck()},'bn187-update');update.id='bnCockpitUpdate';
 dock.append(badge,grok,update);mid.append(dock);
 const style=E('style');style.id='bnCockpit187Style';style.textContent=`
 #bnCommand30{--cockpit-a:#ff9f3d;--cockpit-b:#7bd7ff;--cockpit-glow:#6bceef28;border:1px solid color-mix(in srgb,var(--cc-line,#30475e),var(--cockpit-b) 16%);box-shadow:inset 0 1px 0 #ffffff17,0 12px 35px #06111b25;border-radius:20px;}
 #bnCommand30 .cc-scene{position:relative;isolation:isolate;overflow:hidden;min-height:190px!important;border-radius:21px!important;border:1px solid color-mix(in srgb,var(--cc-line,#344b62),var(--cockpit-b) 24%);background:radial-gradient(ellipse at 50% 48%,#35a9ed1c 0,transparent 58%),linear-gradient(145deg,#060f22 0%,#152b42 55%,#111b30 100%)!important;box-shadow:inset 0 0 45px #0005,0 6px 15px #0002;}
 #bnCommand30 .cc-scene:after{content:'';position:absolute;inset:5px;border:1px solid #7dd8ff20;border-radius:17px;pointer-events:none;z-index:-1;background:repeating-linear-gradient(90deg,transparent 0 26px,#8dbce80a 27px 28px);mask-image:linear-gradient(180deg,transparent,#000 50%,transparent);}
 #bnCommand30 .cc-middle{min-width:0;align-content:center;justify-items:center;gap:7px;}
 #bnCommand30 .cc-scene .cc-core{border:1px solid #ffab5d85!important;box-shadow:0 0 22px #ff8e3038,inset 0 0 16px #fc822717!important;transition:box-shadow .25s,transform .25s;}
 #bnCommand30 .cc-scene .cc-core:hover{box-shadow:0 0 30px #ff8e3066!important;transform:translateY(-2px);}
 #bnCommand30 .cc-scene .cc-ring{filter:drop-shadow(0 0 10px var(--cockpit-glow));}
 #bnCommand30 .cc-scene .cc-gauge-card{background:#07162bc9!important;border:1px solid #7bafd630!important;border-radius:14px!important;}
 #bnCommand30 .cc-kpi,#bnCommand30 #bnControl185 .bn185grid button{transition:box-shadow .2s,transform .2s,border-color .2s;}
 #bnCommand30 .cc-kpi:hover,#bnCommand30 #bnControl185 .bn185grid button:hover{border-color:var(--cockpit-a);box-shadow:0 3px 15px #f6973422;transform:translateY(-1px);}
 #bnCommand30 .bn187-dock{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:5px;max-width:225px;margin:3px auto 0;}
 #bnCommand30 .bn187-state{grid-column:1/-1;text-align:center;color:#dbedff;font-size:10px;font-weight:650;line-height:1.4;}
 #bnCommand30 .bn187-state:before{content:'';display:inline-block;width:6px;height:6px;margin-inline-end:5px;border-radius:50%;background:#a6bfd4;vertical-align:1px;}
 #bnCommand30 .bn187-state[data-ready=true]:before{background:#7bd7ff;box-shadow:0 0 8px #7bd7ff;}
 #bnCommand30 .bn187-dock button{min-width:0;min-height:40px;padding:4px 3px;font-size:10px!important;line-height:1.3;white-space:normal;overflow-wrap:anywhere;border-radius:9px!important;font-weight:750!important;}
 #bnCommand30 .bn187-grok{background:linear-gradient(135deg,#ffc074,#fa901f)!important;color:#201409!important;border:1px solid #ffc074!important;box-shadow:0 0 14px #f99a3840!important;}
 #bnCommand30 .bn187-update{background:#153552!important;color:#e3f2ff!important;border:1px solid #72caff55!important;}
 #bnCommand30 .bn187-dock button:focus-visible{outline:2px solid #fff;outline-offset:2px;}
 #bnCommand30[data-theme=light] .cc-scene{background:radial-gradient(ellipse at 50% 48%,#a8defa60,transparent 68%),linear-gradient(145deg,#e1edf9,#c4d9ed,#eaf2fa)!important;box-shadow:inset 0 0 25px #82a2bd20,0 6px 15px #32516c16;}
 #bnCommand30[data-theme=light] .cc-scene .cc-gauge-card{background:#f6fbffe0!important;border-color:#759ab766!important;}
 #bnCommand30[data-theme=light] .bn187-state{color:#1e4260;}
 #bnGrok1866{scroll-margin:20px;border:1px solid var(--or,#fa982f);box-shadow:0 6px 24px #dc8f2722;} #bnGrok1866 input[type=password],#bnGrok1866 select,#bnGrok1866 textarea{width:100%;box-sizing:border-box;}
 @media(max-width:650px){#bnCommand30 .cc-scene{min-height:175px!important;}#bnCommand30 .bn187-dock{grid-template-columns:1fr;gap:4px;}#bnCommand30 .bn187-dock button{min-height:38px;}#bnCommand30 .cc-scene .cc-core{max-width:100%;}#bnCommand30 .cc-middle{gap:4px;}}
 @media(prefers-reduced-motion:reduce){#bnCommand30 *,#bnGrok1866 *{animation:none!important;transition:none!important;scroll-behavior:auto!important;}}
 `;document.head.append(style);
 function sync(){const access=owner();grok.hidden=!access||!permit('business185');update.hidden=!access||!permit('upd');dock.hidden=!permit('business185')&&!permit('aic')&&update.hidden;const v=window.BanagarBusiness185?.status?.();const ready=!!v?.hadi;badge.dataset.ready=String(ready);badge.textContent=ready?'هادی · اتصال تأییدشده':'هادی · حالت محلی / نیازمند بررسی';}
 const prevGo=go;go=function(){const r=prevGo.apply(this,arguments);sync();return r};
 const prevRender=render;render=function(){const r=prevRender.apply(this,arguments);sync();return r};
 const prevLock=lockUI;lockUI=function(){const r=prevLock.apply(this,arguments);sync();return r};
 window.addEventListener('banagar-integrations',sync);sync();
})();
