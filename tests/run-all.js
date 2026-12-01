// Binder Johto · tutte le prove, una dopo l'altra. Esce con errore se una prova fallisce:
// così GitHub Actions non pubblica una versione rotta.
const {spawnSync}=require('child_process');const path=require('path');
const PROVE=['boot','run','cambia','nuovo','sat','tl','val','via','jm','sp','ip','ocr','sprint'];
const male=[];
for(const t of PROVE){const t0=Date.now();
 const r=spawnSync(process.execPath,[path.join(__dirname,t+'.js')],{cwd:__dirname,encoding:'utf8',timeout:300000,env:{...process.env}});
 const out=(r.stdout||'')+(r.stderr||'');
 // ogni riga «errori: …» deve contenere solo elenchi vuoti
 const err=out.split('\n').filter(l=>/errori:/.test(l)&&(l.slice(l.indexOf('errori:')).match(/\[[^\]]*\]/g)||[]).some(g=>g.replace(/\s/g,'')!=='[]'));
 const ko=r.status!==0||r.signal||err.length;
 console.log(`${ko?'✗':'✓'} ${t} (${((Date.now()-t0)/1000).toFixed(1)} s)`);
 if(ko){male.push(t);console.log(out.split('\n').slice(-25).join('\n'))}}
if(male.length){console.log('\nProve fallite: '+male.join(', '));process.exit(1)}
console.log('\nTutte le prove passate.');
