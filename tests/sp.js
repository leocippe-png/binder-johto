const {chromium,devices}=require('playwright');const fs=require('fs');const path=require('path');
const root=path.join(__dirname,'..');const mock=fs.readFileSync(path.join(__dirname,'mockfb.js'),'utf8');
// finto iFrame API: play() riesce solo con attivazione utente (come la policy autoplay)
const SP=`(()=>{const C={loaded:[],plays:0,ok:0};window.__sp=C;setTimeout(()=>window.onSpotifyIframeApiReady({createController(el,o,cb){let uri=o.uri,ls={};C.loaded.push(uri);
 const emit=(t,d)=>(ls[t]||[]).forEach(f=>f({data:d}));const c={addListener(t,f){(ls[t]=ls[t]||[]).push(f)},loadUri(u){uri=u;C.loaded.push(u)},
 play(){C.plays++;if(navigator.userActivation.isActive){C.ok++;C.now=uri;emit("playback_update",{isPaused:false,position:500,duration:9e4})}},pause(){emit("playback_update",{isPaused:true,position:10,duration:9e4})}};
 cb(c);setTimeout(()=>emit("ready",{}),50)}}),30)})()`;
(async()=>{const b=await chromium.launch();
 async function pg(o){const ctx=await b.newContext(o);await ctx.route('**/*',r=>{const u=new URL(r.request().url());
  if(u.hostname==='www.gstatic.com')return r.fulfill({body:u.pathname.includes('app-compat')?mock:'',contentType:'text/javascript'});
  if(u.hostname==='open.spotify.com')return r.fulfill({body:SP,contentType:'text/javascript'});
  if(u.hostname==='app.test'){let f=u.pathname;if(f==='/firebase-config.js')return r.fulfill({body:'window.FIREBASE_CONFIG={apiKey:"x"};window.OWNER_UID="LEO123";',contentType:'text/javascript'});
   try{return r.fulfill({body:fs.readFileSync(path.join(root,f)),contentType:f.endsWith('.js')?'text/javascript':'text/html'})}catch(e){return r.fulfill({status:404,body:''})}}
  return r.abort()});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto('http://app.test/viaggio.html');await p.waitForTimeout(700);return p}
 const s=p=>p.evaluate(()=>({btn:document.getElementById('mu').className,cur:document.querySelector('#mu-ls .cur span').firstChild.textContent,min:document.getElementById('mu-pl').classList.contains('min'),sp:window.__sp}));
 let p=await pg({...devices['iPhone 16 Pro']});console.log('A caricamento:',JSON.stringify(await s(p)));
 await p.tap('.cover h1');await p.waitForTimeout(300);console.log('A primo tocco:',JSON.stringify(await s(p)));
 await p.tap('body');await p.waitForTimeout(200);console.log('A altro tocco (nessun riavvio):',(await s(p)).sp.ok);
 await p.tap('#mu');await p.waitForTimeout(200);await p.tap('#mu-x');await p.waitForTimeout(200);await p.tap('.cover h1');await p.waitForTimeout(200);console.log('A dopo × e tocco:',JSON.stringify(await s(p)));
 let q=await pg({viewport:{width:1280,height:800}});await q.click('#mu');await q.waitForTimeout(300);console.log('B primo clic sull\'icona:',JSON.stringify(await s(q)));
 console.log('errori:',p.errs,q.errs);await b.close()})();
