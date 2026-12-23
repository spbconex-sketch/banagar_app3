const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),c=require('./core.cjs');
const backup=JSON.stringify({app:'banagar',v:2,full:1,users:[{u:'admin',role:'admin'}],data:{p:[],t:[],c:[],f:[],l:[]},idb:{files:[],imgs:[],thumbs:[]}});
test('portable full backup: exact bytes, different names, unavailable folder',async()=>{const root=await fs.mkdtemp(path.join(os.tmpdir(),'bn18-'));try{assert.equal((await c.inspectRoot(root)).ok,true);const a=await c.writeBackup(root,backup),b=await c.writeBackup(root,backup);assert.notEqual(a.file,b.file);assert.equal(await c.readBackup(a.file),backup);assert.equal(c.hash(await fs.readFile(a.file)),a.sha256);assert.equal((await c.inspectRoot(path.join(root,'missing'))).ok,false);await assert.rejects(c.writeBackup(root,'{}'));assert.equal((await fs.readdir(root)).length,2)}finally{await fs.rm(root,{recursive:true,force:true})}});
test('reject prerelease, old version, incorrect file URL, missing digest',()=>{const asset={name:'Banagar-Windows-18.0.1-Setup.exe',digest:'sha256:'+'1'.repeat(64),size:10,browser_download_url:'https://github.com/spbconex-sketch/banagar_app3/releases/download/v18.0.1/Banagar-Windows-18.0.1-Setup.exe'};const r={tag_name:'v18.0.1',assets:[asset]};assert.equal(c.releaseCandidate(r,'18.0.0').version,'18.0.1');assert.equal(c.releaseCandidate({...r,prerelease:true},'18.0.0'),null);assert.equal(c.releaseCandidate(r,'18.0.1'),null);assert.equal(c.releaseCandidate({...r,assets:[{...asset,browser_download_url:'https://evil.com/installer'}]},'18.0.0'),null);assert.equal(c.releaseCandidate({...r,assets:[{...asset,digest:null}]},'18.0.0'),null)});

test('same unified signed release tag can offer both Android and Windows',()=>{
 const name='Banagar-Windows-18.1.1-Setup.exe',tag='banagar-android-v18.1.1';
 const asset={name,digest:'sha256:'+'1'.repeat(64),size:30,browser_download_url:'https://github.com/spbconex-sketch/banagar_app3/releases/download/'+tag+'/'+name};
 assert.equal(c.releaseCandidate({tag_name:tag,assets:[asset]},'18.1.0').version,'18.1.1');
 assert.equal(c.releaseCandidate({tag_name:tag,prerelease:true,assets:[asset]},'18.1.0'),null);
});

test('Windows release scan ignores unrelated Android releases; test channel is explicit',()=>{
 const make=(v,trial=false)=>{const tag=(trial?'banagar-windows-test-v':'v')+v,name='Banagar-Windows-'+v+'-Setup.exe';return {tag_name:tag,prerelease:trial,assets:[{name,digest:'sha256:'+'1'.repeat(64),size:30,browser_download_url:'https://github.com/spbconex-sketch/banagar_app3/releases/download/'+tag+'/'+name}]}};
 const stable=make('18.2.16'),trial=make('18.2.17',true),android={tag_name:'banagar-android-v18.2.18',assets:[]};
 assert.equal(c.pickRelease([android,trial,stable],'18.2.15').version,'18.2.16');
 assert.equal(c.pickRelease([android,trial,stable],'18.2.15',true).version,'18.2.17');
 assert.equal(c.pickRelease([{...trial,draft:true}],'18.2.15',true),null);
 assert.equal(c.pickRelease([{...trial,tag_name:'v18.2.17'}],'18.2.15',true),null);
 assert.equal(c.pickRelease([stable,trial],'18.2.17',true),null);
});
