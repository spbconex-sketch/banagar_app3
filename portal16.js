'use strict';
const status16=document.getElementById('status'),button16=document.getElementById('review');
let active16=false,last16=0;
function show16(message,warn=false){
 status16.textContent=message;
 status16.toggleAttribute('data-warn',warn);
}
async function review16(manual=false){
 if(active16||(!manual&&Date.now()-last16<60000))return;
 if(!('serviceWorker' in navigator))return show16('به‌روزرسانی خودکار در این مرورگر پشتیبانی نمی‌شود.',true);
 active16=true;button16.disabled=true;last16=Date.now();
 show16('در حال بررسی نسخهٔ درگاه…');
 try{
  const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
  if(!reg.installing)await reg.update();
  const worker=reg.installing||reg.waiting||reg.active;
  if(!worker)throw Error();
  if(worker.state!=='activated')await new Promise((ok,fail)=>{
   const timeout=setTimeout(fail,25000);
   const check=()=>{
    if(worker.state==='activated'||worker.state==='redundant'){
     clearTimeout(timeout);worker.removeEventListener('statechange',check);
     worker.state==='activated'?ok():fail()
    }
   };
   worker.addEventListener('statechange',check);check()
  });
  const channel=new MessageChannel();
  const build=await new Promise((ok,fail)=>{
   const timer=setTimeout(fail,5000);
   channel.port1.onmessage=e=>{clearTimeout(timer);ok(e.data)};
   worker.postMessage('portal-version',[channel.port2])
  });
  channel.port1.close();
  if(build!=='16.0.0')show16('نسخهٔ جدید آماده است و در ورود بعدی باز می‌شود.');
  else show16('درگاه به‌روز است · آخرین بررسی '+new Date().toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'}));
 }catch{show16('بررسی کامل نشد. نسخهٔ فعلی در دسترس است.',true)}
 finally{active16=false;button16.disabled=false}
}
button16.onclick=()=>review16(true);
addEventListener('online',()=>review16(true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)review16()});
setInterval(()=>{if(!document.hidden)review16()},1800000);
review16();
