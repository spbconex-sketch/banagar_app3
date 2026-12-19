/* Unit tests: parse vCard, normalize numbers, permission-scoped dedup and cancel. */
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=readFileSync('index.html','utf8');
const start=h.indexOf('function cnClean('),end=h.indexOf('pcPick=async function(){',start);
assert(start>0&&end>start);
const D={pc:[{o:'owner',n:'existing',ph:'09000000001'},{o:'other',n:'separate',ph:'09000000002'}]};
let saved=0,confirm=true;const owner=()=> 'owner';
const ctx={D,owner,contactStatus:{},uid:()=>String(Math.random()),sv:()=>saved++,render(){},toast(){},fa:String,confirm:()=>confirm,sameContactSession:x=>x==='session',ph98:p=>p.startsWith('0')?'98'+p.slice(1):p.startsWith('9')&&p.length===10?'98'+p:p};
vm.createContext(ctx);vm.runInContext(h.slice(start,end),ctx);
const vcf=ctx.cnVcard('BEGIN:VCARD\r\nVERSION:3.0\r\nFN:آزمایش\r\nORG:شرکت نمونه\r\nTEL:۰۹۰۰۰۰۰۰۰۰۱\r\nTEL:+989000000002\r\nEMAIL:qa@example.invalid\r\nEND:VCARD\r\nBEGIN:VCARD\nFN:فقط نام\nEND:VCARD');
assert.equal(vcf.length,3); assert.equal(vcf[0].company,'شرکت نمونه');assert.equal(ctx.cnKey(vcf[0].phone),'989000000001');assert.equal(ctx.cnKey(vcf[1].phone),'989000000002');assert.equal(ctx.cnKey('javascript:alert(1234)'),'');
confirm=false;ctx.cnPreview(vcf,'session','vcard');assert.equal(D.pc.length,2);assert.equal(saved,0);
confirm=true;ctx.cnPreview(vcf,'wrong','vcard');assert.equal(D.pc.length,2);
ctx.cnPreview(vcf,'session','vcard');assert.equal(D.pc.length,4);assert.equal(saved,1);assert.equal(D.pc.filter(x=>x.o==='owner').length,3);assert.equal(D.pc.filter(x=>x.o==='other').length,1);
ctx.cnPreview(vcf,'session','vcard');assert.equal(D.pc.length,4);assert.equal(saved,1);
assert.throws(()=>ctx.cnVcard('BEGIN:VCARD\nFN;ENCODING=QUOTED-PRINTABLE:x\nEND:VCARD'),/قدیمی/);
console.log('Office contact normalization, vCard, explicit confirmation, owner isolation and dedup passed');
