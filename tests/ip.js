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
(async()=>{const b=await chromium.launch();const scan=async(p,tag)=>{const r=await p.evaluate(()=>{const W=document.documentElement.clientWidth,out=[];document.querySelectorAll('body *').forEach(e=>{if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')return;const r=e.getBoundingClientRect();if(r.width&&(r.right>W+1||r.left<-1)){let p=e.parentElement,clip=false;while(p&&p!==document.body){const o=getComputedStyle(p).overflowX;if(o==='auto'||o==='hidden'||o==='scroll'){clip=true;break}p=p.parentElement}if(!clip)out.push((e.id?'#'+e.id:e.tagName.toLowerCase()+'.'+[...e.classList].join('.'))+' '+Math.round(r.left)+'..'+Math.round(r.right))}});return{W,sw:document.documentElement.scrollWidth,out:[...new Set(out)].slice(0,8)}});console.log(tag,JSON.stringify(r))};
 for(const dev of ['iPhone 16 Pro','iPhone 16 Pro landscape']){
 const leo=await page(b,{...devices[dev]},'leo');await leo.goto('http://app.test/');await leo.waitForTimeout(500);
 await leo.click('#login-open');await leo.fill('#lg-email','leo@x.it');await leo.fill('#lg-pw','segreta');await leo.click('#login button[type=submit]');await leo.waitForTimeout(1200);
 for(const v of ['binder','controlla','mancolista-carte','mancolista-stampe','proposte','diario']){await leo.evaluate(v=>{location.hash=v},v);await leo.waitForTimeout(300);await scan(leo,dev+' leo '+v)}
 await leo.evaluate(()=>{location.hash='binder';document.querySelector('[data-bm=sf]').click()});await leo.waitForTimeout(300);await scan(leo,dev+' sfoglia');
 await leo.evaluate(()=>{document.querySelector('[data-bm=grid]').click();open(byId['3-4'])});await leo.waitForTimeout(300);await scan(leo,dev+' scheda');
 await leo.evaluate(()=>startEdit(byId['3-4']));await leo.waitForTimeout(300);await scan(leo,dev+' cambia');
 await leo.screenshot({path:dev.replace(/ /g,'_')+'.png'});
 console.log(leo.errs)}
 await b.close()})();
