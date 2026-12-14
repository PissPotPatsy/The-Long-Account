// Builds the readable page for a place design: data/places/<id>.json -> data/places/<id>.md
// usage: node tools/gen_place.js kell-tor
const fs=require('fs'),path=require('path');const id=process.argv[2];
const d=JSON.parse(fs.readFileSync(path.join(__dirname,'..','data','places',id+'.json'),'utf8'));
const o=[];const h=(t)=>o.push('','## '+t,'');const li=(a)=>a.forEach((x)=>o.push('- '+x));
o.push('# '+d.name,'',d.status);
h('What the owner ruled (O34, O35)');li(d.owner);
h('What the atlas gives');li(d.atlas);
h('The idea');d.idea.forEach((x)=>o.push(x,''));
h('The house\'s own words');d.words.forEach((w)=>o.push('- **'+w.word+'.** '+w.means));
h('What happened');o.push('| When | What |','|---|---|');d.timeline.forEach((t)=>o.push('| '+t.when+' | '+t.what+' |'));
h('Ysmay Marne\'s letter');o.push(d.letter.note,'','> '+d.letter.text);
h('The upper house');d.upper.forEach((u)=>{o.push('### '+u.name,'',u.what,'');li(u.finds);o.push('');});
h('The Marne library');o.push(d.library.what,'');d.library.rooms.forEach((r)=>o.push('- **'+r.name+'.** '+r.what));
o.push('','**What can be read.**','');li(d.library.can_read);o.push('','**What is missing.**','');li(d.library.missing);o.push('','**The sealed rolls.** '+d.library.sealed_rolls);
h('The deep levels');o.push(d.deep.what,'');d.deep.levels.forEach((l)=>o.push('- **'+l.level+'.** '+l.what));
o.push('','**Ysmay Marne\'s orders,** cut above the last dry step:','');d.deep.orders.forEach((x,i)=>o.push((i+1)+'. '+x));
o.push('','**Those who went down.**','');li(d.deep.went_down);
h('The signs');o.push('Every sign has a plain cause that could be the whole of it, as the atlas\'s own evidence does.','','| The sign | Where it is met | The plain cause |','|---|---|---|');d.signs.forEach((s)=>o.push('| '+s.sign+' | '+s.where+' | '+s.plain+' |'));
h('The people');d.people.forEach((p)=>o.push('- **'+p.name+'.** '+p.who+(p.looks?' *Looks:* '+p.looks:'')+(p.wants?' *Wants:* '+p.wants:'')+' *(New: '+p.new+'.)*'));
h('How the company gets in');d.ways_in.forEach((w,i)=>o.push((i+1)+'. **'+w.name+'.** '+w.what+' *'+w.why+'*'));
h('How it plays');o.push('- **No beasts.** '+d.play.no_beasts,'- **Sound.** '+d.play.sound,'- **The set piece.** '+d.play.set_piece,'','**The choices,** each with a loss either way:','');d.play.choices.forEach((c)=>o.push('- '+c.choose+' *Lost:* '+c.lose));
h('What it means for the rest of the game');li(d.implications);
h('What stays shut');li(d.kept_shut);
if(d.new_since_ruling){h('New since the ruling');li(d.new_since_ruling);}
h('Open questions for the owner');d.open_questions.forEach((x,i)=>o.push((i+1)+'. '+x));
fs.writeFileSync(path.join(__dirname,'..','data','places',id+'.md'),o.join('\n')+'\n');
console.log(id+' | upper '+d.upper.length+' | library rooms '+d.library.rooms.length+' | deep '+d.deep.levels.length+' | signs '+d.signs.length+' | people '+d.people.length+' | ways in '+d.ways_in.length+' | choices '+d.play.choices.length+' | questions '+d.open_questions.length);
