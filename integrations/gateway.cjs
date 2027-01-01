'use strict';
// Loopback-only authenticated browser bridge. LAN sharing uses the existing pinned-TLS gateway.
const http=require('node:http'),crypto=require('node:crypto'),fs=require('node:fs/promises'),path=require('node:path');
const services=require('../desktop/business-services.cjs'),lan=require('../desktop/lan.cjs');
const origins=new Set(['https://spbconex-sketch.github.io','https://app.banagar.invalid']);
function keyMatch(a,b){if(typeof a!=='string'||typeof b!=='string'||b.length<32)return false;const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&crypto.timingSafeEqual(x,y)}
function createGateway(load=services.settings,{gateway=new lan.Gateway(),library=new lan.Library(),interfaces=lan.interfaces,rootPath=c=>c.libraryRoot||path.resolve(path.dirname(services.configPath()),'..')}={}){
 let upload=null,pairBusy=false,monitor=null,monitorBusy=false,libraryRoot=null;
 async function privateRoot(c){
  const root=rootPath(c);if(typeof root!=='string'||!path.isAbsolute(root)||root.startsWith('\\\\'))throw Error('private root');
  const resolved=path.resolve(root);if(libraryRoot&&libraryRoot!==resolved)throw Error('restart after root change');
  if(c.libraryRoot){const stat=await fs.stat(resolved);if(!stat.isDirectory())throw Error('configured root missing')}
  else await fs.mkdir(resolved,{recursive:true});
  libraryRoot=resolved;return resolved;
 }
 async function tickMonitor(){
  const m=monitor;if(!m||monitorBusy)return;monitorBusy=true;
  try{const dir=await lan.ensure(await privateRoot(await load())),items=await lan.list(dir);if(monitor===m){m.libraryCount=items.length;m.lastScan=new Date().toISOString();m.scanOk=true}}
  catch{if(monitor===m){m.scanOk=false;m.lastScan=new Date().toISOString();m.libraryCount=null}}finally{monitorBusy=false}
 }
 const monitorState=()=>monitor?{ok:true,active:true,libraryCount:monitor.libraryCount??null,lastScan:monitor.lastScan||null,scanOk:!!monitor.scanOk,lastSnapshot:monitor.snapshots.at(-1)||null,snapshotCount:monitor.snapshots.length}:{ok:true,active:false};
 const monitorTimer=setInterval(()=>void tickMonitor(),60000);monitorTimer.unref();
 async function expire(){if(upload&&Date.now()-upload.at>120000&&!library.pending?.busy){await library.cancel();upload=null}}
 const timer=setInterval(()=>void expire().catch(()=>{}),30000);timer.unref();
 async function pair(c,q){
  services.requireWorkspace(c,q.workspace);if(q.workspace!=='main')throw Error('scope');
  const body=q.body||{};if(pairBusy)throw Error('busy');pairBusy=true;
  try{
   await expire();
   if(q.op==='monitor-start'){if(!monitor){await privateRoot(c);monitor={snapshots:[]}}await tickMonitor();return monitorState()}
   if(q.op==='monitor-stop'){monitor=null;return monitorState()}
   if(q.op==='monitor-status')return monitorState();
   if(q.op==='monitor-snapshot'){
    if(!monitor)throw Error('monitor not enabled');const counts=body.counts;
    const keys=['tasks','projects','sales','contacts','contracts'];
    if(!counts||typeof counts!=='object'||Array.isArray(counts)||Object.keys(counts).some(k=>!keys.includes(k)||!Number.isSafeInteger(counts[k])||counts[k]<0||counts[k]>10000000))throw Error('invalid aggregate');
    if(Object.keys(counts).length){const previous=monitor.snapshots.at(-1);if(!previous||JSON.stringify(previous.counts)!==JSON.stringify(counts)||Date.now()-previous.at>=60000){monitor.snapshots.push({at:Date.now(),counts:{...counts}});monitor.snapshots=monitor.snapshots.slice(-60)}}
    return monitorState();
   }
   if(q.op==='interfaces')return {ok:true,items:interfaces()};
   if(q.op==='start'){
    if(typeof body.host!=='string'||typeof body.chat!=='boolean'||!interfaces().includes(body.host))throw Error('private LAN');
    const root=await privateRoot(c);
    const allow=body.chat;
    const r=await gateway.start(root,body.host,0,allow?async text=>services.jarvisChat(await load(),text):null,allow?async(w,op,b)=>{
     if(w!=='main'||!['status','chat'].includes(op))throw Error('read-only Jarvis');
     const settings=await load();services.requireWorkspace(settings,w);
     if(op==='chat')return services.jarvisChat(settings,b.text,b.model||'auto',b.live===true,b.live===true?(b.history??[]):[]);
     let jarvis;try{jarvis=await services.jarvisStatus(settings)}catch{jarvis={ok:false}}
     return {ok:true,workspace:w,jarvis,crm:{ok:false}};
    }:null);
    // Never return the bearer capability (long code) to the browser. PIN and TLS fingerprint only.
    const {address,shortCode,fingerprint,expiresAt}=r;return {ok:true,address,shortCode,fingerprint,expiresAt};
   }
   if(q.op==='code'){const {address,shortCode,fingerprint,expiresAt}=gateway.makePairCode();return {ok:true,address,shortCode,fingerprint,expiresAt}}
   if(q.op==='stop'){if(upload){await library.cancel();upload=null}gateway.stop();return {ok:true,active:false}}
   // Explicitly selected originals only; no directory traversal or access by filename.
   if(q.op==='begin'){
     if(upload||!body.meta||body.meta.size>100*1024*1024)throw Error('invalid upload');
     const root=await privateRoot(c);await library.begin(root,body.meta);
     upload={id:crypto.randomBytes(24).toString('hex'),at:Date.now()};return {ok:true,upload:upload.id};
   }
   if(!upload||!keyMatch(String(body.upload||''),upload.id))throw Error('upload scope');
   upload.at=Date.now();
   if(q.op==='chunk')return library.chunk(body.data);
   if(q.op==='commit'){try{return await library.commit()}finally{upload=null}}
   if(q.op==='cancel'){await library.cancel();upload=null;return {ok:true}}
   throw Error('operation');
  }finally{pairBusy=false}
 }
 const server=http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Vary','Origin');
  const origin=req.headers.origin;if(origin&&!origins.has(origin)){res.writeHead(403).end();return}
  if(origin){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');res.setHeader('Access-Control-Allow-Private-Network','true')}
  if(!['/v1/business','/v1/pairing'].includes(req.url)){res.writeHead(404).end();return}
  if(req.method==='OPTIONS'){res.writeHead(204).end();return}
  const out=(status,obj)=>{const b=JSON.stringify(obj);res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Content-Length':Buffer.byteLength(b)}).end(b)};
  try{
   const c=await load();if(!keyMatch(String(req.headers.authorization||''),'Bearer '+String(c.gatewayKey||''))||String(c.gatewayKey||'').length<32){out(401,{ok:false,error:'اتصال غیرمجاز'});return}
   if(req.method!=='POST'||req.headers['content-type']!=='application/json'){out(405,{ok:false});return}
   const max=req.url==='/v1/pairing'?360000:24000;let n=0,buf=[];for await(const b of req){n+=b.length;if(n>max){req.destroy();return}buf.push(b)}
   const q=JSON.parse(Buffer.concat(buf).toString('utf8'));const result=req.url==='/v1/pairing'?await pair(c,q):await services.business(c,q.workspace,q.op,q.body||{});out(200,result);
  }catch{if(!res.headersSent)out(400,{ok:false,error:'سرویس، مجوز یا فضای کاری آماده نیست.'})}
 });
 server.on('close',()=>{clearInterval(timer);clearInterval(monitorTimer);monitor=null;gateway.stop();void library.cancel().catch(()=>{})});
 server.requestTimeout=25000;server.headersTimeout=10000;server.maxConnections=8;return server;
}
if(require.main===module)createGateway().listen(17828,'127.0.0.1',()=>console.log('BANAGAR private bridge at 127.0.0.1:17828'));
module.exports={createGateway};
