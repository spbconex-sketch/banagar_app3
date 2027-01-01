'use strict';
const VERSION='18.6.22',PREFIX='banagar-portal-'+self.registration.scope+'-',CACHE=PREFIX+VERSION;
const FILES={"Banagar-Grok-Token.ps1":"091f7e6ccdd65bcf58913d5db543e103745f7f40ce42bd424d3c6e451cbfa688","HADI-VOICE-NOTICES.txt":"ec65f840e1e7846a5f10fd5f32ed9c0a0fa0a61acd79104727588708fbfd8fc8","amir-bridge.html":"9acfe329c5d0313751e46f5907ecf0b4eb141ec199a36a6fe8486e1d288d68bb","amir-bridge.js":"facbecd24aa0f58ac743602520c5727572cc3eaa5c4d789958e21ed24eeb8200","amir-check.html":"6c1db880f56048daa2bb55bba844d1cbc751e38df02a6accd6e2ce547916dde1","amir-memory.js":"8c9045bedb3797f35c6acbdb6319da1ee9b11d7dcb5c0fad51ca327153a894bf","amir-model-import.html":"83c922d9ad71248236dd268d02a4143108c1d498ad51f9d4f0bcf028c531a3ff","banagar-migration.js":"954f769ba8281397fe8b979fca6e5c092fd479ab51c2b6eb4926beec7c35ef49","bn-backup17.js":"c157d310f34b85183915d2104ac218b4b107d823cc2ce558ea434327630b1944","bn-business185.js":"1c8469cb35fb1dd3d15520f4a0197678057b8f4e29827f5a0a86507130ae7a58","bn-command-center30.js":"f17d27bea66a25450d3f3e76ae60773e6fc8963e688a86cb1325849fdba08ef1","bn-grok-pcm.js":"b6c7f83663a485f6450688f272be3045dd498c8243180dabfcac4f70b6216fa7","bn-grok.js":"8f7761904fb987082db334b4fe24ea06ed8919b73f338da37c4069c52d4e220c","bn-hadi-local.js":"65114e71e48a795a5db9723396804a34485f5effbd2711b5b654acd3f94466d4","bn-hadi-ort-module.js":"745eb7c0ce6f18a6aa521971b2877babc7ffb27eecb58ab3bc6e5ef4692672e8","bn-hadi-ort.js":"e66568724f8848e57cc2a56e4bea3a5b86ce3ff81b2da11eac8ed7ab02b27bd4","bn-hadi-worker.js":"c35a327cdb720bdeac87b388889f6f077fe9142ff221d6048f89830479bb6232","bn-home32.js":"a35b1e38ee1f7b58450885ab4afab3e1ca851572145cdcf1fee415f0d32f867a","bn-menu33.js":"5a24513a67884509362b4b9a76f569ab60511d19fa7ae899c7f0a14428df4cc0","bn-office186.js":"328ab24396fc0b542b66cc94e5b6dda6adbd7503b0c998fe19c3a4ed2cfea20a","bn-org-engine25.js":"307da7c2f5de47363164b7f0f8ef88536df7bfac825aebaa81662747c82e7a4b","bn-org-ui25.js":"ffb4346618f1460e5976c49d9362d1791a507501aee9340391fcc1b912210181","bn-pdf-worker25.js":"7fc442c268d107d656755252cf38c422a88e825b7f0caaac6a5f58364dff4179","bn-pdf25.js":"0d29c4871eff0b72f3896825f2673ddf7dfbccf815a7095a5d14f5aa68fab0e5","bn-proposal32.js":"1ae5b17453ff611a90dd76bc75fc968f96ed2e69d922717469aa49ab5366d63b","bn-sales-engine26.js":"c82209acd9ec512da93b8dca02f02bd53fc60bf99d8c8d83d2bd75af3f709166","bn-sales-sync26.js":"0cf634c588e7d93a2c59080cf60811f0561a00cb5990eec05a885338eb324466","bn-sales-ui26.js":"c25c2440187510a2d701056594cc76b5da4870c97cc7db9e61ae0b090d0d3807","bn-shell30.js":"b8dfa523dfe92242b5001644b9f00ccb673c8b036931bdfd11bb38ea02cfa33b","bn-vip31-noir-0.webp":"9b1655afe3ddd8c990dcef8d317fcb96b7da42d421ce58bdc6617eab58440664","bn-vip31-noir-1.webp":"1e2f278bf51f892dac75b1e3d3acdb238dfcd716b4efea04a9d201ccc5559f99","bn-vip31-noir-2.webp":"f54999f2866c43c37e0f6b6a405fd04db625c11cc710f8daa5de4dd3d7587b74","bn-vip31-noir-3.webp":"fe44216960afbc9969350d20e64d836d8aac0630aabdc593b9521a75ed9f3a73","bn-vip31-noir-4.webp":"a28a129846afcc44acc7afb22adf751cecf4431981e12427242fd5b3b9e14218","bn-vip31-noir-5.webp":"6b8debb08dbeb2bba40170afd7e35e11ae0b4e57191d76cb84bddc9ba24e4678","bn-vip31-studio-0.webp":"9146cfe5a086c46df880cb496194d460cb475c13495ee5b7b88cf8c0afe79c28","bn-vip31-studio-1.webp":"e446347fcc3a97671b324c6cea360de62e91d19da0109621c9d1c80cf67f499a","bn-vip31-studio-2.webp":"071a800416c164dcf231f16743ab124442f9f6b301f93d05883c7a88e6e227c1","bn-vip31-studio-3.webp":"ca69e649b11316ee487e640855fcbcef21f3a15bffea8af93e73b7e73328fbcc","bn-vip31-studio-4.webp":"542fbc4d411eb302434b57130848bb500492dd9b4a5ab889ea91fa2b44948e68","bn-vip31-studio-5.webp":"964c6ee4654b9c3f5fc3d1facf9f330b86780c258e951c5d1a0fe0d712ea8349","bn-vip31.js":"afd9e4695c06a0820317986d408f0b7fb7913fdc4c53464e7def32e430c8c922","bn-workflow30.js":"c99ad751a0c6f7898dd5acdccfd15cfe078ec95839646c749d326eb6522e84cd","central.js":"a5daf912155196eceef9151d906e1205cd0509d0ea19169c7b808bb0dd9e46d2","file-approval.html":"7295ecbc9b1df670a6c43c480d579f0967cbb57e51c17ec61385eef0ff1a928a","icon-192.png":"8c79458a582483fc9ce5b1f7e3a15a06983b9e3708d3545e143c07cbcba0a3d6","icon-512.png":"1b93db6eceaf2d73bbf9075f9ab6f584fc762e1f3819cc8283968ddbf606fbd4","icon.svg":"acce5a0a58a289402bbe35c38f8ba512c3fd47d016d31886ba7627e42a9bc7b9","ideas.html":"393df01855c568220c30cb2410ce398d1e3477d27bafe589b464d1f10732ffba","index.html":"8189c959648636f476178ff34ee990365101d42326c256ca7cda2b95e445d343","install.html":"252e713afa30258474afe885919505d3bd50d9b46291ea1b6190a2543f2e59ef","local-assistant.html":"1cd993dbf0ef0028fde3473c8100870c7dcab86b1d06ec50f8637f170d61cc66","local-tts.js":"baf909d83d8618375ae06600247023932f48dc6e52a867e424990f968a5fc5cb","local-voice-test.html":"b3c01ac6cac4e9f71bc7c03fa5853406ca87240e790b8679285eb7aa4b39b53b","manifest.json":"2da11d93d2b90215003628e7a268afe6872861d2944f5bbb837d0fe79553d6ca","portal16.js":"7fdf03c08d594cdafea4429ba8ed4f373e62652388e5210e140bcb973da1cac4","preview-16-1-1.html":"36699849bb8391b689d5fb0f1b9c7cdc4b4946f07a39a3439b90ceef3c6110f6","sale-config.json":"ca3d163bab055381827226140568f3bef7eaac187cebd76878e0b63e9e442356","v16.html":"17f7cd1f5b3d75cc569dd8036e518961a0d7a92a109fc355bf5e9770e9413aa5","voice-duplex.html":"d10f631c416cbae0996d2340be30353cc0c144ee9456c19595acb3b934374e2d","voice-lite.html":"f050e08171ca3237aa8bed430034c83c9c5e7893e25824e6c0da7406deffcd89","voice-local-import-7.html":"21c12e700e4eb1fdf4f94be3229c32b419458d645816ac16e5bad368e6c3f4ed","voice-neural.html":"083d84b1781c48611a5342bb64c6a4323b0959d6bc27257378b5eca619608548","bn-cockpit18613.js":"b1a5d988300d06f2efae9e52e23520c60cd2c4f7c1bc8ddee7418f76efa78966","bn-motion14-hadi-still.webp":"87b2a30ca53da0a0245e47c91463f537d4b56559ae4bcbc15b84ed8a2699cdc2","bn-motion14-icons.webp":"0c79fb29d03756ab86f64e60022561b1f9c12087573fa26103679471f1e786db","bn-motion14-scene.webp":"0b1212366798f2cd57209ed1f048d422c3917c5574bc69b69f4194ce7af130ed","bn-motion15-hadi.gif":"00ae248f0424cb04f8de28be372850637aae2c2ebe688139e01d83b84e944bfe","bn-motion15-building.gif":"25256e52298b6ae4534a343f38083cd47972e084f547b4b978f0353e03b2ac02","bn-motion15-building.webp":"c874116e468e18de6e1ffa043b33211f8e9eb96217c3f6c1b4a4fbceb9932ac4","bn-studio20.webp":"03fd877be9a17a4c99f496535a01ec023883a5a5a35b3b40dd52668660b23936","bn-business-os22.js":"01f8f355990d00869f05ff9a502e1cd0dfec30c1542209bad1fb35fac121ac99"};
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
