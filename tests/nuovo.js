const {chromium,devices}=require('playwright');const fs=require('fs');const path=require('path');
const root=path.join(__dirname,'..');const mock=fs.readFileSync(path.join(__dirname,'mockfb.js'),'utf8');
async function page(b,opts,label){const ctx=await b.newContext(opts);
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());
  if(u.hostname==='www.gstatic.com')return r.fulfill({body:u.pathname.includes('app-compat')?mock:'',contentType:'text/javascript'});
  if(u.hostname==='app.test'){let f=u.pathname==='/'?'/index.html':u.pathname;if(f==='/firebase-config.js')return r.fulfill({body:'window.FIREBASE_CONFIG={apiKey:"x"};window.OWNER_UID="LEO123";',contentType:'text/javascript'});
   if(f==='/sw.js')return r.fulfill({status:404,body:''});
   try{return r.fulfill({body:fs.readFileSync(path.join(root,f)),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':undefined})}catch(e){return r.fulfill({status:404,body:''})}}
  if(/fonts\./.test(u.hostname))return r.fulfill({body:'',contentType:'text/css'});
  return r.abort()});
 const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(label+': '+e.message));return p}
const store=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('mockfb-store')||'{}'));
(async()=>{const b=await chromium.launch();
 const leo=await page(b,{viewport:{width:1280,height:900}},'leo');
 await leo.goto('http://app.test/');await leo.waitForTimeout(500);
 await leo.click('#login-open');await leo.fill('#lg-email','leo@x.it');await leo.fill('#lg-pw','segreta');await leo.click('#login button[type=submit]');await leo.waitForTimeout(1200);
 // carica un'immagine per la stampa 2-0... trova una stampa
 const pid=await leo.evaluate(()=>all.find(x=>x.t==="p"&&x.page===26).id);
 await leo.click('#slot-'+pid);await leo.setInputFiles('#sh-up',path.join(__dirname,'amico.png'));await leo.waitForTimeout(300);
 console.log('crop visibile:',await leo.isVisible('#up-crop'),'seg nascosto:',!(await leo.isVisible('#sh-seg')));
 await leo.fill('#up-z','1.6');const cv=await leo.locator('#up-cv').boundingBox();await leo.mouse.move(cv.x+100,cv.y+100);await leo.mouse.down();await leo.mouse.move(cv.x+60,cv.y+130);await leo.mouse.up();
 await leo.screenshot({path:path.join(__dirname,'n-crop.png')});
 await leo.click('#up-save');await leo.waitForTimeout(500);
 let s=await store(leo);console.log('immagine salvata:',(s['stampe/'+pid]||{}).img?.length,'indice:',JSON.stringify(s['binder/immagini']).slice(0,80),'| img nella tasca:',await leo.evaluate(id=>!!document.querySelector('#slot-'+id+' img[src^="data:"]'),pid));
 // sfoglia
 await leo.click('#sh-close');await leo.click('[data-bm=sf]');await leo.waitForTimeout(200);await leo.evaluate(()=>goSpread(13));await leo.waitForTimeout(300);
 console.log('sfoglia:',await leo.evaluate(()=>({tasche:document.querySelectorAll('#sf .slot').length,ghost:document.querySelectorAll('#sf .slot.ghost').length,grid:document.getElementById('binder').hidden,head:document.querySelector('.sf-head h2').textContent})));
 await leo.screenshot({path:path.join(__dirname,'n-sfoglia-oggi.png')});await leo.click('[data-sfv=finito]');await leo.waitForTimeout(200);await leo.screenshot({path:path.join(__dirname,'n-sfoglia-finito.png')});
 await leo.keyboard.press('ArrowRight');await leo.waitForTimeout(200);console.log('freccia ->',await leo.evaluate(()=>curSp));
 s=await store(leo);
 // amico: vede l'immagine, manda un suggerimento
 const am=await page(b,{...devices['iPhone 13']},'amico');await am.addInitScript(x=>{if(!sessionStorage.getItem('i')){sessionStorage.setItem('i',1);localStorage.setItem('mockfb-store',x)}},JSON.stringify(s));
 await am.goto('http://app.test/#suggerisci');await am.waitForTimeout(700);
 await am.fill('#sg-slot-q','9');await am.waitForTimeout(150);const pick=await am.evaluate(()=>document.querySelector('#sg-res [data-pick]').dataset.pick);await am.click(`[data-pick="${pick}"]`);
 await am.fill('#sg-new','Falkner Unleashed 82/95');await am.fill('#sg-name','Marco');await am.click('#sg-form button[type=submit]');await am.waitForTimeout(600);
 s=await store(am);
 // Leo risponde e applica
 await leo.evaluate(x=>localStorage.setItem('mockfb-store',x),JSON.stringify(s));await leo.reload();await leo.waitForTimeout(1000);await leo.evaluate(()=>{location.hash='proposte'});await leo.waitForTimeout(300);
 await leo.fill('textarea[data-pr]','Bellissima, la cerco!');await leo.click('[data-pa=reply]');await leo.waitForTimeout(300);
 await leo.click('[data-pa=apply]');await leo.waitForTimeout(300);await leo.click('#cc-form button[type=submit]');await leo.waitForTimeout(400);
 console.log('credito:',await leo.textContent('#sh-cons'));
 s=await store(leo);
 // amico vede risposta e diario
 await am.evaluate(x=>localStorage.setItem('mockfb-store',x),JSON.stringify(s));await am.reload();await am.waitForTimeout(900);
 console.log('risposte amico:',await am.textContent('#sg-mine'));
 await am.screenshot({path:path.join(__dirname,'n-risposte.png'),fullPage:false});
 await am.evaluate(()=>{location.hash='diario'});await am.waitForTimeout(400);console.log('diario:',await am.locator('.dia-it').count(),'|',(await am.textContent('#dia')).slice(0,200));
 await am.screenshot({path:path.join(__dirname,'n-diario.png')});
 console.log('errori:',[...leo.errs,...am.errs]);await b.close()})();
