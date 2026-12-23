const assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const A=require('../bn-backup17.js');
(async()=>{
 const dirPath=await fs.mkdtemp(path.join(os.tmpdir(),'bn-rolling-'));
 let failWrite=false;
 const dir={getFileHandle:async(name,opts={})=>{const p=path.join(dirPath,name);if(!opts.create)await fs.access(p);return {getFile:async()=>new Blob([await fs.readFile(p)]),createWritable:async()=>({write:async b=>{if(failWrite)throw Error('disk full');const fd=await fs.open(p,'w');try{for await(const chunk of b.stream())await fd.write(chunk)}finally{await fd.close()}},close:async()=>{},abort:async()=>{}})}},removeEntry:name=>fs.unlink(path.join(dirPath,name))};
 try{
  const c=new Uint8Array(A.CHUNK);c[0]=42;c[c.length-1]=91;const b=new Blob(Array(35).fill(c),{type:'application/pdf'}),meta={app:'banagar',v:2,full:1,ts:123,users:[],data:{}};
  const archive=await A.createArchive(meta,[{store:'files',id:'large',blob:b}]);assert.ok(archive.size>128*1024*1024);const read=await A.inspect(archive);assert.equal(read.records[0].size,140*1024*1024);assert.deepEqual(await A.hashes(read.records[0].blob),await A.hashes(b));assert.equal(read.backup.ts,123);const corrupt=new Blob([archive.slice(0,-1),new Uint8Array([0])]);await assert.rejects(A.inspect(corrupt),/آسیب/);await assert.rejects(A.inspect(archive.slice(0,-2)));
  assert.equal(A.due(100,100+A.INTERVAL-1),false);assert.equal(A.due(100,100+A.INTERVAL),true);
  let history=[],last=0;const journal=async(h,t)=>{history=h;last=t};await fs.writeFile(path.join(dirPath,'manual.banagar'),'manual');
  const first=await A.saveRolling(dir,archive,history,journal,1000);assert.equal(last,1000);assert.equal(history.length,1);assert.equal((await A.inspect(await(await dir.getFileHandle(first.entry.name)).getFile())).records[0].size,b.size);
  const small=await A.createArchive(meta,[{store:'files',id:'small',blob:new Blob(['ok'])}]);
  const second=await A.saveRolling(dir,small,history,journal,1000+A.INTERVAL);assert.equal(history.length,2);
  failWrite=true;await assert.rejects(A.saveRolling(dir,small,history,journal,1000+2*A.INTERVAL),/disk full/);assert.equal(history.length,2);await fs.access(path.join(dirPath,first.entry.name));await fs.access(path.join(dirPath,second.entry.name));failWrite=false;
  const third=await A.saveRolling(dir,small,history,journal,1000+2*A.INTERVAL);assert.equal(history.length,2);assert.equal(last,1000+2*A.INTERVAL);await assert.rejects(fs.access(path.join(dirPath,first.entry.name)));await fs.access(path.join(dirPath,second.entry.name));await fs.access(path.join(dirPath,third.entry.name));assert.equal(await fs.readFile(path.join(dirPath,'manual.banagar'),'utf8'),'manual');
  console.log('PASS 140 MiB archive original bytes, corruption/truncation rejection, 48h threshold, real disk write/readback, failed-write preservation, two-generation rotation, manual backup untouched');
 }finally{await fs.rm(dirPath,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
