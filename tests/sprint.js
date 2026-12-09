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
 ok(!(await p.$('#sh-pz')),'B25 niente campo «Pagata» nella scheda');
 const href=await p.getAttribute('#sh-cm','href');ok(/idProduct=\d+&language=5&minCondition=2/.test(href),'B1 link Cardmarket IT nella scheda: '+href);
 await p.click('#sh-close');
 // B2 + B3 nella sezione Valore
 await p.evaluate(()=>{VSTORIA["2026-11-28"]={b:900,m:3400};VSTORIA["2026-11-30"]={b:1000,m:3300}});
 await p.click('.tabbar [data-view="valore"]');await p.waitForFunction(()=>!/Scarico/.test(document.getElementById('v-valore').textContent),null,{timeout:30000});await p.waitForTimeout(300);
 ok(await p.isVisible('.vl-chart svg'),'B2 grafico del valore visibile');
 ok(!(await p.$('.vl-spent')),'B25 niente «speso finora» nella sezione Valore');
 const l=await p.getAttribute('.vl-row a[href*="cardmarket"]','href');ok(/language=5/.test(l),'B1 link Cardmarket IT nelle righe');
 await p.screenshot({path:path.join(__dirname,'sprint-valore.png')});
 // B1 condizione dichiarata → minCondition
 await p.evaluate(()=>setMeta('2-8',{c:'EX'}));await p.evaluate(()=>{open(byIdA['2-8'])});await p.waitForTimeout(200);ok(/minCondition=3/.test(await p.getAttribute('#sh-cm','href')),'B1 la condizione EX filtra da Excellent in su');
 // B9: soglie in mancolista e credito da spendere
 await p.keyboard.press('Escape');await p.waitForTimeout(200);
 await p.goto('http://app.test/#mancolista-carte');await p.waitForTimeout(700);
 ok(await p.evaluate(()=>document.querySelectorAll('#v-carte .pill.deal').length>100),'B9 soglia «affare» accanto alle mancanti in mancolista');
 ok(await p.evaluate(()=>{WL.carte.open.add('2-0');renderLists();return !document.querySelector('[data-act="pz"]')}),'B25 niente «Pagata» in mancolista');
 const pri=await p.evaluate(()=>{const c=all.filter(x=>x.t==='c'&&getS(x.id)===0&&soglie(x)&&soglie(x).fair>15&&soglie(x).fair<50).at(-1);setMeta(c.id,{p:1});return itName(c.n)});
 await p.click('.tabbar [data-view="valore"]');await p.waitForTimeout(400);await p.click('[data-vt="miss"]');await p.waitForTimeout(200);
 await p.fill('#vl-cred','60');await p.dispatchEvent('#vl-cred','change');await p.waitForTimeout(300);
 const cr=await p.evaluate(()=>({t:document.querySelector('.vl-cred').textContent,n:document.querySelectorAll('.vl-cred li').length,first:(document.querySelector('.vl-cred li')||{}).textContent||''}));
 ok(cr.n>0&&/A prezzo giusto ci stanno/.test(cr.t)&&/★/.test(cr.first)&&cr.first.startsWith(pri),'B9 con 60 € propone '+cr.n+' carte, prima la prioritaria: '+cr.first.slice(0,60));
 ok(await p.evaluate(()=>document.querySelectorAll('.vl-soglie').length>0),'B9 soglie nelle righe delle mancanti');
 ok(await p.evaluate(()=>all.filter(x=>x.t==='c'&&soglie(x)).every(x=>soglie(x).est>=VCFG.min)),'B9 nessuna soglia sotto il prezzo minimo ('+(await p.evaluate(()=>VCFG.min))+' €)');
 await p.screenshot({path:path.join(__dirname,'sprint2-credito.png')});
 // B24: verdetto sul prezzo trovato
 await p.goto('http://app.test/#controlla');await p.waitForTimeout(500);await p.fill('#ck-q','Mareep 65/111');await p.waitForTimeout(400);
 ok(await p.isVisible('[data-ckp]'),'B24 campo «Prezzo trovato» per una carta che manca');
 const est=await p.evaluate(()=>soglie(byIdA['7-6']).est);
 const pv=async(v,c)=>{if(c){await p.selectOption('[data-ckc]',c)}await p.fill('[data-ckp]',String(v).replace('.',','));await p.waitForTimeout(150);return p.textContent('.ck-pv')};
 const a1=await pv((est*0.5).toFixed(2));ok(/^Affare\./.test(a1),'B24 metà stima → '+a1);
 const a2=await pv((est*1.0).toFixed(2));ok(/^Prezzo giusto\./.test(a2),'B24 alla stima → '+a2);
 const a3=await pv((est*1.6).toFixed(2));ok(/^Caro\./.test(a3),'B24 +60% → '+a3);
 const a4=await pv((est*0.7).toFixed(2),'PL');ok(/^Caro\./.test(a4),'B24 70% della stima ma in PL → '+a4);
 await p.screenshot({path:path.join(__dirname,'sprint2-verdetto.png')});
 // Link Cardmarket IT in Controlla, segue la condizione scelta
 const cm1=await p.getAttribute('.ck-price .ck-cm a','href');
 ok(/language=5/.test(cm1)&&/minCondition=6/.test(cm1),'Controlla: link Cardmarket IT con la condizione scelta (PL): '+cm1);
 await p.selectOption('[data-ckc]','EX');await p.waitForTimeout(150);
 ok(/minCondition=3/.test(await p.getAttribute('.ck-price .ck-cm a','href')),'Controlla: il link segue la condizione (EX)');
 await p.screenshot({path:path.join(__dirname,'controlla-cm.png')});
 const all=[...a.errs,...p.errs].filter(m=>!m.includes('prova del registro'));console.log('errori:',all);if(all.length)fail.push('errori pagina');
 await b.close();if(fail.length){console.log('FALLITE:',fail.length);process.exit(1)}})();
