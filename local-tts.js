let current;
export function persianVoices(){return (globalThis.speechSynthesis?.getVoices()||[]).filter(v=>/^fa(?:[-_]|$)/i.test(v.lang));}
export async function speakPersian(text,{allowOnline=false}={}){
 const s=globalThis.speechSynthesis;if(!s)throw Error('موتور گفتار در مرورگر موجود نیست');
 const voices=persianVoices();const voice=voices.find(v=>v.localService)||(allowOnline?voices[0]:null);
 if(!voice)throw Error('صدای فارسی مجاز یافت نشد؛ تنظیمات تبدیل متن به گفتار گوشی را بررسی کنید');
 s.cancel();s.resume();
 return new Promise((resolve,reject)=>{
 const u=new SpeechSynthesisUtterance(String(text));current=u;u.lang=voice.lang;u.voice=voice;
 let timer;const finish=(err)=>{clearTimeout(timer);if(current===u)current=null;err?reject(Error(err)):resolve()};
 u.onend=()=>finish();u.onerror=e=>finish(e.error);
 timer=setTimeout(()=>{finish('مهلت پخش صدا پایان یافت');s.cancel()},Math.min(90000,Math.max(12000,String(text).length*180)));
 try{s.speak(u)}catch(e){finish(e.message)}
 });
}
