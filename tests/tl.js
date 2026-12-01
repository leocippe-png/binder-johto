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
(async()=>{const b=await chromium.launch();const ctx0=null;
 const leo=await page(b,{...devices['iPhone 13']},'leo');
 await leo.goto('http://app.test/');await leo.waitForTimeout(500);
 await leo.click('#login-open');await leo.fill('#lg-email','leo@x.it');await leo.fill('#lg-pw','segreta');await leo.click('#login button[type=submit]');await leo.waitForTimeout(1200);
 // 1) cambia con ricerca
 await leo.evaluate(()=>open(byId["29-4"]));await leo.click('#sh-change');await leo.fill('#cc-q','Cinturanera');await leo.waitForTimeout(900);
 console.log('risultati:',await leo.locator('#cc-res .tq-it').count(),'|',await leo.textContent('#cc-qh'));
 await leo.click('#cc-res .tq-it');await leo.waitForTimeout(500);
 console.log('compilato:',await leo.inputValue('#cc-n'),'|',await leo.inputValue('#cc-s'),'| anteprima:',await leo.getAttribute('#cc-prev-img','src'));
 await leo.screenshot({path:path.join(__dirname,'t-cerca.png')});
 await leo.click('#cc-form button[type=submit]');await leo.waitForTimeout(400);
 let s=await store(leo);const m=s['binder/modifiche'].slots['29-4'];console.log('mod:',m.n,'|',m.s,'|',m.img,'|',m.en,'| img tasca:',await leo.evaluate(()=>document.querySelector('#slot-29-4 img').src));
 // 2) rimettere l'originale scrivendolo a mano = annulla
 const base=await leo.evaluate(()=>BASE["29-4"]);await leo.click('#sh-change');await leo.fill('#cc-n',base.n);await leo.fill('#cc-s',base.s);await leo.click('#cc-form button[type=submit]');await leo.waitForTimeout(400);
 s=await store(leo);console.log('torna originale:',s['binder/modifiche'].slots['29-4'],await leo.evaluate(()=>byId["29-4"].n));
 // 3) scegli immagine
 await leo.evaluate(()=>open(byId["27-5"]));await leo.click('#sh-pick');await leo.waitForTimeout(900);console.log('pick risultati:',await leo.locator('#pk-res .tq-it').count(),await leo.inputValue('#pk-q'));
 await leo.click('#pk-res .tq-it');await leo.waitForTimeout(400);s=await store(leo);console.log('immagine scelta:',s['binder/immagini'].ids['27-5'],'| tasca:',await leo.evaluate(()=>document.querySelector('#slot-27-5 img').src));
 // 4) scambio: 2-6 (nel binder) <-> 2-0
 const pre=await leo.evaluate(()=>({a:[byId["2-6"].n,getS("2-6")],b:[byId["2-0"].n,getS("2-0")]}));
 await leo.evaluate(()=>open(byId["2-6"]));await leo.click('#sh-swap');await leo.fill('#sw-q','2');await leo.waitForTimeout(200);await leo.click('[data-sw="2-0"]');console.log('avviso scambio:',await leo.textContent('#sw-warn'));await leo.click('#sw-ok');await leo.waitForTimeout(400);
 const post=await leo.evaluate(()=>({mods:JSON.stringify([MODS['2-6']&&MODS['2-6'].n,MODS['2-0']&&MODS['2-0'].n]),a:[byId["2-6"].n,getS("2-6")],b:[byId["2-0"].n,getS("2-0")]}));s=await store(leo);console.log('scambio prima',JSON.stringify(pre),'dopo',JSON.stringify(post),'stato remoto',s['binder/state'].slots['2-6'],s['binder/state'].slots['2-0']);
 // 5) senza rete
 await leo.context().setOffline(true);await leo.waitForTimeout(300);console.log('offline:',await leo.textContent('#sync'));await leo.context().setOffline(false);await leo.waitForTimeout(300);console.log('online:',await leo.textContent('#sync'));
 console.log('errori:',leo.errs);await b.close()})();
