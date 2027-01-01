const assert=require('node:assert/strict'),g=require('../bn-grok.js');
assert.equal(g.URL,'wss://api.x.ai/v1/realtime?agent_id=agent_JeoUmNm06WdfEpJB');
assert.equal(g.GENERAL,'wss://api.grok.com/v1/realtime?model=grok-voice-latest');
const fake='xai-realtime-client-secret-test-value-0123456789';
assert.equal(g.protocol(fake),'xai-client-secret.'+fake);
for(const t of ['xai-...quaK','xai-secret-permanent-123456789','xai-realtime-client-secret-','bad\nvalue']){assert.equal(g.tokenOK(t),false);assert.throws(()=>g.protocol(t))}
let a=g.pcm(Float32Array.from([-1,-.5,0,.5,1]),24000),dv=new DataView(a.buffer);
assert.deepEqual(Array.from({length:5},(_,i)=>dv.getInt16(i*2,true)),[-32768,-16384,0,16384,32767]);
assert.equal(g.pcm(new Float32Array(48000),48000).length,48000);
assert.equal(g.moduleProposal('{"module":"projects"}'),'projects');assert.equal(g.moduleProposal('{"module":"__proto__"}'),null);assert.equal(g.moduleProposal('{"module":"delete"}'),null);
assert.equal(g.configuration().audio.input.format.rate,24000);assert.equal(g.configuration().turn_detection,null);assert.equal(g.configuration().tools.length,1);assert.deepEqual(Object.keys(g.transportConfiguration()).sort(),['audio','turn_detection']);
console.log('PASS Grok credential guard, endpoint, PCM16 conversion, session config and safe module proposals');
// Exercise the controller against a mock DOM/WebSocket; no provider call or real credential.
class Element {
 constructor(tag){this.tagName=tag;this.children=[];this.style={};this.value='';this.checked=false;this.disabled=false;this.textContent=''}
 append(...e){this.children.push(...e)} prepend(e){this.children.unshift(e)} replaceChildren(...e){this.children=e} setAttribute(){}
}
global.document={createElement:t=>new Element(t),addEventListener(){}};
global.window={addEventListener(){}};
class FakeSocket{
 constructor(url,protocols){this.url=url;this.protocols=protocols;this.readyState=0;this.messages=[];FakeSocket.last=this}
 send(s){this.messages.push(JSON.parse(s))}
 open(){this.readyState=1;this.onopen()}
 receive(o){this.onmessage({data:JSON.stringify(o)})}
 close(){this.readyState=3}
}
global.WebSocket=FakeSocket;
assert.equal(g.commands.length,6);
assert.ok(g.commands.every(x=>x.prompt.length>10));
const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
assert.equal(g.readPreference('manager-main',storage),false);
assert.equal(g.writePreference('manager-main',true,storage),true);
assert.equal(g.readPreference('manager-main',storage),true);
assert.equal(g.readPreference('manager-other',storage),false);
assert.equal(g.writePreference('',true,storage),false);
assert.equal(g.writePreference('manager-main',false,storage),true);
assert.deepEqual([...mem],[]);

(async()=>{
 let p=new Element('main'),who={},permit=true,opened=null,stops=0,scope='manager-main',changes=0;
 global.localStorage=storage;
 const ctrl=g.mount(p,{allowed:()=>permit,identity:()=>who,profileScope:()=>scope,onPreference:()=>changes++,canOpen:m=>m==='projects',open:m=>opened=m,stopLocal:()=>stops++});
 const all=el=>[el,...el.children.flatMap(all)],get=txt=>all(p).find(x=>x.textContent===txt);
 let card=p.children[0],consent=all(card).find(x=>x.type==='checkbox'),key=all(card).find(x=>x.type==='password');
 const connect=get('اتصال به گراک'),test=get('آزمون پاسخ فارسی'),reg=get('ثبت گراک به‌عنوان دستیار اصلی'),unreg=get('بازگشت به هادی به‌عنوان دستیار اصلی'),quick=get('اتصال و آزمون خودکار فارسی');
 assert.ok(get('باز کردن حساب و ساخت API Key'));assert.ok(get('دریافت ابزار سریع ویندوز'));assert.equal(reg.disabled,true);get('پیش‌فاکتور').onclick();assert.match(all(card).find(x=>x.tagName==='textarea').value,/پیش‌فاکتور/);assert.equal(FakeSocket.last,undefined);
 assert.equal(connect.disabled,true);consent.checked=true;consent.onchange();assert.equal(connect.disabled,false);
 key.value='xai-...quaK';await connect.onclick();assert.equal(FakeSocket.last,undefined);
 key.value=fake;await connect.onclick();let ws=FakeSocket.last;assert.equal(key.value,'');assert.equal(test.disabled,true);ws.open();assert.equal(ws.messages[0].type,'session.update');assert.deepEqual(ws.messages[0].session,g.transportConfiguration());assert.equal(test.disabled,true);
 ws.receive({type:'session.updated',session:{agent_id:g.AGENT}});assert.equal(test.disabled,false);await test.onclick();
 assert.deepEqual(ws.messages.slice(-2).map(x=>x.type),['conversation.item.create','response.create']);
 assert.equal(test.disabled,true);ws.receive({type:'response.output_audio_transcript.delta',delta:'آماده‌ام'});ws.receive({type:'response.done',response:{status:'completed'}});assert.ok(get('آماده‌ام'));assert.equal(test.disabled,false);assert.equal(reg.disabled,false);reg.onclick();assert.equal(ctrl.preferred(),true);assert.equal(changes,1);assert.equal([...mem.values()][0],'1');scope='manager-other';ctrl.refresh();assert.equal(ctrl.preferred(),false);scope='manager-main';ctrl.refresh();assert.equal(ctrl.preferred(),true);unreg.onclick();assert.equal(ctrl.preferred(),false);assert.equal(changes,2);
 ws.receive({type:'response.function_call_arguments.done',name:'suggest_module',arguments:'{"module":"projects"}',call_id:'1'});
 assert.equal(ws.messages.at(-1).item.output,'{"status":"proposal_only"}');assert.equal(opened,null);
 get('باز کردن پروژه‌ها').onclick();assert.equal(opened,'projects');assert.equal(ws.readyState,3);assert.equal(ctrl.active(),false);
 consent.checked=true;consent.onchange();key.value=fake;await connect.onclick();ws=FakeSocket.last;ws.open();ws.receive({type:'session.updated',session:{agent_id:g.AGENT}});permit=false;ws.receive({type:'response.done'});assert.equal(ctrl.active(),false);assert.equal(ws.readyState,3);
 permit=true;consent.checked=true;consent.onchange();key.value=fake;await connect.onclick();ws=FakeSocket.last;ws.open();ws.receive({type:'session.updated'});assert.equal(ctrl.active(),true);assert.equal(test.disabled,false);assert.equal(get('ارسال پیام').disabled,true);assert.equal(get('🎙 شروع گفتار').disabled,true);assert.equal(reg.disabled,true);await test.onclick();ws.receive({type:'response.output_audio_transcript.delta',delta:'من دستیار بناگر هستم'});ws.receive({type:'response.done',response:{status:'completed'}});assert.equal(reg.disabled,true);assert.equal(get('ارسال پیام').disabled,true);get('نقش دستیار اختصاصی را تأیید می‌کنم').onclick();assert.equal(reg.disabled,false);assert.equal(get('ارسال پیام').disabled,false);ctrl.reset();
 consent.checked=true;consent.onchange();key.value=fake;await connect.onclick();ws=FakeSocket.last;ws.open();ws.receive({type:'session.created',session:{agent_id:'agent_wrong'}});assert.equal(ctrl.active(),false);assert.equal(ws.messages.length,1);
 const mode=all(card).find(x=>x.tagName==='select');mode.value='general';consent.checked=true;consent.onchange();key.value=fake;await quick.onclick();ws=FakeSocket.last;assert.equal(ws.url,g.GENERAL);ws.open();ws.receive({type:'session.updated'});assert.equal(test.disabled,true);assert.equal(ws.messages.at(-1).type,'response.create');ws.receive({type:'response.output_audio_transcript.delta',delta:'آماده‌ام'});ws.receive({type:'response.done',response:{status:'completed'}});consent.checked=false;consent.onchange();assert.equal(ctrl.active(),false);assert.equal(ws.readyState,3);
 console.log('PASS mocked session handshake, no premature connected state, Persian test, confirmed route proposal and scope revocation')
})().catch(e=>{console.error(e);process.exitCode=1});

// Full owner-entered API key is exchanged only with the pinned HTTPS provider.
(async()=>{
 const raw='xai-test-full-key-fixture-0123456789';assert.ok(g.keyOK(raw));assert.ok(!g.keyOK(fake));assert.ok(!g.keyOK('xai-...quaK'));
 const sig=new AbortController().signal;
 const t=await g.mintKey(raw,sig,async(url,o)=>{assert.equal(url,'https://api.grok.com/v1/realtime/client_secrets');assert.equal(o.method,'POST');assert.equal(o.headers.Authorization,'Bearer '+raw);assert.equal(o.cache,'no-store');assert.equal(o.redirect,'error');assert.equal(o.credentials,'omit');assert.equal(o.signal,sig);assert.deepEqual(JSON.parse(o.body),{expires_after:{seconds:300}});return {ok:true,json:async()=>({value:fake})}});assert.equal(t,fake);
 for(const n of [401,402,403,429])await assert.rejects(g.mintKey(raw,sig,async()=>({ok:false,status:n})),e=>e.mintStatus===n);
 await assert.rejects(g.mintKey(raw,sig,async()=>({ok:true,json:async()=>({value:raw})})),/invalid temporary/);
 console.log('PASS full key exchange fixed HTTPS only, ephemeral-only validation, status handling');
})().catch(e=>{console.error(e);process.exitCode=1});
