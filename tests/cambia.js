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
 const leo=await page(b,{...devices['iPhone 13']},'leo');
 await leo.goto('http://app.test/');await leo.waitForTimeout(500);
 await leo.click('#login-open');await leo.fill('#lg-email','leo@x.it');await leo.fill('#lg-pw','segreta');await leo.click('#login button[type=submit]');await leo.waitForTimeout(1200);
 console.log('ruolo:',await leo.evaluate(()=>document.body.className));
 const before=await leo.evaluate(()=>({n:byId["27-1"].n,s:byId["27-1"].s,st:getS("27-1")}));console.log('27-1 prima:',before);
 await leo.click('#slot-27-1');await leo.waitForTimeout(150);
 console.log('pulsante:',await leo.textContent('#sh-change'),'visibile',await leo.isVisible('#sh-change'));
 await leo.click('#sh-change');await leo.waitForTimeout(100);
 console.log('form visibile:',await leo.isVisible('#cc-form'),'seg stato visibile:',await leo.isVisible('#sh-seg'));
 await leo.fill('#cc-n','Cinturanera');await leo.fill('#cc-s','Trionfi 85/102');await leo.waitForTimeout(300);
 console.log('avvisi dup:',await leo.textContent('#cc-warn'));
 await leo.screenshot({path:path.join(__dirname,'cambia-form.png')});
 await leo.fill('#cc-n','Jasmine');await leo.fill('#cc-s','Team Up 145/181');await leo.click('#cc-arita');await leo.click('#cc-st [data-v="1"]');await leo.waitForTimeout(200);
 console.log('avvisi ok:',await leo.textContent('#cc-warn'));
 await leo.click('#cc-form button[type=submit]');await leo.waitForTimeout(400);
 const after=await leo.evaluate(()=>({n:byId["27-1"].n,s:byId["27-1"].s,f:byId["27-1"].f,st:getS("27-1"),tag:!!document.querySelector('#slot-27-1 .chg-tag'),sh:document.getElementById('sh-chg').textContent}));console.log('27-1 dopo:',after);
 await leo.screenshot({path:path.join(__dirname,'cambia-dopo.png')});
 let s=await store(leo);console.log('db modifiche:',JSON.stringify(s['binder/modifiche']).slice(0,300),'\n stato remoto 27-1:',s['binder/state'].slots['27-1']);
 // canonSet / guessCard
 console.log('canon:',await leo.evaluate(()=>[canonSet("trionfi 85/102"),canonSet("Team Up 145/181 · Full Art"),JSON.stringify(guessCard("Jasmine Team Up 145/181")),JSON.stringify(guessCard("Lugia Neo Genesis 9/111 holo")),JSON.stringify(guessCard("Morty 120/123"))]));
 // l'amico vede la carta nuova, senza etichetta
 const amico=await page(b,{viewport:{width:1280,height:900}},'amico');
 await amico.addInitScript(s=>{localStorage.setItem('mockfb-store',s)},JSON.stringify(s));
 await amico.goto('http://app.test/');await amico.waitForTimeout(700);
 console.log('amico vede:',await amico.evaluate(()=>({n:byId["27-1"].n,tag:!!document.querySelector('#slot-27-1 .chg-tag'),btn:getComputedStyle(document.getElementById('sh-change').parentNode).display,face:document.querySelector('#slot-27-1 .nm').textContent})));
 // l'amico suggerisce un cambio su 9-0, Leo lo applica dalle Proposte
 await amico.evaluate(()=>{location.hash='suggerisci'});await amico.waitForTimeout(150);await amico.fill('#sg-slot-q','9');await amico.waitForTimeout(150);
 const pick=await amico.evaluate(()=>{const b=document.querySelector('#sg-res [data-pick]');return b&&b.dataset.pick});
 await amico.click(`[data-pick="${pick}"]`);await amico.fill('#sg-new','Falkner Unleashed 82/95');await amico.fill('#sg-name','Marco');await amico.click('#sg-form button[type=submit]');await amico.waitForTimeout(500);
 s=await store(amico);
 await leo.evaluate(x=>localStorage.setItem('mockfb-store',x),JSON.stringify(s));await leo.reload();await leo.waitForTimeout(1000);
 await leo.evaluate(()=>{location.hash='proposte'});await leo.waitForTimeout(300);
 console.log('pulsante applica:',await leo.textContent('[data-pa=apply]'),'| cambi elencati:',await leo.locator('#mods-list .sg-item').count());
 await leo.screenshot({path:path.join(__dirname,'cambia-proposte.png'),fullPage:true});
 await leo.click('[data-pa=apply]');await leo.waitForTimeout(400);
 console.log('precompilato:',await leo.inputValue('#cc-n'),'|',await leo.inputValue('#cc-s'),'| ref:',await leo.textContent('#cc-ref'),'| slot',pick);
 await leo.click('#cc-form button[type=submit]');await leo.waitForTimeout(400);
 s=await store(leo);console.log('proposta:',Object.values(s).filter(v=>v&&v.kind==='suggerimento').map(v=>v.slot+' '+v.status),'| mod',pick,':',s['binder/modifiche'].slots[pick]&&s['binder/modifiche'].slots[pick].n);
 // ripristino dall'elenco
 await leo.click('#sh-close');await leo.evaluate(()=>{location.hash='proposte'});await leo.waitForTimeout(300);
 await leo.click('#mods-list [data-md=undo][data-id="27-1"]');await leo.waitForTimeout(400);
 s=await store(leo);console.log('dopo ripristino 27-1:',await leo.evaluate(()=>({n:byId["27-1"].n,s:byId["27-1"].s,st:getS("27-1")})),'db:',s['binder/modifiche'].slots['27-1'],'cambi rimasti:',await leo.locator('#mods-list .sg-item').count());
 // l'amico non può scrivere le modifiche
 const deny=await amico.evaluate(()=>firebase.firestore().doc('binder/modifiche').set({slots:{}}).then(()=>'scritto',e=>'bloccato '+e.code));console.log('scrittura amico:',deny);
 console.log('errori:',[...leo.errs,...amico.errs]);await b.close()})();
