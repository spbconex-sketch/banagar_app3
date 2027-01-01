'use strict';
// Local HTTPS, ephemeral certificate + 256-bit bearer capability. Only explicit library files.
const fs=require('node:fs/promises'),fss=require('node:fs'),path=require('node:path'),os=require('node:os'),https=require('node:https'),c=require('node:crypto'),{pipeline}=require('node:stream/promises');
const core=require('./core.cjs');
const HEX=/^[a-f0-9]{64}$/,TYPE={'application/pdf':'.pdf','image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','application/vnd.banagar.catalog+json':'.bnsales','application/vnd.banagar.dwg':'.dwg','application/vnd.banagar.dxf':'.dxf'};
function privateIP(ip){if(typeof ip!=='string'||!/^([0-9]{1,3}\.){3}[0-9]{1,3}$/.test(ip))return false;const a=ip.split('.').map(Number);return a.every((n,i)=>n<=255&&String(n)===ip.split('.')[i])&&(a[0]===10||a[0]===192&&a[1]===168||a[0]===172&&a[1]>=16&&a[1]<=31)}
function interfaces(){let nets;try{nets=os.networkInterfaces()}catch{return []}return Object.values(nets).flat().filter(x=>!x.internal&&x.family==='IPv4'&&privateIP(x.address)).map(x=>x.address).filter((x,i,a)=>a.indexOf(x)===i)}
// DER-encode a standard v3 self-signed X.509 certificate using Node's standard RSA/SHA256 primitives.
// This certificate is never added to a trust store: Android verifies the out-of-band SHA256 pin.
function der(tag,...items){const b=Buffer.concat(items),n=b.length;if(n<128)return Buffer.concat([Buffer.from([tag,n]),b]);let s=n.toString(16);if(s.length%2)s='0'+s;const l=Buffer.from(s,'hex');return Buffer.concat([Buffer.from([tag,128+l.length]),l,b])}
const seq=(...a)=>der(0x30,...a),hex=s=>Buffer.from(s,'hex');
function cert(){
 const keys=c.generateKeyPairSync('rsa',{modulusLength:2048}),alg=hex('300d06092a864886f70d01010b0500');
 const name=seq(der(0x31,seq(hex('0603550403'),der(0x0c,Buffer.from('Banagar Hadi private LAN')))));
 const utc=d=>der(0x17,Buffer.from(d.toISOString().replace(/[-:T]/g,'').slice(2,14)+'Z'));
 const now=Date.now(),serial=c.randomBytes(16);serial[0]=(serial[0]&0x7f)|1;
 const tbs=seq(der(0xa0,hex('020102')),der(2,serial),alg,name,seq(utc(new Date(now-300000)),utc(new Date(now+48*3600000))),name,keys.publicKey.export({type:'spki',format:'der'}));
 const sig=c.sign('sha256',tbs,keys.privateKey),crt=seq(tbs,alg,der(3,Buffer.from([0]),sig));
 const pem='-----BEGIN CERTIFICATE-----\n'+crt.toString('base64').match(/.{1,64}/g).join('\n')+'\n-----END CERTIFICATE-----\n';
 return {key:keys.privateKey.export({type:'pkcs8',format:'pem'}),cert:pem,pin:core.hash(crt)};
}
const library=root=>path.join(root,'BANAGAR-HUB','library');
async function ensure(root){const r=await core.inspectRoot(root);if(!r.ok)throw Error(r.message);const dir=library(root);await fs.mkdir(dir,{recursive:true});return dir}
const safeName=n=>String(n||'سند').replace(/[\\/\u0000-\u001f\u007f]/g,'_').replace(/^\.+/,'').slice(0,160);
function validMeta(m,id){return m&&HEX.test(id)&&m.id===id&&Object.hasOwn(TYPE,m.mime)&&m.ext===TYPE[m.mime]&&Number.isSafeInteger(m.size)&&m.size>0&&typeof m.name==='string'&&m.name===safeName(m.name)&&typeof m.at==='string'}
async function readMeta(dir,id){if(!HEX.test(id))throw Error('شناسه فایل نامعتبر');const m=JSON.parse(await fs.readFile(path.join(dir,id+'.json'),'utf8'));if(!validMeta(m,id))throw Error('اطلاعات فایل نامعتبر');return m}
async function list(dir){const names=(await fs.readdir(dir)).filter(n=>/^[a-f0-9]{64}\.json$/.test(n)).sort();const items=[];for(const n of names){const m=await readMeta(dir,n.slice(0,64));const st=await fs.stat(path.join(dir,m.id+m.ext));if(!st.isFile()||st.size!==m.size)throw Error('یک سند کتابخانه ناقص است');items.push(m)}return items}
function magic(mime,b){if(mime==='application/vnd.banagar.dwg')return /^AC10[0-9]{2}/.test(b.toString('ascii',0,6));if(mime==='application/vnd.banagar.dxf')return b.subarray(0,20).toString('ascii').startsWith('AutoCAD Binary DXF')||/^\s*0\s+SECTION\b/i.test(b.toString('ascii'));if(mime==='application/vnd.banagar.catalog+json')return b.toString('utf8').trimStart().startsWith('{');if(mime==='application/pdf')return b.subarray(0,1024).includes(Buffer.from('%PDF-'));if(mime==='image/jpeg')return b[0]===255&&b[1]===216;if(mime==='image/png')return b.subarray(0,8).equals(hex('89504e470d0a1a0a'));return b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WEBP'}
class Library{
 constructor(){this.pending=null}
 async begin(root,meta){if(this.pending)throw Error('ثبت قبلی هنوز باز است');if(!meta||!Object.hasOwn(TYPE,meta.mime)||!Number.isSafeInteger(meta.size)||meta.size<1||(meta.mime==='application/vnd.banagar.catalog+json'&&meta.size>2*1024*1024))throw Error('نوع یا حجم فایل معتبر نیست');const dir=await ensure(root),tmp=path.join(dir,'.'+c.randomUUID()+'.partial'),fd=await fs.open(tmp,'wx',0o600);this.pending={dir,tmp,fd,name:safeName(meta.name),mime:meta.mime,size:meta.size,n:0,hash:c.createHash('sha256'),first:Buffer.alloc(0),busy:false};return {ok:true}}
 async chunk(data){const x=this.pending;if(!x||x.busy)throw Error('ثبت آماده نیست');if(typeof data!=='string'||data.length>360000||!/^[A-Za-z0-9+/=]+$/.test(data))throw Error('قطعه نامعتبر');const b=Buffer.from(data,'base64');if(!b.length||x.n+b.length>x.size)throw Error('حجم قطعه نامعتبر');x.busy=true;try{await x.fd.writeFile(b);x.hash.update(b);x.n+=b.length;if(x.first.length<1024)x.first=Buffer.concat([x.first,b.subarray(0,1024-x.first.length)]);return {ok:true}}finally{x.busy=false}}
 async cancel(){const x=this.pending;if(!x||x.busy)return;this.pending=null;await x.fd.close().catch(()=>{});await fs.unlink(x.tmp).catch(()=>{})}
 async commit(){const x=this.pending;if(!x||x.busy)throw Error('ثبت آماده نیست');x.busy=true;try{if(x.n!==x.size||!magic(x.mime,x.first))throw Error('اصل فایل ناقص یا نوع فایل نامعتبر است');await x.fd.sync();await x.fd.close();const id=x.hash.digest('hex'),ext=TYPE[x.mime],m={id,name:x.name,mime:x.mime,ext,size:x.size,at:new Date().toISOString()},dest=path.join(x.dir,id+ext),meta=path.join(x.dir,id+'.json');
  const existing=await fs.stat(dest).catch(e=>{if(e.code!=='ENOENT')throw e;return null});if(existing){if(existing.size!==x.size||await hashFile(dest)!==id)throw Error('تداخل فایل؛ نسخه موجود دست‌نخورده باقی ماند')}else{await fs.rename(x.tmp,dest);if(await hashFile(dest)!==id)throw Error('بازخوانی فایل ناموفق')}
  const old=await fs.stat(meta).catch(e=>{if(e.code!=='ENOENT')throw e;return null});if(!old){const t=meta+'.'+c.randomUUID()+'.partial';try{await fs.writeFile(t,JSON.stringify(m),{flag:'wx',mode:0o600});await fs.rename(t,meta)}finally{await fs.unlink(t).catch(()=>{})}}
  return {ok:true,item:await readMeta(x.dir,id)};
 }finally{x.busy=false;await this.cancel()}}
}
async function hashFile(file){const hash=c.createHash('sha256');for await(const b of fss.createReadStream(file))hash.update(b);return hash.digest('hex')}
async function archive(root){
 const dir=await ensure(root),items=await list(dir),dest=path.join(root,'BANAGAR-library-backup-'+new Date().toISOString().replace(/[:.]/g,'-')+'-'+c.randomUUID());await fs.mkdir(dest);
 for(const m of items){const to=path.join(dest,m.id+m.ext);await pipeline(fss.createReadStream(path.join(dir,m.id+m.ext)),fss.createWriteStream(to,{flags:'wx',mode:0o600}));if(await hashFile(to)!==m.id)throw Error('بازخوانی پشتیبان ناموفق؛ پوشه ناقص را دستی بررسی کنید');await fs.writeFile(path.join(dest,m.id+'.json'),JSON.stringify(m),{flag:'wx'})}
 await fs.writeFile(path.join(dest,'COMPLETE.json'),JSON.stringify({schema:1,items,at:new Date().toISOString()}),{flag:'wx'});return {ok:true,path:dest,count:items.length}
}
async function restoreLibrary(root,source){
 const dir=await ensure(root),man=JSON.parse(await fs.readFile(path.join(source,'COMPLETE.json'),'utf8'));
 if(man.schema!==1||!Array.isArray(man.items)||man.items.length>100000)throw Error('پشتیبان کتابخانه کامل نیست.');
 // Verify every original before committing any. Copies are content-addressed and append-only.
 for(const m of man.items){if(!validMeta(m,m.id))throw Error('مشخصات سند نامعتبر');const from=path.join(source,m.id+m.ext),st=await fs.lstat(from);if(!st.isFile()||st.size!==m.size||await hashFile(from)!==m.id)throw Error('اصل فایل در پشتیبان آسیب دیده است.')}
 for(const m of man.items){const src=path.join(source,m.id+m.ext),dest=path.join(dir,m.id+m.ext),meta=path.join(dir,m.id+'.json');
  const st=await fs.stat(dest).catch(e=>{if(e.code!=='ENOENT')throw e;return null});
  if(st){if(st.size!==m.size||await hashFile(dest)!==m.id)throw Error('تداخل نسخه موجود؛ بازنویسی انجام نشد.')}
  else{const tmp=path.join(dir,'.'+c.randomUUID()+'.partial');try{await pipeline(fss.createReadStream(src),fss.createWriteStream(tmp,{flags:'wx',mode:0o600}));if(await hashFile(tmp)!==m.id)throw Error('بازخوانی فایل ناموفق.');await fs.rename(tmp,dest)}finally{await fs.unlink(tmp).catch(()=>{})}}
  try{await fs.writeFile(meta,JSON.stringify(m),{flag:'wx',mode:0o600})}catch(e){if(e.code!=='EEXIST')throw e;await readMeta(dir,m.id)}
 }return {ok:true,count:man.items.length}
}
async function fileFor(root,id){const dir=await ensure(root),m=await readMeta(dir,id),f=path.join(dir,m.id+m.ext);if(await hashFile(f)!==m.id)throw Error('اصل فایل معتبر نیست.');return f}
class Gateway{
 constructor(allowedHosts=interfaces){this.server=null;this.allowedHosts=allowedHosts;this.short=null;this.identity=null}
 // The displayed PIN is single-use, expires after five minutes, and is only accepted after TLS pin verification on the phone.
 makePairCode(){if(!this.server||!this.identity)throw Error('ابتدا اتصال شبکه را فعال کنید');this.short={code:String(c.randomInt(1000000)).padStart(6,'0'),expiresAt:Date.now()+5*60000,attempts:5};return {ok:true,...this.identity,shortCode:this.short.code,expiresAt:this.short.expiresAt}}
 async start(root,host,port=0,chat=null,business=null){if(this.server)throw Error('ابتدا اتصال قبلی را متوقف کنید');if(!this.allowedHosts().includes(host))throw Error('فقط نشانی IPv4 خصوصی همین رایانه مجاز است');const dir=await ensure(root),tls=cert(),token=c.randomBytes(32).toString('hex');
 const server=https.createServer({key:tls.key,cert:tls.cert,minVersion:'TLSv1.2'},async(req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  if(req.url==='/v2/pair'){
   // No credentials in URLs, no file access without a successful pairing. No request body accepted.
   if(req.method!=='POST'||req.headers['transfer-encoding']||Number(req.headers['content-length']||0)!==0){res.writeHead(405,{'Connection':'close'}).end();return}
   const x=this.short,code=String(req.headers['x-banagar-pair-code']||'');
   if(!x||Date.now()>=x.expiresAt||x.attempts<=0){res.writeHead(410).end();return}
   if(!/^[0-9]{6}$/.test(code)||!c.timingSafeEqual(Buffer.from(code),Buffer.from(x.code))){x.attempts--;res.writeHead(401).end();return}
   this.short=null;const body=JSON.stringify({schema:2,token});res.writeHead(200,{'Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}).end(body);return
  }
  const a=String(req.headers.authorization||'');if(!/^Bearer [a-f0-9]{64}$/.test(a)||!c.timingSafeEqual(Buffer.from(a),Buffer.from('Bearer '+token))){res.writeHead(401).end();return}
  if(req.url==='/v1/hadi/chat'){
   if(!chat){res.writeHead(403).end();return}
   const size=Number(req.headers['content-length']||0);
   if(req.method!=='POST'||req.headers['transfer-encoding']||req.headers['content-type']!=='application/json'||!Number.isSafeInteger(size)||size<1||size>20000){res.writeHead(400,{'Connection':'close'}).end();return}
   try{let n=0,parts=[];for await(const b of req){n+=b.length;if(n>size||n>20000){req.destroy();return}parts.push(b)}if(n!==size)throw Error('size');
    const q=JSON.parse(Buffer.concat(parts).toString('utf8'));if(typeof q.text!=='string'||!q.text.trim()||q.text.length>4000||Object.keys(q).length!==1){res.writeHead(400).end();return}
    const result=await chat(q.text);const body=JSON.stringify(result);if(Buffer.byteLength(body)>65536)throw Error('response limit');res.writeHead(200,{'Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}).end(body);
   }catch{if(!res.headersSent)res.writeHead(503).end();else res.destroy()}return
  }
  if(req.url==='/v1/business/read'){
   if(!business){res.writeHead(403).end();return}
   const size=Number(req.headers['content-length']||0);
   if(req.method!=='POST'||req.headers['transfer-encoding']||req.headers['content-type']!=='application/json'||!Number.isSafeInteger(size)||size<1||size>24000){res.writeHead(400,{'Connection':'close'}).end();return}
   try{let n=0,parts=[];for await(const b of req){n+=b.length;if(n>size||n>24000){req.destroy();return}parts.push(b)}if(n!==size)throw Error('size');
    const q=JSON.parse(Buffer.concat(parts).toString('utf8'));if(q.workspace!=='main'||!['status','chat','contacts','conversations','messages'].includes(q.op))throw Error('scope');
    const result=await business(q.workspace,q.op,q.body||{});const body=JSON.stringify(result);if(Buffer.byteLength(body)>1024*1024)throw Error('response limit');res.writeHead(200,{'Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}).end(body);
   }catch{if(!res.headersSent)res.writeHead(503).end();else res.destroy()}return
  }
  if(req.method!=='GET'){res.writeHead(405).end();return}
  try{if(req.url==='/v1/list'){const json=JSON.stringify({schema:1,items:await list(dir)});if(Buffer.byteLength(json)>4*1024*1024){res.writeHead(413).end();return}res.writeHead(200,{'Content-Type':'application/json','Content-Length':Buffer.byteLength(json)}).end(json);return}
   const m=/^\/v1\/file\/([a-f0-9]{64})$/.exec(req.url);if(!m){res.writeHead(404).end();return}
   const item=await readMeta(dir,m[1]),file=path.join(dir,item.id+item.ext);if(await hashFile(file)!==item.id)throw Error('hash mismatch');res.writeHead(200,{'Content-Type':item.mime,'Content-Length':item.size,'X-Banagar-SHA256':item.id});await pipeline(fss.createReadStream(file),res);
  }catch{if(!res.headersSent)res.writeHead(500).end();else res.destroy()}
 });
 server.requestTimeout=120000;server.headersTimeout=15000;server.maxConnections=6;
 await new Promise((ok,no)=>{server.once('error',no);server.listen(port,host,ok)});this.server=server;
 const address=server.address();this.identity={host,port:address.port,address:'https://'+host+':'+address.port,fingerprint:tls.pin.slice(0,16).toUpperCase().match(/.{4}/g).join('-')};
 return {...this.makePairCode(),code:'HADI1.'+Buffer.from(JSON.stringify({ip:host,port:address.port,pin:tls.pin,token})).toString('base64url')};
 }
 stop(){this.short=null;this.identity=null;if(this.server){this.server.closeAllConnections();this.server.close();this.server=null}return {ok:true}}
}
module.exports={privateIP,interfaces,cert,Library,Gateway,archive,restoreLibrary,fileFor,list,ensure,hashFile};

