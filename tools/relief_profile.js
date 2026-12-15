// The walk south as a profile: samples the ground along the road, place to place, through Z1, Z2, Z3, Z5 and Z6.
//   node tools/relief_profile.js /tmp/profile.json && python3 tools/relief_profile.py /tmp/profile.json docs/relief/walk-south.png
const path=require('path').join(__dirname,'..')+'/';const RELIEF=require(path+'game/js/relief.js'),SPEC=require(path+'tools/relief_spec.js');const fs=require('fs');
const legs=[['z1',[1,3,4,5,20,19,21,22,23,24,42,27,41,28,40,29,30,31],'The upper road'],['z2',[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,19,20,25,26,27,31,32,33,37,38,49,41,46,43,44,45],'The Bell Road'],
 ['z3',[1,2,3,4,7,11,14,22,24,25,30,31,35,36,37,38,39,44,45],'The Causeway'],['C1',null,'Chart leg C1: 36 miles, 4 days'],['z5',[1,2,3,4,6,8,10,12,13,14],'The Salt Trace'],['C2',null,'Chart leg C2: about 60 miles, 5 days'],['z6',[1,2,4,5,9,10,11,13,14],'Into Wexhaven']];
const out=[];let D=0;
for(const [z,seq,label] of legs){ if(!seq){out.push({gap:true,label,at:D});D+=600;continue;}
  const d=JSON.parse(fs.readFileSync(path+'data/relief/'+z+'.json'));const C=RELIEF.compile(Object.assign({id:z,places:d.places.map(p=>({id:p.id,n:p.n,name:p.name,kind:p.kind,at:p.at})),routes:d.routes},SPEC[z]));
  const P=seq.map(n=>d.places.find(p=>p.n===n));const pts=[];const stops=[];
  for(let i=0;i<P.length;i++){ if(i){const [ax,ay]=P[i-1].at,[bx,by]=P[i].at,L=Math.hypot(bx-ax,by-ay),n=Math.ceil(L/6);for(let k=1;k<=n;k++){const x=ax+(bx-ax)*k/n,y=ay+(by-ay)*k/n;const pr=C.probe(x,y);pts.push([D+L*k/n,Math.max(pr.h,pr.w===null?-1e9:pr.w),pr.w!==null&&pr.w>pr.h]);} D+=L;} else pts.push([D,C.height(...P[0].at),false]);
    stops.push({d:D,h:P[i].h,n:P[i].n,name:P[i].name}); }
  out.push({zone:z,label,name:d.name,pts,stops}); }
fs.writeFileSync(process.argv[2] || 'profile.json',JSON.stringify(out));console.log('total',Math.round(D));
