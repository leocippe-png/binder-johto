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
(async()=>{const b=await chromium.launch();const p=await page(b,{viewport:{width:1280,height:900}},'leo');
 await p.addInitScript(()=>{if(sessionStorage.i)return;sessionStorage.i=1;
  const MODS={"27-1":{t:"c",n:"Wobbuffet del Team Rocket",s:"SVP Black Star Promos 203",img:"https://assets.tcgdex.net/it/sv/svp/203",en:"Team Rocket's Wobbuffet",f:[],da:{t:"c",n:"x",s:"y",stato:0},ts:Date.now(),consiglio:"Marco"}};
  localStorage.setItem("johto-binder-v2-modifiche",JSON.stringify(MODS));
  localStorage.setItem("johto-binder-v2-proposte",JSON.stringify({m1:{kind:"suggerimento",slot:"27-1",from:"Marco",text:"Suggerimento\nCambiare una carta: x\nProposta: y\nTCGdex: svp-203 https://assets.tcgdex.net/it/sv/svp/203\n#johto 27-1",ts:Date.now(),status:"nuova"}}));
  localStorage.setItem("johto-binder-v2-role","owner");
  const st={"binder/modifiche":{slots:MODS},"binder/immagini":{ids:{"26-0":"url:https://assets.tcgdex.net/en/sm/sm9/145","2-0":"doc:2-0-1"}},"stampe/2-0-1":{img:"data:image/png;base64,iVBORw0KGgo="}};localStorage.setItem("mockfb-store",JSON.stringify(st));
  localStorage.setItem("mockfb-auth",JSON.stringify({uid:"LEO123",isAnonymous:false}))});
 await p.goto('http://app.test/');await p.waitForTimeout(1200);
 console.log('errori:',p.errs,await p.evaluate(()=>({slots:document.querySelectorAll('#binder .slot').length,cls:document.body.className})));
 await p.reload();await p.waitForTimeout(1200);console.log('dopo ricarica:',p.errs.length,await p.evaluate(()=>document.querySelectorAll('#binder .slot').length));
 for(const h of ['proposte','mancolista-carte','mancolista-stampe','controlla','diario']){await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(250)}
 await p.goto('http://app.test/viaggio.html');await p.waitForTimeout(800);console.log('viaggio:',p.errs.length);
 await b.close()})();
