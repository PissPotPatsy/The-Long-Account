window.PLANS = [];
window.spiral = function(cx, cy, r0, r1, turns, steps, a0){
  const pts = []; const n = steps || 240; const s = a0 || Math.PI/2;
  for (let i = 0; i <= n; i++){ const t = i/n; const a = s + t*turns*2*Math.PI; const r = r0 + (r1-r0)*t; pts.push([cx + r*Math.cos(a), cy + r*Math.sin(a)]); }
  return pts;
};
window.ring = function(cx, cy, r, n, a0){ const out=[]; for(let i=0;i<n;i++){ const a=(a0||0)+i*2*Math.PI/n; out.push([cx+r*Math.cos(a), cy+r*Math.sin(a)]); } return out; };
window.REGIONS = [
  {id:'zones', name:'The map: the zones', total:28, todo:[]},
  {id:'blackfen', name:'The Blackfen', total:19, todo:[]},
  {id:'bellroad', name:'The Bell Road', total:13, todo:[]},
  {id:'citadels', name:'The Citadels', total:6, todo:[]},
  {id:'deep', name:'The Deep', total:4, todo:[]},
  {id:'measures', name:'The Drowned Measures', total:8, todo:[]},
  {id:'orlen', name:'Orlen beyond the fen', total:6, todo:[]},
  {id:'round', name:'The wider Round', total:20, todo:[]}
  ,{id:'wilds', name:'The wilds between', total:10, todo:[]}
  ,{id:'sites', name:'New small sites, by zone', total:143, todo:[]}
];
window.drawn = function(region, name){ const r = window.REGIONS.find(x=>x.id===region); if(r) r.todo = r.todo.filter(n=>n!==name); };
