/* Windows CI only. Uses bundled synthetic fixture, never business data. */
const {_electron}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
(async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'bn18-windows-'));
 const expectedVersion=require('./package.json').version;
 const fixture=path.resolve(__dirname,'..','banagar-qa-fixture.json');
 const win=await _electron.launch({executablePath:require('electron'),args:[__dirname],env:{...process.env,APPDATA:root}});
 try{
  const page=await win.firstWindow();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept().catch(()=>{}));
  await page.locator('#bn18Winbar').waitFor({state:'visible',timeout:45000});
  assert.equal(await page.locator('#active161').textContent(),expectedVersion);
  assert.equal(await win.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].isFullScreen()),true);
  await page.locator('#bn18Winbar [data-act=panel]').click();
  await page.locator('#bn18Console').waitFor({state:'visible'});assert.equal(await page.locator('#bn18AdminBackup').isVisible(),false);
  assert.match(await page.locator('#bn18VoiceState').textContent(),/مدل|بررسی/);
  await page.locator('#bn18Console [data-act=dismiss]').click();
  await win.evaluate(({dialog},f)=>{dialog.showOpenDialog=async()=>({canceled:false,filePaths:[f]});dialog.showMessageBox=async()=>({response:0})},fixture);
  await page.evaluate(()=>{window.confirm=()=>true});
  await page.locator('#nativeMigrationPanel summary').click();await page.locator('#nativeMigrationPick').click();
  await page.waitForFunction(()=>!document.getElementById('nativeMigrationApply').disabled);
  await page.locator('#nativeMigrationUser').fill('qa_admin');await page.locator('#nativeMigrationPassword').fill('BanagarTest1747!');
  await page.locator('#nativeMigrationApply').click();
  await page.waitForFunction(()=>localStorage.getItem('bn3_users')?.includes('qa_admin'),null,{timeout:30000});
  await page.waitForTimeout(2200);
  assert.equal(await page.evaluate(async()=>{const r=await IDB.all('files');return r.length===1&&await r[0].blob.text()==='Demo QA only'}),true);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('bn_d')).p[0].id),'qa-p');
  await page.locator('#un').fill('qa_admin');await page.locator('#pw').fill('BanagarTest1747!');await page.locator('#go').click();
  await page.waitForFunction(()=>U?.role==='admin');
  await page.locator('#bnVersion1822').waitFor({state:'visible'});
  assert.ok((await page.locator('#bnVersion1822Title').innerText()).includes(expectedVersion));
  await page.locator('#bnVersion1822 .bn-v-head button').click();
  await page.waitForFunction(v=>L('bn1822_release_seen',{}).qa_admin===v,expectedVersion);
  // Explicit viewport sizes exercise the actual Electron renderer, not mobile browser mode.
  for(const width of [800,1280,1920]){
   await page.setViewportSize({width,height:900});
   for(const route of ['home','mods','projects','fin','cal','gal']){
    await page.evaluate(id=>go(id),route);
    await page.waitForFunction(id=>document.getElementById(id)?.classList.contains('on'),route);
    const dimensions=await page.evaluate(()=>{const a=document.querySelector('#app main').getBoundingClientRect(),h=document.querySelector('#bn33Top').getBoundingClientRect();return {width:document.documentElement.clientWidth,main:a.width,header:h.width,scroll:document.documentElement.scrollWidth}});
    assert.ok(dimensions.main>=dimensions.width-4,route+' main not full width '+JSON.stringify(dimensions));
    assert.ok(dimensions.header>=dimensions.width-70,route+' header not full width');
    assert.ok(dimensions.scroll<=dimensions.width+5,route+' horizontal overflow '+JSON.stringify(dimensions));
   }
   await page.evaluate(()=>go('mods'));
   const cols=await page.locator('#mods .lc-g').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);
   assert.ok(cols>=(width>=1280?6:4),'Desktop module grid too narrow: '+cols);
  }
  await page.setViewportSize({width:1440,height:950});
  await page.evaluate(()=>go('home'));
  await page.locator('#bn18Winbar [data-act=update34]').click();
  assert.ok(await page.locator('#bn18Console').isVisible());
  assert.ok(await page.locator('#bn34TestUpdate').isVisible());
  await page.locator('#bn18Console [data-act=dismiss]').click();
  await page.screenshot({path:path.join(__dirname,'desktop-responsive.png')});
  await win.evaluate(({dialog},f)=>{dialog.showOpenDialog=async()=>({canceled:false,filePaths:[f]});dialog.showMessageBox=async()=>({response:0})},root);
  const target=await page.evaluate(()=>BanagarDesktop.chooseBackupRoot());assert.equal(target.ok,true);
  await page.evaluate(async()=>{window.confirm=()=>true;go('bkp');await bnFullBackup17419(false)});
  const files=(await fs.readdir(root)).filter(x=>x.endsWith('.banagar'));assert.equal(files.length,1);
  const exported=JSON.parse(await fs.readFile(path.join(root,files[0]),'utf8'));assert.equal(exported.idb.files.length,1);assert.equal(exported.data.p[0].id,'qa-p');assert.equal(exported.users[0].u,'qa_admin');
  await page.getByRole('button',{name:'ثبت در بانک اصلی',exact:true}).click();
  await page.waitForFunction(()=>document.getElementById('bnHubBase181')?.textContent.includes('مبنای محلی: نسخه 1'),null,{timeout:30000});
  const revisions=path.join(root,'BANAGAR-HUB','revisions');
  const first=JSON.parse(await fs.readFile(path.join(revisions,'000000000001.json'),'utf8'));
  const saved=JSON.parse(await fs.readFile(path.join(revisions,first.file),'utf8'));
  assert.equal(saved.idb.files[0].d,exported.idb.files[0].d);
  assert.equal(saved.data.p[0].id,'qa-p');
  assert.equal(saved.hub.sequence,1);
  assert.equal((await page.evaluate(()=>BanagarDesktop.hubStatus())).head.id,first.id);
  await page.getByRole('button',{name:'ساخت پشتیبان پوشه‌ای',exact:true}).click();
  await page.waitForFunction(()=>document.getElementById('hadiFolderStatus')?.textContent.includes('پشتیبان کامل پوشه‌ای تأیید شد'),null,{timeout:45000});
  const folders=(await fs.readdir(root)).filter(x=>x.startsWith('BANAGAR-full-folder-')&&!x.endsWith('.partial'));
  assert.equal(folders.length,1);const manifest=JSON.parse(await fs.readFile(path.join(root,folders[0],'COMPLETE.json'),'utf8'));
  assert.equal(manifest.entries.length,1);assert.equal(await fs.readFile(path.join(root,folders[0],manifest.entries[0].file),'utf8'),'Demo QA only');
  await page.evaluate(()=>go('hadiOffice'));assert.ok(await page.locator('#hadiOffice').isVisible());
  assert.ok(await page.locator('#bnOffice1824 [data-route=tasks]').isVisible());
  assert.ok(await page.locator('#bnOffice1824 .of-desk').count()>=8);
  await page.locator('#hadiChat textarea').fill('پروژه‌ها');
  await page.locator('#hadiChat').getByRole('button',{name:'پاسخ سریع',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('.hadi-messages')?.textContent.includes('پروژه‌های ثبت‌شده'));
  await page.evaluate(()=>go('hadiLan'));assert.ok(await page.locator('#hadiLan').isVisible());
  assert.ok(await page.locator('#hadiLan').getByRole('button',{name:'فعال کردن اتصال و ساخت کد',exact:true}).isVisible());
  await page.locator('#hadiLan').getByRole('button',{name:'بررسی شبکه',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#hadiLan .bn-lan-state')?.textContent.includes('نشانی'));
  const privateAddresses=await page.locator('#hadiLan select option').count();
  if(privateAddresses){await page.locator('#hadiLan').getByRole('button',{name:'فعال کردن اتصال و ساخت کد',exact:true}).click();await page.waitForFunction(()=>/^\d{6}$/.test(document.querySelector('#hadiLan .bn-lan-code')?.value||''));await page.locator('#hadiLan').getByRole('button',{name:'کد کوتاه جدید',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#hadiLan .bn-lan-state')?.textContent.includes('کد جدید صادر شد'));await page.locator('#hadiLan').getByRole('button',{name:'توقف اتصال',exact:true}).click();}
  assert.deepEqual(errors,[]);
  await page.screenshot({path:path.join(__dirname,'desktop-smoke.png')});
  console.log('Windows fullscreen, version, native IPC, local backup migration and attachment read-back passed (synthetic data).');
 }finally{await win.close();await fs.rm(root,{recursive:true,force:true}).catch(()=>{})}
})().catch(e=>{console.error(e);process.exit(1)});
