const {chromium,devices}=require('playwright');const fs=require('fs');const path=require('path');
const root=path.join(__dirname,'..');const mock=fs.readFileSync(path.join(__dirname,'mockfb.js'),'utf8');const api=[];
const price=id=>{let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))>>>0;return Math.round((1+h%9000/100)*100)/100};
async function page(b,opts){const ctx=await b.newContext(opts);
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());
  if(u.hostname==='api.tcgdex.net'){const m=u.pathname.match(/\/v2\/en\/cards\/(.+)$/);api.push(u.pathname);
   if(m){const id=decodeURIComponent(m[1]);
    if(/^sv10-\d{1,2}$/.test(id)||/^swsh10-TG/.test(id))return r.fulfill({status:404,body:'{}',headers:{'access-control-allow-origin':'*'}});
    const body=id==='neo2-14'?{id,name:'x'}:{id,name:'x',pricing:{cardmarket:{updated:'2026-11-30T16:33:32Z',unit:'EUR',idProduct:1,trend:price(id),avg30:price(id)+1,'trend-holo':price(id)/4}}};
    if(id==='ecard1-12'||id==='ecard1-47'){body.pricing.cardmarket.idProduct=555;body.pricing.cardmarket.trend=172.42;body.pricing.tcgplayer={'unlimited-holofoil':{marketPrice:id==='ecard1-12'?231.86:0},normal:{marketPrice:44.66}}}
    if(id==='sv10-230')body.pricing.cardmarket.trend=160.09;
    if(id==='hgss1-96')body.pricing={cardmarket:null,tcgplayer:{updated:'2026-11-30',normal:{marketPrice:11.62}}};
    return r.fulfill({body:JSON.stringify(body),contentType:'application/json',headers:{'access-control-allow-origin':'*'}})}
   return r.fulfill({body:'[]',contentType:'application/json',headers:{'access-control-allow-origin':'*'}})}
  if(u.hostname==='www.gstatic.com')return r.fulfill({body:u.pathname.includes('app-compat')?mock:'',contentType:'text/javascript'});
  if(u.hostname==='app.test'){let f=u.pathname==='/'?'/index.html':u.pathname;if(f==='/firebase-config.js')return r.fulfill({body:'window.FIREBASE_CONFIG={apiKey:"x"};window.OWNER_UID="LEO123";',contentType:'text/javascript'});
   if(f==='/sw.js')return r.fulfill({status:404,body:''});try{return r.fulfill({body:fs.readFileSync(path.join(root,f)),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':undefined})}catch(e){return r.fulfill({status:404,body:''})}}
  if(/fonts\./.test(u.hostname))return r.fulfill({body:'',contentType:'text/css'});return r.abort()});
 const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));return p}
(async()=>{const b=await chromium.launch();const p=await page(b,{...devices['iPhone 13']});
 await p.goto('http://app.test/');await p.waitForTimeout(500);
 await p.click('#login-open');await p.fill('#lg-email','leo@x.it');await p.fill('#lg-pw','segreta');await p.click('#login button[type=submit]');await p.waitForTimeout(1200);
 // metto nel binder alcune carte: Feraligatr Expedition (2-8), Ho-Oh ex SIR (39-2), Cyndaquil di Ethan (5-0), Hoothoot TG (8-1), Guardia Forestale (14-2), Lugia LEGEND (31-0)
 await p.evaluate(()=>{const t=[["Neo Genesis - 1/111","26-1"],["Destined Rivals SVP-203","33-0"]];t.forEach(([s,id])=>{byIdA[id].s=s})});
 console.log("tolleranti:",await p.evaluate(()=>["26-1","33-0"].map(id=>refId(tcgRef(byIdA[id]))).join(" ")));
 await p.evaluate(()=>["2-8","39-2","5-0","8-1","14-2","31-0","3-2","4-8","3-8"].forEach(id=>setSlot(id,2)));await p.waitForTimeout(300);
 console.log('tcgRef:',await p.evaluate(()=>["5-0","8-1","17-2","45-1","12-0"].map(id=>{const r=tcgRef(byIdA[id]);return id+" "+(r?r.serie+"/"+r.set+"/"+r.lid:"-")}).join(" | ")));
 console.log('tabbar:',await p.evaluate(()=>[...document.querySelectorAll('.tabbar button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim()).join(",")),'overflow',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
 await p.click('.tabbar [data-view="valore"]');await p.waitForFunction(()=>!/Scarico/.test(document.getElementById('v-valore').textContent),null,{timeout:30000});await p.waitForTimeout(300);
 const hero=()=>p.evaluate(()=>[...document.querySelectorAll('.vl-k b')].map(b=>b.textContent).join(' / ')+' | '+document.querySelector('.vl-cap').textContent+' | '+document.querySelector('.vl-src').textContent);
 console.log('chiamate API:',api.length,'hero:',await hero());
 console.log('righe binder:',await p.evaluate(()=>[...document.querySelectorAll('.vl-row')].map(r=>r.querySelector('b').textContent+' = '+r.querySelector('.vl-v').textContent+' ['+r.querySelector('.vl-how').textContent+']').join('\n   ')));
 await p.screenshot({path:'val-1.png',fullPage:false});
 // condizione dall'elenco: Ho-Oh in EX
 await p.selectOption('[data-vc="39-2"]','EX');await p.waitForTimeout(600);console.log('dopo EX su Ho-Oh:',await hero());
 // prezzo a mano sulla Guardia Forestale
 await p.click('.vl-man[data-vm="14-2"]');await p.fill('[data-vmi="14-2"]','12,50');await p.keyboard.press('Enter');await p.waitForTimeout(600);console.log('dopo prezzo a mano 12,50:',await hero());
 // segna tutte NM
 await p.click('#vl-allnm');await p.waitForTimeout(500);console.log('todo rimasto:',await p.evaluate(()=>!!document.querySelector('.vl-todo')));
 // coefficiente moderno 100%
 await p.click('.vl-howto summary');await p.fill('[data-vl="moderno"]','100');await p.dispatchEvent('[data-vl="moderno"]','change');await p.waitForTimeout(600);console.log('moderno 100%:',await hero());
 await p.click('[data-vt="miss"]');await p.waitForTimeout(200);await p.screenshot({path:'val-2.png'});
 // scheda tasca: condizione
 await p.goto('http://app.test/#binder');await p.waitForTimeout(800);await p.click('#slot-3-2');await p.waitForTimeout(400);
 console.log('Feraligatr 12 e 47:',await p.evaluate(()=>['2-8','3-8'].map(id=>byIdA[id].s+' = '+valueOf(byIdA[id]).v+' '+valHow(valueOf(byIdA[id]))).join(' | ')));
 console.log('scheda 3-2:',await p.evaluate(()=>({vis:!document.getElementById('sh-val').hidden,v:document.getElementById('sh-val-v').textContent,t:document.getElementById('sh-val-t').textContent})));
 await p.click('#sh-cond [data-c="GD"]');await p.waitForTimeout(200);console.log('  dopo GD:',await p.evaluate(()=>document.getElementById('sh-val-v').textContent+' · '+document.getElementById('sh-val-t').textContent));
 await p.screenshot({path:'val-sheet.png'});
 await p.click('#sh-close');await p.click('#slot-9-2');await p.waitForTimeout(400);console.log('scheda mancante 9-2:',await p.evaluate(()=>document.getElementById('sh-cond-l').textContent+' '+document.getElementById('sh-val-v').textContent+' · cond nascosta '+document.getElementById('sh-cond').hidden));
 // Cambia carta con condizione
 await p.click('#sh-change');await p.fill('#cc-n','Jasmine');await p.fill('#cc-s','Team Up 145/181');await p.click('#cc-st [data-v="2"]');await p.click('#cc-cond [data-c="LP"]');await p.click('#cc-form button[type=submit]');await p.waitForTimeout(500);
 console.log('dopo Cambia carta (LP):',await p.evaluate(()=>({c:M("9-2").c,v:document.getElementById('sh-val-v').textContent})));
 // mancolista: pill del prezzo
 await p.click('#sh-close');await p.goto('http://app.test/#mancolista-carte');await p.waitForTimeout(600);console.log('pill mancolista:',await p.evaluate(()=>document.querySelectorAll('#v-carte .pill.est').length));
 // dati salvati in privato
 const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('mockfb-store')||'{}'));console.log('privato/valore:',JSON.stringify(st['privato/valore']).slice(0,200),'\n wants 39-2:',JSON.stringify(st['privato/wants'].items['39-2']));
 // amico: niente sezione Valore
 const a=await page(b,{viewport:{width:390,height:800}});await a.goto('http://app.test/#valore');await a.waitForTimeout(800);console.log('amico vede valore:',await a.evaluate(()=>!document.getElementById('v-valore').hidden||!!document.querySelector('.pill.est')));
 // apertura diretta su #valore
 const d=await page(b,{viewport:{width:390,height:800}});await d.addInitScript(s=>{localStorage.setItem('mockfb-store',s)},JSON.stringify(st));await d.goto('http://app.test/');await d.waitForTimeout(300);
 console.log('errori:',p.errs,a.errs);await b.close()})();
