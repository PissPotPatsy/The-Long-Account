// The check to run before every publish. Loads the whole page headless, opens every plan, and reports page errors, missing files,
// duplicate ids and the plan, sheet and key counts, plus how far the detail pass has got.
// usage: node tools/check.js [list] [shot:planid[:sheetIndex] ...]   (needs playwright and a Chrome; screenshots go to the system temp folder)
const http=require('http'),fs=require('fs'),path=require('path');
let chromium;try{({chromium}=require('playwright'));}catch(e){({chromium}=require('/opt/npm-tools/node_modules/playwright'));}
const root=path.join(__dirname,'..');const shots=path.join(require('os').tmpdir(),'plan-shots');fs.mkdirSync(shots,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json'};
const srv=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]==='/'?'/index.html':q.url.split('?')[0]));
  fs.readFile(p,(e,b)=>{if(e){s.writeHead(404);s.end('nf');}else{s.writeHead(200,{'content-type':types[path.extname(p)]||'text/plain'});s.end(b);}});});
(async()=>{
 await new Promise(r=>srv.listen(0,r));const port=srv.address().port;
 const br=await chromium.launch(Object.assign({args:['--no-sandbox']},fs.existsSync('/usr/bin/google-chrome')?{executablePath:'/usr/bin/google-chrome'}:{}));
 const pg=await br.newPage({viewport:{width:1500,height:1000}});
 const errs=[],warns=[],missing=[];
 pg.on('pageerror',e=>errs.push('pageerror: '+e.message));
 pg.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push('console.error: '+m.text());if(m.type()==='warning')warns.push(m.text());});
 pg.on('response',r=>{if(r.status()>=400&&r.url().includes('localhost'))missing.push(r.status()+' '+r.url());});
 await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await pg.goto(`http://localhost:${port}/index.html`,{waitUntil:'load'});
 const info=await pg.evaluate(()=>{const PL=window.PLANS;const ids=PL.map(p=>p.id);const dup=ids.filter((x,i)=>ids.indexOf(x)!==i);
   return {plans:PL.length,sheets:PL.reduce((s,p)=>s+p.levels.length,0),keys:PL.reduce((s,p)=>s+(p.key||[]).length,0),dup,ids,
     fabric:PL.filter(p=>p.fabric).length, look:PL.reduce((s,p)=>s+(p.key||[]).filter(k=>k.look).length,0), rooms:PL.reduce((s,p)=>s+(p.key||[]).reduce((t,k)=>t+(k.rooms||[]).length,0),0),
     nofab:PL.filter(p=>!p.fabric).map(p=>p.id), partial:PL.filter(p=>p.fabric&&(p.key||[]).some(k=>!k.look)).map(p=>p.id+':'+(p.key||[]).filter(k=>!k.look).map(k=>k.z).join(','))};});
 let bad=0,domdup=[];
 for(const id of info.ids){ await pg.evaluate(i=>{location.hash='#'+i;},id); await pg.waitForFunction(i=>document.querySelector('#main .head h2')&&document.title.length>0&&location.hash==='#'+i,id);
   const r=await pg.evaluate(()=>{const svgs=document.querySelectorAll('#main .sheet svg').length;const all=[...document.querySelectorAll('[id]')].map(e=>e.id);const d=all.filter((x,i)=>all.indexOf(x)!==i);
     const nan=[...document.querySelectorAll('#main svg *')].some(e=>[...e.attributes].some(a=>/NaN|undefined/.test(a.value)));return {svgs,d:[...new Set(d)],nan,rows:document.querySelectorAll('#main table.key tbody tr').length};});
   const p=await pg.evaluate(i=>{const p=window.PLANS.find(x=>x.id===i);return {l:p.levels.length,k:(p.key||[]).length};},id);
   if(r.svgs!==p.l||r.rows!==p.k||r.nan){bad++;console.log('BAD',id,JSON.stringify(r),JSON.stringify(p));}
   if(r.d.length)domdup.push(id+': '+r.d.slice(0,3).join(','));
 }
 for(const a of process.argv.slice(2)){ if(!a.startsWith('shot:'))continue; const [,id,ix]=a.split(':');
   await pg.evaluate(i=>{location.hash='#'+i;},id); await pg.waitForFunction(i=>location.hash==='#'+i&&document.querySelector('#main .sheet'),id);
   const sh=pg.locator('#main .sheet').nth(+(ix||0)); await sh.screenshot({path:path.join(shots,`${id}-${ix||0}.png`)}); }
 console.log(JSON.stringify({plans:info.plans,sheets:info.sheets,keys:info.keys,withFabric:info.fabric,keysWithLook:info.look,rooms:info.rooms,dupPlanIds:info.dup,domDupIds:domdup,plansBad:bad,pageErrors:errs,warnings:warns,missing},null,1));
 if(process.argv.includes('list')){console.log('no fabric:',info.nofab.join(' '));console.log('partial:',info.partial.join(' | '));}
 await br.close();srv.close();
})().catch(e=>{console.error(e);process.exit(1);});
