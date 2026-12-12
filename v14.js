/* ==================================================================
   بناگر · ماژول V14  —  افزوده‌شده به نسخهٔ ۱۳.۱ بدون تغییر داده‌های قبلی
   فقط با window.V14 ارتباط برقرار می‌کند؛ از توابع اصلی برنامه استفاده می‌کند.
   ================================================================== */
(function(){
'use strict';
if(window.V14)return; // جلوگیری از بارگذاری دوباره
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nowIso=()=>new Date().toLocaleDateString('en-CA');
const V={cfg:null};

/* ---------- ۱) تنظیمات مدیریت‌شده (کاتالوگ + ارسال خودکار) ---------- */
const DEF={catalogUrl:'',catalogGuide:'',autoWa:1,autoBale:1,waPref:'wa',baleBase:'https://ble.ir/',log:[]};
function cfgLoad(){try{V.cfg=Object.assign({},DEF,JSON.parse(localStorage.getItem('bn14_cfg')||'{}'))}catch(e){V.cfg={...DEF}}}
function cfgSave(){localStorage.setItem('bn14_cfg',JSON.stringify(V.cfg));if(sv)try{sv()}catch(e){}}
cfgLoad();

/* ثبت رویداد برای گزارش و پیگیری */
function logEv(kind,who,detail){V.cfg.log.unshift({t:Date.now(),kind,who:who||'',d:detail||''});V.cfg.log=V.cfg.log.slice(0,200);cfgSave();try{log10('v14-'+kind,(who||'')+' '+(detail||''))}catch(e){}}

/* لینک پیام‌رسان برای یک مخاطب: واتساپ/بله بر اساس شمارهٔ ثبت‌شده */
function baleLink(mob,txt){const b=V.cfg.baleBase||'https://ble.ir/';const m=String(mob||'').replace(/\D/g,'');if(m)return b+m;return ''}
function chatLink(kind,mob,txt){
 if(kind==='wa')return 'https://wa.me/'+String(mob||'').replace(/\D/g,'').replace(/^0/,'98')+'?text='+encodeURIComponent(txt);
 return baleLink(mob,txt)+'?text='+encodeURIComponent(txt)}
function openChat(kind,mob,txt){const u=chatLink(kind,mob,txt);if(!u||!/https?:/.test(u))return toast('شمارهٔ مخاطب ثبت نشده است');const w=window.open(u,'_blank');if(!w)toast('پنجره مسدود شد؛ اجازه پنجره را بدهید')}

/* ارسال خودکار پیش‌فاکتور: واتساپ + بله، بی‌اخطار، فقط به صاحب پیش‌فاکتور */
function pfAutoSend(f){
 if(!f)return;const mob=(f.b&&f.b.mob)||(f.b&&f.b.mobile)||'';
 if(!mob){logEv('pf-skip',f.cust,'شماره همراه در پرونده خریدار نبود');return}
 const t='سلام '+f.cust+' عزیز\nپیش‌فاکتور '+f.no+' ('+nf(Math.round(f.tot))+' تومان) صادر شد.\nمهلت اعتبار: '+fa(f.valid||1)+' روز\nبرای تأیید و ادامه کار در خدمتیم — شرکت بناگر';
 const parts=[];
 if(V.cfg.autoWa&&V.cfg.waPref==='wa')parts.push('wa');if(V.cfg.autoBale)parts.push('bale');
 if(V.cfg.autoWa&&V.cfg.waPref==='bale')parts.unshift('wa');
 parts.forEach(k=>{setTimeout(()=>openChat(k,mob,t),k==='wa'?300:1200)});
 logEv('pf-send',f.cust,'واتساپ:'+(V.cfg.autoWa?1:0)+' بله:'+(V.cfg.autoBale?1:0));
 toast('ارسال خودکار به '+f.cust+' انجام شد (واتساپ/بله)');
}

/* هوک صدور پیش‌فاکتور: هم نسخهٔ رسمی mkPF هم صدور V14 از مسیر یکسان می‌گذرد */
(function(){
 const _mk=window.mkPF;if(typeof _mk!=='function')return;
 window.mkPF=function(o){const f=_mk.apply(this,arguments);try{pfAutoSend(f)}catch(e){}
  try{logEv('pf',f.cust,f.no)}catch(e){}return f};
})();

/* ---------- ۲) ویزارد پیش‌فاکتور سریع (مخاطب یا مشتری جدید) ---------- */
let WZ={step:1,c:null,prod:null,q:1,desc:'',price:''};
function wzMobs(c){return [c.mob,c.mobile,c.tel,c.phone,c.wa].filter(x=>x&&String(x).trim())}
function wzStep1(){ov10(`<h3>پیش‌فاکتور سریع · گام ۱ از ۳ — انتخاب مخاطب</h3>
 <p class="mu">از مخاطبین ثبت‌شده انتخاب کنید یا اطلاعات مشتری جدید را وارد کنید.</p>
 <label>جستجوی مخاطب</label><input id="wzq" placeholder="بخشی از نام را بنویسید…" oninput="V14.wzList()">
 <div id="wzl" style="max-height:220px;overflow:auto"></div>
 <div class="row" style="margin-top:10px"><button class="s" onclick="V14.wzNew()">＋ مشتری جدید</button></div>`,1);wzList()}
function wzList(){const q=($('wzq')?$('wzq').value:'').trim();const box=$('wzl');if(!box)return;
 const cs=(D.c||[]).filter(c=>!q||(c.n||'').includes(q)||(c.r||'').includes(q)).slice(0,30);
 box.innerHTML=cs.length?cs.map(c=>`<button class="mod" onclick="V14.wzPick('${c.n?esc(c.n).replace(/'/g,"\\'"):''}')"><span class="mi m-or">${ic('users')}</span><span><b>${esc(c.n)}</b><small>${esc(c.r||'')}${wzMobs(c).length?' · '+esc(wzMobs(c)[0]):' · بدون شماره'}</small></span></button>`).join(''):'<p class="mu">مخاطبی پیدا نشد. «مشتری جدید» را بزنید.</p>'}
function wzNew(){ovX();ov10(`<h3>مشتری جدید</h3><label>نام / شرکت *</label><input id="wznn"><label>نماینده / سمت</label><input id="wznr"><label>موبایل (برای ارسال خودکار) *</label><input id="wznm" dir="ltr" inputmode="tel" placeholder="09xxxxxxxxx"><div class="row" style="margin-top:8px"><button onclick="V14.wzNewSave()">ثبت و ادامه</button><button class="s" onclick="V14.wzStep1()">بازگشت</button></div>`,1)}
function wzNewSave(){const n=$('wznn').value.trim(),m=$('wznm').value.trim();if(!n||!m)return toast('نام و موبایل لازم است');
 const c={n,r:$('wznr').value.trim(),nt:'مشتری',mob:m,ts:Date.now()};D.c.unshift(c);try{sv()}catch(e){}
 logEv('lead',n,'مشتری جدید ثبت شد');WZ.c=c;ovX();wzStep2()}
function wzPick(name){const c=(D.c||[]).find(x=>x.n===name);if(!c)return;WZ.c=c;ovX();wzStep2()}
function wzStep2(){const c=WZ.c||{};const prs=(D.pr||[]);
 ov10(`<h3>پیش‌فاکتور سریع · گام ۲ از ۳ — محصول</h3>
 <p class="mu">خریدار: <b>${esc(c.n)}</b>${wzMobs(c).length?' · '+esc(wzMobs(c)[0]):' · <b style="color:var(--or)">بدون شماره! ارسال خودکار انجام نمی‌شود</b>'}</p>
 <label>محصول از کتابخانه</label><select id="wzp" onchange="V14.wzProd()"><option value="">— انتخاب کنید —</option>${prs.map(p=>`<option value="${p.id}">${esc(p.n)}</option>`).join('')}</select>
 <label>شرح (در صورت نیاز ویرایش کنید)</label><textarea id="wzd" rows="2"></textarea>
 <div class="g"><div><label>تعداد</label><input id="wzq" type="number" value="1" min="1" inputmode="numeric"></div>
 <div><label>فی (تومان)</label><input id="wzp2" type="number" inputmode="decimal" placeholder="مثلاً 87500000"></div></div>
 <div class="row" style="margin-top:8px"><button onclick="V14.wzNext()">ادامه ←</button><button class="s" onclick="V14.wzStep1()">بازگشت</button></div>`,1)}
function wzProd(){const p=(D.pr||[]).find(x=>x.id===$('wzp').value);WZ.prod=p||null;if(p){$('wzd').value=p.d||p.n;$('wzp2').value=p.p||''}else{$('wzd').value=''}}
function wzNext(){const desc=$('wzd').value.trim(),q=+$('wzq').value||1,price=+$('wzp2').value||0;
 if(!desc||!price)return toast('شرح و قیمت لازم است');WZ.q=q;WZ.desc=desc;WZ.price=price;ovX();wzStep3()}
function wzStep3(){const c=WZ.c,t={sub:WZ.q*WZ.price,tax:WZ.q*WZ.price*((+D.co.vat||0)/100),tot:WZ.q*WZ.price*(1+((+D.co.vat||0)/100))};
 ov10(`<h3>پیش‌فاکتور سریع · گام ۳ از ۳ — تأیید و صدور</h3>
 <div class="pn"><b>${esc(c.n)}</b><p class="mu">${esc(WZ.desc)}</p>
 <div class="row"><span>تعداد: ${fa(WZ.q)}</span><span>جمع: ${nf(Math.round(t.sub))} تومان</span></div>
 <div class="row"><span>مالیات (${fa(D.co.vat||0)}٪): ${nf(Math.round(t.tax))}</span><b>قابل پرداخت: ${nf(Math.round(t.tot))} تومان</b></div></div>
 <p class="mu">با زدن «صدور و ارسال»، پیش‌فاکتور رسمی صادر و خودکار در واتساپ و بله برای همین مشتری باز می‌شود. نسخهٔ PDF از بخش «فروش» قابل چاپ است.</p>
 <div class="row" style="margin-top:8px"><button onclick="V14.wzIssue()">✓ صدور و ارسال خودکار</button><button class="s" onclick="V14.wzStep2()">بازگشت</button></div>`,1)}
function wzIssue(){const c=WZ.c;if(!c||!WZ.desc)return;
 const f=mkPF({cust:c.n,b:{name:c.n,mob:c.mob||''},items:[{n:WZ.desc,q:WZ.q,u:'مورد',p:WZ.price,d:0}],vat:+D.co.vat||0,valid:D.co.valid||15,cash:true,remark:'صدور سریع — ویزارد پیش‌فاکتور'});
 WZ={step:1,c:null,prod:null,q:1,desc:'',price:''};ovX();
 try{go('sales');setTimeout(()=>{const w=$('pfw');if(w)w.scrollIntoView({behavior:'smooth'})},400)}catch(e){}
 toast('پیش‌فاکتور '+f.no+' صادر و برای ارسال آماده شد')}

/* ---------- ۳) مدیریت کاتالوگ: لینک ارسال + دریافت فایل از مشتری ---------- */
function catMng(){const c=V.cfg;
 ov10(`<h3>📘 مدیریت کاتالوگ و رزومه</h3>
 <p class="mu">لینک «کاتالوگ اصلی» را اینجا ثبت کنید؛ همه‌جا (واتساپ، بله، پیام مشتری) از همین لینک استفاده می‌شود. «راه دریافت فایل از مشتری» هم برای شرکتی که باید فرم/مدارک بفرستد.</p>
 <label>لینک کاتالوگ اصلی (URL)</label><input id="cmu" dir="ltr" value="${esc(c.catalogUrl)}" placeholder="https://…">
 <div class="row"><button class="sm s" onclick="V14.catSendBtn()">ارسال کاتالوگ در واتساپ</button><button class="sm s" onclick="V14.catSendBtn('bale')">ارسال در بله</button></div>
 <label style="margin-top:10px">راه دریافت فایل کاتالوگ شرکت (توضیح یا لینک فرم)</label><textarea id="cmg" rows="2">${esc(c.catalogGuide)}</textarea>
 <div class="ck" style="margin-top:8px"><label><input type="checkbox" id="cmwa" ${c.autoWa?'checked':''}> ارسال خودکار واتساپ</label><label><input type="checkbox" id="cmba" ${c.autoBale?'checked':''}> ارسال خودکار بله</label>
 <label><input type="radio" name="cmpr" value="wa" ${c.waPref==='wa'?'checked':''}> اول واتساپ</label><label><input type="radio" name="cmpr" value="bale" ${c.waPref==='bale'?'checked':''}> اول بله</label></div>
 <button style="width:100%;margin-top:8px" onclick="V14.catSave()">💾 ذخیرهٔ تنظیمات کاتالوگ و ارسال</button>
 <details style="margin-top:8px"><summary>راهنمای ارسال خودکار</summary><p>پس از صدور هر پیش‌فاکتور، اگر شمارهٔ موبایل خریدار در پرونده باشد، پیام آماده همراه مشخصات پیش‌فاکتور در واتساپ/بله باز می‌شود. طبق سیاست فعلی ارسال «بی‌اخطار» است؛ فقط کافیست در برنامهٔ پیام‌رسان دکمهٔ ارسال را بزنید (ارسال مستقیم بدون تأیید از مرورگر فنی امکان‌پذیر نیست و نیازمند سرور رسمی Meta/بله است).</p></details>`,1)}
function catSave(){const c=V.cfg;c.catalogUrl=$('cmu').value.trim();c.catalogGuide=$('cmg').value.trim();
 c.autoWa=$('cmwa').checked?1:0;c.autoBale=$('cmba').checked?1:0;c.waPref=(document.querySelector('input[name=cmpr]:checked')||{}).value||'wa';
 cfgSave();ovX();toast('تنظیمات کاتالوگ ذخیره شد');logEv('cfg','','تنظیمات کاتالوگ به‌روزرسانی شد')}
function catSendBtn(kind){const c=V.cfg;const u=c.catalogUrl;if(!u)return toast('اول لینک کاتالوگ را ذخیره کنید');
 const txt='📘 کاتالوگ محصولات و رزومهٔ شرکت بناگر:\n'+u+'\nبرای پیش‌فاکتور و مشاوره در خدمتیم.';
 const mob=prompt('شمارهٔ مخاطب (خالی = بدون شماره، انتخاب خودتان):')||'';
 openChat(kind==='bale'?'bale':'wa',mob,txt);logEv('cat-send','','کاتالوگ ارسال شد ('+(kind||'wa')+')')}

/* ---------- ۴) راهنمای صوتی هر بخش ---------- */
/* متن راهنما per page؛ اگر فایل صوتی در IDB 'guide' ذخیره شده باشد، همان پخش می‌شود */
const GUIDE14={
 home:['داشبورد خانه','اینجا خلاصهٔ امروز را می‌بینید: اقدامات، مالی و پیشرفت پروژه‌ها. از دکمهٔ نارنجی پایین می‌توانید سریع کار ثبت کنید.'],
 tasks:['اقدامات','کارها را با موعد ثبت کنید. کارهای معوق با رنگ قرمز مشخص می‌شوند و یادآوری صوتی فعال است.'],
 contacts:['مخاطبین','مشتریان و همکاران را با شماره موبایل ثبت کنید؛ ارسال خودکار پیش‌فاکتور به همین شماره‌ها انجام می‌شود.'],
 sales:['واحد فروش','برای پیش‌فاکتور سریع از دکمهٔ «پیش‌فاکتور سریع» بالای صفحه استفاده کنید. پس از صدور، ارسال خودکار واتساپ و بله انجام می‌شود.'],
 gal:['گالری محصولات','تصاویر محصولات را ذخیره کنید؛ در پیش‌فاکتور و کاتالوگ استفاده می‌شود. برای باز شدن تصویر در اندروید و آیفون روی آن بزنید.'],
 catalog:['کاتالوگ و رزومه','لینک کاتالوگ اصلی را در همین بخش مدیریت کنید و برای مشتری بفرستید.'],
 fin:['مالی','درآمد و هزینه را با پروژه ثبت کنید؛ تراز مالی در خانه نمایش داده می‌شود.'],
 projects:['پروژه‌ها','پروژه‌ها با درصد پیشرفت؛ با رسیدن به ۱۰۰٪ وضعیت به تکمیل‌شده تغییر می‌کند.'],
 ai:['هستهٔ هوشمند','دستیار با تحلیل داخلی و رایگان کار می‌کند. برای درک بهتر زبان، می‌توانید کلید رایگان Groq یا Gemini هم اضافه کنید.'],
 team:['همکاران','با «لینک دعوت» یا «فایل اعضا» همکاران را سریع به پانل اضافه کنید؛ کاربر محدود بسازید و دسترسی بدهید.'],
 settings:['تنظیمات','اطلاعات شرکت، کاربران و پشتیبان‌گیری. نسخهٔ برنامه و به‌روزرسانی هم اینجاست.'],
 v14:['بخش جدید نسخهٔ ۱۴','پیش‌فاکتور سریع، مدیریت کاتالوگ، گزارش روزانه و راهنمای صوتی همه در این بخش مدیریت می‌شود.']};
let gAu=null;
async function guidePlay(id){
 const g=GUIDE14[id]||GUIDE14[id.replace(/\d+$/,'')];if(!g)return;
 // فایل صوتی اختصاصی، اگر ادمین بارگذاری کرده باشد
 try{const rec=await IDB.get('guide',id);if(rec&&rec.blob){if(gAu)gAu.pause();gAu=new Audio(URL.createObjectURL(rec.blob));gAu.onended=()=>{};return gAu.play()}}catch(e){}
 // در غیر این صورت گویندهٔ فارسی خود گوشی
 speak(g[1],{force:true,now:true});
 toast('🔊 راهنمای «'+g[0]+'» پخش شد');
}
function guideUpload(){ov10(`<h3>🎧 فایل راهنمای صوتی بخش‌ها</h3>
 <p class="mu">اگر فایل ضبط‌شدهٔ mp3/m4a دارید، برای هر بخش انتخاب کنید تا به‌جای گویندهٔ گوشی همان فایل پخش شود. بدون فایل هم گویندهٔ فارسی خود گوشی راهنما را می‌خواند (بدون اینترنت).</p>
 <label>بخش</label><select id="gup">${Object.keys(GUIDE14).map(k=>`<option value="${k}">${esc(GUIDE14[k][0])}</option>`).join('')}</select>
 <label>فایل صوتی</label><input type="file" id="guf" accept="audio/*">
 <button style="width:100%;margin-top:8px" onclick="V14.guSave()">💾 ذخیرهٔ فایل راهنما</button>`,1)}
async function guSave(){const id=$('gup').value,f=$('guf').files[0];if(!f)return toast('فایل انتخاب نشده');
 try{await IDB.put('guide',{id,blob:f});ovX();toast('فایل راهنمای «'+(GUIDE14[id]||[''])[0]+'» ذخیره شد');logEv('guide',id,'فایل صوتی ذخیره شد')}catch(e){toast('خطا در ذخیره: '+e.message)}}

/* هوک go(): هر جابه‌جایی صفحه → پخش خودکار راهنمای همان بخش (فقط یک‌بار در هر بازدید) */
(function(){const _go=window.go;if(typeof _go!=='function')return;let last='';
 window.go=function(id){const r=_go.apply(this,arguments);
  if(r!==false&&id!==last&&window.V14&&V.guideOn!==false&&U){last=id;setTimeout(()=>{try{guidePlay(id)}catch(e){}},600)}return r};
})();

/* ---------- ۵) ورود همکاران با لینک/فایل (بدون دسترسی به تنظیمات) ---------- */
function teamLink(){const inv={v:14,by:(U&&U.n)||'مدیر',at:Date.now(),pages:['home','tasks','contacts','sales','gal','projects','fin']};
 const code=btoa(unescape(encodeURIComponent(JSON.stringify(inv))));
 ov10(`<h3>🤝 دعوت همکار</h3>
 <p class="mu">این لینک یا فایل را برای همکار بفرستید. او با باز کردن لینک، راهنمای ورود را می‌بیند؛ شما از بخش «تنظیمات › کاربران» برایش نام کاربری و رمز می‌سازید و تیک دسترسی صفحات را می‌زنید.</p>
 <textarea id="tinvc" rows="3" dir="ltr">${esc(code)}</textarea>
 <div class="row"><button class="s" onclick="V14.invCopy()">کپی کد</button><button class="s" onclick="V14.invFile()">دریافت فایل دعوت</button><button class="s" onclick="V14.invWa()">ارسال در واتساپ</button></div>
 <details style="margin-top:8px"><summary>راه ساده‌تر برای همکار</summary><p>۱) نام کاربری و رمز را برایش بسازید و پیام کنید. ۲) او در گوشی سایت را باز و «افزودن به صفحهٔ اصلی» را می‌زند؛ برنامه مثل اپ نصب می‌شود. ۳) با همان رمز وارد پانل می‌شود و فقط صفحات تیک‌خورده را می‌بیند.</p></details>`,1)}
function invCopy(){const t=$('tinvc');t.select();navigator.clipboard.writeText(t.value).then(()=>toast('کد دعوت کپی شد'))}
function invFile(){const code=$('tinvc').value;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.download='banagar-invite.txt';a.click()}
function invWa(){const u=prompt('آدرس همین برنامه (مثلاً https://…/index.html):')||location.href;
 openChat('wa','','دعوت به پانل بناگر:\n'+u+'\nکد دعوت:\n'+$('tinvc').value)}

/* ---------- ۶) گزارش روزانه → فایل برای مدیرعامل + باز کردن با آپلود ---------- */
function drepMake(){const td=nowIso();const op=D.t.filter(t=>!t.x&&t.d===td),dn=D.t.filter(t=>t.x&&t.u===td),al=D.t.filter(t=>!t.x);
 const lines=[];
 lines.push('گزارش روزانهٔ '+sh().t+' — '+((U&&U.n)||''));
 lines.push('========================================');
 lines.push('اقدامات امروز ('+fa(op.length)+'):');
 op.forEach(t=>lines.push(' • '+(t.t||'')+' — '+(t.d||'')));
 lines.push('');
 const fin={i:D.f.filter(f=>f.k==='in'&&f.d===td).reduce((s,x)=>s+x.a,0),o:D.f.filter(f=>f.k==='out'&&f.d===td).reduce((s,x)=>s+x.a,0)};
 lines.push('مالی امروز: درآمد '+nf(fin.i)+' تومان · هزینه '+nf(fin.o)+' تومان · تراز '+(fin.i-fin.o)+' تومان');
 lines.push('اقدامات معوق کل: '+fa(al.filter(t=>t.d&&t.d<td).length)+' · اقدامات باز: '+fa(al.length));
 const prs=(D.pr||[]).map(p=>p.n+' — '+(p.p||0)+'٪');
 if(prs.length)lines.push('','پروژه‌ها:').concat&&prs.forEach(p=>lines.push(' • '+p));
 lines.push('','بازکردن این گزارش در پانل: از «بخش نسخهٔ ۱۴ › گزارش روزانه» فایل را بارگذاری کنید.');
 const txt=lines.join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+txt],{type:'text/plain'}));a.download='daily-report-'+td+'.txt';a.click();
 logEv('daily',U&&U.n,'گزارش روزانه ساخته شد');toast('گزارش روزانه ساخته شد؛ با واتساپ/بله برای مدیرعامل بفرستید')}
function drepOpen(){ov10(`<h3>📥 باز کردن گزارش روزانه</h3>
 <p class="mu">فایل گزارش (txt) همکاری را اینجا بارگذاری کنید؛ اقداماتش به‌صورت خودکار در «اقدامات» ثبت می‌شود و شما پیشرفت روز را می‌بینید. ستارهٔ «*» ابتدا خط = اقدام جدید.</p>
 <label>فایل گزارش (.txt)</label><input type="file" id="drf" accept=".txt">
 <div id="drout" style="max-height:200px;overflow:auto"></div>
 <button style="width:100%;margin-top:8px" onclick="V14.drepImport()">⬆︎ بارگذاری و ثبت در برنامه</button>`,1)}
function drepImport(){const f=$('drf').files[0];if(!f)return toast('فایل انتخاب نشده');
 const r=new FileReader();r.onload=()=>{const txt=String(r.result);const out=[];
  txt.split(/\r?\n/).forEach(l=>{l=l.trim();if(!l)return;
   let m=l.match(/گزارش روزانهٔ(.+?)—\s*(.+)$/);if(m){out.push('📌 گزارش از: '+m[2].trim());return}
   if(/^[•\-]/.test(l))out.push('اقدام: '+l.replace(/^[•\-]\s*/,''));
   if(/مالی امروز/.test(l))out.push(l);
   if(/معوق/.test(l))out.push(l)});
  $('drout').innerHTML=out.map(x=>'<div class="li">'+esc(x)+'</div>').join('')||'<p class="mu">چیزی قابل ثبت پیدا نشد</p>';
  // اقدامات جدید را ثبت کن
  let n=0;txt.split(/\r?\n/).forEach(l=>{l=l.trim();if(/^[•\-]/.test(l)&&!l.includes('پروژه‌ها')){D.t.push({t:l.replace(/^[•\-]\s*/,''),d:nowIso(),x:0,u:'',p:'',s:0});n++}});
  if(n){try{sv()}catch(e){}toast(fa(n)+' اقدام از گزارش ثبت شد');logEv('daily-in','','گزارش همکار ثبت شد؛ '+n+' اقدام')}}
 ;r.readAsText(f,'utf-8')}

/* ---------- ۷) آپدیت خودکار هنگام شروع ---------- */
async function updtChk(){
 try{
  const r=await fetch('version.json?safe='+(Date.now()),{cache:'no-store'});if(!r.ok)return;
  const j=await r.json();const cur=String(typeof APP_VERSION!=='undefined'?APP_VERSION:'');
  if(j.version&&j.version!==cur){
   const b=document.createElement('div');b.id='up14';b.style.cssText='position:fixed;bottom:calc(84px + env(safe-area-inset-bottom,0px));left:12px;right:12px;background:var(--navy);color:#fff;padding:12px;border-radius:14px;z-index:99;font-size:12px;border:1px solid var(--or)';
   b.innerHTML='⬆️ نسخهٔ جدید '+esc(j.version)+' آماده است. <button class="sm" onclick="V14.updtDo()">به‌روزرسانی کن</button>';
   document.body.append(b)}
 }catch(e){}
 // ثبت سرویس‌ورکر اگر نبود + پیام آماده‌بودن آفلاین
 try{if(navigator.serviceWorker&&!navigator.serviceWorker.controller)navigator.serviceWorker.register('sw.js')}catch(e){}
}
function updtDo(){
 try{caches.open('banagar-ota').then(async c=>{ // کش OTA که sw.js اول آن را چک می‌کند
  const files=['index.html','manifest.json','version.json','sw.js','sale-config.json','icon.svg','icon-192.png','icon-512.png'];
  await Promise.all(files.map(f=>c.add('./'+f+'?safe='+Date.now())));
  toast('به‌روزرسانی دانلود شد؛ برنامه رفرش می‌شود');setTimeout(()=>location.reload(),900)})}catch(e){location.reload()}}

/* ---------- ۸) بخش V14 در منو ---------- */
function R(){
 const box=$('v14');if(!box)return;
 const logs=(V.cfg.log||[]).slice(0,10).map(l=>`<div class="li"><small>${esc(new Date(l.t).toLocaleString('fa-IR'))} · ${esc(l.kind)}</small><br>${esc(l.who||'')} ${esc(l.d||'')}</div>`).join('');
 box.innerHTML=`
 <div class="sh"><h2>🚀 بخش نسخهٔ ۱۴</h2><span class="pill">ابزارهای جدید</span></div>
 <div class="pn"><b>⚡ پیش‌فاکتور سریع</b><p class="mu">سه گام: انتخاب مخاطب یا مشتری جدید ← محصول و قیمت ← صدور و ارسال خودکار در واتساپ و بله.</p><button onclick="V14.wzStep1()">شروع پیش‌فاکتور سریع</button></div>
 <div class="pn"><b>📘 مدیریت کاتالوگ</b><p class="mu">لینک کاتالوگ اصلی و راه دریافت فایل کاتالوگ شرکت + تنظیم ارسال خودکار.</p><button class="s" onclick="V14.catMng()">باز کردن مدیریت کاتالوگ</button></div>
 <div class="pn"><b>🤝 ورود همکاران</b><p class="mu">ساخت لینک/فایل دعوت برای همکاران و راهنمای سادهٔ ورود.</p><button class="s" onclick="V14.teamLink()">ساخت دعوت همکار</button></div>
 <div class="pn"><b>📋 گزارش روزانه</b><p class="mu">همکار گزارش روز را به‌صورت فایل برای مدیرعامل می‌فرستد؛ مدیر فایل را بارگذاری می‌کند و اقدامات خودکار ثبت می‌شود.</p>
 <div class="row"><button class="s" onclick="V14.drepMake()">ساخت گزارش من</button><button class="s" onclick="V14.drepOpen()">باز کردن گزارش همکار</button></div></div>
 <div class="pn"><b>🎧 راهنمای صوتی بخش‌ها</b><p class="mu">با باز شدن هر بخش، راهنمای همان بخش با صدای فارسی پخش می‌شود (یا فایل صوتی اختصاصی).</p>
 <div class="row"><button class="s" onclick="V14.guideUpload()">مدیریت فایل‌های صوتی</button><button class="d" onclick="V14.guideToggle()">${V.guideOn===false?'روشن کردن پخش خودکار':'خاموش کردن پخش خودکار'}</button></div></div>
 <div class="pn"><b>📊 رویدادهای اخیر</b>${logs||'<p class="mu">هنوز رویدادی ثبت نشده.</p>'}</div>
 <div class="pn"><b>🎧 آزمایش راهنما</b><button class="s" onclick="V14.guidePlay('${'home'}')">پخش راهنمای خانه</button></div>`}

/* ---------- ۹) حذف «کسب‌وکارهای دیگر» (تخصصی بناگر) ---------- */
function stripBiz(){
 const _wsNew=window.wsNew;if(typeof _wsNew==='function')window.wsNew=()=>toast('در نسخهٔ ۱۴ فقط سامانهٔ تخصصی بناگر فعال است');
 const _persOpen=window.persOpen;if(typeof _persOpen==='function')window.persOpen=()=>toast('نسخهٔ اختصاصی کسب‌وکارهای دیگر در این نسخه حذف شده است');
 const _heroGo=window.heroGo;
 const heroBtn=document.querySelector('.wpe');if(heroBtn)heroBtn.remove();
}

/* ---------- نصب ---------- */
function boot(){
 // ثبت در منوها (reg12 خودش بخش DOM را می‌سازد)
 try{reg12('v14','spark','بخش نسخهٔ ۱۴','پیش‌فاکتور سریع، کاتالوگ، گزارش روزانه و راهنمای صوتی','or','sys','V14.R')}catch(e){PGN2&&(PGN2.v14='بخش نسخهٔ ۱۴')}
 try{if(typeof HELP==='object'&&HELP&&!HELP.v14)HELP.v14=['بخش نسخهٔ ۱۴',['ابزارهای جدید: پیش‌فاکتور سریع، مدیریت کاتالوگ و ارسال خودکار، گزارش روزانه فایل‌محور، راهنمای صوتی.'],'پیش‌فاکتور سریع سه گام دارد و پس از صدور، پیام آماده در واتساپ و بله باز می‌شود. گزارش روزانه به‌صورت فایل مبادله می‌شود و پس از بارگذاری، اقدامات همکار ثبت می‌شود.','or']}catch(e){}
 // دسترسی: بخش ۱۴ برای همهٔ کاربران مجاز
 const _can=window.can;if(typeof _can==='function'){window.can=function(id){if(id==='v14')return true;return _can.apply(this,arguments)}}
 // nav: دکمهٔ منو موجود است؛ رندر منوها را یک‌بار رفرش کن
 try{nav10&&nav10()}catch(e){}
 try{catInit&&catInit()}catch(e){}
 stripBiz();updtChk();
 // رندر اولیه اگر کاربر وارد شده
 if(typeof U!=='undefined'&&U)R();
 // بعد از هر render() رفرش بخش
 const _render=window.render;if(typeof _render==='function'){window.render=function(){const r=_render.apply(this,arguments);try{R()}catch(e){}return r}}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();

window.V14={wzStep1,wzList,wzNew,wzNewSave,wzPick,wzStep2,wzProd,wzNext,wzStep3,wzIssue,
 catMng,catSave,catSendBtn,teamLink,invCopy,invFile,invWa,drepMake,drepOpen,drepImport,
 guidePlay,guideUpload,guSave,guideToggle(){V.guideOn=V.guideOn===false?true:false;cfgSave();R();toast(V.guideOn===false?'پخش خودکار راهنما خاموش شد':'پخش خودکار راهنما روشن شد')},
 updtDo,R,cfg:V};
})();
