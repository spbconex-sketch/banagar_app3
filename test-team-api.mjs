import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {setTimeout as delay} from 'node:timers/promises';

const token='test-team-token-00000000000000000000';
const socket=createServer();
await new Promise(ok=>socket.listen(0,'127.0.0.1',ok));
const port=socket.address().port;
await new Promise(ok=>socket.close(ok));
const hook=`
globalThis.fetch=async (url, opts)=>{
 const body=JSON.parse(opts.body);
 if(url!=='https://api.openai.com/v1/responses'||opts.headers.Authorization!=='Bearer test-server-key'||body.store!==false) throw Error('contract');
 if(body.input==='wrong-key')return new Response('',{status:401});
 if(body.input==='limited')return new Response('',{status:429});
 if(body.input==='forms'&&body.text?.format?.type!=='json_object')throw Error('Missing JSON mode');
 return Response.json({output:[{content:[{type:'output_text',text:body.input==='forms'?JSON.stringify({name:'بازدید',cols:['نام']}):'OK'}]}]});
}`;
const child=spawn(process.execPath,['--import','data:text/javascript,'+encodeURIComponent(hook),new URL('./server.mjs',import.meta.url).pathname],{
 env:{...process.env,OPENAI_API_KEY:'test-server-key',BANAGAR_TEAM_TOKEN:token,OPENAI_MODEL:'test-default',OPENAI_MODELS:'test-selected',HOST:'127.0.0.1',PORT:String(port)},stdio:'ignore'
});
const base='http://127.0.0.1:'+port;
const ask=(body,code=token)=>fetch(base+'/api/assistant',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+code},body:JSON.stringify({sys:'test',user:'ping',...body})});
try{
 let ready=false;
 for(let i=0;i<60&&!ready;i++){try{ready=(await fetch(base+'/version.json')).ok}catch{await delay(50)}}
 assert(ready,'test server did not start');
 assert.equal((await ask({},'wrong')).status,401);
 assert.equal((await ask({model:'not-enabled'})).status,422);
 assert.equal((await ask({model:12})).status,400);
 assert.deepEqual(await (await ask({model:''})).json(),{answer:'OK',model:'test-default'});
 assert.deepEqual(await (await ask({model:'test-selected'})).json(),{answer:'OK',model:'test-selected'});
 assert.equal(JSON.parse((await (await ask({user:'forms',json:true})).json()).answer).name,'بازدید');
 assert.equal((await ask({user:'wrong-key'})).status,424);
 assert.equal((await ask({user:'limited'})).status,429);
 console.log('Team API: authentication, model selection, JSON output, safe error statuses OK (mock OpenAI)');
}finally{child.kill()}
