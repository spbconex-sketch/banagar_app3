'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),os=require('node:os'),hub=require('./hub.cjs');
const fixture=require('../banagar-qa-fixture.json');
const payload=(p=fixture)=>JSON.stringify(p);
test('revision bank retains bytes and rejects stale writers, missing attachments and corrupted history',async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'bn-hub-'));
 try{
  assert.equal((await hub.status(root)).head,null);
  const a=await hub.publish(root,null,payload());assert.ok(a.ok);assert.equal(a.head.seq,1);
  const first=await hub.latest(root);assert.equal(JSON.parse(first.text).idb.files[0].d,fixture.idb.files[0].d);
  const b=await hub.publish(root,a.head.id,payload());assert.equal(b.head.seq,2);
  assert.equal((await hub.publish(root,a.head.id,payload())).conflict,true);
  assert.equal((await hub.status(root)).history.length,2);
  assert.equal(JSON.parse(await fs.readFile(path.join(root,'BANAGAR-HUB','revisions',a.head.file),'utf8')).hub.revision,a.head.id);
  const bad=structuredClone(fixture);bad.idb.files=[];await assert.rejects(hub.publish(root,b.head.id,payload(bad)),/اصل/);
  const biometric=structuredClone(fixture);biometric.users[0].cred={};await assert.rejects(hub.publish(root,b.head.id,payload(biometric)),/بیومتریک/);
  const attempts=await Promise.allSettled([hub.publish(root,b.head.id,payload()),hub.publish(root,b.head.id,payload())]);
  assert.equal(attempts.filter(x=>x.status==='fulfilled'&&x.value.ok).length,1);
  const last=await hub.latest(root);
  await fs.writeFile(path.join(root,'BANAGAR-HUB','revisions',last.head.file),'{}');
  await assert.rejects(hub.status(root));await assert.rejects(hub.publish(root,last.head.id,payload()));
 }finally{await fs.rm(root,{recursive:true,force:true})}
});
