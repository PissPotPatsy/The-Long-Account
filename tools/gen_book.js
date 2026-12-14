#!/usr/bin/env node
// node tools/gen_book.js <zone>
// Reads data/books/<zone>.src.json (hand-written), checks every place, room and person it names,
// and writes data/books/<zone>.json and data/books/<zone>.md. The build fails on an unknown id or name.
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');const zid=process.argv[2];
if(!zid)throw new Error('usage: gen_book.js <zone>');
const J=f=>JSON.parse(fs.readFileSync(path.join(R,f),'utf8'));
const b=J('data/books/'+zid+'.src.json');
const ids=new Set();for(const f of fs.readdirSync(path.join(R,'data/areas')))if(/\.json$/.test(f))for(const s of J('data/areas/'+f).sheets)ids.add(s.id);
const idx=fs.readFileSync(path.join(R,'lore/people/README.md'),'utf8');const pj=J('data/people.json');const pa=(Array.isArray(pj)?pj:pj.people).map(x=>x.name);
const bj=J('data/bands.json');const ba=(Array.isArray(bj)?bj:bj.bands).map(x=>x.name);
const knownPerson=n=>idx.includes(n)||pa.includes(n)||ba.includes(n)||(b.proposed_people||[]).some(p=>p.name===n);
const bad=[];const PARTS=new Set(['winter','thaw','both']);
const chk=(where,o)=>{for(const i of o.at||[])if(!ids.has(i))bad.push(where+': no place '+i);for(const n of (Array.isArray(o.who)?o.who:[]))if(!knownPerson(n))bad.push(where+': no person '+n);if(o.part&&!PARTS.has(o.part))bad.push(where+': part '+o.part);};
for(const k of ['people','road','choices','quests','shops','lines','cutscenes'])(b[k]||[]).forEach((o,i)=>{chk(k+'['+i+']',o);if(k!=='people'&&!o.part)bad.push(k+'['+i+']: no part');});
for(const q of b.quests||[])for(const s of q.steps||[])chk('quest '+q.id+' step',s);
for(const p of b.people||[])if(!knownPerson(p.name))bad.push('people: no person '+p.name);
if(bad.length)throw new Error('book '+zid+' fails:\n  '+bad.join('\n  '));
b.built_from=zid+'.src.json';fs.writeFileSync(path.join(R,'data/books',zid+'.json'),JSON.stringify(b,null,1));
const L=[];const tag=o=>o.part?' *('+o.part+(o.source?', '+o.source:'')+')*':'';const at=o=>(o.at&&o.at.length?' `'+o.at.join('`, `')+'`':'');
L.push('# Area book: '+b.name,'','Built from `'+zid+'.src.json` by `tools/gen_book.js '+zid+'`. '+b.status,'');
L.push('## The zone in one page','',...b.lore,'');
L.push('## After the Seal (the thaw)','',...b.after_the_seal.map(x=>'- '+x.what+' *('+x.from+')*'),'');
L.push('## People','');for(const p of b.people)L.push('### '+p.name,'',p.who+at(p),'',...(p.looks?['- **Looks:** '+p.looks]:[]),...(p.wants?['- **Wants:** '+p.wants]:[]),...(p.knows?['- **Knows:** '+p.knows]:[]),...(p.sells?['- **Sells:** '+p.sells]:[]),...(p.thaw?['- **In the thaw:** '+p.thaw]:[]),'');
for(const [k,t] of [['road','The main road']]){L.push('## '+t,'');for(const r of b[k])L.push('**'+r.id+'. '+r.title+'**'+tag(r)+at(r),'',r.what,...(r.party?['','- Party: '+r.party]:[]),...(r.tell?['- Tell: '+r.tell]:[]),...(r.counter?['- Counter: '+r.counter]:[]),...(r.cost?['- Cost: '+r.cost]:[]),...(r.finds?['- Finds: '+r.finds]:[]),'');}
L.push('## Choices','');for(const c of b.choices)L.push('**'+c.title+'**'+tag(c)+at(c),'',...c.sides.map(s=>'- '+s.choose+': '+s.lose+(s.book?' *(the book\'s own choice)*':'')),'');
L.push('## Side quests','');for(const q of b.quests){L.push('### '+q.id+'. '+q.title+tag(q),'','- **Giver:** '+q.giver,'- **Need:** '+q.need,'- **Steps:**',...q.steps.map((s,i)=>'  '+(i+1)+'. '+s.do+at(s)),'- **Outcome:** '+q.outcome,'- **Reward:** '+q.reward,'');}
L.push('## Shops','');for(const s of b.shops)L.push('### '+s.keeper+tag(s)+at(s),'',s.how,'',...s.stock.map(x=>'- '+x.what+': '+x.price),'');
L.push('## Lines','');for(const l of b.lines)L.push('- **'+l.who.join(', ')+'**'+tag(l)+': '+l.say+(l.when?' ['+l.when+']':''));
L.push('','## Cutscenes','');for(const c of b.cutscenes)L.push('### '+c.title+tag(c)+at(c),'',...c.beats.map((x,i)=>(i+1)+'. '+x),'');
fs.writeFileSync(path.join(R,'data/books',zid+'.md'),L.join('\n'));
console.log(zid,'book | people',b.people.length,'| road',b.road.length,'('+b.road.filter(r=>r.part==='winter').length+' winter, '+b.road.filter(r=>r.part==='thaw').length+' thaw) | choices',b.choices.length,'| quests',b.quests.length,'| shops',b.shops.length,'| lines',b.lines.length,'| cutscenes',b.cutscenes.length);
