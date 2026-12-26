'use strict';
// Run next to a trusted reverse proxy only if explicitly configured. Default loopback.
const http=require('node:http'),crypto=require('node:crypto'),services=require('../desktop/business-services.cjs');
const origins=new Set(['https://spbconex-sketch.github.io','https://app.banagar.invalid']);
function keyMatch(a,b){return typeof a==='string'&&typeof b==='string'&&b.length>=32&&a.length===b.length&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b))}
function createGateway(load=services.settings){
 const server=http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Vary','Origin');
  const origin=req.headers.origin;if(origin&&!origins.has(origin)){res.writeHead(403).end();return}
  if(origin){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');res.setHeader('Access-Control-Allow-Private-Network','true')}
  if(req.url!=='/v1/business'){res.writeHead(404).end();return}
  if(req.method==='OPTIONS'){res.writeHead(204).end();return}
  const out=(status,obj)=>{const b=JSON.stringify(obj);res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Content-Length':Buffer.byteLength(b)}).end(b)};
  try{
   const c=await load();if(!keyMatch(String(req.headers.authorization||''),'Bearer '+String(c.gatewayKey||''))||String(c.gatewayKey||'').length<32){out(401,{ok:false,error:'اتصال غیرمجاز'});return}
   if(req.method!=='POST'||req.headers['content-type']!=='application/json'){out(405,{ok:false});return}
   let n=0,buf=[];for await(const b of req){n+=b.length;if(n>24000){req.destroy();return}buf.push(b)}
   const q=JSON.parse(Buffer.concat(buf).toString('utf8'));const result=await services.business(c,q.workspace,q.op,q.body||{});out(200,result);
  }catch{if(!res.headersSent)out(400,{ok:false,error:'سرویس، مجوز یا فضای کاری آماده نیست.'})}
 });
 server.requestTimeout=25000;server.headersTimeout=10000;server.maxConnections=8;return server;
}
if(require.main===module)createGateway().listen(17828,'127.0.0.1',()=>console.log('BANAGAR private bridge at 127.0.0.1:17828'));
module.exports={createGateway};
