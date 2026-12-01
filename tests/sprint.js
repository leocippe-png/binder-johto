const {chromium,devices}=require('playwright');const fs=require('fs');const path=require('path');
const root=process.env.ROOT||path.join(__dirname,'..');const mock=fs.readFileSync(path.join(__dirname,'mockfb.js'),'utf8');
const fail=[];const ok=(c,m)=>{console.log((c?'ok  ':'NO  ')+m);if(!c)fail.push(m)};
async function page(b,opts){const ctx=await b.newContext(opts);
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());
  if(u.hostname==='api.tcgdex.net'){const m=u.pathname.match(/\/v2\/en\/cards\/(.+)$/);if(m){const id=decodeURIComponent(m[1]);
    return r.fulfill({body:JSON.stringify({id,pricing:{cardmarket:{updated:'2026-11-30T16:33:32Z',idProduct:1000+id.length,trend:20}}}),contentType:'application/json',headers:{'access-control-allow-origin':'*'}})}
   return r.fulfill({body:'[]',contentType:'application/json',headers:{'access-control-allow-origin':'*'}})}
  if(u.hostname==='www.gstatic.com')return r.fulfill({body:u.pathname.includes('app-compat')?mock:'',contentType:'text/javascript'});
  if(u.hostname==='app.test'){let f=u.pathname==='/'?'/index.html':u.pathname;if(f==='/firebase-config.js')return r.fulfill({body:'window.FIREBASE_CONFIG={apiKey:"x"};window.OWNER_UID="LEO123";',contentType:'text/javascript'});
   if(f==='/sw.js')return r.fulfill({status:404,body:''});try{return r.fulfill({body:fs.readFileSync(path.join(root,f)),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':undefined})}catch(e){return r.fulfill({status:404,body:''})}}
  if(/fonts\./.test(u.hostname))return r.fulfill({body:'',contentType:'text/css'});return r.abort()});
 const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));return p}
(async()=>{const b=await chromium.launch();
 // B6: un amico incontra un errore → finisce nel registro
 const a=await page(b,{viewport:{width:390,height:800}});await a.goto('http://app.test/');await a.waitForTimeout(700);
 await a.evaluate(()=>{setTimeout(()=>{throw new Error("prova del registro errori")},0)});await a.waitForTimeout(400);
 const st=await a.evaluate(()=>JSON.parse(localStorage.getItem('mockfb-store')||'{}'));const errs=Object.keys(st).filter(k=>k.startsWith('errori/')).map(k=>st[k]);
 ok(errs.length===1&&errs[0].m.includes('prova del registro')&&errs[0].v&&errs[0].r==='viewer','B6 errore dell\'amico salvato nel registro');
 ok(!(await a.isVisible('#err-chip')),'B6 l\'amico non vede il registro');
 // Leo
 const p=await page(b,{...devices['iPhone 13']});await p.addInitScript(s=>{if(!sessionStorage.getItem('x')){localStorage.setItem('mockfb-store',s);sessionStorage.setItem('x',1)}},JSON.stringify(st));
 await p.goto('http://app.test/');await p.waitForTimeout(500);await p.click('#login-open');await p.fill('#lg-email','leo@x.it');await p.fill('#lg-pw','segreta');await p.click('#login button[type=submit]');await p.waitForTimeout(1300);
 ok(await p.isVisible('#err-chip')&&/1 errore/.test(await p.textContent('#err-chip')),'B6 Leo vede «⚠ 1 errore»');
 await p.click('#err-chip');await p.waitForTimeout(300);ok(/prova del registro/.test(await p.textContent('#v-diario')),'B6 il Diario mostra l\'errore');
 await p.click('#err-clear');await p.waitForTimeout(300);ok(!(await p.isVisible('#err-chip')),'B6 «Ho visto, cancellali» svuota il registro');
 // B5: il banner esiste e il pulsante ricarica
 ok(await p.evaluate(()=>!!document.getElementById('upd')&&document.getElementById('upd').hidden),'B5 avviso di nuova versione presente e nascosto');
 // B3: prezzo pagato dalla scheda
 await p.goto('http://app.test/#binder');await p.waitForTimeout(700);await p.evaluate(()=>setSlot('2-8',2));await p.click('#slot-2-8');await p.waitForTimeout(500);
 ok(await p.isVisible('#sh-pz'),'B3 campo «Pagata» nella scheda di una carta nel binder');
 await p.fill('#sh-pz','35,50');await p.dispatchEvent('#sh-pz','change');await p.waitForTimeout(200);
 ok(await p.evaluate(()=>M('2-8').pz===35.5&&/^\d{4}-\d\d-\d\d$/.test(M('2-8').pd)),'B3 prezzo e data salvati');
 const href=await p.getAttribute('#sh-cm','href');ok(/idProduct=\d+&language=5&minCondition=2/.test(href),'B1 link Cardmarket IT nella scheda: '+href);
 await p.click('#sh-close');
 // B2 + B3 nella sezione Valore
 await p.evaluate(()=>{VSTORIA["2026-11-28"]={b:900,m:3400};VSTORIA["2026-11-30"]={b:1000,m:3300}});
 await p.click('.tabbar [data-view="valore"]');await p.waitForFunction(()=>!/Scarico/.test(document.getElementById('v-valore').textContent),null,{timeout:30000});await p.waitForTimeout(300);
 ok(await p.isVisible('.vl-chart svg'),'B2 grafico del valore visibile');
 ok(/Speso finora 36 € per 1 carta/.test(await p.textContent('.vl-spent')),'B3 «speso finora» in testa: '+(await p.textContent('.vl-spent')));
 const l=await p.getAttribute('.vl-row a[href*="cardmarket"]','href');ok(/language=5/.test(l),'B1 link Cardmarket IT nelle righe');
 await p.screenshot({path:path.join(__dirname,'sprint-valore.png')});
 // B1 condizione dichiarata → minCondition
 await p.evaluate(()=>setMeta('2-8',{c:'EX'}));await p.evaluate(()=>{open(byIdA['2-8'])});await p.waitForTimeout(200);ok(/minCondition=3/.test(await p.getAttribute('#sh-cm','href')),'B1 la condizione EX filtra da Excellent in su');
 // B3 mancolista: campo Pagata su carta ordinata
 await p.evaluate(()=>{setSlot('2-0',1)});await p.goto('http://app.test/#mancolista-carte');await p.waitForTimeout(600);
 ok(await p.evaluate(()=>{WL.carte.open.add('2-0');renderLists();return !!document.querySelector('[data-act="pz"][data-id="2-0"]')}),'B3 «Pagata» nella mancolista per le carte ordinate');
 const all=[...a.errs,...p.errs].filter(m=>!m.includes('prova del registro'));console.log('errori:',all);if(all.length)fail.push('errori pagina');
 await b.close();if(fail.length){console.log('FALLITE:',fail.length);process.exit(1)}})();
