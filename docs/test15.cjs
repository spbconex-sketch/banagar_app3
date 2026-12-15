const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto')
const read=f=>fs.readFileSync(path.join(__dirname,'..',f))
const h=read('index.html').toString(),manifest=JSON.parse(read('version.json'))
for(const f of manifest.files)assert.equal(crypto.createHash('sha256').update(read(f.p)).digest('hex'),f.h)
const cut=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b,h.indexOf(a)))
let allowed=true
const can=()=>allowed, D={k10:{kb:[{g:'شرکت',t:'تولید',v:'پنل'}],mt:[],proc:[]},p:[{n:'پروژه کیش',s:'فعال',p:55}],t:[{t:'بازدید',x:0},{t:'تکمیل',x:1}],c:[],mt:[],f:[]}
const PQP=()=>[{name:'پنل',code:'BK12'},{name:'قدیمی',st:'arch'}],OT=()=>[{no:27,st:0}],OTS=()=>['ثبت'],CM=()=>({mods:[]}),EN=()=>null,nf=String,stOf=()=>'',AIC={},box={},$=()=>box,aicR=()=>{},toast=()=>{}
box.querySelector=()=>null
const [search,summary,quick]=eval(cut('function norm15','const AISYS')+cut('{const _r=ret10','slice(0,10)}}')+'slice(0,10)}};[ret10,summary15,quick15]')
assert.match(search('كيش')[0].text,/55%/)
assert.match(search('bk۱۲')[0].src,/پنل/)
assert.equal(search('قدیمی').length,0)
assert.equal(search('تکمیل').length,0)
assert.equal(search('پروژه‌ها')[0].src,'پروژه › پروژه کیش')
assert.match(search('سفارش')[0].src,/27/)
assert.match(summary(),/اقدام باز <b>1/)
quick('پنل');assert.match(AIC.last.a,/S1/)
quick('ناموجود');assert.equal(AIC.last.err,true)
allowed=false
assert.equal(search('سفارش').length,0)
assert.equal(search('bk12').length,0)
assert.equal(summary(),'')
assert.match(h,/window.renderTools15=R/)
console.log('PASS: 13 assertions + '+manifest.files.length+' file digests')
