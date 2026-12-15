function core151(){
 const admin=U.role==='admin';
 return `<div class="pn"><div class="row"><b>نسخهٔ فعلی <bdi>${APP_VERSION}</bdi></b>
 <button onclick="check151(this)">بررسی به‌روزرسانی</button></div>
 <p id="status151" role="status">بررسی از همین نشانی انجام می‌شود. ${admin?'پیش از نصب، از داده‌ها نسخهٔ محلی پشتیبان گرفته می‌شود.':'نصب نسخهٔ تازه با مدیر است.'}</p>
 <button id="install151" hidden onclick="if(confirm('نسخهٔ جدید نصب و برنامه دوباره باز شود؟'))V14.updtDo()">نصب نسخهٔ جدید</button></div>
 <div class="pn"><b>ایده یا گزارش مشکل</b>
 <label for="subject151">موضوع</label><select id="subject151"><option>پیشنهاد</option><option>مشکل فروش</option><option>صدا و هوش مصنوعی</option><option>سایر مشکلات</option></select>
 <label for="idea151">چه اتفاقی افتاد و چه انتظاری داشتید؟</label>
 <textarea id="idea151" rows="3" maxlength="800" placeholder="مثلاً در فروش، هنگام باز کردن محصولات…"></textarea>
 <button onclick="save151()">ثبت در این دستگاه</button>
 <p class="mu">ایده‌ها همراه داده‌های این فضای کاری ذخیره می‌شوند. فقط متن بازبینی‌شده را به گیت‌هاب بفرستید. گزارش‌های آن عمومی هستند.</p>
 <div id="list151">${list151()}</div></div>`
}
function list151(){
 return D.b.map((x,i)=>x?.t?`<div class="li"><small>${esc(x.topic||'پیشنهاد')} · ${esc(x.ver||'قبلی')} · ${x.closed?'انجام شد':'باز'}</small>
 <p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(x.t)}</p>
 <div class="row"><button class="sm s" onclick="issue151(${i})">پیش‌نویس GitHub</button>
 <button class="sm s" onclick="toggle151(${i})">${x.closed?'بازگشایی':'انجام شد'}</button></div></div>`:'').join('')||'هنوز ایده‌ای ثبت نشده است.'
}
function save151(){
 const field=$('idea151'),t=field.value.trim();
 if(!t)return toast('شرح ایده را وارد کنید');
 D.b.unshift({t,topic:$('subject151').value,ver:APP_VERSION,ts:Date.now(),by:U.u});
 try{sv()}catch{D.b.shift();return toast('ذخیره نشد؛ فضای دستگاه را بررسی کنید')}
 field.value='';$('list151').innerHTML=list151();toast('ایده در دستگاه ثبت شد')
}
function toggle151(i){
 const item=D.b[i];item.closed=!item.closed;
 try{sv()}catch{item.closed=!item.closed;return toast('ذخیره نشد')}
 $('list151').innerHTML=list151()
}
function issue151(i){
 const x=D.b[i],body=prompt('گیت‌هاب عمومی است. نام، تلفن، رمز و اطلاعات مالی را حذف کنید. ادامه، پیش‌نویس را در گیت‌هاب باز می‌کند. ثبت نهایی با شماست.',String(x.t).slice(0,800));
 if(!body?.trim())return;
 const u=new URL('https://github.com/spbconex-sketch/banagar_app3/issues/new');
 u.searchParams.set('title','بناگر '+APP_VERSION+' — '+(x.topic||'پیشنهاد'));
 u.searchParams.set('body',body.trim());
 window.open(u.href,'_blank','noopener,noreferrer')
}
async function check151(button){
 const status=$('status151'),install=$('install151');
 install.hidden=true;button.disabled=true;status.textContent='در حال بررسی…';
 try{
  const r=await fetch('version.json?safe='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw Error();
  const j=await r.json();
  if(!/^\d+\.\d+\.\d+$/.test(j.version))throw Error();
  const newer=vNew(j.version,APP_VERSION);
  status.textContent=newer?'نسخهٔ '+j.version+' آماده است. '+(Array.isArray(j.notes)?j.notes.join(' · '):''):'نسخهٔ جدیدتری منتشر نشده است.';
  install.hidden=!(newer&&U?.role==='admin');
 }catch{status.textContent='بررسی ممکن نشد. اتصال اینترنت و نشانی برنامه را بررسی کنید.'}
 finally{button.disabled=false}
}
