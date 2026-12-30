'use strict';
const VERSION='18.6.7',PREFIX='banagar-portal-'+self.registration.scope+'-',CACHE=PREFIX+VERSION;
const FILES={
  "bn-office186.js": "d6841930f99c1a8fb695766e2edc2355427d628afda3286c78ee7942e6b82507",
  "bn-command-center30.js": "f17d27bea66a25450d3f3e76ae60773e6fc8963e688a86cb1325849fdba08ef1",
  "v16.html": "17f7cd1f5b3d75cc569dd8036e518961a0d7a92a109fc355bf5e9770e9413aa5",
  "portal16.js": "7fdf03c08d594cdafea4429ba8ed4f373e62652388e5210e140bcb973da1cac4",
  "manifest.json": "2da11d93d2b90215003628e7a268afe6872861d2944f5bbb837d0fe79553d6ca",
  "icon.svg": "acce5a0a58a289402bbe35c38f8ba512c3fd47d016d31886ba7627e42a9bc7b9",
  "ideas.html": "393df01855c568220c30cb2410ce398d1e3477d27bafe589b464d1f10732ffba",
  "central.js": "a5daf912155196eceef9151d906e1205cd0509d0ea19169c7b808bb0dd9e46d2",
  "bn-org-engine25.js": "307da7c2f5de47363164b7f0f8ef88536df7bfac825aebaa81662747c82e7a4b",
  "bn-org-ui25.js": "b5abaf1b0c751bea5294bac0ca1808eb02312fd5029652b55d023f92d9c94f7b",
  "bn-pdf25.js": "0d29c4871eff0b72f3896825f2673ddf7dfbccf815a7095a5d14f5aa68fab0e5",
  "bn-pdf-worker25.js": "7fc442c268d107d656755252cf38c422a88e825b7f0caaac6a5f58364dff4179",
  "bn-sales-engine26.js": "c82209acd9ec512da93b8dca02f02bd53fc60bf99d8c8d83d2bd75af3f709166",
  "bn-sales-sync26.js": "0cf634c588e7d93a2c59080cf60811f0561a00cb5990eec05a885338eb324466",
  "bn-sales-ui26.js": "c25c2440187510a2d701056594cc76b5da4870c97cc7db9e61ae0b090d0d3807",
  "bn-business185.js": "7a077b8ed0cd7a1280a255bafd946ad5c7ed5a97f61cdc4e9726e43a926a4b3e",
  "index.html": "49234d3991d01bf66039eaf6be228162e87d61eed636b7ac4fd30ce6d0cdf223",
  "bn-grok.js": "87a73dd67c9d1f48b8a365e972819d49e98a8e849269c54d0947a9d704528775",
  "bn-grok-pcm.js": "b6c7f83663a485f6450688f272be3045dd498c8243180dabfcac4f70b6216fa7",
  "bn-cockpit187.js": "0a9f83077597d86ef94011385914da5cc578acd160e5c137d42a97c6a80f427f"
};
const url=p=>new URL(p,self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const entries=await Promise.all(Object.entries(FILES).map(async([name,hash])=>{
  const response=await fetch(url(name),{cache:'no-store',redirect:'error'});
  if(!response.ok)throw Error('Missing '+name);
  const bytes=await response.clone().arrayBuffer();
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  const hex=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
  if(hex!==hash)throw Error('Incomplete release '+name);
  return [url(name),response]
 }));
 const shell=await fetch(url('index.html'),{cache:'no-store'});
 if(!shell.ok)throw Error('Missing shell');
 entries.push([url('index.html'),shell]);
 const cache=await caches.open(CACHE);
 for(const [key,response] of entries)await cache.put(key,response);
 if(!self.registration.active)await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener('message',e=>{
 if(e.data==='portal-version'&&e.ports[0])e.ports[0].postMessage(VERSION);
 if(e.data?.type==='banagar-activate'&&e.data.version===VERSION)e.waitUntil(self.skipWaiting())
});
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope)||u.searchParams.has('safe'))return;
 const path=u.pathname.slice(new URL(self.registration.scope).pathname.length);
 const entry=path===''&&req.mode==='navigate'&&!u.search?'index.html':path;
 if(Object.hasOwn(FILES,entry)){
  event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(url(entry)))||fetch(req)));
  return
 }
 if(!['','index.html','sale-config.json','version.json','icon-192.png','icon-512.png'].includes(path))return;
 event.respondWith((async()=>{
  const key=url(path||'index.html');
  if(path==='index.html'||!path){
   const ota=await caches.open('banagar-ota');
   const local=await ota.match(key);
   const v=local?.headers.get('X-Banagar-Version');
   if(v&&/^\d+\.\d+\.\d+$/.test(v)&&v.localeCompare(VERSION,'en',{numeric:true})>=0)return local
   try{const fresh=await fetch(new Request(key,{cache:'no-store'}));if(fresh.ok)return fresh}catch(e){}
   const installed=await (await caches.open(CACHE)).match(key);
   if(installed)return installed
  }
  const cache=await caches.open('banagar-app-'+self.registration.scope);
  try{
   const r=await fetch(req);
   if(r.ok){try{await cache.put(key,r.clone())}catch{}return r}
   return (await cache.match(key))||r
  }catch{return (await caches.match(key))||Response.error()}
 })())
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{if(l.length){l[0].focus();l[0].postMessage('alarm')}else return clients.openWindow('./')}))});
self.addEventListener('periodicsync',e=>{if(e.tag==='bn-due')e.waitUntil(caches.open('banagar-due').then(c=>c.match('/due.json')).then(r=>r&&r.json()).then(d=>{if(d&&d.n>0)return self.registration.showNotification('بناگر · یادآوری مهم',{body:(d.who?d.who+'، ':'')+d.n+' کار مهم دارید',icon:'icon-192.png',tag:'bn-al',vibrate:[200,100,200]})}))});
