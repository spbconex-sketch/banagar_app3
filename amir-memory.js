/* Banagar Amir memory v1 — additive, local-only, opt-in. No cloud traffic. */
const DB='banagar.amir.memory.v1', STORE='memories', META='settings';
const open=()=>new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains(STORE)){const s=d.createObjectStore(STORE,{keyPath:'id'});s.createIndex('createdAt','createdAt')}if(!d.objectStoreNames.contains(META))d.createObjectStore(META)};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
const tx=async(store,mode,fn)=>{const d=await open();try{return await new Promise((resolve,reject)=>{const t=d.transaction(store,mode),q=fn(t.objectStore(store));q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);t.onabort=()=>reject(t.error)})}finally{d.close()}};
const getSetting=async key=>(await tx(META,'readonly',s=>s.get(key)))??null;
const setSetting=(key,value)=>tx(META,'readwrite',s=>s.put(value,key));
const allowed=new Set(['preference','project-context','terminology','workflow']);
export async function consent(){return (await getSetting('consent'))===true}
export async function setConsent(value){return setSetting('consent',value===true)}
export async function saveMemory({text,type='preference',source='user-approved'}){
 if(!await consent())throw Error('Memory consent required');
 if(typeof text!=='string'||!text.trim()||text.length>2000||!allowed.has(type))throw Error('Invalid memory');
 if(/password|رمز عبور|api[_ -]?key|token|توکن|private key/i.test(text))throw Error('Credentials must not be stored in Amir memory');
 const item={id:crypto.randomUUID(),text:text.trim(),type,source,createdAt:new Date().toISOString(),schema:1};
 await tx(STORE,'readwrite',s=>s.put(item));return item.id
}
export async function listMemories(){return (await tx(STORE,'readonly',s=>s.getAll())).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))}
export async function deleteMemory(id){return tx(STORE,'readwrite',s=>s.delete(id))}
export async function clearAmirMemory(){await tx(STORE,'readwrite',s=>s.clear());await setConsent(false)}
export async function exportMemories(){return JSON.stringify({schema:1,exportedAt:new Date().toISOString(),memories:await listMemories()},null,2)}
export async function cloudSyncStatus(){return {enabled:false,configured:false,reason:'Encrypted sync is not implemented. No data leaves this device.'}}
