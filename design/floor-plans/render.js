{
const PL = window.PLANS || [];
const RG = window.REGIONS || [];
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ---------- drawing ----------
const W = 1000;
function defs(id){
  return `<defs>
  <pattern id="${id}rock" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" style="fill:var(--rock)"/><circle cx="3" cy="4" r=".9" style="fill:var(--soft)" opacity=".55"/><circle cx="10" cy="9" r=".7" style="fill:var(--soft)" opacity=".45"/><circle cx="6" cy="12" r=".5" style="fill:var(--soft)" opacity=".4"/></pattern>
  <pattern id="${id}ash" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" style="fill:var(--paper)"/><path d="M3 6h4M14 15h4M9 19h3" style="stroke:var(--line)" stroke-width="1"/></pattern>
  <pattern id="${id}hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" style="fill:var(--yard)"/><path d="M0 0v8" style="stroke:var(--line)" stroke-width="1"/></pattern>
  <pattern id="${id}xh" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" style="fill:var(--void)" opacity=".55"/><path d="M0 0v7M0 0h7" style="stroke:var(--ink)" stroke-width=".8" opacity=".6"/></pattern>
  <pattern id="${id}water" width="20" height="10" patternUnits="userSpaceOnUse"><rect width="20" height="10" style="fill:var(--water)"/><path d="M0 6q5-4 10 0t10 0" fill="none" style="stroke:var(--acc2)" stroke-width=".9" opacity=".7"/></pattern>
  <pattern id="${id}grass" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" style="fill:var(--yard)"/><path d="M3 9l1-3 1 3M8 5l1-3 1 3" fill="none" style="stroke:var(--soft)" stroke-width=".8" opacity=".7"/></pattern>
  <pattern id="${id}spore" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" style="fill:var(--yard)"/><circle cx="3" cy="3" r="1.2" style="fill:var(--acc)" opacity=".5"/><circle cx="8" cy="7" r=".9" style="fill:var(--acc)" opacity=".4"/></pattern>
  <pattern id="${id}plank" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" style="fill:var(--fill)"/><path d="M0 0h10" style="stroke:var(--line)" stroke-width="1.2"/></pattern>
  <pattern id="${id}snow" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" style="fill:var(--paper)"/><path d="M4 4l2 2M12 11l2 2" style="stroke:var(--line)" stroke-width=".8"/></pattern>
  <pattern id="${id}cinder" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" style="fill:var(--fill2)"/><circle cx="2" cy="2" r="1" style="fill:var(--ink)" opacity=".35"/><circle cx="6" cy="6" r="1.3" style="fill:var(--ink)" opacity=".25"/></pattern>
  <pattern id="${id}reed" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" style="fill:var(--water)"/><path d="M3 12v-6M5 12v-8M10 12v-5M12 12v-7" style="stroke:var(--soft)" stroke-width=".9"/></pattern>
  <marker id="${id}arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--acc)"/></marker>
  <marker id="${id}arri" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--ink)"/></marker>
  </defs>`;
}
const FILL = {
  hall:'fill:var(--fill2)', room:'fill:var(--fill)', yard:'fill:url(#Phatch)', street:'fill:var(--yard)', rock:'fill:url(#Prock)',
  water:'fill:url(#Pwater)', pit:'fill:url(#Pxh)', void:'fill:url(#Pxh)', garden:'fill:url(#Pgrass)', deck:'fill:url(#Pplank)',
  unknown:'fill:none', ruin:'fill:var(--fill)', iron:'fill:var(--ink);opacity:.82', spore:'fill:url(#Pspore)', snow:'fill:url(#Psnow)',
  cinder:'fill:url(#Pcinder)', reed:'fill:url(#Preed)', ground:'fill:url(#Pash)', heap:'fill:var(--fill2)', ice:'fill:var(--paper)'
};
const STROKE = {
  hall:'stroke:var(--ink);stroke-width:1.6', room:'stroke:var(--ink);stroke-width:1.2', yard:'stroke:var(--soft);stroke-width:1',
  street:'stroke:none', rock:'stroke:none', water:'stroke:var(--acc2);stroke-width:1', pit:'stroke:var(--ink);stroke-width:1.2',
  void:'stroke:var(--ink);stroke-width:1.2', garden:'stroke:var(--soft);stroke-width:.8', deck:'stroke:var(--ink);stroke-width:1.2',
  unknown:'stroke:var(--soft);stroke-width:1.2;stroke-dasharray:5 4', ruin:'stroke:var(--ink);stroke-width:1.2;stroke-dasharray:7 3',
  iron:'stroke:none', spore:'stroke:var(--acc);stroke-width:1;stroke-dasharray:2 3', snow:'stroke:none', cinder:'stroke:var(--soft);stroke-width:.8',
  reed:'stroke:none', ground:'stroke:none', heap:'stroke:var(--ink);stroke-width:1', ice:'stroke:var(--acc2);stroke-width:.8'
};
function shape(a, k, extra){
  const st = (FILL[a.k]||FILL.room).replace(/#P/g,'#'+k) + ';' + (STROKE[a.k]||STROKE.room) + (extra||'');
  if (a.r){const [x,y,w,h]=a.r; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" style="${st}" ${a.rx?`rx="${a.rx}"`:''}/>`;}
  if (a.c){const [x,y,r]=a.c; return `<circle cx="${x}" cy="${y}" r="${r}" style="${st}"/>`;}
  if (a.e){const [x,y,rx,ry]=a.e; return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" style="${st}"/>`;}
  if (a.p){return `<polygon points="${a.p.map(p=>p.join(',')).join(' ')}" style="${st}"/>`;}
  return '';
}
function centre(a){
  if (a.lab) return a.lab;
  if (a.r) return [a.r[0]+a.r[2]/2, a.r[1]+a.r[3]/2];
  if (a.c) return [a.c[0],a.c[1]];
  if (a.e) return [a.e[0],a.e[1]];
  if (a.p){let x=0,y=0;a.p.forEach(p=>{x+=p[0];y+=p[1]});return [x/a.p.length,y/a.p.length];}
  return [0,0];
}
function sc(lv){ return W / lv.w; }

function mark(m, K, id){
  const [x,y] = m.at ? [m.at[0]*K, m.at[1]*K] : [0,0];
  const s = (m.s||1);
  const ink='style="fill:var(--ink)"', inkS='style="stroke:var(--ink);fill:none"', acc='style="fill:var(--acc)"', accS='style="stroke:var(--acc);fill:none"';
  switch(m.t){
    case 'pillar': return `<rect x="${x-3.5*s}" y="${y-3.5*s}" width="${7*s}" height="${7*s}" ${ink}/>`;
    case 'col': return `<circle cx="${x}" cy="${y}" r="${4*s}" ${ink}/>`;
    case 'table': {const [a,b,w,h]=m.r.map(v=>v*K); return `<rect x="${a}" y="${b}" width="${w}" height="${h}" style="fill:var(--paper);stroke:var(--ink);stroke-width:1"/>`;}
    case 'furnace': return `<g><circle cx="${x}" cy="${y}" r="${8*s}" style="fill:var(--fill2);stroke:var(--ink);stroke-width:1.4"/><path d="M${x-5*s} ${y-5*s}l${10*s} ${10*s}M${x+5*s} ${y-5*s}l${-10*s} ${10*s}" style="stroke:var(--ink)" stroke-width="1.4"/></g>`;
    case 'anvil': return `<path d="M${x-6*s} ${y-3*s}h${12*s}l-${3*s} ${3*s}v${3*s}h-${6*s}v-${3*s}z" ${ink}/>`;
    case 'bell': return `<path d="M${x-6*s} ${y+5*s}h${12*s}c-${2*s} -${2*s} -${2*s} -${4*s} -${2*s} -${8*s}a${4*s} ${4*s} 0 0 0 -${8*s} 0c0 ${4*s} 0 ${6*s} -${2*s} ${8*s}z" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.3"/><circle cx="${x}" cy="${y+7*s}" r="${1.6*s}" ${ink}/>`;
    case 'heart': return `<g><path d="M${x} ${y-11*s}l${11*s} ${11*s}l-${11*s} ${11*s}l-${11*s} -${11*s}z" style="fill:none;stroke:var(--acc);stroke-width:2"/><path d="M${x} ${y-5*s}l${5*s} ${5*s}l-${5*s} ${5*s}l-${5*s} -${5*s}z" ${acc}/></g>`;
    case 'danger': return `<g><path d="M${x} ${y-8*s}l${8*s} ${14*s}h-${16*s}z" style="fill:var(--paper);stroke:var(--acc);stroke-width:1.6"/><path d="M${x} ${y-3*s}v${5*s}" style="stroke:var(--acc)" stroke-width="1.8"/><circle cx="${x}" cy="${y+4*s}" r="1.1" ${acc}/></g>`;
    case 'loot': return `<g><rect x="${x-5*s}" y="${y-4*s}" width="${10*s}" height="${8*s}" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.2"/><path d="M${x-5*s} ${y-1*s}h${10*s}" style="stroke:var(--ink)" stroke-width="1"/></g>`;
    case 'shaft': return `<g><rect x="${x-8*s}" y="${y-8*s}" width="${16*s}" height="${16*s}" style="fill:url(#${id}xh);stroke:var(--ink);stroke-width:1.6"/></g>`;
    case 'lift': return `<g><rect x="${x-8*s}" y="${y-8*s}" width="${16*s}" height="${16*s}" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.6"/><path d="M${x-3*s} ${y-1*s}l${3*s} -${4*s}l${3*s} ${4*s}M${x-3*s} ${y+1*s}l${3*s} ${4*s}l${3*s} -${4*s}" ${inkS} stroke-width="1.3"/></g>`;
    case 'ladder': return `<g ${inkS} stroke-width="1.2"><path d="M${x-3*s} ${y-9*s}v${18*s}M${x+3*s} ${y-9*s}v${18*s}M${x-3*s} ${y-5*s}h${6*s}M${x-3*s} ${y}h${6*s}M${x-3*s} ${y+5*s}h${6*s}"/></g>`;
    case 'tree': return `<circle cx="${x}" cy="${y}" r="${6*s}" style="fill:var(--yard);stroke:var(--soft);stroke-width:1"/>`;
    case 'deadtree': return `<g ${inkS} stroke-width="1.2"><path d="M${x} ${y+7*s}v-${14*s}M${x} ${y-2*s}l-${5*s} -${4*s}M${x} ${y}l${5*s} -${5*s}"/></g>`;
    case 'grave': return `<path d="M${x} ${y-5*s}v${10*s}M${x-3.5*s} ${y-2*s}h${7*s}" ${inkS} stroke-width="1.4"/>`;
    case 'stone': return `<rect x="${x-3*s}" y="${y-5*s}" width="${6*s}" height="${10*s}" rx="${2.5*s}" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.2"/>`;
    case 'chair': return `<g><rect x="${x-5*s}" y="${y-5*s}" width="${10*s}" height="${10*s}" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.3"/><path d="M${x-5*s} ${y-5*s}h${10*s}" style="stroke:var(--ink)" stroke-width="3.5"/></g>`;
    case 'light': return `<g><circle cx="${x}" cy="${y}" r="${12*s}" style="fill:var(--paper);stroke:var(--soft);stroke-width:1;stroke-dasharray:2 3"/><circle cx="${x}" cy="${y}" r="${4*s}" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.2"/></g>`;
    case 'rubble': {let o='';const r=[[-6,-3],[2,-6],[6,1],[-2,4],[-7,4],[4,6],[0,0]];r.forEach(p=>{o+=`<circle cx="${x+p[0]*s}" cy="${y+p[1]*s}" r="${1.8*s}" ${ink} opacity=".7"/>`});return o;}
    case 'vent': return `<g ${accS} stroke-width="1.3"><path d="M${x-6*s} ${y+4*s}q${3*s} -${8*s} 0 -${12*s}M${x} ${y+4*s}q${3*s} -${8*s} 0 -${12*s}M${x+6*s} ${y+4*s}q${3*s} -${8*s} 0 -${12*s}"/></g>`;
    case 'grate': return `<g><rect x="${x-7*s}" y="${y-5*s}" width="${14*s}" height="${10*s}" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.2"/><path d="M${x-3.5*s} ${y-5*s}v${10*s}M${x} ${y-5*s}v${10*s}M${x+3.5*s} ${y-5*s}v${10*s}" style="stroke:var(--ink)" stroke-width="1"/></g>`;
    case 'tower': return `<g><circle cx="${x}" cy="${y}" r="${9*s}" style="fill:var(--fill2);stroke:var(--ink);stroke-width:2.2"/><circle cx="${x}" cy="${y}" r="${3*s}" ${ink}/></g>`;
    case 'winding': return `<g><rect x="${x-5*s}" y="${y-5*s}" width="${10*s}" height="${10*s}" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.4"/><path d="M${x-5*s} ${y-5*s}l${10*s} ${10*s}M${x+5*s} ${y-5*s}l-${10*s} ${10*s}" style="stroke:var(--ink)" stroke-width="1"/></g>`;
    case 'bed': return `<rect x="${x-3*s}" y="${y-6*s}" width="${6*s}" height="${12*s}" style="fill:var(--paper);stroke:var(--soft);stroke-width:1"/>`;
    case 'boat': return `<path d="M${x-10*s} ${y}q${10*s} -${8*s} ${20*s} 0q-${10*s} ${8*s} -${20*s} 0z" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.3"/>`;
    case 'bones': return `<g ${inkS} stroke-width="1.6" opacity=".75"><path d="M${x-6*s} ${y-4*s}l${12*s} ${8*s}M${x-6*s} ${y+4*s}l${12*s} -${8*s}"/></g>`;
    case 'fire': return `<path d="M${x} ${y-8*s}c${5*s} ${5*s} ${6*s} ${9*s} 0 ${13*s}c-${6*s} -${4*s} -${5*s} -${8*s} 0 -${13*s}z" ${acc}/>`;
    case 'well': return `<g><circle cx="${x}" cy="${y}" r="${6*s}" style="fill:var(--water);stroke:var(--ink);stroke-width:1.4"/></g>`;
    case 'board': return `<g><rect x="${x-7*s}" y="${y-4*s}" width="${14*s}" height="${8*s}" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.2"/><path d="M${x-4*s} ${y-1*s}h${8*s}M${x-4*s} ${y+1.5*s}h${6*s}" style="stroke:var(--ink)" stroke-width=".9"/></g>`;
    case 'cart': return `<g><rect x="${x-7*s}" y="${y-4*s}" width="${14*s}" height="${8*s}" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.2"/><circle cx="${x-4*s}" cy="${y+5*s}" r="${2*s}" ${ink}/><circle cx="${x+4*s}" cy="${y+5*s}" r="${2*s}" ${ink}/></g>`;
    case 'pool': return `<ellipse cx="${x}" cy="${y}" rx="${9*s}" ry="${6*s}" style="fill:var(--water);stroke:var(--acc2);stroke-width:1"/>`;
    case 'nest': return `<g><circle cx="${x}" cy="${y}" r="${7*s}" style="fill:none;stroke:var(--acc);stroke-width:1.3;stroke-dasharray:2 2"/><circle cx="${x}" cy="${y}" r="${2.5*s}" ${acc}/></g>`;
    case 'text': return '';
    default: return `<circle cx="${x}" cy="${y}" r="${3*s}" ${ink}/>`;
  }
}
function stairs(st, K){
  const [x,y,w,h] = st.r.map(v=>v*K); let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.2"/>`;
  const vert = st.d==='n'||st.d==='s'; const n = Math.max(3, Math.round((vert?h:w)/6));
  for(let i=1;i<n;i++){ if(vert){const yy=y+h*i/n;o+=`<path d="M${x} ${yy}h${w}" style="stroke:var(--ink)" stroke-width=".8"/>`;} else {const xx=x+w*i/n;o+=`<path d="M${xx} ${y}v${h}" style="stroke:var(--ink)" stroke-width=".8"/>`;} }
  const cx=x+w/2, cy=y+h/2; const L={n:[cx,y+h-4,cx,y+4],s:[cx,y+4,cx,y+h-4],e:[x+4,cy,x+w-4,cy],w:[x+w-4,cy,x+4,cy]}[st.d||'n'];
  o += `<path d="M${L[0]} ${L[1]}L${L[2]} ${L[3]}" style="stroke:var(--ink)" stroke-width="1.4" marker-end="url(#Karri)"/>`;
  return o;
}
function door(d, K, id){
  const [x,y]=[d.at[0]*K,d.at[1]*K]; const w=(d.w||2)*K; const v=d.o==='v'; const t=8;
  const gx = v? x-t/2 : x-w/2, gy = v? y-w/2 : y-t/2, gw = v? t : w, gh = v? w : t;
  let o = `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" style="fill:var(--paper)"/>`;
  const end1 = v? `M${x-t/2} ${y-w/2}h${t}` : `M${x-w/2} ${y-t/2}v${t}`;
  const end2 = v? `M${x-t/2} ${y+w/2}h${t}` : `M${x+w/2} ${y-t/2}v${t}`;
  const k = d.k||'door';
  if (k!=='open') o += `<path d="${end1}${end2}" style="stroke:var(--ink)" stroke-width="1.6"/>`;
  if (k==='door') o += v? `<path d="M${x} ${y-w/2}L${x+w*0.55} ${y-w/2+w*0.2}" style="stroke:var(--ink)" stroke-width="1"/>` : `<path d="M${x-w/2} ${y}L${x-w/2+w*0.2} ${y-w*0.55}" style="stroke:var(--ink)" stroke-width="1"/>`;
  if (k==='gate') o += v? `<rect x="${x-5}" y="${y-w/2-3}" width="10" height="6" style="fill:var(--ink)"/><rect x="${x-5}" y="${y+w/2-3}" width="10" height="6" style="fill:var(--ink)"/>` : `<rect x="${x-w/2-3}" y="${y-5}" width="6" height="10" style="fill:var(--ink)"/><rect x="${x+w/2-3}" y="${y-5}" width="6" height="10" style="fill:var(--ink)"/>`;
  if (k==='secret') o += v? `<path d="M${x} ${y-w/2}v${w}" style="stroke:var(--acc);stroke-dasharray:3 3" stroke-width="2"/>` : `<path d="M${x-w/2} ${y}h${w}" style="stroke:var(--acc);stroke-dasharray:3 3" stroke-width="2"/>`;
  if (k==='sealed') o += `<path d="M${x-6} ${y-6}l12 12M${x+6} ${y-6}l-12 12" style="stroke:var(--ink)" stroke-width="2"/>`;
  if (k==='breach') o += v? `<path d="M${x-3} ${y-w/2}l6 ${w/4}l-6 ${w/4}l6 ${w/4}l-6 ${w/4}" style="stroke:var(--acc);fill:none" stroke-width="1.6"/>` : `<path d="M${x-w/2} ${y-3}l${w/4} 6l${w/4} -6l${w/4} 6l${w/4} -6" style="stroke:var(--acc);fill:none" stroke-width="1.6"/>`;
  if (k==='oneway'){ const D={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]}[d.d||'n']; o += `<path d="M${x-D[0]*9} ${y-D[1]*9}L${x+D[0]*9} ${y+D[1]*9}" style="stroke:var(--acc)" stroke-width="2" marker-end="url(#${id}arr)"/>`; }
  return o;
}
function route(r, K, id){
  const pts = r.pts.map(p=>(p[0]*K)+','+(p[1]*K)).join(' ');
  const st = {main:'stroke:var(--ink);stroke-width:1.8;stroke-dasharray:2 6;stroke-linecap:round',
    short:'stroke:var(--acc);stroke-width:2.4;stroke-dasharray:9 5', secret:'stroke:var(--acc);stroke-width:1.6;stroke-dasharray:2 4',
    beast:'stroke:var(--soft);stroke-width:1.6;stroke-dasharray:7 5', road:'stroke:var(--soft);stroke-width:5;stroke-linecap:round;stroke-linejoin:round;opacity:.55',
    track:'stroke:var(--soft);stroke-width:2.2;stroke-dasharray:1 4;stroke-linecap:round', listen:'stroke:var(--acc2);stroke-width:2;stroke-dasharray:6 4'}[r.k||'main'];
  const arrow = r.k==='short' ? `marker-end="url(#${id}arr)"` : (r.arrow? `marker-end="url(#${id}arri)"`:'');
  return `<polyline class="route ${r.k||'main'}" points="${pts}" style="fill:none;${st}" ${arrow}/>`;
}
function label(t, K){
  const sz = t.sz||12; const a = t.a||'middle'; const [x,y]=[t.at[0]*K,t.at[1]*K];
  const style = `font:${t.b?'600':'400'} ${sz}px ${t.cond?'"Barlow Condensed",':''}Barlow,sans-serif;${t.it?'font-style:italic;':''}fill:var(${t.acc?'--acc':(t.soft?'--soft':'--ink')});paint-order:stroke;stroke:var(--paper);stroke-width:3.5px;stroke-linejoin:round`;
  return (t.s+'').split('\n').map((ln,i)=>`<text x="${x}" y="${y+i*(sz+2)}" text-anchor="${a}" style="${style}" ${t.rot?`transform="rotate(${t.rot} ${x} ${y})"`:''}>${esc(ln)}</text>`).join('');
}
function zone(z, at, K, heart){
  const [x,y]=[at[0]*K, at[1]*K];
  return `<g><circle cx="${x}" cy="${y}" r="12.5" style="fill:var(--paper);stroke:var(${heart?'--acc':'--ink'});stroke-width:${heart?2.4:1.6}"/><text x="${x}" y="${y+4.6}" text-anchor="middle" style="font:600 14px 'Barlow Condensed',sans-serif;fill:var(${heart?'--acc':'--ink'})">${esc(z)}</text></g>`;
}
function scalebar(lv, K, H, unitM){
  const u = lv.bar || 10; const m = Math.round(u*(unitM||1)); const px = u*K; const x0=24, y0=H-22;
  return `<g><rect x="${x0-8}" y="${y0-22}" width="${px+60}" height="36" style="fill:var(--paper);opacity:.9"/><path d="M${x0} ${y0}h${px}M${x0} ${y0-5}v10M${x0+px} ${y0-5}v10M${x0+px/2} ${y0-3}v6" style="stroke:var(--ink)" stroke-width="1.6"/><text x="${x0}" y="${y0-9}" style="font:500 12px Barlow,sans-serif;fill:var(--ink)">0</text><text x="${x0+px}" y="${y0-9}" text-anchor="middle" style="font:500 12px Barlow,sans-serif;fill:var(--ink)">${m} m</text></g>`;
}
function north(lv, H){
  const x = W-34, y = 40, r = lv.north||0;
  return `<g transform="rotate(${r} ${x} ${y})"><path d="M${x} ${y-20}l8 22h-16z" style="fill:var(--ink)"/><path d="M${x} ${y+20}l8 -18h-16z" style="fill:var(--paper);stroke:var(--ink);stroke-width:1"/></g><text x="${x}" y="${y+38}" text-anchor="middle" style="font:600 13px 'Barlow Condensed',sans-serif;fill:var(--ink)">${lv.northLabel||'N'}</text>`;
}
function level(plan, lv, i){
  const K = sc(lv); const H = Math.round(lv.h*K); const id = plan.id+'_'+i+'_';
  const used = new Set();
  let g = defs(id);
  const groundFill = {rock:`url(#${id}rock)`, ash:`url(#${id}ash)`, water:`url(#${id}water)`, grass:`url(#${id}grass)`, snow:`url(#${id}snow)`, cinder:`url(#${id}cinder)`, reed:`url(#${id}reed)`, sky:'var(--paper)'}[lv.ground||'ash'];
  g += `<rect width="${W}" height="${H}" style="fill:${groundFill}"/>`;
  // faint grid
  if (lv.grid!==false){ const step=(lv.gridStep||10)*K; let gp=''; for(let x=step;x<W;x+=step) gp+=`M${x.toFixed(1)} 0V${H}`; for(let y=step;y<H;y+=step) gp+=`M0 ${y.toFixed(1)}H${W}`; g+=`<path d="${gp}" style="stroke:var(--line);opacity:.35" stroke-width=".6"/>`; }
  const scaled = a => { const b = Object.assign({}, a); if(a.r) b.r=a.r.map(v=>v*K); if(a.c) b.c=[a.c[0]*K,a.c[1]*K,a.c[2]*K]; if(a.e) b.e=a.e.map(v=>v*K); if(a.p) b.p=a.p.map(p=>[p[0]*K,p[1]*K]); return b; };
  (lv.areas||[]).forEach(a=>{ used.add('k:'+(a.k||'room')); g += shape(scaled(a), id);
    if (a.r && (a.cells||a.rows)){ const [x,y,w,h]=a.r.map(v=>v*K); let pth=''; const n=a.cells||1, m=a.rows||1;
      for(let j=1;j<n;j++){ const xx=x+w*j/n; pth+=`M${xx.toFixed(1)} ${y}v${h}`; }
      for(let j=1;j<m;j++){ const yy=y+h*j/m; pth+=`M${x} ${yy.toFixed(1)}h${w}`; }
      g += `<path d="${pth}" style="stroke:var(--ink);opacity:.55" stroke-width=".9"/>`;
      if (a.hearth){ for(let j=0;j<n;j++) for(let q=0;q<m;q++){ g+=`<rect x="${(x+w*(j+.5)/n-2).toFixed(1)}" y="${(y+h*(q+.5)/m-2).toFixed(1)}" width="4" height="4" style="fill:var(--ink);opacity:.45"/>`; } } } if (a.k==='heap' && (a.c||a.e)){ const b=scaled(a); const [cx,cy]=b.c?[b.c[0],b.c[1]]:[b.e[0],b.e[1]]; const r1=b.c?b.c[2]:b.e[2], r2=b.c?b.c[2]:b.e[3]; for(let j=1;j<4;j++){ g+=`<ellipse cx="${cx}" cy="${cy}" rx="${r1*(1-j*0.22)}" ry="${r2*(1-j*0.22)}" style="fill:none;stroke:var(--ink);stroke-width:.8;opacity:.6"/>`; } } });
  (lv.walls||[]).forEach(w=>{ const pts = (w.pts||w); const wd = w.w||4.5; g += `<polyline points="${pts.map(p=>(p[0]*K)+','+(p[1]*K)).join(' ')}" style="fill:none;stroke:var(--ink);stroke-width:${wd};stroke-linejoin:round;stroke-linecap:square${w.dash?';stroke-dasharray:'+w.dash:''}"/>`; used.add('wall'); });
  (lv.routes||[]).forEach(r=>{ g += route(r, K, id); used.add('r:'+(r.k||'main')); });
  (lv.stairs||[]).forEach(s=>{ g += stairs(s, K).replace(/#Karri/g,'#'+id+'arri'); used.add('stairs'); if(s.label) g+=label({at:[s.r[0]+s.r[2]/2, s.r[1]-1.2], s:s.label, sz:11, soft:true},K); });
  (lv.doors||[]).forEach(d=>{ g += door(d, K, id); used.add('d:'+(d.k||'door')); });
  (lv.marks||[]).forEach(m=>{ g += mark(m, K, id); used.add('m:'+m.t); if(m.label) g += label({at:[m.at?m.at[0]:m.r[0]+m.r[2]/2, (m.at?m.at[1]:m.r[1])+(m.ly||3.2)], s:m.label, sz:11, soft:!m.lacc, acc:m.lacc}, K); });
  (lv.text||[]).forEach(t=>{ g += label(t, K); });
  const hearts = new Set((plan.key||[]).filter(k=>k.h).map(k=>String(k.z)));
  (lv.areas||[]).forEach(a=>{ if(a.z!=null && !a.noz){ g += zone(a.z, centre(a), K, hearts.has(String(a.z))); } if(a.n){ const c=centre(a); g += label({at:[c[0], c[1]+(a.z!=null&&!a.noz?(22/K):0)+ (a.ny||0)], s:a.n, sz:a.nsz||12, b:true, cond:true}, K);} });
  (lv.zones||[]).forEach(z=>{ g += zone(z.z, z.at, K, hearts.has(String(z.z))); if(z.n) g += label({at:[z.at[0], z.at[1]+22/K], s:z.n, sz:12, b:true, cond:true}, K); });
  g += scalebar(lv, K, H, lv.unit||plan.unit);
  if (lv.north!==null) g += north(lv, H);
  lv._used = used;
  return `<section class="sheet" aria-label="${esc(lv.name)}"><header>${esc(lv.name)}<span>${esc(lv.note||'')}</span></header><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(plan.name+': '+lv.name)}">${g}</svg>${lv.cap?`<div class="cap">${esc(lv.cap)}</div>`:''}</section>`;
}

// ---------- legend ----------
const LEG = [
 ['wall','Wall, heavy',`<path d="M2 10h36" style="stroke:var(--ink)" stroke-width="4.5"/>`],
 ['d:door','Door',`<path d="M2 10h10M28 10h10M12 6v8M28 6v8M12 10l3 -9" style="stroke:var(--ink)" stroke-width="1.5" fill="none"/>`],
 ['d:gate','Gate',`<path d="M2 10h10M28 10h10" style="stroke:var(--ink)" stroke-width="4.5"/><rect x="10" y="5" width="4" height="10" style="fill:var(--ink)"/><rect x="26" y="5" width="4" height="10" style="fill:var(--ink)"/>`],
 ['d:secret','Secret way',`<path d="M2 10h10M28 10h10" style="stroke:var(--ink)" stroke-width="4.5"/><path d="M12 10h16" style="stroke:var(--acc);stroke-dasharray:3 3" stroke-width="2"/>`],
 ['d:sealed','Sealed or walled',`<path d="M2 10h10M28 10h10" style="stroke:var(--ink)" stroke-width="4.5"/><path d="M15 5l10 10M25 5l-10 10" style="stroke:var(--ink)" stroke-width="2"/>`],
 ['d:oneway','One-way door, opens from the arrow side',`<path d="M10 10h18" style="stroke:var(--acc)" stroke-width="2"/><path d="M26 5l8 5l-8 5z" style="fill:var(--acc)"/>`],
 ['d:breach','Breach',`<path d="M12 7l4 6l4 -6l4 6l4 -6" style="stroke:var(--acc);fill:none" stroke-width="1.6"/>`],
 ['r:main','The way through',`<path d="M2 10h36" style="stroke:var(--ink);stroke-dasharray:2 6;stroke-linecap:round" stroke-width="1.8"/>`],
 ['r:short','Shortcut back, once opened',`<path d="M2 10h30" style="stroke:var(--acc);stroke-dasharray:9 5" stroke-width="2.4"/><path d="M31 5l8 5l-8 5z" style="fill:var(--acc)"/>`],
 ['r:secret','Hidden route',`<path d="M2 10h36" style="stroke:var(--acc);stroke-dasharray:2 4" stroke-width="1.6"/>`],
 ['r:beast','Where beasts move',`<path d="M2 10h36" style="stroke:var(--soft);stroke-dasharray:7 5" stroke-width="1.6"/>`],
 ['r:listen','Listeners’ way',`<path d="M2 10h36" style="stroke:var(--acc2);stroke-dasharray:6 4" stroke-width="2"/>`],
 ['r:road','Road',`<path d="M2 10h36" style="stroke:var(--soft);opacity:.55;stroke-linecap:round" stroke-width="5"/>`],
 ['r:track','Track or path',`<path d="M2 10h36" style="stroke:var(--soft);stroke-dasharray:1 4;stroke-linecap:round" stroke-width="2.2"/>`],
 ['stairs','Stair, arrow points up',`<rect x="8" y="2" width="24" height="16" style="fill:var(--paper);stroke:var(--ink)"/><path d="M14 2v16M20 2v16M26 2v16" style="stroke:var(--ink)" stroke-width=".8"/>`],
 ['m:heart','Held heart',`<path d="M20 1l9 9l-9 9l-9 -9z" style="fill:none;stroke:var(--acc);stroke-width:2"/><path d="M20 6l4 4l-4 4l-4 -4z" style="fill:var(--acc)"/>`],
 ['m:danger','Danger',`<path d="M20 2l8 14h-16z" style="fill:var(--paper);stroke:var(--acc);stroke-width:1.6"/>`],
 ['m:loot','Find',`<rect x="15" y="5" width="10" height="9" style="fill:var(--paper);stroke:var(--ink)"/>`],
 ['m:shaft','Shaft or drop',`<rect x="12" y="2" width="16" height="16" style="fill:var(--void);stroke:var(--ink);stroke-width:1.6"/>`],
 ['m:lift','Cage, lift or winch',`<rect x="12" y="2" width="16" height="16" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.6"/><path d="M17 9l3 -4l3 4M17 11l3 4l3 -4" style="stroke:var(--ink);fill:none"/>`],
 ['m:nest','Nest or den',`<circle cx="20" cy="10" r="7" style="fill:none;stroke:var(--acc);stroke-dasharray:2 2"/><circle cx="20" cy="10" r="2.5" style="fill:var(--acc)"/>`],
 ['m:vent','Vent, warm air',`<path d="M14 16q3 -8 0 -12M20 16q3 -8 0 -12M26 16q3 -8 0 -12" style="stroke:var(--acc);fill:none"/>`],
 ['k:yard','Open court or yard',`<rect x="6" y="2" width="28" height="16" style="fill:var(--yard);stroke:var(--soft)"/>`],
 ['k:ruin','Roofless or ruined',`<rect x="6" y="2" width="28" height="16" style="fill:var(--fill);stroke:var(--ink);stroke-dasharray:7 3"/>`],
 ['k:unknown','Not seen, from old plans',`<rect x="6" y="2" width="28" height="16" style="fill:none;stroke:var(--soft);stroke-dasharray:5 4"/>`],
 ['k:water','Water',`<rect x="6" y="2" width="28" height="16" style="fill:var(--water);stroke:var(--acc2)"/>`],
 ['k:pit','Pit, drop or void',`<rect x="6" y="2" width="28" height="16" style="fill:var(--void);stroke:var(--ink)"/>`],
 ['k:spore','Spore ground',`<rect x="6" y="2" width="28" height="16" style="fill:var(--yard);stroke:var(--acc);stroke-dasharray:2 3"/><circle cx="14" cy="9" r="1.5" style="fill:var(--acc)"/><circle cx="25" cy="12" r="1.2" style="fill:var(--acc)"/>`],
 ['k:iron','Slag-iron',`<rect x="6" y="2" width="28" height="16" style="fill:var(--ink);opacity:.82"/>`]
];
function legend(used){
  const items = LEG.filter(l=>used.has(l[0]));
  return `<div class="legend">${items.map(l=>`<div><svg width="40" height="20" viewBox="0 0 40 20" aria-hidden="true">${l[2]}</svg>${esc(l[1])}</div>`).join('')}<div><svg width="40" height="20" viewBox="0 0 40 20" aria-hidden="true"><circle cx="20" cy="10" r="8" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.5"/></svg>Zone number, as in the atlas</div></div>`;
}

// ---------- pages ----------
function navHtml(filter){
  const f = (filter||'').toLowerCase();
  return RG.map(r=>{
    const ps = PL.filter(p=>p.region===r.id && (!f || (p.name+' '+(p.alias||'')).toLowerCase().includes(f)));
    const todo = (r.todo||[]).filter(n=>!f || n.toLowerCase().includes(f));
    if (f && !ps.length && !todo.length) return '';
    return `<h2>${esc(r.name)}</h2>` + ps.map(p=>`<a href="#${p.id}" data-id="${p.id}">${esc(p.name)}<small>${p.levels.length} sheet${p.levels.length>1?'s':''}</small></a>`).join('') + todo.map(n=>`<div class="todo">${esc(n)} · to draw</div>`).join('');
  }).join('');
}
function home(){
  const total = RG.reduce((s,r)=>s+(r.total||0),0), done = PL.length;
  return `<div class="head"><h2>The plan chest</h2><p class="glance">${done} of ${total} places drawn so far. Each sheet is one level of one place, with the atlas's numbered zones circled, walls heavy, doors and gates in the gaps, and the shortcuts, secrets and held heart marked in red. Choose a place to open its sheets and zone key.</p></div>
  <div class="cards">${RG.map(r=>{const d=PL.filter(p=>p.region===r.id).length;const pc=r.total?Math.round(100*d/r.total):0;const first=PL.find(p=>p.region===r.id);return `<a href="${first?'#'+first.id:'#'}"><b>${esc(r.name)}</b><span>${d} of ${r.total} drawn</span><div class="bar"><i style="width:${pc}%"></i></div></a>`;}).join('')}</div>
  <div class="notes"><h3>How the plans are drawn</h3><p>Plans are drawn from the atlas entries, one sheet per level, at the scale shown on each sheet. Where the atlas gives no size, the size is proposed so a level designer can block it out, and can be changed. Areas no one has seen are drawn dashed. Zone numbers match the atlas's Layout lists exactly, so the key under each plan can be read against the atlas entry.</p></div>`;
}
function page(p){
  const used = new Set();
  const sheets = p.levels.map((lv,i)=>{ const h = level(p, lv, i); lv._used.forEach(u=>used.add(u)); return h; }).join('');
  const key = (p.key||[]).map(k=>`<tr><td class="z"><span class="zn${k.h?' h':''}">${esc(k.z)}</span></td><td><span class="n">${esc(k.n)}</span>${k.lv?` <span style="color:var(--soft)">· ${esc(k.lv)}</span>`:''}<br>${esc(k.d)}${k.look?`<br><span><b>Looks like:</b> ${esc(k.look)}</span>`:''}${k.in?`<br><span><b>In it:</b> ${esc(k.in)}</span>`:''}${(k.rooms||[]).map(r=>`<br><span style="padding-left:14px;display:inline-block"><b>${esc(r[0])}.</b> ${esc(r[1])}</span>`).join('')}${k.c?`<br><span style="color:var(--soft)">Leads to: ${esc(k.c)}</span>`:''}</td><td class="dz">${esc(k.dz||'')}</td></tr>`).join('');
  return `<div class="head"><h2>${esc(p.name)}</h2><p class="line">${esc(p.line)}</p>${p.glance?`<p class="glance">${esc(p.glance)}</p>`:''}</div>
  ${sheets}
  <table class="key"><thead><tr><th>Zone</th><th>What is there</th><th class="dz">Danger</th></tr></thead><tbody>${key}</tbody></table>
  ${p.fabric?`<div class="notes"><h3>This place: how it is built and what it looks like</h3><p style="color:var(--soft)">${p.accepted?`Accepted by the owner on ${esc(p.accepted)} as proposed; not yet written into the atlas. This covers the block below and each area’s “Looks like”, “In it” and smaller rooms in the key above.`:`New detail for the owner to rule on, except where it repeats the atlas. The same holds for each area’s “Looks like”, “In it” and smaller rooms in the key above.`}</p>${Object.entries(p.fabric).map(([k,v])=>`<p><b>${esc(k)}.</b> ${esc(v)}</p>`).join('')}</div>`:''}
  ${p.design?`<div class="notes"><h3>Notes for the level designer</h3>${p.design.map(d=>`<p>${esc(d)}</p>`).join('')}</div>`:''}
  ${(window.styleOf?window.styleOf(p):[]).map(s=>`<div class="notes"><h3>${esc(s.name)}</h3>${Object.entries(s.f).map(([k,v])=>`<p><b>${esc(k)}.</b> ${esc(v)}</p>`).join('')}</div>`).join('')}
  <div class="notes"><h3>Key to the marks</h3></div>${legend(used)}`;
}
function show(){
  const id = location.hash.slice(1); const p = PL.find(x=>x.id===id);
  $('#main').innerHTML = p ? page(p) : home();
  document.querySelectorAll('#links a').forEach(a=>{ if(a.dataset.id===id) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
  if (p) document.title = p.name + ' · Ashen Wilds floor plans';
  window.scrollTo(0,0);
}
$('#links').innerHTML = navHtml('');
$('#q').addEventListener('input', e=>{ $('#links').innerHTML = navHtml(e.target.value); show(); });
$('#menu').addEventListener('click', ()=>{ const n=$('#nav'); const o=n.classList.toggle('open'); $('#menu').setAttribute('aria-expanded', o); });
$('#links').addEventListener('click', e=>{ if(e.target.closest('a')){ $('#nav').classList.remove('open'); $('#menu').setAttribute('aria-expanded','false'); } });
window.addEventListener('hashchange', show);
show();
}
