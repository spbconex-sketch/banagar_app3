'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const start=src.indexOf('function voiceChunks('),end=src.indexOf('function toPCM(',start);
assert.ok(start>0&&end>start);
function context(api){
 const clips=[],rates=[],urls=[];
 class Sound{pause(){} play(){rates.push(this.playbackRate);queueMicrotask(()=>this.onended());return Promise.resolve()}}
 const c=vm.createContext({api,token:0,finishPlayback:null,audio:null,err:e=>({ok:false,error:String(e)}),Audio:Sound,Blob,Uint8Array,atob,URL:{createObjectURL:()=>{const u='blob:'+urls.length;urls.push(u);return u},revokeObjectURL:u=>clips.push(u)}});
 vm.runInContext(src.slice(start,end),c);return {c,clips,rates,urls}
}
test('long Persian playback preserves all words, uses bounded requests, and applies the selected speed',async()=>{
 const input=Array.from({length:90},(_,i)=>'پرسش شماره '+i+'؛ پاسخ فارسی هادی.').join(' '),requests=[];
 const {c,rates,clips,urls}=context({voiceSpeak:async(t,r)=>{assert.equal(r,1);requests.push(t);return {ok:true,wav:'AAAA'}}});
 const result=await c.speak(input,.9);assert.equal(result.ok,true);assert.ok(requests.length>2);assert.ok(requests.every(t=>t.length<=420));assert.equal(requests.join(' '),input);assert.ok(rates.every(x=>x===.9));assert.deepEqual(clips,urls)
});
test('stale speech responses and failed synthesis do not start playback',async()=>{
 let resolve;const {c,rates}=context({voiceSpeak:()=>new Promise(r=>resolve=r)});
 const pending=c.speak('سلام',1);c.token++;resolve({ok:true,wav:'AAAA'});assert.equal((await pending).ok,false);assert.equal(rates.length,0);
 const d=context({voiceSpeak:async()=>({ok:false,error:'مدل آماده نیست'})});assert.equal((await d.c.speak('سلام')).ok,false);assert.equal(d.rates.length,0);
});
