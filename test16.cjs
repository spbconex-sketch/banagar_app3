const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const scope='https://example.test/banagar_app3/',events={},data=new Map();
let activated=0,broken=true;
const storage={keys:async()=>[...data.keys()],delete:async k=>data.delete(k),open:async k=>{
 if(!data.has(k))data.set(k,new Map());
 return {put:async(p,r)=>data.get(k).set(p,r),match:async p=>data.get(k).get(p)?.clone()}
}};
const self={registration:{scope},clients:{claim(){}},addEventListener:(k,fn)=>events[k]=fn,skipWaiting:()=>activated++};
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{self,URL,crypto,caches:storage,fetch:async r=>{
 const path=(r.url||r).slice(scope.length);
 return new Response(path==='index.html'?'existing':broken&&path==='portal16.js'?'bad':fs.readFileSync(path))
}});
const run=k=>new Promise((resolve,reject)=>events[k]({waitUntil:p=>p.then(resolve,reject)}));
const page=p=>new Promise((resolve,reject)=>events.fetch({request:{method:'GET',url:scope+p,mode:'navigate'},respondWith:q=>q.then(resolve,reject)})).then(r=>r.text());
(async()=>{
 await assert.rejects(run('install'),/Incomplete release/);
 assert.equal(activated,0);assert.equal(data.size,0);broken=false;
 await run('install');await run('activate');assert.equal(activated,1);
 assert.match(await page(''),/بناگر/);assert.match(await page('v16.html'),/بناگر/);
 assert.equal(await page('index.html'),'existing');
 const ota=await storage.open('banagar-ota');await ota.put(scope+'index.html',new Response('local'));
 assert.equal(await page('index.html'),'local');assert.match(await page('ideas.html'),/ایده/);
 console.log('passed: rejected damaged package, install, root, direct entry, OTA, ideas')
})()
