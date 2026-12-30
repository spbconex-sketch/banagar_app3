'use strict';
const VERSION='18.6.7',PREFIX='banagar-portal-'+self.registration.scope+'-',CACHE=PREFIX+VERSION;
const FILES={
  "bn-office186.js": "d6841930f99c1a8fb695766e2edc2355427d628afda3286c78ee7942e6b82507",
  "index.html": "12bbccdb1560b54e2d7baae1378ebe417d0d4528edefe8912241c690825445ea",
  "manifest.json": "2da11d93d2b90215003628e7a268afe6872861d2944f5bbb837d0fe79553d6ca",
  "icon.svg": "acce5a0a58a289402bbe35c38f8ba512c3fd47d016d31886ba7627e42a9bc7b9",
  "icon-192.png": "8c79458a582483fc9ce5b1f7e3a15a06983b9e3708d3545e143c07cbcba0a3d6",
  "icon-512.png": "1b93db6eceaf2d73bbf9075f9ab6f584fc762e1f3819cc8283968ddbf606fbd4",
  "sale-config.json": "ca3d163bab055381827226140568f3bef7eaac187cebd76878e0b63e9e442356",
  "bn-org-engine25.js": "307da7c2f5de47363164b7f0f8ef88536df7bfac825aebaa81662747c82e7a4b",
  "bn-org-ui25.js": "c51a9c3ae8df7f93da36ef5675e0b6befd73c283c18ee4babf610803a89ff4e5",
  "bn-pdf25.js": "0d29c4871eff0b72f3896825f2673ddf7dfbccf815a7095a5d14f5aa68fab0e5",
  "bn-pdf-worker25.js": "7fc442c268d107d656755252cf38c422a88e825b7f0caaac6a5f58364dff4179",
  "bn-sales-engine26.js": "c82209acd9ec512da93b8dca02f02bd53fc60bf99d8c8d83d2bd75af3f709166",
  "bn-sales-sync26.js": "0cf634c588e7d93a2c59080cf60811f0561a00cb5990eec05a885338eb324466",
  "bn-sales-ui26.js": "c25c2440187510a2d701056594cc76b5da4870c97cc7db9e61ae0b090d0d3807",
  "bn-workflow30.js": "c99ad751a0c6f7898dd5acdccfd15cfe078ec95839646c749d326eb6522e84cd",
  "bn-shell30.js": "9159280536268b0d98c5e632bc590cd8397c0251f316d5a0452d18e5f91aaf8c",
  "bn-vip31.js": "afd9e4695c06a0820317986d408f0b7fb7913fdc4c53464e7def32e430c8c922",
  "bn-vip31-noir-0.webp": "9b1655afe3ddd8c990dcef8d317fcb96b7da42d421ce58bdc6617eab58440664",
  "bn-vip31-noir-1.webp": "1e2f278bf51f892dac75b1e3d3acdb238dfcd716b4efea04a9d201ccc5559f99",
  "bn-vip31-noir-2.webp": "f54999f2866c43c37e0f6b6a405fd04db625c11cc710f8daa5de4dd3d7587b74",
  "bn-vip31-noir-3.webp": "fe44216960afbc9969350d20e64d836d8aac0630aabdc593b9521a75ed9f3a73",
  "bn-vip31-noir-4.webp": "a28a129846afcc44acc7afb22adf751cecf4431981e12427242fd5b3b9e14218",
  "bn-vip31-noir-5.webp": "6b8debb08dbeb2bba40170afd7e35e11ae0b4e57191d76cb84bddc9ba24e4678",
  "bn-vip31-studio-0.webp": "9146cfe5a086c46df880cb496194d460cb475c13495ee5b7b88cf8c0afe79c28",
  "bn-vip31-studio-1.webp": "e446347fcc3a97671b324c6cea360de62e91d19da0109621c9d1c80cf67f499a",
  "bn-vip31-studio-2.webp": "071a800416c164dcf231f16743ab124442f9f6b301f93d05883c7a88e6e227c1",
  "bn-vip31-studio-3.webp": "ca69e649b11316ee487e640855fcbcef21f3a15bffea8af93e73b7e73328fbcc",
  "bn-vip31-studio-4.webp": "542fbc4d411eb302434b57130848bb500492dd9b4a5ab889ea91fa2b44948e68",
  "bn-vip31-studio-5.webp": "964c6ee4654b9c3f5fc3d1facf9f330b86780c258e951c5d1a0fe0d712ea8349",
  "bn-home32.js": "a35b1e38ee1f7b58450885ab4afab3e1ca851572145cdcf1fee415f0d32f867a",
  "bn-proposal32.js": "1ae5b17453ff611a90dd76bc75fc968f96ed2e69d922717469aa49ab5366d63b",
  "bn-menu33.js": "df6f26b4b4dd3ad730d631764024a763988a21ba8a8cbf29f9e59d019e2b437f",
  "bn-backup17.js": "c157d310f34b85183915d2104ac218b4b107d823cc2ce558ea434327630b1944",
  "bn-command-center30.js": "f17d27bea66a25450d3f3e76ae60773e6fc8963e688a86cb1325849fdba08ef1",
  "bn-business185.js": "7a077b8ed0cd7a1280a255bafd946ad5c7ed5a97f61cdc4e9726e43a926a4b3e",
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
 const entry=path===''&&req.mode==='navigate'?'index.html':path;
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
