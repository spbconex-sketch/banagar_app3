/* BANAGAR Amir Bridge API v1. Native WebMessage, no external server or secret. */
(function(){
"use strict";
const port=window.BanagarTTS;
let seq=0;
const pending=new Map();
const available=!!(port&&typeof port.postMessage==="function");
if(available){
port.onmessage=function(event){
 let msg;try{msg=JSON.parse(event.data)}catch{return}
 if(Array.isArray(msg)){
  const item=pending.get(msg[0]);if(item){pending.delete(msg[0]);clearTimeout(item.timer);item.resolve({type:"speechResult",ok:!msg[1],error:msg[1]||""})}return;
 }
 if(!msg||typeof msg!=="object")return;
 let key=msg.type==="speechResult"?"listen":msg.type==="amirCapabilities"?"capabilities":msg.type==="amirModel"?"model":msg.type==="migrationBackup"?"migration":msg.type==="androidUpdate"?"update":msg.type==="documentShare"?"documentShare":(msg.type==="biometric"||msg.type==="publicSite"||msg.type==="hadiContact"||msg.type==="hadiLan")?msg.requestId:null;
 if(!key)return;
 const item=pending.get(key);if(!item)return;
 pending.delete(key);clearTimeout(item.timer);item.resolve(msg);
};
}
function request(action,fields={},key=action,timeout=60000){
 return new Promise(resolve=>{
  if(!available){resolve({ok:false,error:"این پل فقط در APK اندروید بناگر فعال است"});return}
  if(pending.has(key)){resolve({ok:false,error:"درخواست قبلی هنوز در حال اجرا است"});return}
  const timer=setTimeout(()=>{pending.delete(key);resolve({ok:false,error:"زمان پاسخ اندروید تمام شد"})},timeout);
  pending.set(key,{resolve,timer});
  try{port.postMessage(JSON.stringify({action,...fields}))}catch(e){clearTimeout(timer);pending.delete(key);resolve({ok:false,error:String(e)})}
 });
}
const api=Object.freeze({
 version:"1.7",
 hadiContact:(action,fields={})=>{const id="hadi-contact-"+(++seq);return request(action,{...fields,requestId:id},id,180000)},
 hadiLan:(action,fields={},timeout=90000)=>{const id="hadi-lan-"+(++seq);return request(action,{...fields,requestId:id},id,timeout)},
 isNative:available,
 capabilities:()=>request("capabilities",{},"capabilities",10000),
 migrationBackup:()=>request("migrationBackup",{},"migration",180000),
 updateCheck:manual=>request("updateCheck",{manual:!!manual},"update",90000),
 updateStatus:()=>request("updateStatus",{},"update",10000),
 updateDownload:()=>request("updateDownload",{},"update",180000),
 updateInstall:()=>request("updateInstall",{},"update",10000),
 updateCancel:()=>{if(available)port.postMessage(JSON.stringify({action:"updateCancel"}))},
 documentShare:(action,fields,timeout=30000)=>request(action,fields,"documentShare",timeout),
 modelStatus:()=>request("amirModelStatus",{},"model",10000),
 importModel:()=>request("importAmirModel",{},"model",180000),
 approveModel:()=>request("approveAmirModel",{},"model",10000),
 listen:()=>request("listen",{},"listen",45000),
 publicSiteRead:url=>{const id="site-"+(++seq);return request("publicSiteRead",{url:String(url),requestId:id},id,55000)},
 biometric:(action,account)=>{const id="bio-"+(++seq);return request(action,{account,requestId:id},id,90000)},
 speak:(text,rate=1)=>{const id="amir-"+(++seq);return request("speak",{text:String(text).slice(0,3500),id,rate,online:false},id,60000)},
 stop:()=>{if(available)port.postMessage(JSON.stringify({action:"stop"}));for(const [key,item] of pending){if(key==='update'||key==='documentShare'||String(key).startsWith('bio-')||String(key).startsWith('site-')||String(key).startsWith('hadi-'))continue;clearTimeout(item.timer);item.resolve({ok:false,error:"متوقف شد"});pending.delete(key)}}
});
Object.defineProperty(window,"BanagarAmir",{value:api,writable:false,configurable:false});
Object.defineProperty(window,"BanagarHadi",{value:api,writable:false,configurable:false});
})();
