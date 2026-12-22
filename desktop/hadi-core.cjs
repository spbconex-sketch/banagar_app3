'use strict';
// Fixed loopback endpoint of the existing BANAGAR-HUB. No external URL, keys or commands.
const http=require('node:http');
const HOST='127.0.0.1:17827',ORIGIN='http://'+HOST;
function request(route,body,voice=false){
 return new Promise((resolve,reject)=>{
  const data=body===undefined?null:Buffer.from(voice?body:JSON.stringify(body));
  const options={hostname:'127.0.0.1',port:17827,path:route,method:data?'POST':'GET',agent:false,headers:{Host:HOST,Origin:ORIGIN,'X-Banagar':'1',...(data?{'Content-Type':voice?'text/plain; charset=utf-8':'application/json','Content-Length':data.length}:{})}};
  const req=http.request(options,res=>{
   let n=0,parts=[];res.on('data',b=>{n+=b.length;if(n>(voice?16*1024*1024:65536))req.destroy(Error('پاسخ هسته بیش از حد مجاز است.'));else parts.push(b)});
   res.on('error',reject);res.on('end',()=>{if(res.statusCode!==200)return reject(Error('هسته مرکزی پاسخ معتبر نداد.'));resolve(voice?Buffer.concat(parts):Buffer.concat(parts).toString('utf8'))});
  });
  const timer=setTimeout(()=>req.destroy(Error('زمان پاسخ هسته مرکزی تمام شد.')),data?250000:6000);req.on('close',()=>clearTimeout(timer));req.on('error',reject);req.end(data||undefined);
 });
}
let busy=false;
async function status(){const x=JSON.parse(await request('/health'));if(!x.chat||!['qwen2.5:7b','qwen2.5:3b'].includes(x.model))throw Error('مدل هادی در هسته آماده نیست.');return {ok:true,model:x.model}}
async function chat(text){if(typeof text!=='string'||!text.trim()||text.length>4000)throw Error('متن پیام نامعتبر است.');if(busy)throw Error('هادی در حال پاسخ دادن است.');busy=true;try{const {model}=await status();const answer=await request('/chat',[{role:'user',content:text.trim()}]);if(!answer.trim()||answer.length>16000)throw Error('پاسخ هسته معتبر نیست.');return {ok:true,model,answer}}finally{busy=false}}
async function speak(text){if(typeof text!=='string'||!text.trim()||text.length>1800)throw Error('متن صوتی نامعتبر است.');const wav=await request('/voice',text,true);if(wav.length<44||wav.toString('ascii',0,4)!=='RIFF'||wav.toString('ascii',8,12)!=='WAVE')throw Error('صدای هادی معتبر نیست.');return {ok:true,wav:wav.toString('base64')}}
module.exports={chat,status,speak};
