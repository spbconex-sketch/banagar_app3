import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync('index.html','utf8');
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/gi))new vm.Script(m[1]);
const nodes={},ctx={D:{},U:{role:'admin'},teamAccess:'mock',teamAnswer:async()=>JSON.stringify({name:'بازدید',cols:['نام']}),$:id=>nodes[id]??={},sv(){},toast(){},aicR(){},esc:String,fa:String};
vm.runInNewContext(html.slice(html.indexOf('function builder161()'),html.indexOf('function aicR(f)')),ctx);
ctx.$('need161').value='بازدید';
await ctx.suggest161({isConnected:true});
ctx.commit161();ctx.commit161();assert.equal(ctx.D.forms161.length,1);
ctx.$('f161_0_0').value='تست';ctx.commit161(0);
assert(ctx.builder161().includes('تست'));
ctx.U.role='user';ctx.commit161(0);assert.equal(ctx.D.forms161[0].rows.length,1);assert.equal(ctx.builder161(),'');
console.log('forms OK')
