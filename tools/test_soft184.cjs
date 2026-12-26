/* Dashboard projection/permissions/motion test; no user records or browser APIs. */
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
class Node {
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.hidden=false;this.attrs={};this.styles={};this.style={setProperty:(k,v)=>this.styles[k]=v};this.classes=new Set();this.classList={contains:k=>this.classes.has(k),add:k=>this.classes.add(k),toggle:(k,on)=>on?this.classes.add(k):this.classes.delete(k),remove:k=>this.classes.delete(k)};}
 append(...nodes){this.children.push(...nodes)}
 prepend(...nodes){this.children.unshift(...nodes)}
 replaceChildren(...nodes){this.children=nodes;this._text=''}
 set textContent(s){this._text=String(s);this.children=[]}
 get textContent(){return (this._text||'')+this.children.map(x=>x.textContent).join('')}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]}
 removeAttribute(k){delete this.attrs[k]}
 get lastElementChild(){return this.children.at(-1)}
 get firstElementChild(){return this.children[0]}
 querySelector(select){return walk(this).find(n=>n.tagName===select)||null}
 addEventListener(){}
 showModal(){this.open=true}close(){this.open=false}
 scrollIntoView(){} focus(){this.focused=true}
 click(){if(!this.disabled)this.onclick?.()}
}
const walk=n=>[n,...n.children.flatMap(walk)],nodes={};
const doc={head:new Node('head'),body:new Node('body'),createElement:t=>new Node(t),addEventListener(){}};
for(const id of ['home','app','lock','settings','projects','tasks','sales','fin','hadiOffice','orgIntel25','upd','mkt','vault','aic','mods','desk27','hadiLan','team','voice','tt','contracts']){
 const n=nodes[id]=new Node('section');n.id=id;n.classes.add('pgx');doc.body.append(n)
}
nodes.home.classes.add('on');
const $=id=>nodes[id]||walk(doc.body).find(n=>n.id===id)||null;
const store=new Map(),session={
 $,
 document:doc,window:{addEventListener(){},scrollTo(){}},getComputedStyle:()=>({getPropertyValue:()=>''}),localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},
 U:{u:'qa',role:'admin',pg:[]},D:{p:[{s:'فعال',p:60},{s:'تکمیل‌شده',p:100},{s:'در انتظار',p:20}],t:[{t:'آزمون',x:0,d:'2026-12-25',unit27:'projects'},{t:'تکمیل',x:1}],pf:[{iso:'2026-12-25'}],f:[{a:100000000,k:'in'},{a:10000000,k:'out'}],su:[],hadi182Drafts:[{q:'نمونه آزمایشی',st:'نیازمند تأیید'}],k10:{log:[]}},
 P:['فعال','در انتظار','تکمیل‌شده'],PGN2:{projects:'پروژه‌ها'},APP_VERSION:'18.4.0',
 can:id=>session.U?.role==='admin'||session.U?.pg?.includes(id),scT:t=>true,ic:()=>'<svg></svg>',tdy:()=> '2026-12-25',jt:d=>d,
 navigateMock:null,go(id){session.navigateMock=id;nodes.home.classList.toggle('on',id==='home')},render(){},lockUI(){session.U=null},requestAnimationFrame:f=>f(),stab(){},console
};
const context=vm.createContext(session);
vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'..','bn-command-center30.js'),'utf8'),context);
const root=$('bnCommand30'),find=c=>walk(root).find(n=>(n.className||'').split(' ').includes(c)),all=c=>walk(root).filter(n=>(n.className||'').split(' ').includes(c));
assert.equal(find('cc-gauge-value').textContent,'۶۰٪');
assert.deepEqual(all('cc-kpi').map(n=>n.children[1].textContent),['۱','۱','۱','۰٫۹']);
assert.equal(find('cc-ring-label').children[1].textContent,'۳');
assert.equal(find('cc-liquid-fill').style.height,'60%');
assert.match(find('cc-rail').textContent,/نمونه آزمایشی/);
const theme=walk(root).find(n=>n.attrs['aria-label']==='تغییر تم روشن یا تاریک');theme.click();assert.equal(root.dataset.theme,'light');assert.equal(store.get('bn184-command-theme'),'light');
const prefs=$('bn184Preferences'),motion=walk(prefs).find(n=>n.type==='checkbox');motion.checked=false;motion.onchange();assert.equal(root.dataset.motion,'off');
const project=walk(root).find(n=>n.dataset.route==='projects'&&n.tagName==='button'&&n.className!=='cc-station');project.click();assert.equal(session.navigateMock,'projects');
session.go('home');session.D.p=[];session.render();assert.equal(find('cc-gauge-value').textContent,'۰٪');
session.U={role:'user',pg:['tasks','home']};session.render();assert.equal(all('cc-kpi')[0].children[1].textContent,'—');assert.ok(all('cc-gauge-card').every(n=>n.hidden));assert.doesNotMatch(find('cc-rail').textContent,/نمونه آزمایشی/);
session.lockUI();assert.ok(root.hidden);assert.equal(find('cc-gauge-value').textContent,'—');
console.log('PASS 18.4 dashboard: real projections, permissions, theme persistence, motion switch, route, empty data, lock clearing');
