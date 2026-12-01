const {chromium,devices}=require('playwright');const fs=require('fs');const path=require('path');
const root=path.join(__dirname,'..');const mock=fs.readFileSync(path.join(__dirname,'mockfb.js'),'utf8');
async function page(b,opts,label){const ctx=await b.newContext(opts);
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());
  if(u.hostname==='www.gstatic.com')return r.fulfill({body:u.pathname.includes('app-compat')?mock:'',contentType:'text/javascript'});
  if(u.hostname==='app.test'){let f=u.pathname==='/'?'/index.html':u.pathname;if(f==='/firebase-config.js')return r.fulfill({body:'window.FIREBASE_CONFIG={apiKey:"x"};window.OWNER_UID="LEO123";',contentType:'text/javascript'});
   try{return r.fulfill({body:fs.readFileSync(path.join(root,f)),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':undefined})}catch(e){return r.fulfill({status:404,body:''})}}
  if(/fonts\./.test(u.hostname))return r.fulfill({body:'',contentType:'text/css'});
  return r.abort()});
 const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(label+': '+e.message));return p}
(async()=>{const b=await chromium.launch();
 // 1) Leo entra: il database è vuoto, le spunte iniziali vengono importate
 const leo=await page(b,{viewport:{width:1280,height:900}},'leo');
 await leo.goto('http://app.test/');await leo.waitForTimeout(600);
 console.log('prima:',await leo.evaluate(()=>document.body.className),await leo.isVisible('#login-open'));
 await leo.click('#login-open');await leo.fill('#lg-email','leo@x.it');await leo.fill('#lg-pw','sbagliata');await leo.click('#login button[type=submit]');await leo.waitForTimeout(200);
 console.log('errore:',await leo.textContent('#lg-err'));
 await leo.fill('#lg-pw','segreta');await leo.click('#login button[type=submit]');await leo.waitForTimeout(1200);
 console.log('ERR',leo.errs);console.log('dopo login:',await leo.evaluate(()=>document.body.className),await leo.textContent('#sync'),'stato remoto:',await leo.evaluate(()=>Object.keys((JSON.parse(localStorage.getItem('mockfb-store'))['binder/state']||{}).slots||{}).length));
 await leo.click('#slot-2-1');await leo.click('#st2');await leo.waitForTimeout(300);
 const store=await leo.evaluate(()=>localStorage.getItem('mockfb-store'));
 // 2) un amico senza account: vede i progressi, manda una carta
 const amico=await page(b,{...devices['iPhone 13']},'amico');
 await amico.addInitScript(s=>{localStorage.setItem('mockfb-store',s)},store);
 await amico.goto('http://app.test/');await amico.waitForTimeout(700);
 console.log('amico:',await amico.evaluate(()=>document.body.className),await amico.textContent('#sync'),'2-1 =',await amico.evaluate(()=>getS("2-1")));
 await amico.click('#slot-2-0');await amico.waitForTimeout(150);
 await amico.click('#sh-close');await amico.click('#slot-2-4');await amico.click('#sh-offer');await amico.click('#sh-close');
 await amico.evaluate(()=>{location.hash='ce-lho'});await amico.waitForTimeout(200);await amico.fill('#of-name','Marco');await amico.click('#offer-go');await amico.waitForTimeout(500);
 console.log('toast:',await amico.textContent('#vtoast'));
 await amico.evaluate(()=>{location.hash='suggerisci'});await amico.waitForTimeout(150);await amico.fill('#sg-slot-q','27');await amico.waitForTimeout(150);await amico.click('[data-pick="27-1"]');await amico.fill('#sg-new','Jasmine 145/181');await amico.click('#sg-form button[type=submit]');await amico.waitForTimeout(500);
 console.log('toast2:',await amico.textContent('#vtoast'));
 await amico.screenshot({path:'test/amico.png'});
 const store2=await amico.evaluate(()=>localStorage.getItem('mockfb-store'));
 console.log('messaggi:',Object.entries(JSON.parse(store2)).filter(([k])=>k.startsWith('messaggi/')).map(([k,v])=>v.kind+' '+(v.slot||v.slots)+' da '+v.from));
 // 3) Leo vede i messaggi in Proposte
 await leo.evaluate(s=>localStorage.setItem('mockfb-store',s),store2);await leo.reload();await leo.waitForTimeout(900);
 await leo.evaluate(()=>{location.hash='proposte'});await leo.waitForTimeout(300);
 console.log('proposte:',await leo.textContent('#sum-prop'));await leo.screenshot({path:'test/leo-proposte.png',fullPage:true});
 await leo.click('[data-ps=fatta]');await leo.waitForTimeout(200);console.log('stato salvato:',await leo.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('mockfb-store'))).filter(v=>v&&v.kind).map(v=>v.status)));
 console.log('errori:',[...leo.errs,...amico.errs]);await b.close()})();
