const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
for(const m of src.matchAll(/<script([^>]*)>([^]*?)<\/script>/g))if(!m[1].includes('application/json'))new vm.Script(m[2]);
const part=(a,b)=>{let i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i);return src.slice(i,j)};
const tdy=()=>new Date().toLocaleDateString('en-CA'),jt=String,fa=String,scT=t=>t.by==='a',can=id=>id!=='fin';
const tasks=()=>['جلسه','تماس','خرید','خصوصی','محرمانه'].map((t,i)=>({t,d:i===2?'2000-12-30':tdy(),r:'10:00',by:i===3?'b':'a',unit27:i===4?'fin':'tasks'}));
const analyze=eval('('+part('function analyze29','function documents29')+')');
let a=analyze('تحلیل برنامه');assert.match(a,/تداخل/);assert.match(a,/خرید/);assert.doesNotMatch(a,/خصوصی|محرمانه/);assert.equal(analyze('سلام'),'');
let U={u:'a'},epoch=1,chatBusy=false,chatInput={value:'تحلیل برنامه'},messages=[],speech=[],online=0,agree=false;
const confirm=()=>agree,appendMsg=(w,t)=>messages.push(t),voice=()=>true,document={hidden:false},speakSharedAmir=t=>speech.push(t),getAI=()=>({p:'mock',keys:{mock:'test'},models:{mock:'demo'}}),oneAI=async()=>{online++;return 'پاسخ آزمایشی'};
let desk={hadiCoreChat:async q=>({ok:true,model:'qwen2.5:7b',answer:'آزمون هادی: '+q})},native=null,paired=false,coreConsent=null,WS12='main';const admin=()=>U?.role==='admin',localAnswer=()=> 'پاسخ محلی';
const coreAnswer30=eval('('+part('async function coreAnswer30','async function sendChat')+')');
const analyze29=analyze;const send=eval('('+part('async function sendChat(online=false,quickOnly=false)',"quick.append(action('ارسال به هادی'")+')');
(async()=>{
await send();assert.deepEqual(speech,[a]);assert.equal(online,0);
chatInput.value='سلام';await send(true);assert.equal(online,0);agree=true;await send(true);assert.equal(online,1);
chatInput.value='سلام';let promise=send(true);epoch++;await promise;assert.equal(speech.length,2);
U.role='admin';chatInput.value='سلام';coreConsent=null;agree=true;await send();assert.match(messages.at(-1),/آزمون هادی/);
U.role='staff';chatInput.value='سلام';await send();assert.match(messages.at(-1),/پاسخ سریع دستگاه/);
U.role='admin';chatInput.value='سلام';coreConsent=null;agree=false;await send();assert.match(messages.at(-1),/پاسخ سریع دستگاه/);
desk=null;paired=true;native={isNative:true,hadiLan:async(action,body)=>{assert.equal(action,'hadiLanChat');assert.deepEqual(body,{text:'سلام'});return {ok:true,model:'qwen2.5:7b',answer:'پاسخ گوشی'}}};coreConsent=null;agree=true;chatInput.value='سلام';await send();assert.equal(messages.at(-1),'پاسخ گوشی');
let reads=0;const docs={replaceChildren(){}},bnCoreList17419=()=>{reads++;return []};agree=false;
eval('('+part('function documents29','quick.append')+')')();assert.equal(reads,0);
class E{constructor(){this.children=[]}append(...a){this.children.push(...a)}replaceChildren(){this.children=[]}before(){}setAttribute(k,v){this[k]=v}querySelector(){return this.children.find(x=>x['aria-pressed']==='true')}get firstChild(){return this.children[0]}click(){this.fn()}}
const node=()=>new E(),button=(label,fn)=>Object.assign(node(),{label,fn}),form=node(),day={},today=new Date().toLocaleDateString('en-CA'),open=[{d:today,t:'ثبت',r:'10:00'}],setD=(_,v)=>day.value=v;
eval(part("const week=node('div',null,'week29')",'const ideas=t=>')+";assert.equal(week.children.length,7);assert.equal(day.value,today);assert.equal(agenda.children.length,1);shiftWeek(7);assert(day.value>today);assert.match(week.firstChild.label,/شنبه/)");
console.log('PASS syntax, Persian analysis, scope, local voice dispatch, online consent, lock, document refusal, weekly navigation')
})()

