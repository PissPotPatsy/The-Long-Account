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

// ---- rooms mode: node tools/gen_areas.js z3 rooms   (reads <zone>-rooms.src.txt, plans loaded from every data file)
if(process.argv[3]==='rooms'){
  const w2={PLANS:[]};w2.window=w2;const c2=vm.createContext(w2);const dir=path.join(R,'design/floor-plans/data');
  const order=fs.readFileSync(path.join(R,'design/floor-plans/index.html'),'utf8').match(/data\/[\w-]+\.js/g);
  for(const f of order)vm.runInContext(fs.readFileSync(path.join(R,'design/floor-plans',f),'utf8'),c2);
  const base=JSON.parse(fs.readFileSync(path.join(R,'data/areas',zid+'.json'),'utf8')).sheets;const rooms=[];const seenR=new Set();const plans=[];
  for(const line of fs.readFileSync(path.join(R,'data/areas',zid+'-rooms.src.txt'),'utf8').split('\n')){if(!line.trim()||line[0]==='#')continue;
    const m=/^(\S+) (\S+) (=|~) ?(.*)$/.exec(line);if(!m)throw new Error('line '+line.slice(0,40));const p=w2.PLANS.find(q=>q.id===m[1]);if(!p)throw new Error('no plan '+m[1]);if(!plans.includes(p))plans.push(p);
    const k=p.key.find(e=>String(e.z)===m[2]);if(!k)throw new Error('no room '+m[1]+' '+m[2]);const id=m[1]+'-'+m[2];if(seenR.has(id))throw new Error('twice '+id);seenR.add(id);
    let s;if(m[3]==='='){const b=base.find(x=>x.id===m[4].trim());if(!b)throw new Error('no base '+m[4]);s=Object.assign({},b,{id,plan:p.id,planName:p.name,room:m[2],name:k.n,same_as:b.id});delete s.n;delete s.cell;delete s.kind;}
    else{const f=m[4].split(/\s*~\s*/).map(x=>x.trim());if(f.length!==7)throw new Error('fields '+f.length+': '+id);
      s={id,plan:p.id,planName:p.name,room:m[2],name:k.n,zone:zid,light:f[0],sound:f[1]||'as the zone',smell:f[2]||'as the zone',use:f[3]?f[3].split(';').map(x=>x.trim()).filter(Boolean):[],finds:list(f[4],['what','dc','how']),who:list(f[5],['who','where','when']),hunts:list(f[6],['what','when'])};
      for(const x of s.finds)if(!Number.isInteger(x.dc)||x.dc<5||x.dc>25)throw new Error('dc '+id);}
    rooms.push(s);}
  const miss=plans.flatMap(p=>p.key.filter(e=>!seenR.has(p.id+'-'+e.z)).map(e=>p.id+'-'+e.z));if(miss.length)throw new Error('no sheet for '+miss);
  fs.writeFileSync(path.join(R,'data/areas',zid+'-rooms.json'),JSON.stringify({zone:zid,plans:plans.map(p=>({id:p.id,name:p.name,rooms:p.key.length})),sheets:rooms},null,1));
  let md='# Area sheets: the rooms of '+z.name.replace(/^Z\w+ · /,'')+"'s own plans\n\nBuilt from `"+zid+'-rooms.src.txt` by `tools/gen_areas.js '+zid+' rooms`. '+rooms.length+' rooms in '+plans.length+' plans. New work, not yet ruled on.\n';let cur='';
  for(const s of rooms){if(s.planName!==cur){cur=s.planName;md+='\n## '+cur+'\n';}md+='\n### '+s.room+'. '+s.name+(s.same_as?'\n\nThe same place as `'+s.same_as+'` on the zone sheet.\n':'\n')+'\n- **Light:** '+s.light+'\n- **Sound:** '+s.sound+'\n- **Smell:** '+s.smell+'\n';
    if(s.use.length)md+='- **Can be used:** '+s.use.join('; ')+'\n';if(s.finds.length)md+='- **Can be found:** '+s.finds.map(x=>x.what+' (DC '+x.dc+(x.how?': '+x.how:'')+(x.note?'; '+x.note:'')+')').join('; ')+'\n';
    if(s.who.length)md+='- **Who:** '+s.who.map(x=>x.who+(x.where?', '+x.where:'')+(x.when?' ('+x.when+')':'')+(x.note?'; '+x.note:'')).join('; ')+'\n';if(s.hunts.length)md+='- **What hunts:** '+s.hunts.map(x=>x.what+(x.when?' ('+x.when+')':'')+(x.note?'; '+x.note:'')).join('; ')+'\n';}
  fs.writeFileSync(path.join(R,'data/areas',zid+'-rooms.md'),md);
  console.log(zid,'rooms',rooms.length,'in',plans.length,'plans | same as zone',rooms.filter(r=>r.same_as).length,'| finds',rooms.reduce((t,s)=>t+s.finds.length,0),'| usable',rooms.reduce((t,s)=>t+s.use.length,0),'| who',rooms.reduce((t,s)=>t+s.who.length,0),'| hunts',rooms.reduce((t,s)=>t+s.hunts.length,0));
}
