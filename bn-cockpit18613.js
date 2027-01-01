/* BANAGAR 18.6.16 — Motion UI with permission-scoped rotating team carousel. */
;(()=>{
'use strict';
const app=$('app'),home=$('home'),legacy=$('bnCommand30');if(!app||!home||!legacy)return;
const E=(t,x,c)=>{const a=document.createElement(t);if(x!=null)a.textContent=x;if(c)a.className=c;return a};
const N=new Intl.NumberFormat('fa-IR',{maximumFractionDigits:1}),fmt=v=>v==null?'—':N.format(v),rows=k=>Array.isArray(D?.[k])?D[k]:[],adm=()=>U?.role==='admin',permit=id=>!!U&&!!$(id)?.classList.contains('pgx')&&can(id),num=v=>{if(v==null||String(v).trim()==='')return null;const t=String(v).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[٬,]/g,'').replace(/٫/g,'.');const n=Number(t);return Number.isFinite(n)?n:null};
const artNames=['helmet','tasks','calendar','office','growth','customers','contract','catalog','finance','calculator','warehouse','report','org','workflow','kpi','okr','docs','library','assistant','settings','sales','workspace','campaign','shield','connect'];
const legacyArt={building:'helmet',check:'tasks',cal:'calendar',org:'org',receipt:'sales',users:'customers',file:'contract',book:'library',wallet:'finance',box:'warehouse',mega:'campaign',chart:'report',share:'workflow',folder:'docs',gear:'settings',home:'growth',spark:'workspace',mic:'assistant',menu:'workspace',plus:'workspace',swap:'workspace'};
const art=n=>{const a=E('span',null,'bc13-icon bm14-art');a.setAttribute('aria-hidden','true');const x=Math.max(0,artNames.indexOf(n));a.style.setProperty('--bm-x',(x%5*25)+'%');a.style.setProperty('--bm-y',(Math.floor(x/5)*25)+'%');return a};
const icon=i=>{if(artNames.includes(i)||legacyArt[i])return art(legacyArt[i]||i);const a=E('span',null,'bc13-icon');a.setAttribute('aria-hidden','true');a.innerHTML=ic(i)||'';return a};
const button=(txt,fn,i,cl)=>{const b=E('button',null,cl);b.type='button';if(i)b.append(icon(i));b.append(E('span',txt));b.onclick=fn;return b};
const route=(id,tab)=>{if(!permit(id))return;go(id);if(id==='sales'&&['sc','pf'].includes(tab))stab(tab);if(id==='plab'&&tab){LAB.tab=tab;plabR(1)}if(id==='business185'&&tab)window.BanagarHadiSections?.reveal($('bn18612-'+tab))};
const css=E('style');css.textContent=`
#bnCockpit13,#bnGuide13,#bnOkr13{--bc-ink:#f4f6fb;--bc-muted:#b6c4d6;--bc-base:#080f1c;--bc-panel:linear-gradient(145deg,#23364a,#111d2e 54%,#0b1423);--bc-line:#415870;--bc-gold:#ffab3f;--bc-shadow:0 4px 10px #0006,inset 0 1px #ffffff18;direction:rtl;color:var(--bc-ink);font-family:inherit;text-align:right}
#bnCockpit13[data-theme=light],#bnGuide13[data-theme=light],#bnOkr13[data-theme=light]{--bc-ink:#13263f;--bc-muted:#485f78;--bc-base:#e8eff7;--bc-panel:linear-gradient(145deg,#fff,#e5edf7);--bc-line:#aabed2;--bc-gold:#a94c00;--bc-shadow:0 3px 8px #46617d25,inset 0 1px #fff}
#bnCockpit13 *,#bnGuide13 *,#bnOkr13 *{box-sizing:border-box;min-width:0}
#bnCockpit13 [hidden],#bnGuide13 [hidden],#bnOkr13 [hidden]{display:none!important}
#bnCockpit13{display:grid;gap:7px;background:radial-gradient(ellipse at 30% 0%,#1c355644,transparent 58%),var(--bc-base);border:1px solid var(--bc-line);border-radius:16px;padding:8px;isolation:isolate;margin:0 auto;width:100%;max-width:1800px}
#app.bncc-active.bc13-active #home.bc13-modern>#bnCockpit13{display:grid!important}
#home.bc13-modern{padding-bottom:0!important;margin-bottom:0!important}
#home.bc13-modern>#bnCommand30,#home.bc13-modern>#bn1852LegacyBack,#home.bc13-modern>:not(#bnCockpit13){display:none!important}
#app.bncc-active.bc13-active>header{display:flex!important}
#app.bncc-active.bc13-active>nav{display:flex!important}
#app.bc13-active>main{padding:5px 8px calc(var(--bn33-dock,60px) + 10px + env(safe-area-inset-bottom,0px))!important;max-width:1800px!important;width:100%;box-sizing:border-box}
#app.bc13-active #bn33Rail{width:44px;bottom:var(--bn33-dock,60px)}
#app.bc13-active #bn33Rail button{width:42px!important;height:42px!important;min-height:42px!important}
#bnCockpit13 button,#bnGuide13 button,#bnOkr13 button{font:inherit;color:var(--bc-ink);background:var(--bc-panel);border:1px solid var(--bc-line);border-radius:10px;box-shadow:var(--bc-shadow);padding:6px;min-height:40px;line-height:1.35;white-space:normal;cursor:pointer;margin:0;width:auto}
#bnCockpit13 button:focus-visible,#bnGuide13 button:focus-visible,#bnOkr13 button:focus-visible{outline:2px solid var(--bc-gold);outline-offset:2px}
#bnCockpit13 button:disabled,#bnGuide13 button:disabled,#bnOkr13 button:disabled{opacity:.5;cursor:default}
#bnCockpit13 button:hover:not(:disabled),#bnGuide13 button:hover:not(:disabled){border-color:var(--bc-gold);filter:brightness(1.09)}
.bc13-icon{display:inline-grid;place-items:center;width:22px;height:22px;flex:none;color:var(--accent,var(--bc-gold))}
.bc13-icon svg{width:100%;height:100%;stroke:currentColor;fill:none;stroke-width:1.8}
#bnCockpit13 .bc13-banner{position:relative;min-height:74px;border-radius:12px;overflow:hidden;padding:9px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;background:linear-gradient(270deg,#091323 0%,#0c1828dd 40%,#09132322 100%),var(--bc-photo) center 20%/cover;border:1px solid #6d849e;box-shadow:inset 0 -2px #f49b3444;color:white}
#bnCockpit13 .bc13-banner h2{color:#fff!important;font-size:clamp(16px,2.1vw,28px);margin:0;line-height:1.3}
#bnCockpit13 .bc13-banner small{font-size:11px;color:#d4deed}
#bnCockpit13 .bc13-banner button{background:#1b2b40e8;color:#ffe0a6;border-color:#dc944b;font-size:11px;flex:none;min-height:40px}
.bc13-kpis,.bc13-charts,.bc13-grid{display:grid;gap:6px}
.bc13-kpis{grid-template-columns:repeat(4,minmax(0,1fr))}
#bnCockpit13 .bc13-kpi{display:grid;gap:3px;text-align:right;align-content:center;justify-items:start;padding:7px;background:var(--bc-panel);border-bottom:2px solid var(--accent,var(--bc-gold));min-height:66px}
.bc13-kpi label{display:flex;align-items:center;gap:3px;font-size:11px;color:var(--bc-muted);margin:0;white-space:normal;line-height:1.25}
.bc13-kpi .bc13-icon{width:15px;height:15px}.bc13-kpi strong{font-size:clamp(17px,2.4vw,27px);color:var(--accent,var(--bc-gold));font-weight:850;font-variant-numeric:tabular-nums;line-height:1.2}
#bnCockpit13[data-theme=light] .bc13-kpi strong{color:#193d61}
.bc13-kpi small{font-size:9px;color:var(--bc-muted);line-height:1.25}
.bc13-main{display:grid;gap:7px;min-width:0}
.bc13-charts{grid-template-columns:repeat(3,minmax(0,1fr))}
#bnCockpit13 .bc13-chart{display:grid;align-content:start;justify-items:stretch;gap:4px;padding:7px;min-height:80px;text-align:right;position:relative;overflow:hidden}
.bc13-chart b{font-size:11px;color:var(--bc-ink);line-height:1.25}.bc13-chart small{font-size:9px;color:var(--bc-muted);line-height:1.3}
.bc13-chart-figure{display:grid;place-items:center;min-height:38px;position:relative}
.bc13-ring{height:48px;width:48px;border-radius:50%;display:grid;place-content:center;background:conic-gradient(var(--bc-gold) 0 var(--a),#47a9f5 var(--a) var(--b),#43566c var(--b) 100%);box-shadow:0 0 10px #ff9a2528}
.bc13-ring span{background:var(--bc-base);border-radius:50%;width:36px;height:36px;display:grid;place-items:center;font-size:13px;font-weight:850;color:var(--bc-ink)}
.bc13-plot{width:100%;height:40px;min-width:0;color:var(--accent);display:flex;align-items:flex-end;direction:ltr;gap:3px;padding:3px;border-bottom:1px solid var(--bc-line)}
.bc13-plot i{flex:1;background:linear-gradient(0deg,#294b73,var(--accent));height:var(--h);border-radius:3px 3px 0 0;min-height:1px;transform-origin:bottom}
.bc13-plot svg{width:100%;height:100%;overflow:visible}
.bc13-gauge{width:100%;display:grid;gap:5px}.bc13-gauge span{font-size:17px;font-weight:850;text-align:center;color:var(--accent)}.bc13-track{height:5px;border-radius:7px;background:var(--bc-line);overflow:hidden}.bc13-track i{height:100%;display:block;background:var(--accent);width:var(--w);border-radius:6px;transition:width .5s}
.bc13-empty{font-size:11px;color:var(--bc-muted);text-align:center;align-self:center}
#bnCockpit13 .bc13-core{display:flex;align-items:center;justify-content:center;gap:5px;background:radial-gradient(ellipse at 50% 40%,#61381e,#172a41 75%);border-color:#eaa146;color:#ffe4b2;box-shadow:inset 0 0 14px #f88d293b,0 0 7px #ff921e30;min-height:80px}
#bnCockpit13 .bc13-core .bc13-icon{width:28px;height:28px;color:#ffb13c;filter:drop-shadow(0 0 7px #ffb13c88)}.bc13-core span:last-child{font-size:12px;font-weight:800}
.bc13-grid{grid-template-columns:repeat(4,minmax(0,1fr));align-content:start}
#bnCockpit13 .bc13-tile{min-height:48px;display:grid;justify-items:center;align-content:center;gap:3px;text-align:center;font-size:10px;font-weight:750;padding:4px 2px;box-shadow:var(--bc-shadow)}
.bc13-tile .bc13-icon{width:24px;height:24px;background:radial-gradient(ellipse at 35% 20%,#ffffff22,#0004);border-radius:7px;filter:drop-shadow(0 2px 3px #0007);padding:3px;border:1px solid color-mix(in srgb,var(--accent) 45%,transparent)}
.bc13-foot{display:flex;align-items:center;justify-content:space-between;gap:6px;color:var(--bc-muted);font-size:10px;line-height:1.4;padding:1px 3px}
#bnCockpit13 .bc13-foot button{min-height:40px;font-size:10px;padding:5px 8px}
#bnGuide13{width:min(720px,calc(100vw - 18px));max-height:calc(100dvh - 20px);background:var(--bc-base);border:1px solid var(--bc-line);border-radius:18px;padding:18px;overflow:auto;box-shadow:0 20px 70px #0009}
#bnGuide13::backdrop{background:#050a14db}#bnGuide13 h2,#bnOkr13 h2{color:var(--bc-ink)!important;margin:0;font-size:22px}#bnGuide13 p,#bnOkr13 p{font-size:13px;line-height:1.7;color:var(--bc-muted)}
.bc13-guide-head{display:flex;justify-content:space-between;gap:10px;align-items:center}.bc13-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:12px 0}
#bnGuide13 .bc13-steps button{font-size:11px;display:grid;place-items:center;min-height:56px;gap:3px}
#bnGuide13 [aria-current=step]{border-color:var(--bc-gold);box-shadow:inset 0 -3px var(--bc-gold)}
.bc13-guide-body{display:grid;gap:8px}.bc13-guide-body>button{display:flex;align-items:center;gap:9px;text-align:right;min-height:55px!important;font-size:13px!important}
.bc13-example{background:var(--bc-panel);padding:12px;border:1px solid var(--bc-line);border-radius:12px;margin:4px 0}
.bc13-guide-nav{display:flex;justify-content:space-between;margin-top:12px;gap:8px}.bc13-guide-nav button{flex:1}
#bnOkr13 .bc13-okr-card{background:var(--bc-panel);border:1px solid var(--bc-line);border-radius:12px;padding:12px;margin:8px 0;display:grid;gap:8px}
#bnOkr13 .bc13-okr-card label{margin:0;color:var(--bc-muted);font-size:12px}#bnOkr13 input{width:100%;min-height:44px;font:inherit}
#bnOkr13 .bc13-okr-numbers{display:grid;grid-template-columns:1fr 1fr;gap:7px}
#app.bc13-tone .pgx:not(#home) .pn{border-radius:13px;box-shadow:0 3px 10px #0002}
#app.bc13-tone .pgx:not(#home) :is(.g2,.g3,.g4){gap:7px}
@media(min-width:1000px){#bnCockpit13{padding:13px;gap:12px}.bc13-main{grid-template-columns:minmax(0,1fr) minmax(0,1.55fr);direction:ltr}.bc13-main>*{direction:rtl}.bc13-charts{grid-template-columns:repeat(2,minmax(0,1fr))}.bc13-grid{align-content:stretch;grid-template-rows:repeat(5,minmax(50px,1fr));gap:8px}#bnCockpit13 .bc13-chart{min-height:100px;padding:12px}.bc13-chart-figure{min-height:53px}.bc13-plot{height:57px}.bc13-ring{width:68px;height:68px}.bc13-ring span{width:51px;height:51px;font-size:21px}#bnCockpit13 .bc13-tile{font-size:13px;min-height:64px}.bc13-tile .bc13-icon{width:35px;height:35px;padding:5px}#bnCockpit13 .bc13-banner{min-height:100px}.bc13-kpi label{font-size:14px}.bc13-kpi small{font-size:12px}.bc13-kpi .bc13-icon{width:20px;height:20px}#bnCockpit13 .bc13-kpi{min-height:86px;padding:12px}.bc13-chart b{font-size:13px}.bc13-chart small{font-size:11px}.bc13-foot{font-size:12px}}
@media(max-width:650px){#app.bncc-active.bc13-active>header{display:block!important}#app.bc13-active #bn33Top{width:100%;margin-bottom:3px!important}#app.bc13-active #bn33Chapter{width:100%;margin-bottom:3px!important}#app.bc13-active .bn30-top{width:100%;margin-top:0!important;overflow-x:auto;flex-wrap:nowrap!important}#app.bc13-active>main{padding-bottom:calc(var(--bn33-dock,60px) + 2px)!important}}
@media(max-width:500px){#app.bc13-active #bn33Chapter{margin-bottom:3px!important}#app.bc13-active .bn30-top{min-height:40px;padding-block:0!important}#app.bc13-active .bn30-top button{min-height:36px!important}#app.bc13-active #bn33Rail{bottom:var(--bn33-dock,60px)}#bnCockpit13{padding:5px;gap:5px}.bc13-main,.bc13-kpis,.bc13-charts,.bc13-grid{gap:4px}#bnCockpit13 .bc13-banner{min-height:57px;padding:6px 8px;gap:4px}#bnCockpit13 .bc13-banner button{font-size:10px;padding:3px 4px;max-width:94px;min-height:40px}#bnCockpit13 .bc13-banner button .bc13-icon{width:15px;height:15px}.bc13-banner small{font-size:9px!important}#bnCockpit13 .bc13-kpi{padding:5px;min-height:59px}.bc13-kpi label{font-size:9px}.bc13-kpi strong{font-size:16px}.bc13-kpi small{font-size:8px}.bc13-chart b{font-size:10px}#bnCockpit13 .bc13-chart{min-height:68px;padding:5px;gap:2px}.bc13-chart-figure{min-height:32px}.bc13-ring{width:38px;height:38px}.bc13-ring span{width:28px;height:28px;font-size:11px}.bc13-plot{height:30px}#bnCockpit13 .bc13-core{min-height:68px}#bnCockpit13 .bc13-tile{min-height:44px;font-size:10px;gap:1px;padding:2px}.bc13-tile .bc13-icon{width:23px;height:23px}.bc13-foot{font-size:9px}}
@media(prefers-reduced-motion:no-preference){#bnCockpit13[data-motion=on] .bc13-plot i{animation:bc13-rise .65s ease-out both}@keyframes bc13-rise{from{transform:scaleY(.04)}to{transform:scaleY(1)}}#bnCockpit13[data-motion=on] .bc13-core .bc13-icon{animation:bc13-breathe 3s ease-in-out infinite}@keyframes bc13-breathe{50%{filter:drop-shadow(0 0 14px #ffb13c)}}}
/* Approved BANAGAR Motion UI assets; actual text and controls remain HTML */
#bnCockpit13{--bm-art:url('bn-motion14-icons.webp');gap:6px;border-radius:16px;background:radial-gradient(ellipse at 4% 5%,#2d45683b,transparent 58%),var(--bc-base)}
#bnCockpit13 .bc13-banner{background:linear-gradient(270deg,#0b1425 20%,#101a2d70 60%,transparent),var(--bc-photo) center 46%/cover}
#bnCockpit13 .bm14-art,#bnGuide13 .bm14-art,#bnOkr13 .bm14-art{background-image:url('bn-motion14-icons.webp')!important;background-size:500% 500%!important;background-position:var(--bm-x) var(--bm-y)!important;background-repeat:no-repeat!important;background-color:transparent!important;border:0!important;padding:0!important;filter:drop-shadow(0 2px 3px #01061388)}
#bnCockpit13 .bc13-tile .bm14-art{width:29px;height:29px;transition:transform .18s ease}
#bnCockpit13 .bc13-tile:hover .bm14-art{transform:translateY(-2px)}
#bnCockpit13 .bc13-main{align-items:stretch}
#bnCockpit13 .bm14-four{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;background:transparent;position:static;width:auto;z-index:auto;padding:0;box-shadow:none;border:0;margin:0}
#bnCockpit13 .bm14-tab{display:grid;place-items:center;gap:2px;min-height:44px;font-size:11px;font-weight:750;text-align:center;padding:3px 1px}
.bm14-tab .bm14-art{width:22px;height:22px}
#bnCockpit13 .bm14-tab.bm14-current{color:#ffd08c;border-color:#ffc05f;background:radial-gradient(ellipse at 50% 100%,#b86a2433,transparent 85%),var(--bc-panel);box-shadow:inset 0 -2px #ffae45}
#bnCockpit13[data-theme=light] .bm14-tab.bm14-current{color:#793a00;background:#ffe5bd}
#bnCockpit13 .bm14-panel{min-width:0;background:var(--bc-panel);border:1px solid var(--bc-line);border-radius:13px;padding:7px;box-shadow:var(--bc-shadow);display:grid;gap:5px}
#bnCockpit13 .bm14-label{margin:0;color:var(--bc-ink)!important;font-size:12px;line-height:1.3;text-align:right}
#bnCockpit13 .bc13-chart{background:linear-gradient(180deg,#17263b,#0d1623);min-height:70px}
#bnCockpit13[data-theme=light] .bc13-chart{background:linear-gradient(150deg,#fff,#e3edf8)}
#bnCockpit13 .bc13-charts{grid-template-columns:repeat(6,minmax(0,1fr))}
#bnCockpit13 .bc13-charts .bc13-chart{grid-column:span 2;overflow:hidden}
#bnCockpit13 .bc13-charts .bc13-chart:nth-child(-n+2){grid-column:span 3}
#bnCockpit13 .bc13-grid{grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:none;align-content:stretch;gap:4px}
#bnCockpit13 .bc13-tile{min-height:50px;gap:2px;font-size:11px;line-height:1.15;padding:2px;overflow-wrap:anywhere}
#bnCockpit13 .bc13-kpi{justify-items:center;text-align:center;min-height:66px}
#bnCockpit13 .bc13-kpi label{display:grid;justify-items:center;min-width:0;text-align:center;gap:1px;font-size:10px}
#bnCockpit13 .bc13-kpi label .bm14-art{width:20px;height:20px}
#bnCockpit13 .bc13-kpi strong{font-size:clamp(15px,3vw,26px)}
#bnCockpit13 .bc13-kpi small{font-size:9px}
.bm14-foot{display:flex;align-items:center;gap:6px;min-width:0}
#bnCockpit13 .bc13-core{min-height:42px;width:auto;flex:0 1 auto;padding:2px 7px;font-size:11px;background:var(--bc-panel);color:var(--bc-ink);box-shadow:var(--bc-shadow)}
#bnCockpit13 .bc13-core span:last-child{font-size:11px}
.bm14-holo{width:40px;height:40px;object-fit:contain;display:block;border-radius:9px}
.bc13-foot{flex:1}
.bm14-extra{display:grid;gap:6px}
.bm14-actions,.bm14-flow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
.bm14-flow .bc13-tile{border-color:var(--bc-gold)!important}
.bm14-illustration{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:10px;align-items:center;padding:4px}
.bm14-illustration img{width:100%;height:100px;object-fit:cover;border-radius:10px}
.bm14-illustration b{color:var(--bc-gold);font-size:13px}.bm14-illustration p{color:var(--bc-muted);font-size:11px;line-height:1.65;margin:4px 0}
.bm14-tree{display:grid;gap:8px;justify-items:center;padding:6px}.bm14-leader{display:flex;gap:4px;align-items:center;justify-content:center;min-height:45px;padding:4px 16px;border:1px solid var(--bc-gold);border-radius:12px;background:var(--bc-panel);font-size:13px;position:relative}
.bm14-leader:after{content:'';position:absolute;bottom:-10px;height:10px;left:50%;border-left:2px solid var(--bc-gold)}
.bm14-units{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;width:100%;border-top:2px solid var(--bc-gold);padding-top:7px}
.bm14-units>p{grid-column:1/-1}
.bm14-summary-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.bm14-summary{display:grid;gap:4px;padding:8px;border:1px solid var(--bc-line);border-radius:10px;background:var(--bc-base);color:var(--bc-muted);font-size:11px;text-align:center}
.bm14-summary b{font-size:17px;color:var(--bc-gold)}
#bnCockpit13 .bm14-primary{background:linear-gradient(#ffce76,#ff8e12);border-color:#ffcf77;color:#1b1715;font-weight:bold;min-height:44px}
#bnCockpit13 .bc13-chart b{white-space:normal;overflow-wrap:anywhere}
#bnCockpit13 .bc13-plot svg{filter:drop-shadow(0 0 4px #f4a32b55)}
@media(min-width:1000px){#bnCockpit13 .bm14-label{font-size:15px}#bnCockpit13 .bm14-panel{padding:10px}#bnCockpit13 .bc13-main{grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);direction:ltr}#bnCockpit13 .bc13-chart{min-height:134px}#bnCockpit13 .bc13-tile{min-height:60px;font-size:13px}#bnCockpit13 .bc13-tile .bm14-art{width:36px;height:36px}#bnCockpit13 .bc13-kpi{min-height:82px}#bnCockpit13 .bm14-tab{font-size:13px;min-height:50px}#bnCockpit13 .bm14-extra{grid-template-columns:1fr 1fr;align-items:start}#bnCockpit13 .bm14-extra>.bm14-primary{grid-column:1/-1}.bm14-extra .bm14-panel{min-height:175px}.bm14-illustration img{height:135px}.bm14-illustration p{font-size:13px}.bm14-illustration b{font-size:16px}}
@media(max-width:500px){
#bnCockpit13{gap:4px;padding:4px}#bnCockpit13 .bm14-panel{padding:5px;gap:4px}
#bnCockpit13 .bc13-kpi{min-height:58px;padding:3px;gap:1px}#bnCockpit13 .bc13-kpi label{font-size:9px;line-height:1.05}#bnCockpit13 .bc13-kpi label .bm14-art{width:17px;height:17px}#bnCockpit13 .bc13-kpi small{font-size:8px;line-height:1.1}#bnCockpit13 .bc13-kpi strong{font-size:15px;line-height:1.1}
#bnCockpit13 .bc13-tile{min-height:44px;font-size:10px;gap:1px}#bnCockpit13 .bc13-tile .bm14-art{width:25px;height:25px}
#bnCockpit13 .bc13-chart{min-height:67px}#bnCockpit13 .bc13-chart small{font-size:8px;line-height:1.1}#bnCockpit13 .bc13-chart b{font-size:10px}#bnCockpit13 .bc13-chart-figure{min-height:27px}
#bnCockpit13 .bc13-plot{height:28px}#bnCockpit13 .bc13-ring{width:35px;height:35px}#bnCockpit13 .bc13-ring span{width:25px;height:25px}
#bnCockpit13 .bc13-core{min-height:42px}.bm14-holo{width:34px;height:34px}.bc13-foot{font-size:8px}
#bnCockpit13 .bm14-four .bm14-tab{font-size:10px;min-height:44px}
}
@media(max-width:360px){#bnCockpit13 .bc13-banner{flex-wrap:wrap}#bnCockpit13 .bc13-banner>div{flex:1 0 100%}#bnCockpit13 .bc13-banner button{max-width:none;flex:1;min-height:36px}#bnCockpit13 .bc13-kpi label{font-size:9px}#bnCockpit13 .bc13-tile{font-size:10px}#bnCockpit13 .bc13-chart small{font-size:8px}}
@media(prefers-reduced-motion:reduce){#bnCockpit13 .bm14-art,#bnCockpit13 .bc13-plot i{transition:none!important;animation:none!important}}


#bnCockpit13 .bm14-header-toggle{display:none}
#bnCockpit13 .bc13-banner .bc13-core{width:44px;min-width:44px;min-height:44px;padding:2px;display:grid;place-items:center;gap:0}
#bnCockpit13 .bc13-banner .bc13-core span:last-child{font-size:9px}
#bnCockpit13 .bc13-banner .bm14-holo{width:29px;height:29px}
#bnCockpit13 .bm14-cash{position:relative;align-items:stretch}
#bnCockpit13 .bm14-cash:before{content:'';position:absolute;left:2px;right:2px;top:50%;border-top:1px solid var(--bc-line)}
#bnCockpit13 .bm14-cash>span{display:block;position:relative;flex:1}
#bnCockpit13 .bm14-cash i{position:absolute;height:var(--bm-h);width:100%;bottom:50%;background:linear-gradient(0deg,#244b7a,#51bfff)}
#bnCockpit13 .bm14-cash [data-sign=negative] i{bottom:auto;top:50%;background:linear-gradient(#ffbd65,#bd6730)}
/* One persistent floating mascot; the cockpit core is a shortcut to its same panel. */
@media(max-width:650px){
#app.bc13-active:not(.bm14-expanded)>header #bn33Chapter,#app.bc13-active:not(.bm14-expanded)>header .bn30-top{display:none!important}
#bnCockpit13 .bm14-header-toggle{display:block;font-size:10px;min-height:44px;max-width:56px}
#bnCockpit13 .bc13-banner{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:5px 7px;min-height:0}
#bnCockpit13 .bc13-banner>div{grid-column:1/-1}
#bnCockpit13 .bc13-banner h2{font-size:16px}
#bnCockpit13 .bc13-banner button{min-height:44px;max-width:none;width:100%;font-size:10px}
#bnCockpit13 .bc13-banner .bc13-core{min-width:0;width:100%;display:flex;align-items:center;justify-content:center;gap:2px}
#bnCockpit13 .bc13-banner .bc13-core .bm14-holo{width:28px;height:28px}
#bnCockpit13 .bm14-foot{display:none}
}


/* Motion 15: compact enamel glass, warm architectural light, and optional hologram. */
#bnCockpit13{--bc-panel:linear-gradient(155deg,#253449 0%,#111d30 35%,#080f1c 100%);--bc-line:#46596f;--bc-shadow:inset 0 1px #ffffff24,inset 0 -1px #020711a0,0 3px 8px #0006;--bm-accent:#ffa92b;--bm-blue:#70c8ff;position:relative;background:radial-gradient(ellipse at 2% 2%,#1d334f 0%,transparent 35%),radial-gradient(ellipse at 97% 98%,#9a4f1728,transparent 34%),#080f1c;border-radius:17px}
#bnCockpit13[data-theme=light]{--bc-panel:linear-gradient(155deg,#fff,#e6eff9 65%,#dce7f3);--bc-line:#a9bdd1;--bc-shadow:inset 0 1px #fff,0 3px 8px #485d7333;--bm-accent:#a94c00;background:radial-gradient(ellipse at 0% 0%,#c6def5,transparent 50%),#edf3fa}
#bnCockpit13 button{position:relative;transition:border-color .18s ease,background-color .18s ease,box-shadow .18s ease;filter:none}
#bnCockpit13 button:active:not(:disabled){box-shadow:inset 0 0 9px #f7a43a66;border-color:var(--bm-accent)}
#bnCockpit13 .bc13-banner{min-height:110px;border-color:#485f7c;background:linear-gradient(270deg,#09121fe8 5%,#0b172a80 48%,#0b142522 80%),var(--bc-photo) left 48%/cover;box-shadow:inset 0 -2px #ffa72b70,0 4px 10px #0005;padding:8px 10px;overflow:hidden}
#bnCockpit13 .bc13-banner:before{content:'';position:absolute;inset:auto -12% -25px -10%;height:64px;border-top:1.5px solid #ffb050;box-shadow:0 -3px 12px #ec810e85;border-radius:50%;transform:rotate(-5deg);pointer-events:none;opacity:.8}
#bnCockpit13 .bc13-banner>div,#bnCockpit13 .bc13-banner button{position:relative;z-index:1}
#bnCockpit13 .bc13-banner h2{text-shadow:0 2px 6px #0009;letter-spacing:-.3px;font-weight:900;margin-bottom:4px}
#bnCockpit13 .bc13-banner small{color:#e3eefa;line-height:1.6}
#bnCockpit13 .bc13-banner button{min-height:44px;background:linear-gradient(145deg,#293b55ed,#0d1828f2);border-color:#7989a9;color:#fff4db;box-shadow:inset 0 1px #ffffff38,0 2px 6px #0005}
#bnCockpit13 .bm15-skins{display:flex;align-items:center;gap:4px;justify-content:center;min-width:0}
#bnCockpit13[data-pane="3"] .bm14-four{grid-template-columns:repeat(5,minmax(0,1fr))}
#bnCockpit13 .bm15-skins button{min-height:44px!important;width:100%;height:100%;display:grid!important;place-items:center;gap:1px;font-size:10px!important;padding:2px!important;white-space:normal;line-height:1.15}
#bnCockpit13 .bm15-skins button[hidden]{display:none!important}
#bnCockpit13 .bm15-skins .bm14-art{width:21px;height:21px}

#bnCockpit13 .bm15-skins button{min-height:44px;min-width:0;flex:1;padding:3px 6px;display:flex;justify-content:center;align-items:center;gap:4px;font-size:11px;font-weight:800;border-radius:11px}
#bnCockpit13 .bm15-skins button[aria-pressed=true]{border-color:#ffb74f;color:#ffdca6;box-shadow:inset 0 0 13px #d4812b48,0 0 8px #e58b2630;background:linear-gradient(155deg,#4d321f,#142035)}
#bnCockpit13[data-theme=light] .bm15-skins button[aria-pressed=true]{background:#ffe5bd;color:#773400}
#bnCockpit13 .bm14-current{border-color:#ffb64f;box-shadow:inset 0 0 14px #b36e2f45,0 0 7px #ed92272e}
#bnCockpit13 .bm14-panel{border-color:var(--bc-line);background:linear-gradient(150deg,#1d2b42,#0b1422 58%,#0d1626);box-shadow:inset 0 1px #cbd9ff28,0 3px 9px #0005}
#bnCockpit13[data-theme=light] .bm14-panel{background:var(--bc-panel);box-shadow:var(--bc-shadow)}
#bnCockpit13 .bc13-kpi{border:1px solid var(--bc-line);border-bottom-color:var(--accent);box-shadow:inset 0 1px #f7f4ff44,inset 0 -5px 16px color-mix(in srgb,var(--accent) 10%,transparent),0 0 6px #0005;border-radius:12px}
#bnCockpit13 .bc13-kpi strong{font-variant-numeric:tabular-nums;overflow-wrap:anywhere;line-height:1.18}
#bnCockpit13 .bc13-kpi label{line-height:1.25;font-weight:700}
#bnCockpit13 .bc13-tile{border-radius:11px;border-color:color-mix(in srgb,var(--accent,#7590ac) 37%,var(--bc-line));background:radial-gradient(ellipse at 60% 0%,color-mix(in srgb,var(--accent,#7390ca) 13%,transparent),transparent 82%),var(--bc-panel);box-shadow:var(--bc-shadow);font-weight:750}
#bnCockpit13 .bc13-tile:hover:not(:disabled),#bnCockpit13 .bc13-tile:focus-visible{border-color:var(--accent,var(--bm-accent));box-shadow:inset 0 0 10px color-mix(in srgb,var(--accent,var(--bm-accent)) 22%,transparent),0 0 8px #0004}
#bnCockpit13 .bc13-chart{border-radius:11px;border-color:var(--bc-line);background:linear-gradient(150deg,#16263a,#0a1422);box-shadow:inset 0 1px #b3c9ff26}
#bnCockpit13[data-theme=light] .bc13-chart{background:var(--bc-panel)}
#bnCockpit13 .bc13-chart b{font-weight:800}
#bnCockpit13 .bc13-plot:not(.bm14-cash){background:repeating-linear-gradient(0deg,transparent 0 23%,#7694b423 24% 25%);border-radius:3px}
#bnCockpit13 .bc13-plot svg{filter:drop-shadow(0 1px 3px #f8a9498a)}
#bnCockpit13 .bc13-ring{box-shadow:0 0 10px #ffae3940}
#bnCockpit13 .bc13-track{height:7px;box-shadow:inset 0 1px 3px #0005}
#bnCockpit13 .bc13-track i{background:linear-gradient(90deg,color-mix(in srgb,var(--accent) 68%,#42575f),var(--accent));box-shadow:0 0 5px var(--accent)}
#bnCockpit13 .bm14-tree{background:radial-gradient(ellipse at 50% 30%,#bb6a2421,transparent 68%)}
#bnCockpit13 .bm14-leader{box-shadow:inset 0 0 10px #eb8b2350,0 0 9px #ed902a50}
#bnCockpit13 .bm14-units{border-color:#eaa337}
#bnCockpit13 .bm14-flow .bc13-tile{background:linear-gradient(145deg,#203f4b,#10232c);border-color:#5acbce!important}
#bnCockpit13[data-theme=light] .bm14-flow .bc13-tile{background:linear-gradient(145deg,#e1f5f6,#d4e6ef)}
#bnCockpit13 .bm14-primary{box-shadow:inset 0 1px #fff5b0,0 0 10px #ce7b2870;border-radius:11px}
#bnCockpit13 .bm15-alert{min-height:44px;display:flex;align-items:center;justify-content:space-between;text-align:right;gap:6px;padding:5px 8px;color:var(--bc-ink);border-color:#e3a34c;background:linear-gradient(100deg,#62371144,transparent),var(--bc-panel);box-shadow:inset 0 0 10px #f1913026;font-weight:750;font-size:12px}
#bnCockpit13 .bm15-alert .bc13-icon{width:24px;height:24px}
#bnCockpit13 .bm15-orbit{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr) minmax(0,1fr);grid-template-rows:minmax(44px,auto) minmax(44px,auto);gap:4px;padding:5px;align-items:stretch;background:radial-gradient(ellipse at center,#1d435d70,transparent 74%),var(--bc-base);border:1px solid var(--bc-line);border-radius:13px}
#bnCockpit13 .bm15-orbit .bm15-center{grid-column:2;grid-row:1/3;min-width:0;display:grid;align-content:center;justify-items:center;gap:2px;text-align:center;padding:2px;border-radius:10px;overflow:hidden}
#bnCockpit13 .bm15-center img{display:block;width:100%;height:auto;max-height:92px;object-fit:contain;aspect-ratio:180/104;border-radius:7px}
#bnCockpit13 .bm15-center b{color:var(--bc-ink);font-size:11px;line-height:1.2}
#bnCockpit13 .bm15-orbit .bc13-tile{min-height:44px;align-self:stretch}
#bnCockpit13 .bm15-orbit .bc13-tile:nth-of-type(1){grid-column:1;grid-row:1}
#bnCockpit13 .bm15-orbit .bc13-tile:nth-of-type(2){grid-column:3;grid-row:1}
#bnCockpit13 .bm15-orbit .bc13-tile:nth-of-type(3){grid-column:1;grid-row:2}
#bnCockpit13 .bm15-orbit .bc13-tile:nth-of-type(4){grid-column:3;grid-row:2}
#bnCockpit13 .bm15-orbit[hidden],#bnCockpit13 .bm15-skins[hidden],#bnCockpit13 .bm15-alert[hidden]{display:none!important}
@media(min-width:1000px){#bnCockpit13 .bc13-banner{min-height:136px}#bnCockpit13 .bm15-skins{max-width:440px}#bnCockpit13 .bm15-orbit{grid-column:1/-1}.bm15-center img{max-height:100px!important}.bm15-orbit .bc13-tile{min-height:58px!important}}
@media(max-width:650px){#bnCockpit13 .bc13-banner{min-height:90px;padding:6px 6px;background-position:left center;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}#bnCockpit13 .bc13-banner>div{min-height:40px;padding-inline:3px}#bnCockpit13 .bc13-banner h2{font-size:17px}#bnCockpit13 .bc13-banner small{font-size:10px!important}#bnCockpit13 .bc13-kpi{min-height:62px;padding:3px;gap:2px}#bnCockpit13 .bc13-kpi label{font-size:10px}#bnCockpit13 .bc13-tile{min-height:45px;font-size:10.5px;padding:3px 2px}#bnCockpit13 .bc13-tile .bm14-art{width:25px;height:25px}#bnCockpit13 .bc13-chart{min-height:60px}#bnCockpit13 .bm15-alert{font-size:11px}#bnCockpit13 .bm15-skins button{min-height:40px}#bnCockpit13 .bm15-center img{max-height:76px}}
@media(max-width:350px){#bnCockpit13 .bc13-banner h2{font-size:15px}#bnCockpit13 .bc13-kpi strong{font-size:13px}#bnCockpit13 .bc13-kpi label{font-size:9px}#bnCockpit13 .bc13-tile{font-size:10px}}
@media(prefers-reduced-motion:no-preference){#bnCockpit13[data-motion=on].bm15-active .bc13-banner:before{animation:bm15-glow 3.8s ease-in-out infinite alternate}#bnCockpit13[data-motion=on].bm15-active .bc13-chart:focus-visible .bc13-plot{animation:bm15-in .28s ease-out}#bnCockpit13[data-motion=on].bm15-active .bm14-primary{animation:bm15-glow 4.1s ease-in-out infinite alternate}@keyframes bm15-glow{0%{opacity:.7}100%{opacity:1}}@keyframes bm15-in{from{opacity:.55}to{opacity:1}}}
@media(prefers-reduced-motion:reduce){#bnCockpit13 *{animation:none!important;transition:none!important}}
#bnMotion15Preview,#bnMotion16Team{direction:rtl;width:min(410px,calc(100vw - 24px));max-height:calc(100dvh - 28px);overflow:auto;border:1px solid #8fcfff;border-radius:17px;padding:12px;background:linear-gradient(145deg,#294b67ee,#10223cf5 55%,#332c50ef);color:#f5f8ff;box-shadow:0 0 24px #6ac2ff75,0 6px 40px #000b;text-align:right;font-family:inherit}
#bnMotion15Preview::backdrop,#bnMotion16Team::backdrop{background:#07101db3}
#bnMotion15Preview[open],#bnMotion16Team[open]{display:grid;gap:12px}
#bnMotion15Preview .bm15-preview-head,#bnMotion16Team .bm15-preview-head{display:flex;align-items:center;gap:8px;justify-content:space-between}
#bnMotion15Preview .bm15-preview-head h3,#bnMotion16Team .bm15-preview-head h3{margin:0;color:#fff!important;font-size:18px;flex:1}
#bnMotion15Preview .bm14-art{background-image:url('bn-motion14-icons.webp');background-size:500% 500%;background-position:var(--bm-x) var(--bm-y);background-repeat:no-repeat;width:38px;height:38px;flex:none}
#bnMotion15Preview p,#bnMotion16Team p{font-size:14px;line-height:1.75;color:#eef6ff;margin:0}
#bnMotion15Preview button,#bnMotion16Team button{min-height:44px;border:1px solid #7698bd;border-radius:11px;padding:8px;color:#f5f8ff;background:#18334d;font:inherit;cursor:pointer}
#bnMotion15Preview button:focus-visible{outline:2px solid #ffd08b}
#bnMotion15Preview .bm15-enter,#bnMotion16Team .bm15-enter{background:linear-gradient(#ffce74,#ff8d16);border-color:#ffe0a6;color:#241509;font-weight:850;box-shadow:0 0 11px #e98d4050;width:100%}
#bnMotion15Preview .bm15-preview-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px}
#bnMotion15Preview button:disabled{opacity:.45}
#bnMotion15Preview[data-theme=light]{background:linear-gradient(145deg,#e1f4ff,#fff3e5);color:#152a40;border-color:#587fa7}
#bnMotion15Preview[data-theme=light] p,#bnMotion15Preview[data-theme=light] h3{color:#152a40!important}
@media(prefers-reduced-motion:no-preference){#bnMotion15Preview[open]{animation:bm15-glass .23s ease-out both}@keyframes bm15-glass{from{opacity:.4;transform:translateY(7px)}to{opacity:1;transform:none}}}



/* Team orbit: stable touch targets, rotation by page, permission-scoped people. */
#bnCockpit13 .bm16-team{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;align-items:center;padding:6px;border:1px solid var(--bc-line);border-radius:13px;background:radial-gradient(ellipse at 50% 50%,#264a644d,transparent 68%),var(--bc-base)}
#bnCockpit13 .bm16-team-head{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;font-size:12px;gap:4px}
#bnCockpit13 .bm16-team-head b{font-weight:850;color:var(--bc-ink)}
#bnCockpit13 .bm16-team-controls{grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:7px;color:var(--bc-muted);font-size:11px}
#bnCockpit13 .bm16-team-controls button{min-height:44px;min-width:44px;padding:3px 8px;color:var(--bc-ink);font-weight:bold}
#bnCockpit13 .bm16-team .bm15-center{grid-column:2;grid-row:auto}
#bnCockpit13 .bm16-person{min-height:72px;display:grid;justify-items:center;align-content:center;gap:3px;font-size:10px;padding:3px;white-space:normal;text-align:center;border-radius:12px}
#bnCockpit13 .bm16-person b{max-width:100%;overflow-wrap:anywhere;line-height:1.2;font-size:11px;color:var(--bc-ink)}
#bnCockpit13 .bm16-person small{color:var(--bc-muted);font-size:9px;overflow-wrap:anywhere}
#bnCockpit13 .bm16-avatar{width:37px;height:37px;border:1px solid #65c5e1;border-radius:50%;background:radial-gradient(ellipse at 30% 20%,#427b9e,#10283a);box-shadow:0 0 7px #68c7f068,inset 0 1px #fff5;display:grid;place-items:center;color:#fff;font-size:16px;font-weight:850;text-transform:uppercase}
#bnCockpit13[data-theme=light] .bm16-avatar{background:#d7e9f9;color:#204e73}
#bnCockpit13 .bm16-empty{font-size:11px;text-align:center;color:var(--bc-muted);line-height:1.6}
#bnCockpit13[data-pane="3"][data-skin="team"] .bm16-team{display:grid}
#bnCockpit13 .bm16-team[hidden],#bnCockpit13 .bm16-team button[hidden]{display:none!important}
#bnCockpit13 .bm16-team-head button{min-height:44px;font-size:10px;padding:3px 6px}
#bnCockpit13 .bm16-agents{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding-top:4px;border-top:1px solid var(--bc-line)}
#bnCockpit13 .bm16-agent{display:flex;align-items:center;justify-content:center;gap:3px;min-height:44px;color:var(--bc-ink);font-size:11px;font-weight:800;border-color:#637fa2}
#bnCockpit13 .bm16-agent .bm14-art{width:24px;height:24px}
#bnMotion16Team .bm16-duty{display:grid;gap:6px;border:1px solid #6b8dab;border-radius:10px;padding:8px;max-height:34vh;overflow:auto;background:#0b1c2fa0}
#bnMotion16Team .bm16-duty p,#bnMotion16Team .bm16-duty small{font-size:12px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}
#bnMotion16Team .bm16-duty b{font-size:12px;color:#ffdc95}
#bnMotion16Team .bm16-duty-row{display:flex;align-items:center;gap:4px;justify-content:space-between;font-size:12px}
#bnMotion16Team .bm16-duty-row button{font-size:10px;flex:none}
#bnMotion16Team [hidden]{display:none!important}
#bnMotion16Team[data-theme=light] .bm16-duty{background:#e5f1fc;color:#16304a}
#bnMotion16Team[data-theme=light] .bm16-duty b{color:#8e4900}
#bnMotion16Team .bm16-avatar{width:38px;height:38px;border:1px solid #65c5e1;border-radius:50%;background:#204866;display:grid;place-items:center;color:#fff;font-size:16px;font-weight:850}
#bnMotion16Team .bm14-art{background-image:url('bn-motion14-icons.webp');background-size:500% 500%;background-position:var(--bm-x) var(--bm-y);background-repeat:no-repeat;width:38px;height:38px;flex:none}

@media(min-width:1000px){#bnCockpit13 .bm16-team{grid-column:1/-1}.bm16-person b{font-size:13px!important}.bm16-avatar{width:43px!important;height:43px!important}}
@media(prefers-reduced-motion:no-preference){#bnCockpit13[data-motion=on].bm15-active .bm16-person{animation:bm16-turn .23s ease-out both}@keyframes bm16-turn{from{opacity:.55}to{opacity:1}}}


/* Banagar 7 / night skin. Keep existing skin choices, layout and controls. */
#bnCockpit13:not([data-theme=light]) {
  --bc-base:#060c18;
  --bc-panel:linear-gradient(152deg,#22334d 0%,#101b2e 38%,#080f1c 92%);
  --bc-line:#465975;
  --bc-ink:#f6f8ff;
  --bc-muted:#c1cee2;
  --bc-gold:#ffab31;
  --bc-shadow:inset 0 1px 1px #e3efff2b,0 5px 14px #02071355;
  background:radial-gradient(ellipse at 72% 0%,#1a3050,transparent 52%),var(--bc-base);
}
#bnCockpit13:not([data-theme=light]) .bc13-banner {
  isolation:isolate;
  border-radius:18px;
  border-color:#475f80;
  box-shadow:inset 0 -23px 40px #03081385,0 5px 18px #01061170;
}
#bnCockpit13:not([data-theme=light]) .bc13-banner h2 {
  text-shadow:0 2px 7px #020616;
  line-height:1.5;
}
#bnCockpit13:not([data-theme=light]) .bc13-banner:after {
  content:'';position:absolute;pointer-events:none;z-index:-1;
  inset:auto -6% 3px 14%;height:60%;border-radius:50%;
  transform:rotate(-4deg);border-bottom:2px solid #ffbf55;
  filter:drop-shadow(0 2px 4px #ff7700);
}
#bnCockpit13:not([data-theme=light]) .bc13-banner>button:first-of-type,
#bnCockpit13:not([data-theme=light]) .bm14-tab.bm14-current,
#bnCockpit13:not([data-theme=light]) .bm15-skins button[aria-pressed=true] {
  background:linear-gradient(#ffc45b,#ff8b0d);color:#211403;
  border-color:#ffcf80;box-shadow:inset 0 1px #fff9,0 2px 12px #ff89002b;
}
#bnCockpit13:not([data-theme=light]) :is(.bc13-kpi,.bc13-tile,.bc13-chart,.bm16-team,.bm14-panel) {
  background:var(--bc-panel);border-radius:clamp(12px,1.4vw,20px);
  border-top-color:#7185a2;box-shadow:var(--bc-shadow);
}
#bnCockpit13:not([data-theme=light]) .bc13-kpi:is(:first-child,:last-child) {
  box-shadow:var(--bc-shadow),inset 0 -9px 18px -10px #ff870058;
}
#bnCockpit13:not([data-theme=light]) .bc13-tile .bm14-art {filter:drop-shadow(0 1px 5px #7dc8ff40)}
#bnCockpit13:not([data-theme=light]) button:focus-visible {outline:2px solid #ffd584;outline-offset:1px}
#bnCockpit13:not([data-theme=light]) :is(.bc13-tile,.bc13-kpi):enabled:is(:hover,:focus-visible) {
  border-color:#ffb84f;box-shadow:inset 0 -7px 20px #ff900021,0 0 10px #ff961228;
}
@media(prefers-reduced-motion:no-preference) {
  #bnCockpit13[data-motion=on].bm15-active .bc13-banner:after {animation:bn7-trace 1.15s ease-out}
  #bnCockpit13[data-motion=on].bm15-active .bc13-tile:enabled:is(:hover,:focus-visible,:active) .bm14-art {animation:bn7-turn .48s ease-out}
  @keyframes bn7-trace {from{clip-path:inset(0 0 0 100%)}to{clip-path:inset(0)}}
  @keyframes bn7-turn {50%{transform:perspective(130px) rotateY(-32deg) translateY(-2px) scale(1.08)}}
}

/* Compact launcher: one grid, no duplicate home modules. */
#bnCockpit13 .b7-launch {grid-column:1/-1; min-width:0;display:grid;gap:6px}
#bnCockpit13 .b7-bar {display:flex;align-items:center;flex-wrap:wrap;gap:5px}
#bnCockpit13 .b7-bar input {min-width:110px;flex:1 1 130px;width:auto;margin:0;border:1px solid var(--bc-line);background:var(--bc-base);color:var(--bc-ink);font-size:14px;padding:7px 10px;border-radius:12px;min-height:44px}
#bnCockpit13 .b7-bar button {font-size:12px;min-height:44px;padding:6px 10px;gap:4px}
#bnCockpit13 .b7-bar button[data-undo]{background:linear-gradient(#1b2c47,#0a1526);border-color:#7d92b3;color:#e8f0ff}
#bnCockpit13 .b7-bar button[data-undo]:disabled{opacity:.45}
#bnCockpit13 .b7-bar button[aria-pressed=true] {background:linear-gradient(#ffcf72,#ff8c0d);color:#211304;border-color:#ffbd5e}
#bnCockpit13 .b7-list {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,74px),1fr));gap:5px;max-height:clamp(200px,39vh,380px);overflow:auto;overscroll-behavior:contain;padding:4px;scrollbar-color:var(--bc-line) transparent}
#bnCockpit13 .b7-list .bc13-tile {position:relative;min-width:0;min-height:62px;line-height:1.35;gap:3px;padding:4px;font-size:12px;overflow-wrap:anywhere}
#bnCockpit13 .b7-star {position:absolute;inset:1px 5px auto auto;color:var(--bc-gold);font-size:14px}
#bnCockpit13 .b7-list .bc13-tile[aria-pressed=true] {border-color:var(--bc-gold)}
#bnCockpit13 .b7-list .bc13-tile:only-child {max-width:180px}
#bnCockpit13 .b7-launch[hidden],#bnCockpit13 .b7-launch [hidden],#bnCockpit13.b7-dense[data-skin=compact] .bc13-main>.bm14-panel:last-child {display:none!important}
#bnCockpit13.b7-dense[data-skin=compact] .bc13-main {grid-template-columns:minmax(0,1fr)}
#bnCockpit13.b7-dense[data-skin=compact] .bc13-charts {grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr))}
@media(max-width:480px){
 #bnCockpit13 .b7-list{grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
 #bnCockpit13 .b7-list .bc13-tile{font-size:11px;min-height:58px}
 #bnCockpit13 .b7-bar input{flex-basis:100%;font-size:16px}
 #bnCockpit13 .b7-bar button{flex:auto;padding-inline:5px}
}
@media(prefers-reduced-motion:no-preference){
 #bnCockpit13.bm15-active[data-motion=on] .b7-list .bc13-tile{animation:b7-launch .32s ease-out backwards;animation-delay:var(--arrival)}
 @keyframes b7-launch{from{opacity:.35;transform:perspective(300px) rotateX(28deg) translateY(6px)}}
}

/* Studio: individual touch targets, shared artwork without sample metrics. */
#bnCockpit13 .studio20{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding:8px;margin:0 0 10px;border-radius:20px;border:1px solid #526180;background:radial-gradient(ellipse at top,#283960,#060d1a 70%);box-shadow:inset 0 2px 0 #ff9d4144}
#bnCockpit13 .studio20:empty,#bnCockpit13 .studio20[hidden]{display:none}
#bnCockpit13 .studio20 button{display:flex;flex-direction:column;gap:0;padding:0;overflow:hidden;min-width:0;align-items:stretch;color:white;background:linear-gradient(#192942,#060b16);border:1px solid #586680;border-radius:14px;position:relative;scroll-margin-block:130px;box-shadow:0 2px 0 var(--rim)}
#bnCockpit13 .studio20 i{background-image:url(bn-studio20.webp);background-size:100% 600%;background-position:center var(--shot);background-repeat:no-repeat}
#bnCockpit13 .studio20 i{display:block;width:100%;aspect-ratio:2;mask-image:linear-gradient(black 80%,transparent)}
#bnCockpit13 .studio20 span{display:flex;align-items:center;justify-content:center;min-height:34px;gap:6px;font-size:13px;font-weight:700;padding:2px}
#bnCockpit13 .studio20 svg{width:18px;height:18px;color:var(--rim)}
#bnCockpit13 .studio20 button:is(:focus-visible,:active,:hover){outline:2px solid var(--rim);outline-offset:1px;box-shadow:0 0 16px var(--rim)}
#bnCockpit13 .studio20 button:active{transform:scale(.97)}
@media(min-width:720px){#bnCockpit13 .studio20{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(min-width:1120px){#bnCockpit13 .studio20{grid-template-columns:repeat(6,minmax(0,1fr))}}
@media(prefers-reduced-motion:no-preference){#bnCockpit13.bm15-active .studio20 button:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(110deg,transparent 40%,#ffffff35,transparent 60%);animation:studioBeam 7s ease-in-out infinite;animation-delay:var(--lag)}}
@keyframes studioBeam{0%{transform:translateX(110%)}32%,100%{transform:translateX(-110%)}}
#bnOffice1824 .of-desk[data-route="projects"] .of-visual{background:url(bn-studio20.webp) center 0%/100% 600% no-repeat;border-radius:12px;overflow:hidden}#bnOffice1824 .of-desk[data-route="projects"] .of-visual > *{visibility:hidden}
#bnOffice1824 .of-desk[data-route="pmd"] .of-visual{background:url(bn-studio20.webp) center 0%/100% 600% no-repeat;border-radius:12px;overflow:hidden}#bnOffice1824 .of-desk[data-route="pmd"] .of-visual > *{visibility:hidden}
#bnOffice1824 .of-desk[data-route="tasks"] .of-visual{background:url(bn-studio20.webp) center 20%/100% 600% no-repeat;border-radius:12px;overflow:hidden}#bnOffice1824 .of-desk[data-route="tasks"] .of-visual > *{visibility:hidden}
#bnOffice1824 .of-desk[data-route="cal"] .of-visual{background:url(bn-studio20.webp) center 20%/100% 600% no-repeat;border-radius:12px;overflow:hidden}#bnOffice1824 .of-desk[data-route="cal"] .of-visual > *{visibility:hidden}
#bnOffice1824 .of-desk[data-route="contracts"] .of-visual{background:url(bn-studio20.webp) center 40%/100% 600% no-repeat;border-radius:12px;overflow:hidden}#bnOffice1824 .of-desk[data-route="contracts"] .of-visual > *{visibility:hidden}
#bnOffice1824 .of-desk[data-route="fin"] .of-visual{background:url(bn-studio20.webp) center 40%/100% 600% no-repeat;border-radius:12px;overflow:hidden}#bnOffice1824 .of-desk[data-route="fin"] .of-visual > *{visibility:hidden}
#bnOffice1824 .of-desk[data-route="sales"] .of-visual{background:url(bn-studio20.webp) center 60%/100% 600% no-repeat;border-radius:12px;overflow:hidden}#bnOffice1824 .of-desk[data-route="sales"] .of-visual > *{visibility:hidden}
#bnOffice1824 .of-desk[data-route="mkt"] .of-visual{background:url(bn-studio20.webp) center 60%/100% 600% no-repeat;border-radius:12px;overflow:hidden}#bnOffice1824 .of-desk[data-route="mkt"] .of-visual > *{visibility:hidden}
#bnOffice1824 .of-desk[data-route="contacts"] .of-visual{background:url(bn-studio20.webp) center 80%/100% 600% no-repeat;border-radius:12px;overflow:hidden}#bnOffice1824 .of-desk[data-route="contacts"] .of-visual > *{visibility:hidden}
#bnOffice1824 .of-desk[data-route="team"] .of-visual{background:url(bn-studio20.webp) center 80%/100% 600% no-repeat;border-radius:12px;overflow:hidden}#bnOffice1824 .of-desk[data-route="team"] .of-visual > *{visibility:hidden}
#bnOffice1824 .of-desk[data-route="business185"] .of-visual{background:url(bn-studio20.webp) center 100%/100% 600% no-repeat;border-radius:12px;overflow:hidden}#bnOffice1824 .of-desk[data-route="business185"] .of-visual > *{visibility:hidden}
#bnOffice1824 .of-desk[data-route="settings"] .of-visual{background:url(bn-studio20.webp) center 100%/100% 600% no-repeat;border-radius:12px;overflow:hidden}#bnOffice1824 .of-desk[data-route="settings"] .of-visual > *{visibility:hidden}
`;document.head.append(css);
const root=E('section');root.id='bnCockpit13';root.setAttribute('aria-label','اتاق فرمان هوشمند بناگر');
root.style.setProperty('--bc-photo','url(bn-motion14-scene.webp)');
const banner=E('div',null,'bc13-banner'),title=E('div');title.append(E('h2','اتاق فرمان بناگر'),E('small','مدیریت یکپارچه · '+APP_VERSION));banner.append(title,button('راه‌اندازی و راهنما',()=>openGuide(0),'spark'));
const kpis=E('div',null,'bc13-kpis'),main=E('div',null,'bc13-main'),charts=E('div',null,'bc13-charts'),grid=E('div',null,'bc13-grid'),foot=E('div',null,'bc13-foot');
const stat=(id,t,i,color)=>{const b=button('',()=>route(id),null,'bc13-kpi'),l=E('label'),v=E('strong','—'),s=E('small','');l.append(icon(i),E('span',t));b.replaceChildren(l,v,s);b.style.setProperty('--accent',color);kpis.append(b);return {id,b,v,s}};
const stats=[stat('projects','پروژه فعال','building','#ffaf48'),stat('tasks','اقدام باز','check','#b7a0ff'),stat('sales','پیش‌فاکتور','receipt','#67caff'),stat('fin','تراز مالی','wallet','#ffbf56')];
const chart=(id,t,tab,accent)=>{const b=button('',()=>route(id,tab),null,'bc13-chart'),f=E('div',null,'bc13-chart-figure'),s=E('small','');b.replaceChildren(E('b',t),f,s);b.style.setProperty('--accent',accent);b.dataset.chart=t;charts.append(b);return {id,b,f,s}};
const ch=[chart('projects','وضعیت پروژه‌ها',null,'#ffb34e'),chart('bnOkr13','تحقق OKR',null,'#b59bff'),chart('sales','فروش ۶ ماه',null,'#65bbff'),chart('fin','تراز ۶ ماه',null,'#ffae46'),chart('plab','تحقق KPI','kpi','#58d6db')];
const core=button('هادی',()=>{if(!U||(!permit('business185')&&!permit('aic')))return;const b=$('bnHadiFloat1863')?.querySelector(':scope > button');if(b&&!$('bnHadiFloat1863').hidden)b.click();else route(permit('business185')?'business185':'aic')},null,'bc13-core');core.setAttribute('aria-label','دستیار هادی و جارویس');const coreImg=E('img',null,'bm14-holo');coreImg.src='bn-motion14-hadi-still.webp';coreImg.alt='';coreImg.decoding='async';core.prepend(coreImg);charts.replaceChildren(ch[3].b,ch[2].b,ch[0].b,ch[4].b,ch[1].b);
const defs=[
['projects','پروژه‌ها','building','#ffaf48'],['tasks','اقدامات','check','#b9a2ff'],['cal','تقویم','cal','#74c9ff'],['hadiOffice','دفتر مجازی','office','#f7bd61'],
['sales','فروش','sales','#65caff'],['contacts','مشتریان','users','#ffae48'],['contracts','قراردادها','file','#bbacff'],['catalog','کاتالوگ','catalog','#7bd6ef'],
['fin','مالی','wallet','#ffba59'],['sales','تأمین و انبار','box','#84cbff','sc'],['mkt','بازاریابی','mega','#ffad60'],['pmd','گزارش‌ها','chart','#abafff'],
['org','سازمان','org','#ffb04e'],['plab','KPI','kpi','#5bd5d4','kpi'],['bnOkr13','OKR','okr','#b6a1ff'],['workflow30','اتوماسیون','share','#79c8ff'],
['vault','اسناد','folder','#ffbf73'],['orgIntel25','دانش سازمان','book','#a9bdff'],['business185','هادی و جارویس','assistant','#67d1ed','private'],['settings','تنظیمات','gear','#c5cddd']
];
const tiles=defs.map(([id,t,i,c,tab],index)=>{const b=button(t,()=>{if(skin==='holo')showTile(index);else route(id,tab)},i,'bc13-tile');b.style.setProperty('--accent',c);b.dataset.route=id;if(tab)b.dataset.tab=tab;grid.append(b);return {id,b}});
const more=button('همه ماژول‌ها',()=>route('mods'),'menu'),date=E('span','');const updateButton=button('به‌روزرسانی',()=>route('upd'),'spark');banner.append(updateButton);foot.append(date,more);
const chartPanel=E('section',null,'bm14-panel'),gridPanel=E('section',null,'bm14-panel');
chartPanel.append(E('h3','سنجش عملکرد','bm14-label'),charts);gridPanel.append(E('h3','کنترل واحدها','bm14-label'),grid);
main.append(chartPanel,gridPanel);const fourNav=E('div',null,'bm14-four');fourNav.setAttribute('role','navigation');fourNav.setAttribute('aria-label','چهار بخش اصلی بناگر');const extra=E('section',null,'bm14-extra');extra.hidden=true;
const homeFoot=E('div',null,'bm14-foot');homeFoot.append(foot);const headerToggle=button('سرفصل‌ها',()=>{const on=app.classList.toggle('bm14-expanded');headerToggle.setAttribute('aria-expanded',String(on))},null,'bm14-header-toggle');headerToggle.setAttribute('aria-expanded','false');banner.append(headerToggle,core);
const skins=E('div',null,'bm15-skins');skins.setAttribute('role','group');skins.setAttribute('aria-label','پوسته اتاق فرمان');
const skinCompact=button('پوسته فشرده',()=>chooseSkin('compact'),'growth'),skinHolo=button('هولوگرام',()=>chooseSkin('holo'),'workspace'),skinTeam=button('تیم هوشمند',()=>chooseSkin('team'),'customers');skinCompact.setAttribute('aria-label','اتاق فرمان فشرده');skinHolo.setAttribute('aria-label','نمای هولوگرام');skinTeam.setAttribute('aria-label','نمای تیم هوشمند');skins.append(skinCompact,skinHolo,skinTeam);
const orbit=E('div',null,'bm15-orbit'),orbitCenter=E('div',null,'bm15-center'),orbitImage=E('img');orbitImage.src='bn-motion15-building.webp';orbitImage.alt='';orbitImage.decoding='async';orbitCenter.append(orbitImage,E('b','هسته هوشمند بناگر'));orbit.append(orbitCenter);orbit.hidden=true;
const alertStrip=button('',()=>route('tasks'),'tasks','bm15-alert');const alertLabel=E('span','اقدامات باز');alertStrip.append(alertLabel);alertStrip.hidden=true;
const teamOrbit=E('div',null,'bm16-team'),teamHeader=E('div',null,'bm16-team-head'),teamTitle=E('b','همکاران پیرامون هسته مرکزی'),teamManage=button('مدیریت تیم',()=>route('team'),'customers');teamHeader.append(teamTitle,teamManage);
const teamLeft=E('div'),teamRight=E('div'),teamControls=E('div',null,'bm16-team-controls'),teamCounter=E('span','');
const agentStrip=E('div',null,'bm16-agents');agentStrip.setAttribute('aria-label','ایجنت‌های فضای کاری');
const agentDefs=[['هادی','ایجنت هادی','voice','موتور فارسی و فرمان محلی'],['جارویس','ایجنت جارویس','private','پل خصوصی ویندوز و ابزارهای اجرایی'],['گراک','ایجنت گراک','grok','دستیار آنلاین؛ اتصال و اعتبار جداگانه لازم است']];
const agentButtons=agentDefs.map(([label,owner,tab,desc],i)=>{const b=button(label,()=>showAgent(i),'assistant','bm16-agent');agentStrip.append(b);return b});const teamPrev=button('قبلی',()=>turnTeam(-1)),teamNext=button('بعدی',()=>turnTeam(1));teamControls.append(teamPrev,teamCounter,teamNext);teamOrbit.append(teamHeader,teamLeft,teamRight,teamControls,agentStrip);teamOrbit.hidden=true;
const teamDialog=E('dialog');teamDialog.id='bnMotion16Team';teamDialog.setAttribute('aria-label','همکار منتخب');document.body.append(teamDialog);
let teamPage=0,teamSig='';
const teamAllowed=()=>adm()&&permit('team');
const teamMembers=()=>teamAllowed()&&Array.isArray(US)?US.filter(u=>u&&typeof u.u==='string'&&typeof u.n==='string'&&u.n.trim()):[];
function teamRole(u){return String(u.t||D.org?.units?.find(x=>x.id===u.unit)?.n||(u.role==='admin'?'مدیر':'همکار')).slice(0,50)}
function teamInitials(u){return String(u.n).trim().split(/\s+/).slice(0,2).map(x=>Array.from(x)[0]||'').join(' ')}
function taskDraft(owner,title=''){if(!adm()||!permit('tasks'))return;if($('tt')?.value.trim()&&(($('to')?.value&&$('to').value!==owner)||(title&&$('tt').value!==title))&&!confirm('پیش‌نویس اقدام موجود تغییر کند؟'))return;teamDialog.close();route('tasks');const target=$('to');if(target)target.value=owner;if(title&&$('tt'))$('tt').value=title.slice(0,240);requestAnimationFrame(()=>{$('tt')?.focus();$('tt')?.scrollIntoView({block:'center',behavior:'smooth'})})}
function showAgent(i){if(!adm()||!permit('business185')||!agentDefs[i])return;const [label,owner,tab,desc]=agentDefs[i];const head=E('div',null,'bm15-preview-head');head.append(icon('assistant'),E('h3',label),button('بستن',()=>teamDialog.close()));const open=permit('tasks')?rows('t').filter(x=>!x.x&&x.o===owner&&scT(x)).length:null;const note=E('p',desc+(open===null?'':' · '+fmt(open)+' اقدام باز')+'؛ واگذاری، اقدام در فضای کاری ثبت می‌کند. اجرای خودکار یا اتصال زنده تضمین نمی‌شود.');const refs=button('مرجع نظام‌نامه و مسیرهای کار',()=>{if(!permit('orgIntel25'))return;teamDialog.close();window.bnOrgOpen25?.('roles')},'book');refs.hidden=!permit('orgIntel25');const enter=button('واگذاری اقدام',()=>taskDraft(owner),null,'bm15-enter');enter.hidden=!permit('tasks');const assistant=button('ورود به ایجنت',()=>{if(!permit('business185'))return;teamDialog.close();route('business185',tab)},'assistant');teamDialog.dataset.theme=legacy.dataset.theme;teamDialog.replaceChildren(head,note,refs,enter,assistant);if(!teamDialog.open)teamDialog.showModal()}
function showPerson(id){if(!teamAllowed())return;const u=teamMembers().find(x=>x.u===id);if(!u)return;const head=E('div',null,'bm15-preview-head');head.append(E('span',teamInitials(u),'bm16-avatar'),E('h3',u.n),button('بستن',()=>teamDialog.close()));const desc=E('p',teamRole(u));const detail=E('div',null,'bm16-duty');const duty=String(u.duty||'').trim();if(duty)detail.append(E('b','شرح وظایف فرد · حساب ثبت‌شده'),E('p',duty.slice(0,1800)));else detail.append(E('small','شرح وظایف شخصی در حساب ثبت نشده است.'));
 const unit=permit('orgIntel25')&&window.BanagarOrgEngine25?.unitRows?window.BanagarOrgEngine25.unitRows(D,D.bnOrgKnowledge25?.reference||null).find(x=>x.id===u.unit):null;
 if(unit?.duties?.length){detail.append(E('b','وظایف واحد: '+unit.name+' · '+unit.source));for(const t of unit.duties.slice(0,4)){const row=E('div',null,'bm16-duty-row');row.append(E('span',t),button('پیش‌نویس اقدام',()=>taskDraft(u.n,t)));detail.append(row)}}
 if(permit('tasks')){const assigned=rows('t').filter(x=>!x.x&&x.o===u.n&&scT(x));detail.append(E('b',fmt(assigned.length)+' اقدام باز این مسئول'));for(const x of assigned.slice(0,5))detail.append(E('p',String(x.t||'').slice(0,140)+(x.d?' · موعد: '+String(x.d):' · بدون موعد')))}
 const refs=button('مرجع PDF شرح وظایف و مسیرها',()=>{if(!permit('orgIntel25'))return;teamDialog.close();window.bnOrgOpen25?.('ask',u.n+' '+(unit?.name||teamRole(u)))},'book');refs.hidden=!permit('orgIntel25');
 const enter=button('ورود به پرونده همکار',()=>{if(!teamAllowed())return;const idx=US.findIndex(x=>x.u===id);if(idx<0)return;teamDialog.close();route('team');teamTab('us');requestAnimationFrame(()=>{const el=$('tt_'+idx)?.closest('details');if(el){el.open=true;el.scrollIntoView({block:'nearest',behavior:'smooth'})}})},null,'bm15-enter');const assign=button('واگذاری اقدام',()=>{if(teamAllowed())taskDraft(u.n)},'tasks');assign.hidden=!permit('tasks');teamDialog.dataset.theme=legacy.dataset.theme;teamDialog.replaceChildren(head,desc,detail,refs,enter,assign);if(!teamDialog.open)teamDialog.showModal()}
function drawTeam(force=false){const list=teamMembers();teamOrbit.hidden=skin!=='team'||pane!==3;teamManage.hidden=!teamAllowed();agentStrip.hidden=!adm()||!permit('business185');if(teamDialog.open&&!teamAllowed())teamDialog.close();const pages=Math.max(1,list.length);teamPage=Math.min(teamPage,pages-1);const signature=JSON.stringify([teamAllowed(),teamPage,list.map(u=>[u.u,u.n,teamRole(u)])]);if(signature===teamSig&&!force)return;teamSig=signature;const v=list.length>1?[list[teamPage],list[(teamPage+1)%list.length]]:list;for(const [el,u] of [[teamLeft,v[0]],[teamRight,v[1]]]){el.replaceChildren();if(u){const btn=button('',()=>showPerson(u.u),null,'bm16-person');btn.setAttribute('aria-label','همکار '+u.n);btn.replaceChildren(E('span',teamInitials(u),'bm16-avatar'),E('b',u.n),E('small',teamRole(u)));el.append(btn)}else el.append(E('p',teamAllowed()?'همکار دیگری در این صفحه نیست':'دسترسی محدود','bm16-empty'))}teamPrev.disabled=teamNext.disabled=pages<=1;teamCounter.textContent=teamAllowed()?fmt(teamPage+1)+' از '+fmt(pages)+' · '+fmt(list.length)+' نفر':'فقط مدیر مجاز';}
function turnTeam(d){const n=Math.max(1,teamMembers().length);teamPage=(teamPage+d+n)%n;drawTeam(true)}
main.insertBefore(teamOrbit,chartPanel);main.insertBefore(orbit,chartPanel);
fourNav.append(skins);root.append(banner,fourNav,kpis,alertStrip,main,extra,homeFoot);home.prepend(root);

// Read only module metadata. Preferences are separate from the business workspace.
const launcher=E('section',null,'b7-launch'), launchBar=E('div',null,'b7-bar');
const finder=E('input'), launchList=E('div',null,'b7-list'), feedback=E('small');
finder.type='search';finder.placeholder='جست‌وجوی ابزارها و صفحه‌ها';finder.setAttribute('aria-label',finder.placeholder);
feedback.setAttribute('role','status');launcher.setAttribute('aria-label','میز ابزار مدیریت');
let profile='', dense=true, editing=false, onlyPins=false, pins=[], launchSig='';
const filterPins=button('★ منتخب‌ها',()=>{onlyPins=!onlyPins;refreshLaunch()});
const editPins=button('سنجاق کردن',()=>{editing=!editing;onlyPins=false;refreshLaunch()});
const switchLayout=button('چیدمان قبلی',()=>{rememberLayout();dense=!dense;clearSearch();storeLayout();refreshLaunch()});
const undoLayout=button('بازگشت به صفحه قبل',()=>restorePreviousLayout(),'back');undoLayout.dataset.undo='1';
launchBar.append(finder,filterPins,editPins,switchLayout,undoLayout);launcher.append(launchBar,feedback,launchList);
root.insertBefore(launcher,main);
const studio=E('nav',null,'studio20');
studio.setAttribute('aria-label','اتاق فرمان تصویری');
root.prepend(studio);
function drawStudio(tools){
 studio.replaceChildren();
 if(!dense||editing||onlyPins||finder.value.trim())return;
 const owner=profile;
 const stations=[['projects','مدیریت پروژه','#ffaa48'],['tasks','اقدامات','#64cbff'],['hadiOffice','دفتر مجازی','#ffac49'],['sales','فروش','#bb9aff'],['contacts','مشتریان','#71ceff'],['business185','هادی و جارویس','#75efff']];
 stations.forEach(([id,label,rim],i)=>{
  const t=tools.find(item=>item.id===id);
  if(!t)return;
  const b=button(label,()=>{
   if(U&&owner===skinKey()+':launcher'&&permit(id))route(id,t.tab);
  });
  b.dataset.station=id;
  b.style.setProperty('--shot',i*20+'%');b.style.setProperty('--rim',rim);b.style.setProperty('--lag',i*.36+'s');
  b.firstChild.prepend(icon(defs.find(d=>d[0]===id)[2]));
  b.prepend(E('i'));studio.append(b);
 });
}
function clearSearch(){studio.replaceChildren();finder.value='';editing=onlyPins=false;launchSig='';launchList.replaceChildren();feedback.textContent=''}
function resetLaunch(){clearSearch();prevLayout=null;profile='';pins=[];launcher.hidden=true;root.classList.remove('b7-dense')}
let prevLayout=null;
function captureLayout(){return {dense,pins:[...pins],scroll:launchList.scrollTop}}
function restorePreviousLayout(){
 if(!U||!prevLayout||profile!==skinKey()+':launcher')return;
 dense=prevLayout.dense;pins=[...prevLayout.pins];prevLayout=null;clearSearch();storeLayout();refreshLaunch();
 const target=launchList.querySelector('button[data-tool]')||switchLayout;target.focus({preventScroll:true});
}
function rememberLayout(){prevLayout=captureLayout()}
function storeLayout(){
 if(!U||profile!==skinKey()+':launcher')return;
 try{localStorage.setItem(profile,JSON.stringify({dense,pins}));launcher.removeAttribute('data-temporary')}
 catch{launcher.dataset.temporary='true'}
}
const normalizeTool=v=>v.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c]/g,'');
const extraIcons={team:'customers',desk27:'calendar',meet:'calendar',letters:'docs',pc:'connect',bkp:'shield',upd:'settings',tools:'calculator',wa185:'customers',aic:'assistant',ai:'assistant',voice:'assistant',hadiLan:'connect',promo36026:'campaign',mods:'workspace'};
function refreshLaunch(){
 if(!U||classic||pane!==3||skin!=='compact'){if(!launcher.hidden)clearSearch();launcher.hidden=true;root.classList.remove('b7-dense');return}
 const key=skinKey()+':launcher';
 if(profile!==key){
  resetLaunch();profile=key;dense=true;prevLayout=null;launcher.removeAttribute('data-temporary');
  try{const saved=JSON.parse(localStorage.getItem(key));dense=saved?.dense!==false;
   if(Array.isArray(saved?.pins))pins=saved.pins.filter(v=>typeof v==='string');
  }catch{}
 }
 launcher.hidden=false;root.classList.toggle('b7-dense',dense);
 finder.hidden=filterPins.hidden=editPins.hidden=launchList.hidden=!dense;
 switchLayout.firstChild.textContent=dense?'چیدمان قبلی':'میز ابزار فشرده';
 undoLayout.hidden=!prevLayout;undoLayout.disabled=!prevLayout||profile!==key;undoLayout.title='بازگرداندن چیدمان و سنجاق‌های پیشین بدون تغییر اطلاعات';
 if(!dense){feedback.hidden=!launcher.dataset.temporary;feedback.textContent='ذخیرهٔ تنظیمات ممکن نشد.';return}
 const tools=defs.map(([id,label,img,accent,tab])=>({id,label,img,accent,tab}));
 const known=new Set(['home',...tools.map(t=>t.id)]);
 for(const page of app.querySelectorAll('.pgx[id]')){
  const id=page.id,label=PGN2[id]||page.getAttribute('aria-label');
  if(known.has(id)||typeof label!=='string'||!label.trim())continue;
  known.add(id);tools.push({id,label,img:extraIcons[id]||'workspace'});
 }
 const allowed=tools.filter(t=>permit(t.id));
 const signature=JSON.stringify([allowed,pins,editing,onlyPins,finder.value,launcher.dataset.temporary]);
 if(signature===launchSig)return;launchSig=signature;drawStudio(allowed);
 const q=normalizeTool(finder.value), list=[];
 for(const t of allowed){
  t.key=t.id+':'+(t.tab||'');t.pinned=pins.includes(t.key);
  if(onlyPins&&!t.pinned)continue;
  if(normalizeTool(t.label+' '+(PGN2[t.id]||'')+' '+t.id).includes(q))list.push(t);
 }
 if(!editing)list.sort((a,b)=>Number(b.pinned)-Number(a.pinned));
 filterPins.setAttribute('aria-pressed',String(onlyPins));editPins.setAttribute('aria-pressed',String(editing));
 editPins.firstChild.textContent=editing?'پایان ویرایش':'سنجاق کردن';
 feedback.hidden=false;
 feedback.textContent=(launcher.dataset.temporary?'تنظیمات موقت · ':'')+(editing?'برای افزودن یا برداشتن ستاره، روی ابزار بزن.':list.length?fmt(list.length)+' ابزار · '+fmt(allowed.filter(t=>pins.includes(t.id+':'+(t.tab||''))).length)+' سنجاق‌شده':onlyPins?'منتخبی پیدا نشد؛ «سنجاق کردن» را بزن.':'ابزاری پیدا نشد.');
 const scroll=launchList.scrollTop;launchList.replaceChildren();
 list.forEach((t,index)=>{
  const b=button(t.label,()=>{
   if(!U||!permit(t.id)||profile!==skinKey()+':launcher')return;
   if(!editing){route(t.id,t.tab);return}
   rememberLayout();pins=t.pinned?pins.filter(v=>v!==t.key):[...pins,t.key];storeLayout();refreshLaunch();
   launchList.children[index]?.focus({preventScroll:true});
  },t.img,'bc13-tile');
  b.dataset.tool=t.key;b.style.setProperty('--accent',t.accent||'#ffab3f');b.style.setProperty('--arrival',Math.min(index,14)*16+'ms');
  if(editing)b.setAttribute('aria-pressed',String(t.pinned));
  if(t.pinned){const star=E('span','★','b7-star');star.setAttribute('aria-hidden','true');b.append(star)}
  launchList.append(b);
 });
 launchList.scrollTop=editing?scroll:0;
}
finder.addEventListener('input',refreshLaunch);
finder.addEventListener('keydown',e=>{if(e.key==='Enter'&&!editing&&launchList.childElementCount===1)launchList.firstChild.click()});

const preview=E('dialog');preview.id='bnMotion15Preview';preview.setAttribute('aria-label','راهنمای تعاملی ماژول');document.body.append(preview);
const tileInfo=['ایجاد، برنامه‌ریزی و پیگیری پروژه‌ها؛ بررسی پیشرفت، منابع و هزینه‌های ثبت‌شده.','مدیریت اقدام‌ها، مسئول و موعد؛ پیگیری وضعیت کارها.','برنامه روزانه، رویدادها و یادآوری‌های واقعی.','دفتر کار و مرکز عملیات سازمان؛ دسترسی به ابزارهای مدیریتی.','فرصت‌های فروش، پیش‌فاکتور و مسیر پیگیری.','دفتر مشتریان، اشخاص، شرکت‌ها و پیگیری ارتباطات.','قراردادها، شرایط و مستندات پروژه.','کاتالوگ محصولات، رزومه و اسناد فنی.','درآمد، هزینه و تراز مالی ثبت‌شده.','تأمین‌کنندگان، محصولات و موجودی.','کمپین‌ها و ارتباطات بازاریابی.','پایش شاخص‌ها، پروژه‌ها و گزارش‌های ثبت‌شده.','نقش‌ها، واحدها و مسئولیت‌های سازمان.','تعریف شاخص قابل اندازه‌گیری و مقدار واقعی.','هدف، نتیجه کلیدی، مسئول و پیشرفت واقعی.','نقشه گردش کار، تأیید مدیر و پیگیری.','اسناد و پیوست‌های دارای مجوز.','دانش، رفرنس‌ها و رویه‌های سازمان.','دستیار فارسی و اتصال خصوصی ویندوز؛ وضعیت اتصال را در صفحه واقعی بررسی کنید.','تنظیمات دستگاه، ظاهر و مجوزهای برنامه.'];
function showTile(index){if(!U||!Number.isInteger(index)||!defs[index]||!permit(defs[index][0]))return;const allowed=defs.map((d,i)=>permit(d[0])?i:-1).filter(i=>i>=0),pos=allowed.indexOf(index),[id,label,artName,,tab]=defs[index];if(pos<0)return;const head=E('div',null,'bm15-preview-head');head.append(icon(artName),E('h3',label),button('بستن',()=>preview.close(),'x','bm15-close'));const desc=E('p',tileInfo[index]||'باز کردن بخش مجاز');const enter=button('ورود به '+label,()=>{if(!permit(id))return;preview.close();route(id,tab)},'spark','bm15-enter');const nav=E('div',null,'bm15-preview-nav');const previous=button('قبلی',()=>showTile(allowed[Math.max(0,pos-1)])),next=button('بعدی',()=>showTile(allowed[Math.min(allowed.length-1,pos+1)]));previous.disabled=pos===0;next.disabled=pos===allowed.length-1;nav.append(previous,E('span',fmt(pos+1)+' از '+fmt(allowed.length)),next);
 preview.dataset.theme=legacy.dataset.theme;preview.replaceChildren(head,desc,enter,nav);if(!preview.open)preview.showModal();}
let skin='compact';const skinKey=()=>U?'bn18615.skin:'+encodeURIComponent(JSON.stringify([String(U.u),String(WS12)])):'';
function readSkin(){try{const v=localStorage.getItem(skinKey());return ['team','holo'].includes(v)?v:'compact'}catch{return 'compact'}}
function chooseSkin(value){if(!U||!['compact','holo','team'].includes(value))return;skin=value;try{localStorage.setItem(skinKey(),skin)}catch{}applySkin();drawPane(true);refreshLaunch();updateMotion()}
function applySkin(){root.dataset.skin=skin;skinCompact.setAttribute('aria-pressed',String(skin==='compact'));skinHolo.setAttribute('aria-pressed',String(skin==='holo'));skinTeam.setAttribute('aria-pressed',String(skin==='team'));skinCompact.hidden=skin!=='team';skinHolo.hidden=skin!=='compact';skinTeam.hidden=skin!=='holo';const orbitTiles=skin==='holo'?[tiles[0],tiles[4],tiles[8],tiles[7]]:[];orbit.replaceChildren(...(skin==='holo'?[orbitCenter]:[]),...orbitTiles.map(x=>x.b));if(skin==='team')teamOrbit.insertBefore(orbitCenter,teamRight);else if(skin!=='holo')orbit.append(orbitCenter);grid.replaceChildren(...tiles.filter(x=>!orbitTiles.includes(x)).map(x=>x.b));orbit.hidden=skin!=='holo'||pane!==3;drawTeam(true)}

let classic=false;
const pref=E('div',null,'pn');pref.append(E('h3','نمای اتاق فرمان'),button('نمای کلاسیک و ابزارهای قبلی',()=>{classic=true;go('home');sync()},'menu'),button('نمای جدید بناگر',()=>{classic=false;go('home');sync()},'home'));$('settings')?.prepend(pref);
const backModern=button('بازگشت به نمای جدید',()=>{classic=false;sync()},'home');legacy.prepend(backModern);
const tabDefs=[['راه‌اندازی','workspace','نصب و تنظیم فضای کاری'],['سیستم‌سازی','org','ساختار، فرایند، شاخص و هدف'],['اتوماسیون','workflow','مدیریت فروش از درخواست تا پیگیری'],['اتاق فرمان','growth','مدیریت یکپارچه پروژه، فروش و سازمان']];
let pane=3,paneSig='';
const paneButtons=tabDefs.map(([t,i],n)=>{const b=button(t,()=>setPane(n),i,'bm14-tab');b.dataset.pane=String(n);fourNav.append(b);return b});
function setPane(n){if(!U||!Number.isInteger(n)||n<0||n>3)return;pane=n;paneSig='';drawPane(true);refreshLaunch();updateMotion();bkUpd();if(n===3){sig='';queue()}}
function section(t,children){const p=E('section',null,'bm14-panel');p.append(E('h3',t,'bm14-label'),...children);return p}
function actionGrid(defs,cl='bm14-actions'){const g=E('div',null,cl);for(const [id,t,i,tab] of defs){if(!permit(id))continue;const b=button(t,()=>route(id,tab),i,'bc13-tile');b.dataset.route=id;if(tab)b.dataset.tab=tab;g.append(b)}if(!g.childElementCount)g.append(E('p','دسترسی به این بخش هنوز فعال نیست.','bc13-empty'));return g}
function summary(t,v){const d=E('div',null,'bm14-summary');d.append(E('span',t),E('b',v));return d}
function realRatio(items,aKey,gKey){const nums=(Array.isArray(items)?items:[]).map(x=>{const a=num(x[aKey]),g=num(x[gKey]);return a!==null&&g>0?Math.max(0,Math.min(100,a/g*100)):null}).filter(x=>x!=null);return nums.length?fmt(nums.reduce((a,b)=>a+b,0)/nums.length)+'٪':'ثبت نشده'}
function drawPane(force=false){
 if(!U)return;
 const showHome=pane===3;root.dataset.pane=String(pane);kpis.hidden=main.hidden=homeFoot.hidden=skins.hidden=!showHome;alertStrip.hidden=!showHome||!permit('tasks');orbit.hidden=!showHome||skin!=='holo';drawTeam();extra.hidden=showHome;
 const t=tabDefs[pane];title.firstChild.textContent=showHome?(skin==='team'?'هسته و تیم هوشمند':skin==='holo'?'اتاق فرمان هوشمند':'اتاق فرمان بناگر'):t[0]+' بناگر';title.lastChild.textContent=t[2]+' · '+APP_VERSION;
 paneButtons.forEach((b,n)=>{b.classList.toggle('bm14-current',n===pane);if(n===pane)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(showHome){extra.replaceChildren();return}
 const defs=sections[pane][3],a=adm(),org=a&&permit('org')?D.org:null,lab=a&&permit('plab')?D.k10?.lab:null;
 const flows=a&&permit('workflow30')&&Array.isArray(D.bnWorkflow30?.rows)?D.bnWorkflow30.rows:[];
 const keys=JSON.stringify([pane,a,['ws12','business185','settings','upd','org','plab','bnOkr13','contacts','sales','workflow30','tasks','projects','contracts','cal','catalog','vault','fin','mkt'].map(permit),org?.head,org?.units?.map(u=>[u.n,u.head]),lab?.kpi,lab?.okr,flows.map(x=>[x.kind,x.status]),a&&permit('sales')?rows('pf').length:null,U.u,legacy.dataset.theme]);
 if(keys===paneSig&&!force)return;paneSig=keys;extra.replaceChildren();
 if(pane===0){
   const setup=actionGrid([['ws12','فضای کاری','workspace'],['business185','کسب‌وکار و برند','office'],['settings','مجوزها و تنظیمات','shield'],['business185','اتصال دستیار','connect','private']]);
   extra.append(section('راه‌اندازی در چهار گام',[setup]));
   const block=E('div',null,'bm14-illustration'),img=E('img');img.src='bn-motion14-scene.webp';img.alt='';img.loading='lazy';const copy=E('div');copy.append(E('b','فضای کاری موجود'),E('p','تعریف و تغییر کسب‌وکار، دسترسی‌ها و سرویس خصوصی از فرم‌های واقعی بناگر انجام می‌شود. هیچ مجوز سیستمی به‌صورت خودکار تغییر نمی‌کند.'));block.append(img,copy);extra.append(section('کسب‌وکار و تنظیمات',[block,actionGrid([['ws12','مدیریت کسب‌وکارها','workspace'],['settings','تنظیمات دستگاه','settings'],['business185','هادی و اتصال خصوصی','assistant','private'],['upd','بررسی نسخه','growth']])]));
   extra.append(button('ورود به سیستم‌سازی',()=>setPane(1),null,'bm14-primary'))
 }else if(pane===1){
   const tree=E('div',null,'bm14-tree'),head=E('div',null,'bm14-leader');head.append(art('org'),E('b',org?.head||'مدیریت'));tree.append(head);const units=E('div',null,'bm14-units');
   if(org&&Array.isArray(org.units)){org.units.slice(0,3).forEach(u=>units.append(button(String(u.n||'واحد'),()=>route('org'),'office','bc13-tile')));if(org.units.length>3)units.append(button('همه '+fmt(org.units.length)+' واحد',()=>route('org'),'org','bc13-tile'))}else units.append(E('p',permit('org')?'ساختار در ماژول سازمان قابل مشاهده است.':'دسترسی سازمانی محدود است.','bc13-empty'));tree.append(units);
   extra.append(section('ساختار سازمانی',[tree,actionGrid([['org','سازمان','org'],['plab','فرایندها','workflow','raci'],['plab','KPI','kpi','kpi'],['bnOkr13','OKR','okr']])]));
   const values=E('div',null,'bm14-summary-grid');values.append(summary('تحقق شاخص‌ها',lab?realRatio(lab.kpi,'ac','tg'):'—'),summary('تحقق اهداف',lab?realRatio(lab.okr,'actual','target'):'—'));
   extra.append(section('سنجش و راه‌اندازی',[values,actionGrid([['org','تعریف مسئولیت‌ها','org'],['plab','تعریف شاخص‌ها','kpi','kpi'],['plab','تعریف گردش کار','workflow','raci'],['bnOkr13','تعریف هدف','okr']])]),button('ورود به اتوماسیون',()=>setPane(2),null,'bm14-primary'));
 }else{
   const steps=actionGrid([['contacts','درخواست مشتری','customers'],['sales','پیش‌فاکتور','contract','pf'],['workflow30','تأیید مدیر','shield'],['tasks','پیگیری','tasks']],'bm14-flow');
   extra.append(section('گردش کار فروش',[steps]));
   extra.append(section('ماژول‌های عملیاتی',[actionGrid([['projects','پروژه‌ها','helmet'],['sales','فروش','sales'],['contacts','مشتریان','customers'],['contracts','قراردادها','contract'],['tasks','اقدامات','tasks'],['cal','تقویم','calendar'],['catalog','کاتالوگ','catalog'],['sales','تأمین و انبار','warehouse','sc'],['vault','اسناد','docs'],['fin','مالی','finance'],['mkt','کمپین','campaign'],['workflow30','CRM','workflow']])]));
   const values=E('div',null,'bm14-summary-grid');values.append(summary('در انتظار تأیید',a&&permit('workflow30')?fmt(flows.filter(x=>x.status==='pending').length):'—'),summary('پیش‌فاکتور ثبت‌شده',a&&permit('sales')?fmt(rows('pf').length):'—'));
   extra.append(section('کنترل فرایندهای واقعی',[values,actionGrid([['sales','ساخت پیش‌فاکتور','contract','pf'],['workflow30','مدیریت گردش کار','workflow']])]),button('ورود به اتاق فرمان',()=>setPane(3),null,'bm14-primary'));
 }
}
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
function updateMotion(){const active=!!U&&home.classList.contains('on')&&!classic&&!document.hidden&&root.dataset.motion==='on'&&!motionQuery.matches;root.classList.toggle('bm15-active',active);const src=active?'bn-motion15-hadi.gif':'bn-motion14-hadi-still.webp';if(coreImg.getAttribute('src')!==src)coreImg.src=src;const model=active&&['holo','team'].includes(skin)&&pane===3?'bn-motion15-building.gif':'bn-motion15-building.webp';if(orbitImage.getAttribute('src')!==model)orbitImage.src=model}
motionQuery.addEventListener?.('change',updateMotion);

function empty(c,t='داده‌ای ثبت نشده'){c.f.replaceChildren(E('span',t,'bc13-empty'));c.s.textContent=''}
function ring(c,val,a,b,sub){const r=E('div',null,'bc13-ring');r.style.setProperty('--a',a+'%');r.style.setProperty('--b',b+'%');r.append(E('span',fmt(val)));c.f.replaceChildren(r);c.s.textContent=sub}
function gauge(c,v,sub){if(v==null)return empty(c);const g=E('div',null,'bc13-gauge'),tr=E('div',null,'bc13-track'),fill=E('i');fill.style.setProperty('--w',Math.max(0,Math.min(100,v))+'%');tr.append(fill);g.append(E('span',fmt(v)+'٪'),tr);c.f.replaceChildren(g);c.s.textContent=sub}
const persianMonths=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const persianParts=d=>{const a=new Intl.DateTimeFormat('en-u-ca-persian',{year:'numeric',month:'numeric'}).formatToParts(d);return [+a.find(x=>x.type==='year').value,+a.find(x=>x.type==='month').value]};
function months(){const [year,month]=persianParts(new Date()),last=year*12+month-1;return Array.from({length:6},(_,i)=>{const x=last-5+i,y=Math.floor(x/12),m=x%12+1;return [y+'-'+m,persianMonths[m-1]]})}
function chartBars(c,values,labels,sub){const plot=E('div',null,'bc13-plot'),max=Math.max(1,...values);values.forEach((v,i)=>{const bar=E('i');bar.style.setProperty('--h',100*v/max+'%');bar.title=labels[i]+': '+fmt(v);plot.append(bar)});plot.setAttribute('role','img');plot.setAttribute('aria-label',labels.map((l,i)=>l+': '+fmt(values[i])).join('، '));c.f.replaceChildren(plot);c.s.textContent=labels[0]+' تا '+labels.at(-1)+' · '+sub}
function chartBarsSigned(c,values,labels,sub){const plot=E('div',null,'bc13-plot bm14-cash'),max=Math.max(1,...values.map(Math.abs));values.forEach((v,i)=>{const slot=E('span'),bar=E('i');slot.style.setProperty('--bm-h',Math.abs(v)/max*49+'%');slot.dataset.sign=v<0?'negative':'positive';bar.title=labels[i]+': '+fmt(v)+' میلیون تومان';slot.append(bar);plot.append(slot)});plot.setAttribute('role','img');plot.setAttribute('aria-label',labels.map((l,i)=>l+': '+fmt(values[i])+' میلیون تومان').join('، '));c.f.replaceChildren(plot);c.s.textContent=labels[0]+' تا '+labels.at(-1)+' · '+sub}
function chartLine(c,values,labels,sub){const plot=E('div',null,'bc13-plot'),lo=Math.min(0,...values),hi=Math.max(1,...values),coords=values.map((v,i)=>[i*19+3,32-(v-lo)/(hi-lo)*29]);const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 102 35');const path=document.createElementNS(svg.namespaceURI,'polyline');path.setAttribute('points',coords.map(v=>v.join(',')).join(' '));path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','2.1');svg.append(path);for(const [x,y] of coords){const dot=document.createElementNS(svg.namespaceURI,'circle');dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('r','2');dot.setAttribute('fill','currentColor');svg.append(dot)}plot.append(svg);plot.setAttribute('role','img');plot.setAttribute('aria-label',labels.map((l,i)=>l+': '+fmt(values[i])+(c.id==='sales'?' پیش‌فاکتور':' میلیون تومان')).join('، '));c.f.replaceChildren(plot);c.s.textContent=labels[0]+' تا '+labels.at(-1)+' · '+sub}
function faMonth(r,months){const raw=String(r.iso||r.d||r.date||'').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c));let m=raw.match(/^(\d{4})[\/-](\d{1,2})/);let key;if(m){if(+m[1]>=1700){const date=new Date(raw.length===7?raw+'-01':raw.slice(0,10)+'T12:00:00');if(Number.isNaN(+date))return -1;key=persianParts(date).join('-')}else key=(+m[1])+'-'+(+m[2])}else{const y=raw.match(/\b(1\d{3})\b/),p=persianMonths.findIndex(x=>raw.includes(x));if(y&&p>=0)key=(+y[1])+'-'+(p+1)}return months.findIndex(x=>x[0]===key)}
let sig='',lastU=null,lastD=null,queued=false;
function sync(){queued=false;const active=!!U&&home.classList.contains('on');if(U!==lastU||D!==lastD){resetLaunch();lastU=U;lastD=D;sig='';paneSig='';pane=3;app.classList.remove('bm14-expanded');headerToggle.setAttribute('aria-expanded','false');classic=false;skin=U?readSkin():'compact';teamPage=0;teamSig='';if(teamDialog.open)teamDialog.close();applySkin();if(preview.open)preview.close();if(guide.open)guide.close()}home.classList.toggle('bc13-modern',active&&!classic);app.classList.toggle('bc13-active',active&&!classic);app.classList.toggle('bc13-tone',!!U);root.hidden=!active||classic;root.dataset.theme=guide.dataset.theme=okr.dataset.theme=legacy.dataset.theme||'dark';root.dataset.motion=legacy.dataset.motion||'on';updateMotion();bkUpd();if(!active||classic)return;core.hidden=!permit('business185')&&!permit('aic');drawPane();refreshLaunch();if(pane!==3)return;
const p=adm()&&permit('projects')?rows('p'):null,t=permit('tasks')?rows('t').filter(x=>scT(x)&&(adm()||!x.unit27||can(x.unit27))):null,q=adm()&&permit('sales')?rows('pf'):null,f=adm()&&permit('fin')?rows('f'):null;
alertStrip.hidden=!permit('tasks');alertLabel.textContent=t?fmt(t.filter(x=>!x.x).length)+' اقدام باز · مشاهده و پیگیری':'اقدامات باز';const values=[p?.filter(x=>x.s===P[0]).length,t?.filter(x=>!x.x).length,q?.length,f?f.reduce((a,x)=>a+(x.k==='in'?1:-1)*(num(x.a)||0),0)/1e6:null],kpis=adm()&&permit('plab')?(D.k10?.lab?.kpi||[]):[],ratios=kpis.map(x=>{const a=num(x.ac),g=num(x.tg);return a!=null&&g>0?Math.max(0,Math.min(100,a/g*100)):null}).filter(x=>x!=null);
const okrs=adm()&&permit('bnOkr13')?(D.k10?.lab?.okr||[]):[],or=okrs.map(x=>{const a=num(x.actual),g=num(x.target);return a!=null&&g>0?Math.max(0,Math.min(100,a/g*100)):null}).filter(x=>x!=null);
const m=months(),sales=Array(6).fill(0),cash=Array(6).fill(0);let qn=0,fn=0;for(const x of q||[]){const i=faMonth(x,m);if(i>=0){sales[i]++;qn++}}for(const x of f||[]){const i=faMonth(x,m);if(i>=0){cash[i]+=(x.k==='in'?1:-1)*(num(x.a)||0)/1e6;fn++}}
const next=JSON.stringify([values,p?.map(x=>x.s),t?.map(x=>x.x),sales,cash,ratios,or,qn,fn,tiles.map(x=>permit(x.id)),ch.map(x=>permit(x.id)),permit('business185'),permit('aic')]);if(next===sig)return;sig=next;
const subs=[p?'از '+fmt(p.length)+' پروژه':'محدود',t?'از '+fmt(t.length)+' اقدام':'محدود',q?'ثبت‌شده':'محدود',f?'میلیون تومان':'محدود'];stats.forEach((x,i)=>{x.b.disabled=!permit(x.id);x.v.textContent=fmt(values[i]);x.s.textContent=subs[i]});
updateButton.hidden=!permit('upd');tiles.forEach(x=>x.b.hidden=!permit(x.id));ch.forEach(x=>x.b.hidden=!permit(x.id));core.hidden=!permit('business185')&&!permit('aic');
if(p?.length){const a=100*p.filter(x=>x.s===P[0]).length/p.length,b=a+100*p.filter(x=>x.s===P[2]).length/p.length;ring(ch[0],p.length,a,b,fmt(p.filter(x=>x.s===P[0]).length)+' فعال · '+fmt(p.filter(x=>x.s===P[2]).length)+' تکمیل')}else empty(ch[0],p?'بدون پروژه':'محدود');
gauge(ch[1],or.length?Math.round(or.reduce((a,b)=>a+b,0)/or.length):null,fmt(or.length)+' هدف عددی');
if(qn)chartLine(ch[2],sales,m.map(x=>x[1]),fmt(qn)+' پیش‌فاکتور');else empty(ch[2],q?'بدون فروش دوره':'محدود');
if(fn)chartBarsSigned(ch[3],cash,m.map(x=>x[1]),'خالص ماهانه · میلیون تومان');else empty(ch[3],f?'بدون تراکنش دوره':'محدود');
gauge(ch[4],ratios.length?Math.round(ratios.reduce((a,b)=>a+b,0)/ratios.length):null,fmt(ratios.length)+' شاخص عددی');date.textContent=new Date().toLocaleDateString('fa-IR',{weekday:'long',month:'long',day:'numeric'})+' · '+APP_VERSION;
}
const oldCan=can;can=function(id){if(id==='bnOkr13')return adm()&&oldCan('plab');return oldCan(id)};
reg12('bnOkr13','check','اهداف و نتایج کلیدی OKR','تعریف هدف، نتیجه قابل اندازه‌گیری و مسئول','or','sys',null);SIMPLE9.add('bnOkr13');
const okr=$('bnOkr13');const okrState=()=>Array.isArray(D.k10?.lab?.okr)?D.k10.lab.okr:[];
function renderOkr(){if(!permit('bnOkr13')||!okr.classList.contains('on'))return;okr.replaceChildren(E('h2','اهداف و نتایج کلیدی'),E('p','یک هدف و نتیجه عددی تعیین کنید؛ مقدار واقعی از طریق همین فرم ثبت می‌شود.'));const add=button('هدف جدید',()=>{if(!permit('bnOkr13'))return;D.k10.lab.okr=okrState().concat([{id:uid(),goal:'',result:'',owner:'',target:'',actual:''}]);sv();renderOkr()},'plus');okr.append(add);for(const x of okrState()){const card=E('div',null,'bc13-okr-card');const field=(key,label,type='text')=>{const l=E('label',label),i=E('input');i.type=type;i.value=x[key]??'';i.setAttribute('aria-label',label);i.onchange=()=>{if(!permit('bnOkr13')||!okrState().includes(x))return;x[key]=i.value;sv();updateResult()};l.append(i);return l};card.append(field('goal','هدف'),field('result','نتیجه کلیدی'),field('owner','مسئول'));const nums=E('div',null,'bc13-okr-numbers');nums.append(field('target','هدف عددی','number'),field('actual','مقدار واقعی','number'));card.append(nums);const a=num(x.actual),g=num(x.target);const result=E('b');function updateResult(){const a=num(x.actual),g=num(x.target);result.textContent=a!==null&&g>0?'تحقق: '+fmt(a/g*100)+'٪':'تحقق: ثبت نشده'}updateResult();card.append(result);card.append(button('حذف هدف',()=>{if(permit('bnOkr13')&&confirm('این هدف حذف شود؟')){D.k10.lab.okr=okrState().filter(r=>r!==x);sv();renderOkr()}},'x'));okr.append(card)}}
const guide=E('dialog');guide.id='bnGuide13';guide.setAttribute('aria-label','راهنمای راه‌اندازی بناگر');document.body.append(guide);
const sections=[['نصب و راه‌اندازی','gear','فضای کاری، اطلاعات شرکت و تنظیمات دستگاه.',[['ws12','فضای کاری','org'],['settings','تنظیمات و دسترسی‌ها','gear'],['business185','صدای فارسی و جفت‌سازی','mic','private'],['upd','بررسی نسخه جدید','spark']],'مثال: کسب‌وکار خود را انتخاب کنید و سپس اتصال گوشی و ویندوز را بررسی کنید.'],['سیستم‌سازی','org','نقش‌ها، مسئولیت‌ها، شاخص‌ها و اهداف سازمان.',[['org','ساختار سازمانی','org'],['plab','نقشه فرایند و RACI','share','raci'],['plab','شاخص‌های KPI','chart','kpi'],['bnOkr13','اهداف OKR','check']],'مثال: هدف تحویل به‌موقع، مسئول مدیر پروژه، شاخص درصد تحویل در موعد.'],['اتوماسیون','spark','از نیاز مشتری تا اقدام، فروش و تأیید مدیر.',[['contacts','ثبت مشتری','users'],['sales','پیش‌فاکتور','receipt'],['workflow30','گردش کار و تأیید','share'],['tasks','اقدام و پیگیری','check']],'مثال: ثبت مشتری ← پیش‌فاکتور ← تأیید ← پیگیری؛ مراحل در بخش‌های واقعی باز می‌شوند.'],['اتاق فرمان','home','کنترل نمای یکپارچه و داده‌محور.',[['projects','کنترل پروژه','building'],['fin','کنترل مالی','wallet'],['pmd','گزارش مدیریتی','chart'],['business185','دستیار هوشمند','mic']],'مثال: با انتخاب نمودار مالی وارد ثبت و تحلیل تراکنش‌های واقعی شوید.']];
function openGuide(step){if(!U)return;guide.dataset.theme=legacy.dataset.theme;guide.replaceChildren();const h=E('div',null,'bc13-guide-head');h.append(E('h2',sections[step][0]),button('بستن',()=>guide.close(),'x'));const tabs=E('div',null,'bc13-steps');sections.forEach((s,i)=>{const b=button(s[0],()=>openGuide(i),s[1]);if(i===step)b.setAttribute('aria-current','step');tabs.append(b)});const body=E('div',null,'bc13-guide-body');body.append(E('p',sections[step][2]));for(const [id,t,i,tab] of sections[step][3])if(permit(id))body.append(button(t,()=>{guide.close();route(id,tab)},i));body.append(E('p',sections[step][4],'bc13-example'));const nav=E('div',null,'bc13-guide-nav');if(step>0)nav.append(button('مرحله قبل',()=>openGuide(step-1)));nav.append(button(step===3?'ورود به اتاق فرمان':'مرحله بعد',()=>step===3?(guide.close(),go('home')):openGuide(step+1)));guide.append(h,tabs,body,nav);if(!guide.open)guide.showModal()}
function queue(){if(!queued){queued=true;requestAnimationFrame(sync)}}
const oldGo=go;go=function(){const r=oldGo.apply(this,arguments);if(CUR==='bnOkr13')renderOkr();queue();return r};
const oldRender=render;render=function(){const r=oldRender.apply(this,arguments);queue();return r};
const oldLock=lockUI;lockUI=function(){resetLaunch();if(teamDialog.open)teamDialog.close();teamDialog.replaceChildren();teamPage=0;teamSig='';if(preview.open)preview.close();preview.replaceChildren();if(guide.open)guide.close();okr.replaceChildren();extra.replaceChildren();paneSig='';pane=3;coreImg.src='bn-motion14-hadi-still.webp';orbitImage.src='bn-motion15-building.webp';root.classList.remove('bm15-active');skin='compact';teamLeft.replaceChildren();teamRight.replaceChildren();teamCounter.textContent='';applySkin();teamLeft.replaceChildren();teamRight.replaceChildren();teamCounter.textContent='';sig='';lastU=lastD=null;root.hidden=true;for(const x of stats){x.v.textContent='—';x.s.textContent=''}ch.forEach(x=>empty(x));app.classList.remove('bc13-active','bc13-tone');home.classList.remove('bc13-modern');return oldLock.apply(this,arguments)};
new MutationObserver(queue).observe(legacy,{attributes:true,attributeFilter:['data-theme','data-motion']});
document.addEventListener('change',queue);document.addEventListener('visibilitychange',queue);
const previousLegacy=window.BanagarLegacyTools1852;window.BanagarLegacyTools1852=function(){if(!adm())return;sync();classic=true;sync();return previousLegacy?.apply(this,arguments)};
function paneBackAvailable(){return !!U&&U===lastU&&D===lastD&&CUR==='home'&&home.classList.contains('on')&&!classic&&pane!==3}
window.BanagarCockpit13={classic(){sync();classic=true;sync()},modern(){classic=false;setPane(3);sync()},motionPage(n){setPane(n)},motionCurrent(){return pane},skinCurrent(){return skin},backAvailable:paneBackAvailable,backPane(){if(!paneBackAvailable())return false;setPane(3);return true}};queue();
})();
