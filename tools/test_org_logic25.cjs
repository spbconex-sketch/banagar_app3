/* Local organization engine checks using invented data only. */
const assert=require('node:assert/strict'), vm=require('node:vm'), E=require('../bn-org-engine25.js');
assert.deepEqual(E.classify('استعلام مشتری و پیش فاکتور و نقشه مهندسی'),['sales','engineering']);
assert.equal(E.routeFor('ثبت مشتری در CRM','sales').id,'contacts');
assert.equal(E.routeFor('تایید فنی نقشه','sales').tab,'dw');
assert.equal(E.routeFor('صدور پیش‌فاکتور','sales').tab,'pf');
assert.equal(E.routeFor('اقدام پیگیری برای ۳ روز بعد','sales').id,'tasks');
assert.equal(E.routeFor('پشتیبان مالی','fin').id,'bkp');
const ref=E.normalizeReference({schema:'banagar-org-reference-v1',source:'fixture',sourceDate:'2026-01-01',units:[{id:'sales',name:'فروش',duties:['ثبت مشتری']}],procedures:[{id:'s',code:'QA',title:'پیش فاکتور',unit:'sales',steps:['ثبت مشتری در CRM','صدور پیش فاکتور']}],stages:['نمونه'],documentCatalog:[{name:'sample.pdf',bytes:100}],password:'not retained'});
assert.equal(ref.password,undefined);
assert.equal(E.unitRows({org:{units:[{id:'sales',n:'فروش جاری',d:['ثبت مشتری'],head:'owner'}]}},ref).length,1);
assert.equal(E.procedureRows({sop:[{id:'a',no:'QA',t:'پیش فاکتور',u:'sales',steps:['ثبت مشتری در CRM','صدور پیش فاکتور']}]},ref).length,1);
assert.throws(()=>E.normalizeReference({...ref,units:[ref.units[0],ref.units[0]]}),/تکراری/);
assert.equal(E.search('كالا ۱۲۳',[{title:'کالا',text:'کالا 123',id:'a'},{title:'غیر مرتبط',text:'zzz',id:'b'}])[0].id,'a');
const r={store:'files',fileId:'a',sha:'test',status:'reviewed',pages:[{page:1,text:'sample'}]};
assert.equal(E.keepRecords([r],{...r,status:'extracted'})[0].status,'reviewed');
assert.equal(E.keepRecords([r],{...r,status:'missing',pages:[]})[0].status,'missing');
assert.equal(E.keepRecords([r],{...r,sha:'changed',status:'extracted'})[0].status,'extracted');
assert.throws(()=>E.approvedTask({draftId:'d',title:'x',assignee:'u',due:'2026-12-20'},[{bnOrg25:{draftId:'d'}}]),/قبلاً/);
assert.throws(()=>E.approvedTask({draftId:'d',title:'x',assignee:'',due:'2026-12-20'},[]),/مسئول/);
assert.equal(E.approvedTask({draftId:'d',title:'x',assignee:'u',due:'2026-12-20'},[]).draftId,'d');
(async()=>{
 const task={promise:Promise.resolve({numPages:2,getPage:async p=>({getTextContent:async()=>({items:p===1?[{str:'customer quote',hasEOL:true}]:[]}),cleanup(){}})}),destroy:async()=>{}};
 const p=await E.pdfText({getDocument:()=>task},new Uint8Array([0]));assert.equal(p.status,'extracted');assert.equal(p.pages[0].page,1);assert.equal(p.pages[0].text,'customer quote');
 const zip=await E.zipOriginals([{name:'../sample.pdf',blob:new Blob(['original-one'])},{name:'../sample.pdf',blob:new Blob(['original-two'])}]);
 const bytes=Buffer.from(await zip.arrayBuffer());assert.equal(bytes.readUInt32LE(0),0x04034b50);assert.equal(bytes.readUInt32LE(bytes.length-22),0x06054b50);assert.equal(bytes.readUInt16LE(bytes.length-12),2);assert.ok(bytes.includes(Buffer.from('original-one')));assert.ok(bytes.includes(Buffer.from('original-two')));assert.ok(!bytes.includes(Buffer.from('../')));
 assert.rejects(E.zipOriginals([]),/۱ تا ۱۰/);
 console.log('PASS: document extraction orchestration, organization reference, sales routing, search, source/version checks, duplicate approval.');
})().catch(e=>{console.error(e);process.exitCode=1});
