// Finto Firebase in memoria (salvato in localStorage) per provare l'app senza rete
(function(){
 const LS="mockfb-store",AU="mockfb-auth";
 const load=()=>{try{return JSON.parse(localStorage.getItem(LS)||"{}")}catch(e){return{}}},save=s=>localStorage.setItem(LS,JSON.stringify(s));
 const subs=[];const notify=()=>subs.forEach(f=>f());
 class FieldPath{constructor(...p){this.p=p}}
 const snapOf=(path)=>{const s=load();const d=s[path];return{exists:!!d,metadata:{fromCache:false},data:()=>d?JSON.parse(JSON.stringify(d)):undefined}};
 const RULES=window.__RULES||{};
 function check(path,op){const u=authObj.currentUser;const leo=u&&!u.isAnonymous&&u.uid===window.OWNER_UID;
  if(path.startsWith("privato/")&&!leo)throw{code:"permission-denied"};
  if(path.startsWith("binder/")&&op!=="read"&&!leo)throw{code:"permission-denied"};
  if(path.startsWith("messaggi")&&op==="read"&&!leo)throw{code:"permission-denied"};
  if(path.startsWith("messaggi/")&&op==="create"&&!u)throw{code:"permission-denied"};}
 function doc(path){return{
  onSnapshot(o,cb,err){const run=()=>{try{check(path,"read");cb(snapOf(path))}catch(e){err&&err(e)}};setTimeout(run,30);subs.push(run);return()=>{}},
  get(){return new Promise((res,rej)=>{try{check(path,"read");res(snapOf(path))}catch(e){rej(e)}})},
  set(d,opt){return new Promise((res,rej)=>{try{check(path,"write");const s=load();s[path]=opt&&opt.merge?{...(s[path]||{}),...d}:d;save(s);notify();res()}catch(e){rej(e)}})},
  delete(){return new Promise((res,rej)=>{try{check(path,'write');const s=load();delete s[path];save(s);notify();res()}catch(e){rej(e)}})},
  update(...a){return new Promise((res,rej)=>{try{check(path,"write");const s=load();if(!s[path])throw{code:"not-found"};for(let i=0;i<a.length;i+=2){const fp=a[i].p;let o=s[path];for(let j=0;j<fp.length-1;j++){o[fp[j]]=o[fp[j]]||{};o=o[fp[j]]}o[fp[fp.length-1]]=a[i+1]}save(s);notify();res()}catch(e){rej(e)}})}}}
 function collection(name){return{
  where(f,op,v){const self=this;return{onSnapshot(cb){const run=()=>{const s=load();const docs=Object.keys(s).filter(k=>k.startsWith(name+'/')&&s[k]&&s[k][f]===v).map(k=>({id:k.slice(name.length+1),data:()=>s[k]}));cb({metadata:{fromCache:false},forEach:f2=>docs.forEach(f2)})};setTimeout(run,30);subs.push(run);return()=>{}}}},
  doc:id=>doc(name+"/"+id),
  onSnapshot(o,cb,err){const run=()=>{try{check(name,"read");const s=load();const docs=Object.keys(s).filter(k=>k.startsWith(name+"/")).map(k=>({id:k.slice(name.length+1),data:()=>s[k]}));cb({metadata:{fromCache:false},forEach:f=>docs.forEach(f)})}catch(e){err&&err(e)}};setTimeout(run,30);subs.push(run);return()=>{}},
  add(d){return new Promise((res,rej)=>{try{check(name+"/x","create");const s=load();const id="m"+Date.now();s[name+"/"+id]=d;save(s);notify();res({id})}catch(e){rej(e)}})}}}
 const authObj={currentUser:JSON.parse(localStorage.getItem(AU)||"null"),
  onAuthStateChanged(cb){setTimeout(()=>cb(authObj.currentUser),10);return()=>{}},
  async signInAnonymously(){authObj.currentUser={uid:"anon-"+Math.random().toString(36).slice(2,7),isAnonymous:true};localStorage.setItem(AU,JSON.stringify(authObj.currentUser));return{user:authObj.currentUser}},
  async signInWithEmailAndPassword(e,p){if(p!=="segreta")throw{code:"auth/invalid-credential"};authObj.currentUser={uid:e==="leo@x.it"?"LEO123":"other",isAnonymous:false};localStorage.setItem(AU,JSON.stringify(authObj.currentUser));return{user:authObj.currentUser}},
  async signOut(){authObj.currentUser=null;localStorage.removeItem(AU)}};
 const fsObj={enablePersistence:()=>Promise.resolve(),doc,collection,batch(){const ops=[];return{set(r,d,o){ops.push(()=>r.set(d,o))},commit:()=>Promise.all(ops.map(f=>f()))}}};
 window.firebase={initializeApp(){},auth:()=>authObj,firestore:Object.assign(()=>fsObj,{FieldPath})};
})();
