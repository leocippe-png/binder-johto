const {chromium,devices}=require('playwright');const fs=require('fs');const path=require('path');
const root=path.join(__dirname,'..'),NM=path.join(__dirname,'node_modules');
const mock=fs.readFileSync(path.join(__dirname,'mockfb.js'),'utf8');const hits=new Set();
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());
  if(u.hostname==='cdn.jsdelivr.net'){hits.add(u.pathname);let f=null;const P=u.pathname;
   if(P.endsWith('/tesseract.min.js'))f=NM+'/tesseract.js/dist/tesseract.min.js';else if(P.endsWith('/worker.min.js'))f=NM+'/tesseract.js/dist/worker.min.js';
   else if(P.includes('tesseract.js-core'))f=NM+'/tesseract.js-core/'+path.basename(P);else if(P.includes('@tesseract.js-data/eng'))f=NM+'/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz';
   if(f&&fs.existsSync(f))return r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.wasm')?'application/wasm':f.endsWith('.js')?'text/javascript':'application/octet-stream',headers:{'access-control-allow-origin':'*'}});return r.fulfill({status:404,body:''})}
  if(u.hostname==='www.gstatic.com')return r.fulfill({body:u.pathname.includes('app-compat')?mock:'',contentType:'text/javascript'});
  if(u.hostname==='app.test'){let f=u.pathname==='/'?'/index.html':u.pathname;if(f==='/firebase-config.js')return r.fulfill({body:'window.FIREBASE_CONFIG={apiKey:"x"};window.OWNER_UID="LEO123";',contentType:'text/javascript'});
   if(f==='/sw.js')return r.fulfill({status:404,body:''});try{return r.fulfill({body:fs.readFileSync(path.join(root,f)),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':undefined})}catch(e){return r.fulfill({status:404,body:''})}}
  if(/fonts\./.test(u.hostname))return r.fulfill({body:'',contentType:'text/css'});return r.abort()});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://app.test/#controlla');await p.waitForTimeout(800);
 console.log('pulsante visibile:',await p.isVisible('#ck-photo-l'));
const ATTESE={'feraligatr-it.jpg':'Feraligatr 12/165','karen-promo.jpg':'Karen XY177','mareep-neo.jpg':'Mareep 65/111','pikachu-it.jpg':'Pikachu 58/102','totodile-en.jpg':'Totodile 134/165'};const male=[];
 for(const f of fs.readdirSync(path.join(__dirname,process.env.DIR||'ocrimg')).sort()){const t0=Date.now();
  await p.setInputFiles('#ck-photo',path.join(__dirname,process.env.DIR||'ocrimg',f));
  await p.waitForFunction(()=>!document.getElementById('ck-photo-l').classList.contains('busy'),null,{timeout:90000});
  const o=await p.evaluate(()=>({q:document.getElementById('ck-q').value,st:document.getElementById('ck-status').textContent,v:(document.querySelector('#ck-out .ck-badge')||{}).textContent,h:(document.querySelector('#ck-out h3')||{}).textContent}));
  if(ATTESE[f]&&o.q!==ATTESE[f])male.push(f+': '+o.q);console.log(`\n${f} (${((Date.now()-t0)/1000).toFixed(1)}s)\n  query: ${o.q}\n  esito: ${o.v} · ${o.h||''}\n  stato: ${o.st}`)}
 await p.screenshot({path:'ocr-last.png'});
 console.log('\ncdn:',[...hits].join(' | '));console.log('errori:',errs);await b.close();if(male.length){console.log('LETTURE SBAGLIATE:',male);process.exit(1)}})();
