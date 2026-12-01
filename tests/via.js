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
(async()=>{const b=await chromium.launch();
 for(const [dev,o] of [['desk',{viewport:{width:1280,height:860}}],['ip',{...devices['iPhone 16 Pro'],deviceScaleFactor:1}]]){
 const p=await page(b,o,dev);await p.goto('http://app.test/viaggio.html');await p.waitForTimeout(900);
 await p.screenshot({path:`v-${dev}-1.png`});
 await p.evaluate(()=>document.getElementById('t-azalina').scrollIntoView());await p.waitForTimeout(1200);await p.screenshot({path:`v-${dev}-2.png`});
 await p.click('#t-azalina .pk >> nth=1');await p.waitForTimeout(500);await p.screenshot({path:`v-${dev}-3.png`});
 await p.keyboard.press('Escape');await p.click('#vb-t');await p.waitForTimeout(300);await p.screenshot({path:`v-${dev}-ix.png`});await p.fill('#goto-n','49');await p.click('#goto button');await p.waitForTimeout(1500);await p.screenshot({path:`v-${dev}-4.png`});
 console.log(dev,p.errs,await p.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,pk:document.querySelectorAll('.pk').length,y:Math.round(scrollY)})))}
 await b.close()})();
