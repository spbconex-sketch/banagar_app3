/* Synthetic browser regression; no real user documents, network or credentials. */
const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{const f=path.join(root,new URL(req.url,'http://127.0.0.1').pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end()}res.setHeader('content-type',path.extname(f)==='.js'?'text/javascript; charset=utf-8':path.extname(f)==='.html'?'text/html; charset=utf-8':'application/octet-stream');fs.createReadStream(f).pipe(res)});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const options={args:['--no-sandbox']};if(process.env.BANAGAR_CHROME)options.executablePath=process.env.BANAGAR_CHROME;
 const browser=await chromium.launch(options);
 try{
 const page=await browser.newPage({viewport:{width:393,height:873},deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'});
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 let errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('bn1749_auto_update','false'));
 await page.goto(origin+'/index.html',{waitUntil:'domcontentloaded'});
 const fixture=await page.evaluate(async()=>{
  U={u:'preview-fixture',n:'آزمون',role:'admin',pg:[]};$('lock').hidden=true;$('app').hidden=false;mr10();
  const canvas=document.createElement('canvas');canvas.width=48;canvas.height=32;const ctx=canvas.getContext('2d');ctx.fillStyle='#fe811c';ctx.fillRect(0,0,48,32);const image=await new Promise(ok=>canvas.toBlob(ok,'image/png'));
  const imageId=await bnCoreStore17419(new File([image],'preview-image.png',{type:'image/png'}),'other',false,false);
  const stream='0.8 0.3 0.1 rg 40 400 532 250 re f BT /F1 14 Tf 50 700 Td (technical sample on page one) Tj ET';
  const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream'];
  let pdf='%PDF-1.4\n',offsets=[];objects.forEach((v,i)=>{offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+v+'\nendobj\n'});const x=pdf.length;pdf+='xref\n0 6\n0000000000 65535 f \n'+offsets.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+x+'\n%%EOF\n';
  const pdfId=await bnCoreStore17419(new File([pdf],'preview-document.pdf',{type:'application/pdf'}),'other',false,false);
  const pinned=await bnCoreStore17419(new File([image],'preview-tampered.png',{type:'image/png'}),'administration',true,true);await IDB.put('files',{id:pinned,blob:new Blob(['tampered'],{type:'image/png'})});
  D.fl.unshift({id:'missing-preview30',n:'preview-missing.png',cat:'سایر',ty:'image/png',sz:20,ts:Date.now()});
  const productId='product-preview30',galleryId='gallery-preview30';D.pr.unshift({id:productId,n:'نمونه فنی',d:'مشخصات ثبت شده',dim:'12 × 3',ar:36});D.gi.unshift({id:galleryId,pid:productId,n:'preview-product.png'});await IDB.put('imgs',{id:galleryId,blob:image});
  const before=await bnCoreHash17419(await fileGet(pdfId));window.bnOrgOpen25('docs');return {pdfId,imageId,pinned,before};
 });
 const card=name=>page.locator('#orgIntel25 .oi-document').filter({hasText:name});
 const show=async(name)=>{const c=card(name);await c.scrollIntoViewIfNeeded();return c};
 const img=await show('preview-image.png');await img.locator('canvas[role=img]').waitFor({timeout:20000});assert.match(await img.locator('.oi-doc-meta').innerText(),/پیکسل/);assert.equal(await img.locator('canvas').evaluate(c=>c.getContext('2d').getImageData(0,0,1,1).data[0]),254);await img.locator('input[type=checkbox]').check();assert.equal(await img.locator('input').isChecked(),true);
 const pdf=await show('preview-document.pdf');await pdf.locator('canvas[role=img]').waitFor({timeout:20000});assert.match(await pdf.locator('.oi-doc-meta').innerText(),/صفحه/);assert.match(await pdf.locator('.oi-doc-snippet').innerText(),/technical sample on page one/);assert.equal(await pdf.locator('canvas').evaluate(c=>{const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return a.some((v,i)=>i%4===0&&v<240&&a[i+1]<150)}),true,'PDF contains real rendered reddish pixels');
 const bad=await show('preview-tampered.png');await bad.getByText('عدم تطابق اصل',{exact:true}).waitFor();assert.equal(await bad.locator('canvas').count(),0);
 const missing=await show('preview-missing.png');await missing.getByText('اصل فایل موجود نیست',{exact:true}).waitFor();assert.equal(await missing.locator('canvas').count(),0);
 const product=await show('preview-product.png');await product.locator('canvas').waitFor({timeout:20000});assert.match(await product.innerText(),/نمونه فنی/);assert.match(await product.innerText(),/مشخصات ثبت شده/);
 assert.equal(await page.evaluate(async id=>bnCoreHash17419(await fileGet(id)),fixture.pdfId),fixture.before,'original PDF unchanged');
 await page.evaluate(()=>go('home'));assert.equal(await page.locator('#orgIntel25 canvas').count(),0,'private previews clear when leaving the workbench');
 console.log('PASS actual local image and PDF page-1 previews, truthful metadata, linked product text, missing/corrupt fallback, original bytes retained, cleanup.');
 if(errors.length){console.log('Page errors:',errors);throw Error('Unexpected browser errors')}
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
