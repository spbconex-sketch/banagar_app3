import {speech} from './speech.mjs';
import {EventEmitter} from 'node:events';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
class Fake extends EventEmitter{
 constructor(){super();queueMicrotask(()=>this.emit('open'))}
 send(data){
  assert.equal(JSON.parse(data).response.audio.output.voice,'cedar');
  this.emit('message',JSON.stringify({type:'response.output_audio.delta',delta:'AAAAAA=='}));
  this.emit('message',JSON.stringify({type:'response.done',response:{status:'completed'}}))
 }
 close(){}
}
const wav=await speech('سلام','cedar','mock',Fake);
assert.equal(wav.toString('ascii',0,4),'RIFF');assert.equal(wav.readUInt32LE(24),24000);assert.equal(wav.length,48);
const html=fs.readFileSync('index.html','utf8'),nodes={},context={D:{b:[]},U:{role:'admin',u:'test'},APP_VERSION:'15.1.0',esc:String,sv(){},toast(){},$:id=>nodes[id]??={},vNew:(x,y)=>x>y,AbortSignal,fetch:async()=>({ok:true,json:async()=>({version:'15.2.0'})})};
vm.runInNewContext(html.slice(html.indexOf('function core151()'),html.indexOf('function aicR(f)')),context);
context.$('idea151').value='آزمایش';context.save151();assert.equal(context.D.b.length,1);context.toggle151(0);assert(context.D.b[0].closed);await context.check151({});assert.equal(nodes.install151.hidden,false);context.U.role='user';await context.check151({});assert(nodes.install151.hidden);console.log('voice, ideas, update checks OK')
