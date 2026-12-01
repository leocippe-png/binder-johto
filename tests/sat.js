const {chromium,devices}=require('playwright');const fs=require('fs');const path=require('path');
const root=path.join(__dirname,'..');const mock=fs.readFileSync(path.join(__dirname,'mockfb.js'),'utf8');
async function page(b,opts,label){const ctx=await b.newContext(opts);
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());
  if(u.hostname==='www.gstatic.com')return r.fulfill({body:u.pathname.includes('app-compat')?mock:'',contentType:'text/javascript'});
  if(u.hostname==='app.test'){let f=u.pathname==='/'?'/index.html':u.pathname;if(f==='/firebase-config.js')return r.fulfill({body:'window.FIREBASE_CONFIG={apiKey:"x"};window.OWNER_UID="LEO123";',contentType:'text/javascript'});
   if(f==='/sw.js')return r.fulfill({status:404,body:''});
   try{return r.fulfill({body:fs.readFileSync(path.join(root,f)),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':undefined})}catch(e){return r.fulfill({status:404,body:''})}}
  if(u.hostname==='assets.tcgdex.net')return r.fulfill({body:fs.readFileSync(path.join(__dirname,'amico.png')),contentType:'image/png',headers:{'access-control-allow-origin':'*'}});if(u.hostname==='api.tcgdex.net'){let b='[]';if(/\/it\/cards\?name=Cinturanera/.test(u.pathname+u.search))b=JSON.stringify([{id:'sv08.5-096',localId:'096',name:'Allenamento di Cinturanera',image:'https://assets.tcgdex.net/it/sv/sv08.5/096'},{id:'A4-1',localId:'1',name:'Cinturanera',image:'https://assets.tcgdex.net/it/tcgp/A4/1'}]);else if(/\/en\/cards\?name=Jasmine/.test(u.pathname+u.search))b=JSON.stringify([{id:'sm9-145',localId:'145',name:'Jasmine',image:'https://assets.tcgdex.net/en/sm/sm9/145'},{id:'sm9-177',localId:'177',name:'Jasmine',image:'https://assets.tcgdex.net/en/sm/sm9/177'}]);else if(/en\/sets\/sv08.5/.test(u.pathname))b=JSON.stringify({name:'Prismatic Evolutions',cardCount:{official:131}});else if(/en\/cards\/sv08.5-096/.test(u.pathname))b=JSON.stringify({name:"Black Belt's Training"});return r.fulfill({body:b,contentType:'application/json',headers:{'access-control-allow-origin':'*'}})}if(/fonts\./.test(u.hostname))return r.fulfill({body:'',contentType:'text/css'});
  return r.abort()});
 const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(label+': '+e.message));return p}
const store=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('mockfb-store')||'{}'));
(async()=>{const b=await chromium.launch();const o={viewport:{width:390,height:1100}};
 const leo=await page(b,o,'leo');await leo.goto('http://app.test/');await leo.waitForTimeout(500);
 await leo.click('#login-open');await leo.fill('#lg-email','leo@x.it');await leo.fill('#lg-pw','segreta');await leo.click('#login button[type=submit]');await leo.waitForTimeout(1200);
 let s=await store(leo);
 const am=await page(b,o,'am');await am.addInitScript(x=>{if(!sessionStorage.i){sessionStorage.i=1;localStorage.setItem('mockfb-store',x)}},JSON.stringify(s));await am.goto('http://app.test/#suggerisci');await am.waitForTimeout(700);
 await am.fill('#sg-slot-q','27');await am.waitForTimeout(150);await am.click('[data-pick="27-1"]');await am.fill('#sg-new','Jasmine');await am.click('#sg-qb');await am.waitForTimeout(700);
 await am.click('#sg-res2 .tq-it');await am.waitForTimeout(400);console.log('proposta compilata:',await am.inputValue('#sg-new'));await am.fill('#sg-name','Marco');await am.click('#sg-form button[type=submit]');await am.waitForTimeout(500);
 await am.evaluate(()=>{toggleOffer('2-0',true);toggleOffer('3-0',true);location.hash='ce-lho'});await am.waitForTimeout(300);console.log('bottone:',await am.textContent('#offer-go'));await am.click('#offer-go');await am.waitForTimeout(600);
 console.log('dopo invio:',await am.textContent('#offer-go'),'|',await am.locator('.of-sent').count());await am.evaluate(()=>toggleOffer('3-1',true));await am.waitForTimeout(200);console.log('con una nuova:',await am.textContent('#offer-go'));
 await am.screenshot({path:'z1.png'});
 s=await store(am);await leo.evaluate(x=>localStorage.setItem('mockfb-store',x),JSON.stringify(s));await leo.reload();await leo.waitForTimeout(1000);await leo.evaluate(()=>{location.hash='proposte'});await leo.waitForTimeout(400);
 console.log('proposte con immagine:',await leo.locator('.px-pro').count(),'miniature:',await leo.locator('#px-list .th').count());await leo.screenshot({path:'z2.png',fullPage:true});
 await leo.click('[data-pa=ord]');await leo.waitForTimeout(300);console.log('ordinata:',await leo.evaluate(()=>[...document.querySelectorAll('[data-pa=ord]')].map(b=>b.dataset.slot).join(',')+' 2-0='+getS('2-0')+' 3-0='+getS('3-0')+' st3-0 '+state['3-0']));
 await leo.click('[data-pa=apply]');await leo.waitForTimeout(900);console.log('applica:',await leo.inputValue('#cc-n'),'|',await leo.inputValue('#cc-s'),'|',await leo.getAttribute('#cc-prev-img','src'));
 await leo.click('#sh-close');await leo.evaluate(()=>{location.hash='controlla'});await leo.fill('#ck-q','5/111');await leo.waitForTimeout(400);await leo.screenshot({path:'z3.png'});
 await leo.evaluate(()=>{location.hash='mancolista-stampe'});await leo.waitForTimeout(300);await leo.click('#nofile-stampe');await leo.screenshot({path:'z4.png'});
 console.log('errori:',leo.errs,am.errs);await b.close()})();
