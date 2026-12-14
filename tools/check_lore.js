#!/usr/bin/env node
// node tools/check_lore.js            prints the comparison's counts
// node tools/check_lore.js --write    also writes docs/lore-comparison-lines.md
// Compares every area sheet and area book with the lore: the atlas and the other files under lore/ (not
// lore/map-design, which is generated), and the accepted floor plans. It is a word, name and number comparison.
// It cannot judge meaning; a reader still has to. See docs/LORE-COMPARISON.md.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..');
const J=f=>JSON.parse(fs.readFileSync(path.join(R,f),'utf8'));
const norm=s=>s.replace(/[’‘]/g,"'").replace(/[“”]/g,'"');
// plans, in page order
const FP=path.join(R,'design/floor-plans');const win={};const ctx=vm.createContext({window:win,console});
for(const m of fs.readFileSync(path.join(FP,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g))if(m[1]!=='render.js')vm.runInContext(fs.readFileSync(path.join(FP,m[1]),'utf8'),ctx);
const PLANS=win.PLANS;const planText={};for(const p of PLANS)planText[p.id]=norm(JSON.stringify(p)).replace(/\\"/g,'"').toLowerCase();
// lore
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
const lore={};for(const f of walk(R+'/lore'))if(/\.md$/.test(f)&&!/map-design/.test(f))lore[f.slice(R.length+1)]=fs.readFileSync(f,'utf8');
const loreAll=norm(Object.values(lore).join('\n'));const corpus=loreAll+'\n'+norm(JSON.stringify(PLANS)).replace(/\\"/g,'"');const corpusL=corpus.toLowerCase();
// sheets
const sheets=[];for(const f of fs.readdirSync(R+'/data/areas'))if(/\.json$/.test(f)){const d=J('data/areas/'+f);for(const s of d.sheets){s._zone=d.zone;sheets.push(s);}}
const fields=s=>[...(s.use||[]).map(x=>['use',x]),...(s.finds||[]).map(f=>['find',[f.what,f.how,f.note].filter(Boolean).join(': ')]),...(s.who||[]).map(w=>['who',[w.who,w.where,w.when,w.note].filter(Boolean).join(', ')]),...(s.hunts||[]).map(h=>['hunts',[h.what,h.when,h.note].filter(Boolean).join(', ')])];
const text=s=>norm([s.light,s.sound,s.smell,...fields(s).map(f=>f[1])].filter(Boolean).join(' | '));
const out={};
// 1. people
const idx=[];for(const l of lore['lore/people/README.md'].split('\n')){const c=l.split('|').map(x=>x.trim());if(c.length>=6&&c[1]&&c[1]!=='Name'&&!/^-+$/.test(c[1]))idx.push({name:c[1],where:c[3],state:c[4]});}
const variants=p=>{const n=p.name.replace(/\(.*?\)/g,'');const v=new Set([n.trim()]);for(const part of n.split(/,| and |;/)){const t=part.trim().replace(/^(Mother|Brother|Father|Reeve|Factor|Collector|Old|Widow|Serjeant|Lady) /,'');if(/^[A-Z]/.test(t)&&t.split(' ').length>=2)v.add(t);}
 const m=/^([A-Z][a-z]+ [A-Z][a-z'-]+) of /.exec(n);if(m)v.add(m[1]);const g=/^([A-Z][a-z]+), (?:[A-Z][a-z]+ )?([A-Z][a-z]+)$/.exec(n.trim());if(g)v.add(g[2]+' '+g[1]);return [...v].filter(x=>x.length>2);};
const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const placed=new Map();const deadPlaced=[];
for(const s of sheets){for(const e of (s.who||[])){const w=norm(e.who);for(const p of idx)if(variants(p).some(v=>new RegExp('\\b'+esc(v)+'\\b').test(w))){(placed.get(p.name)||placed.set(p.name,[]).get(p.name)).push(s.id);if(/^(Dead|Died|Dies|Lost|Gone|Missing)/.test(p.state)&&!/winter|until/.test((e.when||'')+(e.note||'')))deadPlaced.push(s.id+': '+p.name+' ('+p.state+')');}}}
out.people={indexed:idx.length,named_on_a_sheet:placed.size,placed_though_dead_or_gone:deadPlaced};
// 2. beasts
const kinds=new Set(['goblin','ork','ogre','troll','heron','bloom','husk','walking dead','ashbound','band','reaver','wild dog','dead-edge wolf','hoar-bear','gravenback','hulk-conger','ditch-monitor','the follower','the unpaid']);
for(const l of lore['lore/bestiary.md'].split('\n')){const c=l.split('|').map(x=>x.trim());if(c.length>=10&&/In play|Proposed/.test(c[9]))for(const a of c[1].replace(/\*/g,'').split(/[()]/))if(a.trim())kinds.add(a.trim().toLowerCase());}
for(const [f,t] of Object.entries(lore))if(/bestiary-additions/.test(f))for(const m of t.matchAll(/^### (.+)$/gm))kinds.add(m[1].trim().toLowerCase().replace(/^the /,''));
const bj=J('data/bands.json');for(const b of (Array.isArray(bj)?bj:bj.bands))kinds.add(b.name.toLowerCase().replace(/^the /,''));
let hl=0;const notBeast={};for(const s of sheets)for(const h of (s.hunts||[])){hl++;const t=norm(h.what).toLowerCase();if(![...kinds].some(k=>t.includes(k)||t.includes(k.replace(/y$/,'ie'))||t.includes(k.replace(/-/g,' '))))(notBeast[h.what]=notBeast[h.what]||[]).push(s.id);}
out.hunters={lines:hl,kinds_known:kinds.size,lines_naming_no_creature_or_band:Object.keys(notBeast).length};
// 3. names
const badNames={};for(const s of sheets)for(const seg of text(s).split(/ \| |[.;:!?]\s+|\(|\)|, /)){const w=seg.trim().split(/\s+/);for(let i=0;i<w.length;i++){const cl=x=>x.replace(/^[^A-Za-z]+|[^A-Za-z']+$/g,'').replace(/'s?$/,'');let a=cl(w[i]);if(!/^[A-Z][a-z]{2,}/.test(a))continue;let j=i,name=a;while(j+1<w.length&&/^[A-Z][a-z]+/.test(cl(w[j+1]))){name+=' '+cl(w[j+1]);j++;}const start=i===0;i=j;
  if(corpus.includes(name)||name.split(' ').every(x=>corpus.includes(x)))continue;if(start&&corpusL.includes(name.toLowerCase()))continue;if(/^(Dexterity|Athletics|Strength|Constitution|Wisdom|Perception|Survival|Stealth|Medicine|Investigation)$/.test(name))continue;(badNames[name]=badNames[name]||[]).push(s.id);}}
out.names={names_the_lore_does_not_have:badNames};
// 4. numbers
const U='one|two|three|four|five|six|seven|eight|nine',T='twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety';
const numRe=new RegExp('\\b(s\\.\\s?-?\\d+|\\d[\\d,.]*|(?:'+T+')(?:-(?:'+U+'))?|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|hundreds?|thousand|dozen|'+U+')\\b','g');
let nums=0;const badNums=[];for(const s of sheets)for(const [k,raw] of fields(s)){const t=norm(raw).toLowerCase().replace(/\((dexterity|athletics|strength|constitution|wisdom|perception|survival|stealth|medicine|investigation)[^)]*\)/g,'');
  for(const m of t.matchAll(numRe)){if(m[1]==='one')continue;nums++;const cut=x=>x.replace(/[^a-z0-9' .-]/g,' ').trim().split(/\s+/);const after=cut(t.slice(m.index,m.index+m[1].length+16)).slice(0,2).join(' '),before=cut(t.slice(Math.max(0,m.index-18),m.index+m[1].length)).slice(-2).join(' ');
   if(corpusL.includes(after)||corpusL.includes(before))continue;badNums.push(s.id+': '+raw);}}
out.numbers={on_sheets:nums,not_found_with_their_noun:badNums};
// 5. canon limits
const pats={prophecy:/\b(prophe\w+|foretold|foretell\w*|destin\w+|chosen one|omens?|fated)\b/i,shut_doors:/made the Vaults|built the Vaults|makers of the Vaults|orks fled from|why the (dead|Unnamed) r[io]se/i,closed_books:/D&D|Dungeons|fifth edition/i,beast_as_person:/\b(goblin|ork|ogre|troll|greymaw|beast)s?\b[^.|;]{0,40}\b(says?|speaks?|spoke|talks?|trades?|bargains?|builds?|built|lights? a fire|sings?|writes?|wrote)\b/i};
out.canon={};const bookText={};for(const f of fs.readdirSync(R+'/data/books'))if(/\.src\.json$/.test(f))bookText['book '+f.split('.')[0]]=JSON.stringify(J('data/books/'+f));
for(const [k,re] of Object.entries(pats)){out.canon[k]=[];for(const s of sheets)if(re.test(text(s)))out.canon[k].push(s.id);for(const [b,t] of Object.entries(bookText))if(re.test(t)&&!(k==='shut_doors'&&/without opening the door/.test(t)))out.canon[k].push(b);}
// 6. lines a place's own text does not give
const stem=w=>w.replace(/'s$/,'').replace(/ies$/,'y').replace(/(es|s|ed|ing)$/,'');const toks=t=>(norm(t).toLowerCase().match(/[a-z][a-z'-]{3,}/g)||[]);
const zoneKey={};for(const p of PLANS)if(/^zone-/.test(p.id))for(const k of p.key)zoneKey[p.id.slice(5)+'-'+k.z]=norm(JSON.stringify(k)).toLowerCase();
const byName={};for(const p of PLANS)byName[norm(p.name).toLowerCase()]=p.id;const linked={};for(const s of sheets)if(s.same_as)linked[s.same_as]=(linked[s.same_as]||'')+' '+(planText[s.plan]||'');
const src=s=>{if(s.plan)return planText[s.plan]+' '+(s.same_as?zoneKey[s.same_as]||'':'');let t=zoneKey[s.id]||'';for(const m of t.matchAll(/(?:own sheet: |see the sheet )["\\]*([^"\\]+)/g))if(byName[m[1]])t+=' '+planText[byName[m[1]]];return t+' '+(linked[s.id]||'');};
const df={};for(const s of sheets)for(const w of new Set(toks(text(s)).map(stem)))df[w]=(df[w]||0)+1;
let items=0;const lines=[];for(const s of sheets){const S=src(s);const Sst=new Set(toks(S).map(stem));for(const [k,t] of fields(s)){items++;const tl=norm(t).toLowerCase();const ws=[...new Set(toks(t))];const rare=ws.filter(w=>{const st=stem(w);return st.length>3&&!Sst.has(st)&&!S.includes(st)&&(df[st]||0)<=12;});if(!rare.length)continue;
  const lacks=rare.filter(w=>!corpusL.includes(stem(w)));
  lines.push({id:s.id,name:s.name,zone:s._zone,k,t,cls:(rare.every(w=>/dexterity|athletic|strength/.test(w))||(lacks.length&&lacks.every(w=>/dexterity|athletic|strength/.test(w))))?'rules':lacks.length?'word not in the lore':'worded differently',lacks});}}
out.lines={sheet_lines:items,with_a_word_their_place_does_not_give:lines.length,worded_differently:lines.filter(l=>l.cls==='worded differently').length,rules_terms:lines.filter(l=>l.cls==='rules').length,word_not_in_the_lore:lines.filter(l=>l.cls==='word not in the lore').map(l=>l.id+' ['+l.lacks.join(',')+'] '+l.t)};
// 7. books
out.books={};for(const f of fs.readdirSync(R+'/data/books'))if(/\.src\.json$/.test(f)){const b=J('data/books/'+f);const inC=t=>corpusL.includes(norm(t).toLowerCase().replace(/\s+/g,' ').replace(/[.;]$/,''));const C2=corpusL.replace(/\s+/g,' ');const has=t=>C2.includes(norm(t).toLowerCase().replace(/\s+/g,' ').replace(/[.;]$/,''));
  const bad=[];for(const l of b.lines)if((l.source==='lore'||l.source==='atlas')&&!l.say.split(/(?<=[.?!]) /).every(has))bad.push('line: '+l.who[0]+': '+l.say);for(const p of b.people)for(const k of ['looks','wants'])if(p[k]&&!p[k].split(/(?<=[.;]) /).every(has))bad.push(k+': '+p.name+': '+p[k]);
  out.books[b.zone]={lines_from_lore:b.lines.filter(l=>l.source==='lore'||l.source==='atlas').length,lines_from_novel:b.lines.filter(l=>l.source==='novel').length,lines_new:b.lines.filter(l=>l.source==='new').length,not_word_for_word:bad};}
console.log(JSON.stringify({sheets:sheets.length,plans:PLANS.length,lore_files:Object.keys(lore).length,...out},null,1));
if(process.argv.includes('--write')){const n=c=>lines.filter(l=>l.cls===c).length;let md='# Sheet lines their own place does not give\n\nWritten by `node tools/check_lore.js --write`. Each line below, from an area sheet, uses a word that the atlas text and plan of its own place do not use. This is a list of lines to read, not a list of faults. **word not in the lore** means the word is in no lore file at all: the line is new detail. **worded differently** means the lore has the word somewhere else (a person\'s entry, a band, the bestiary, another place), or the sheet says the same thing in other words; some of these lines are new detail too. **rules** is an SRD check. Light, sound and smell are new on every sheet and are not listed. Everything on an area sheet is new work until it is ruled on.\n\n'+lines.length+' of '+items+' lines: '+n('word not in the lore')+' with a word not in the lore, '+n('worded differently')+' worded differently, '+n('rules')+' rules.\n';
 let z='';for(const l of lines){if(l.zone!==z){z=l.zone;md+='\n## '+z+'\n\n';}md+='- `'+l.id+'` '+l.name.slice(0,50)+' · '+l.k+' · **'+l.cls+'**'+(l.lacks.length?' ('+l.lacks.join(', ')+')':'')+': '+l.t+'\n';}fs.writeFileSync(path.join(R,'docs/lore-comparison-lines.md'),md);}
