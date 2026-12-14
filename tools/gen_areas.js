// Builds data/areas/<zone>.json and <zone>.md from data/areas/<zone>.src.txt and the floor plans' zone table.
// node tools/gen_areas.js z3
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..');const zid=process.argv[2];
const win={PLANS:[]};win.window=win;const ctx=vm.createContext(win);
for(const f of ['regions.js','zones.js'])vm.runInContext(fs.readFileSync(path.join(R,'design/floor-plans/data',f),'utf8'),ctx);
const z=win.PLANS.find(p=>p.id==='zone-'+zid);if(!z)throw new Error('no zone '+zid);
const TIMES=['dawn','day','dusk','night','always','summer'];
const list=(s,keys)=>{const r=[];if(!s.trim())return r;for(const x of s.split(';')){const t=x.trim();if(!t)continue;
  if(!t.includes('@')&&r.length){const p=r[r.length-1];p.note=(p.note?p.note+'; ':'')+t;continue;}
  const a=t.split('@').map(y=>y.trim());const o={};keys.forEach((k,i)=>{if(a[i]!==undefined&&a[i]!=='')o[k]=k==='dc'?+a[i]:a[i]});r.push(o);}return r;};
const out=[];const seen=new Set();
for(const line of fs.readFileSync(path.join(R,'data/areas',zid+'.src.txt'),'utf8').split('\n')){if(!line.trim()||line[0]==='#')continue;const f=line.split(/\s*~\s*/).map(x=>x.trim());if(f.length!==8)throw new Error('fields '+f.length+': '+line.slice(0,40));
  const k=z.key.find(e=>e.z===+f[0]);if(!k)throw new Error('no place '+f[0]);if(seen.has(+f[0]))throw new Error('twice '+f[0]);seen.add(+f[0]);
  const cell=/Cell (\d+), (\d+)/.exec(k.d);const kind=(/\[(Great complex|Atlas place|New place|Gate|Hunting ground|Wayside|Threshold|A way)/i.exec(k.d)||[,'Place'])[1];
  const s={id:zid+'-'+f[0],zone:zid,n:+f[0],name:k.n,kind,cell:cell?[+cell[1],+cell[2]]:null,light:f[1],sound:f[2]||'as the zone',smell:f[3]||'as the zone',use:f[4]?f[4].split(';').map(x=>x.trim()).filter(Boolean):[],finds:list(f[5],['what','dc','how']),who:list(f[6],['who','where','when']),hunts:list(f[7],['what','when'])};
  for(const x of s.finds)if(!Number.isInteger(x.dc)||x.dc<5||x.dc>25)throw new Error('dc '+s.id);out.push(s);}
const missing=z.key.filter(e=>!seen.has(e.z)).map(e=>e.z);if(missing.length)throw new Error('no sheet for '+missing);
out.sort((a,b)=>a.n-b.n);fs.writeFileSync(path.join(R,'data/areas',zid+'.json'),JSON.stringify({zone:zid,name:z.name,sheets:out},null,1));
let md='# Area sheets: '+z.name+'\n\nBuilt from `'+zid+'.src.txt` by `tools/gen_areas.js`. '+out.length+' places. New work, not yet ruled on. See `README.md` for the format.\n';
for(const s of out){md+='\n## '+s.n+'. '+s.name+'\n\n*'+s.kind+(s.cell?', cell '+s.cell.join(', '):'')+'*\n\n- **Light:** '+s.light+'\n- **Sound:** '+s.sound+'\n- **Smell:** '+s.smell+'\n';
  if(s.use.length)md+='- **Can be used:** '+s.use.join('; ')+'\n';if(s.finds.length)md+='- **Can be found:** '+s.finds.map(x=>x.what+' (DC '+x.dc+(x.how?': '+x.how:'')+(x.note?'; '+x.note:'')+')').join('; ')+'\n';
  if(s.who.length)md+='- **Who:** '+s.who.map(x=>x.who+(x.where?', '+x.where:'')+(x.when?' ('+x.when+')':'')+(x.note?'; '+x.note:'')).join('; ')+'\n';if(s.hunts.length)md+='- **What hunts:** '+s.hunts.map(x=>x.what+(x.when?' ('+x.when+')':'')+(x.note?'; '+x.note:'')).join('; ')+'\n';}
fs.writeFileSync(path.join(R,'data/areas',zid+'.md'),md);
console.log(zid,'sheets',out.length,'of',z.key.length,'| finds',out.reduce((t,s)=>t+s.finds.length,0),'| usable',out.reduce((t,s)=>t+s.use.length,0),'| who',out.reduce((t,s)=>t+s.who.length,0),'| hunts',out.reduce((t,s)=>t+s.hunts.length,0));
