{
const P = window.PLANS;

// ================= THE BELL ROAD =================
P.push({ id:'bell-road', region:'bellroad', name:'The Bell Road and its carrying line', alias:'carrying line towers', unit:500,
  line:'Road · the old ore road from the Watchhouse north to the Citadels, with a line of eleven bell towers a carrying distance apart · danger II to IV',
  levels:[{
    name:'Sheet 1 · The road, south to north', note:'schematic · north up', w:80, h:200, ground:'grass', bar:10, gridStep:10, north:0,
    areas:[ {k:'rock', p:[[0,0],[80,0],[80,12],[0,16]]} ],
    routes:[ {k:'road', pts:[[40,196],[42,170],[36,150],[44,130],[38,110],[42,92],[36,74],[44,56],[40,38],[44,24],[40,10]]}, {k:'track', pts:[[38,174],[14,170]]}, {k:'track', pts:[[40,112],[70,112]]}, {k:'track', pts:[[40,112],[64,128]]} ],
    marks:[ ...[[46,186],[46,170],[32,152],[48,132],[34,112],[46,92],[32,74],[48,56],[36,38],[48,24],[36,10]].map((a,i)=>({t:'bell', at:a, s:.8})) ],
    text:[
      {at:[50,196], s:"the Watchhouse (foot of the road)", sz:10, a:'start', soft:true}, {at:[50,178], s:'the Last Gardens, Halwen House', sz:10, a:'start'}, {at:[12,166], s:'Old Charcoal Lodge', sz:10, a:'end'},
      {at:[24,150], s:'Darnel Cross', sz:10, a:'end'}, {at:[54,132], s:'the Split Kiln', sz:10, a:'start'}, {at:[26,110], s:"Bell-Tender's House (tower five)", sz:10, a:'end'},
      {at:[72,108], s:"to Rook's Stair", sz:10, a:'start', soft:true}, {at:[66,132], s:'to the Drowned Measures', sz:10, a:'start', soft:true},
      {at:[54,92], s:'the Roofed Mile', sz:10, a:'start'}, {at:[24,74], s:"Saint Vey's Fold", sz:10, a:'end'}, {at:[54,56], s:'the Bent Span', sz:10, a:'start'},
      {at:[26,38], s:'Coldbarrow', sz:10, a:'end'}, {at:[54,24], s:'the upper road', sz:10, a:'start'}, {at:[40,5], s:'the Citadels', sz:12, b:true, cond:true} ],
    cap:'Each bell is a tower of the carrying line, built so a message could run the whole road in an afternoon. Old Edrin’s bell is the fifth. They have not rung together since S.1.'
  }],
  key:[ {z:'-', n:'The road', d:'South to north: the Watchhouse; the Last Gardens and Halwen House; the Old Charcoal Lodge off a lower track; Darnel Cross; the Split Kiln; the Bell-Tender’s House at the quarry junction (branches to Rook’s Stair and the Drowned Measures); the Roofed Mile; Saint Vey’s Fold; the Bent Span; Coldbarrow; the upper road. Each place has its own plan.', c:'', dz:'II to IV'} ]
});

// ================= THE LAST GARDENS =================
P.push({ id:'last-gardens', region:'bellroad', name:'The Last Gardens', alias:'Sella Morn Nera Halwen Garden Hands seed room apple tree', unit:2,
  line:'Walled garden · the kitchen gardens of Halwen House, still worked by the Garden Hands · danger I to II',
  levels:[{
    name:'Sheet 1 · The walled gardens', note:'1 square = 10 m', w:100, h:70, ground:'grass', bar:5, gridStep:5,
    areas:[ {k:'garden', r:[10,10,80,50]}, ...[[16,16],[38,16],[60,16],[16,36],[38,36]].map(([x,y])=>({k:'garden', r:[x,y,18,14], noz:true, cells:4})), {z:2, k:'garden', r:[60,36,18,14], lab:[69,43], cells:4},
      {z:3, k:'room', r:[80,16,8,10], lab:[84,21]}, {k:'room', r:[80,28,8,10]}, {z:4, k:'ruin', r:[12,52,10,6], lab:[17,55]}, {k:'ruin', r:[24,52,10,6]},
      {z:5, k:'water', r:[46,52,8,6], lab:[50,55]}, {z:6, k:'room', r:[66,52,12,6], lab:[72,55]} ],
    walls:[ {pts:[[10,10],[90,10],[90,60],[10,60],[10,10]]} ],
    doors:[ {at:[50,60], w:4, k:'gate'}, {at:[90,48], o:'v', w:3, k:'gate'}, {at:[10,30], o:'v', w:3, k:'gate'} ],
    marks:[ {t:'tree', at:[50,8], s:1.2}, ...[[24,62],[52,64],[94,48],[4,30]].map(a=>({t:'stone', at:a, s:.7})), {t:'loot', at:[72,54]} ],
    routes:[ {k:'track', pts:[[90,48],[100,48]]}, {k:'track', pts:[[50,60],[50,70]]} ],
    zones:[ {z:1, at:[30,66], n:'waiting places'}, {z:7, at:[60,4], n:'the south-facing wall: the apple tree'}, {z:8, at:[96,56], n:'to the seed room'} ],
    text:[ {at:[50,32], s:'ash-screens on frames, brushed every morning', sz:10, it:true, soft:true} ],
    cap:'Walled plots of roots, cabbage and flax. Strangers wait at the bare places by each gate, kept bare so nobody sleeps in a bed they have not been given.'
  }],
  key:[ {z:1, n:'The waiting gates', d:'Bare places beside each gate where strangers wait.', c:'2', dz:'I'}, {z:2, n:'The beds', d:'Walled plots of roots, cabbage and flax, with ash-screens on frames brushed every morning.', c:'1, 3', dz:'I'},
        {z:3, n:'The two inhabited houses', d:'Heated, shared by all the households.', c:'2', dz:'I'}, {z:4, n:'The ruined cottages', d:'Used for storage and drying.', c:'2', dz:'I'}, {z:5, n:'The cistern', d:'Covered, its level falling. Its three faults lie under Halwen House.', c:'Halwen House', dz:'I'},
        {z:6, n:'The storage shed', d:'Where travellers’ stores are inspected since a dead dog was found inside a grain sack.', c:'2', dz:'I'}, {z:7, n:'The south wall and its apple tree', d:'Trained flat against the warm stone, bearing a handful of small hard apples a year.', c:'2', dz:'I'},
        {z:8, n:'The seed room', h:true, d:'In the House’s service wing, reached by the garden path: hundreds of stoppered jars with paper labels. See Halwen House.', c:'Halwen House', dz:'I'} ]
});

// ================= HALWEN HOUSE =================
P.push({ id:'halwen-house', region:'bellroad', name:'Halwen House', alias:'Remnant Gutter Kin Chapel of the Kept Hand records tower glasshouse Sabeth Rill', unit:1,
  line:'Great complex · a country house in two halves on the Bell Road, with its service works under the yard · held by three factions · danger II to V',
  glance:'Two sheets: the house and its grounds at ground level, and the works under the service yard down to the goblin nest.',
  levels:[{
    name:'Sheet 1 · The house and grounds', note:'1 square = 4 m', w:130, h:90, ground:'grass', bar:10, gridStep:5,
    areas:[ {z:1, k:'street', p:[[0,82],[40,70],[44,74],[4,88]], lab:[18,80]}, {z:3, k:'yard', r:[44,58,22,14], lab:[55,65]},
      {k:'hall', r:[44,40,22,18], n:'entrance hall', noz:true, nsz:10}, {z:4, k:'room', r:[24,40,20,18], lab:[34,49]}, {k:'room', r:[24,24,20,16], n:'dining room', noz:true, nsz:10},
      {z:5, k:'street', r:[44,30,22,10], lab:[55,35]}, {z:16, k:'room', r:[58,22,8,8], lab:[62,26]}, {z:7, k:'hall', r:[44,14,14,16], lab:[51,22]}, {k:'yard', r:[30,8,14,14], n:'chapel court', noz:true, nsz:10},
      {z:8, k:'room', c:[72,16,6], lab:[72,16]}, {z:9, k:'room', r:[66,34,4,8], noz:false, lab:[68,38]},
      {z:10, k:'room', r:[70,24,30,22], lab:[85,35], cells:3, rows:2}, {z:11, k:'yard', r:[70,46,30,18], lab:[85,55]},
      {z:15, k:'ruin', r:[102,20,24,42], lab:[114,41], cells:2, rows:6}, {k:'pit', r:[124,20,2,42], noz:true} ],
    walls:[ {pts:[[24,24],[66,24],[66,58],[24,58],[24,24]]}, {pts:[[70,24],[100,24],[100,46],[70,46],[70,24]]}, {pts:[[44,14],[58,14],[58,30]], w:3.5} ],
    doors:[ {at:[55,58], w:4, k:'gate'}, {at:[44,49], o:'v', w:3}, {at:[44,35], o:'v', w:2.5}, {at:[51,30], w:2.5}, {at:[44,22], o:'v', w:2.5, k:'gate'}, {at:[62,30], w:2}, {at:[68,34], w:2.5, k:'door'}, {at:[85,46], w:4, k:'gate'}, {at:[66,16], o:'v', w:2} ],
    stairs:[ {r:[60,32,5,6], d:'n'} ],
    marks:[ {t:'table', r:[28,30,12,2]}, {t:'board', at:[55,46], label:'inlaid estate map', s:1.2}, {t:'heart', at:[51,18], s:.7}, {t:'loot', at:[92,30], label:'garden office: fused plans'}, {t:'furnace', at:[76,30]}, {t:'grate', at:[86,58]}, {t:'nest', at:[118,56], s:.8}, {t:'danger', at:[122,58]} ],
    routes:[ {k:'road', pts:[[0,85],[44,72],[55,72]]}, {k:'track', pts:[[0,70],[30,66],[70,62],[85,64]]}, {k:'main', pts:[[2,85],[55,66],[55,40],[55,32]], arrow:true} ],
    zones:[ {z:2, at:[20,66], n:"servants' path"}, {z:6, at:[30,35]} ],
    text:[ {at:[72,8], s:'records tower: one broken tread near the top', sz:10, soft:true}, {at:[114,16], s:'glasshouse range: the Gutter Kin', sz:10, soft:true}, {at:[126,64], s:'wired trench', sz:10, acc:true, a:'end'},
           {at:[62,20], s:'room nobody claims', sz:10, acc:true}, {at:[85,68], s:'water inspection point; stair down (sheet 2)', sz:10, soft:true} ],
    cap:'Three unequal parts: the family side held by the Remnant, the service side held by the Garden Hands, and the glasshouses held by the Gutter Kin. The service door is the narrow door between the house’s two halves.'
  },{
    name:'Sheet 2 · Under the service yard', note:'1 square = 2 m', w:100, h:50, ground:'rock', bar:5, gridStep:5,
    areas:[ {z:12, k:'street', r:[4,20,50,5], lab:[20,22.5]}, {z:13, k:'water', r:[54,8,26,28], lab:[67,22]}, {z:14, k:'pit', r:[80,20,18,2.5], lab:[89,26]} ],
    walls:[ {pts:[[54,8],[80,8],[80,36],[54,36],[54,8]], w:3} ],
    stairs:[ {r:[4,10,6,10], d:'n'} ],
    marks:[ {t:'loot', at:[62,30], label:'old coins on the floor'}, {t:'nest', at:[96,21]}, {t:'danger', at:[90,16]} ],
    routes:[ {k:'main', pts:[[7,18],[7,22.5],[54,22.5]], arrow:true}, {k:'track', pts:[[80,21.2],[96,21.2]]} ],
    text:[ {at:[30,30], s:'service passage, following the feeder channel', sz:10, soft:true}, {at:[89,32], s:'lower culvert: a metre wide', sz:10, acc:true}, {at:[67,5], s:'cistern vault, the size of a chapel', sz:10, soft:true} ],
    cap:'One pebble in the cistern vault sends rings to every wall. The lower culvert is a metre wide; goblins come from both ends.'
  }],
  key:[
    {z:1, n:'The carriage drive', d:'An avenue of pollarded trees, now a tunnel of split trunks, built long so guests never saw the laundry yard.', c:'3', dz:'II'},
    {z:2, n:"The servants' path", d:'Shorter, still used by the gardeners.', c:'11', dz:'II'},
    {z:3, n:'The approach court and entrance hall', d:'Held by the Remnant. The hall floor is an inlaid map of the estate showing rooms that no longer exist.', c:'1, 4, 5', dz:'III'},
    {z:4, n:'The drawing room and dining room', d:'The table still laid for a last meal, silver gone, plates left.', c:'3', dz:'II'},
    {z:5, n:'The family passage and the upper stair', d:'To the upstairs bedroom where Sabeth Rill works on her notes.', c:'3, 6, 7, 9, 16', dz:'II'},
    {z:6, n:'The upper floor', d:'Mostly unclaimed, open to the sky in places. Floors that will not bear weight.', c:'5', dz:'V'},
    {z:7, n:'The Chapel of the Kept Hand', h:true, d:'A narrow door from the family passage, outer entrance on the chapel court. A carved hand closed round a flame over the door, fingers polished by touching. Nine could sit; the household sent twenty.', c:'5, chapel court', dz:'I'},
    {z:8, n:'The records tower', d:'A narrow enclosed stair with one broken tread near the top, and a dry upper room of documents judged unimportant.', c:'5', dz:'III'},
    {z:9, n:'The service door', d:'The narrow door between the house’s two halves.', c:'5, 10', dz:'II'},
    {z:10, n:'Kitchen, pantry, scullery and garden office', d:'Held by the Garden Hands. The garden office door is swollen shut, its plans a fused mass of paper. The seed room is here.', c:'9, 11', dz:'II'},
    {z:11, n:"The servants' stair, laundry and service yard", d:'Downhill, with the water inspection point.', c:'10, 12', dz:'II'},
    {z:12, n:'The service passage', d:'Under the yard, following the feeder channel.', c:'11, 13', dz:'III', lv:'sheet 2'},
    {z:13, n:'The cistern vault', d:'A brick vault the size of a chapel, still black water, old coins on the floor.', c:'12, 14', dz:'II', lv:'sheet 2'},
    {z:14, n:'The lower culvert', d:'A metre wide, with a goblin nest at its end.', c:'13', dz:'IV', lv:'sheet 2'},
    {z:15, n:'The glasshouse range', d:'Held by the Gutter Kin: low walls, iron uprights, glass in the soil, a maintenance trench wired at ankle and throat height, their sleeping bench and sorting bed.', c:'11', dz:'III'},
    {z:16, n:'The room nobody claims', d:'A small room off the family passage every faction avoids. Unlocked. The atlas leaves its contents to the owner.', c:'5', dz:'?'}
  ]
});

// ================= DARNEL CROSS, CHARCOAL LODGE, SPLIT KILN, BELL-TENDER =================
P.push({ id:'darnel-cross', region:'bellroad', name:'Darnel Cross', alias:'Ossa Denn split beam', unit:1,
  line:'Inn and crossroads · a former coaching inn housing seven households · danger I',
  levels:[{ name:'Sheet 1 · The crossroads and the inn', note:'1 square = 2 m', w:60, h:44, ground:'grass', bar:5, gridStep:2,
    areas:[ {z:1, k:'street', r:[0,18,60,6], lab:[6,21]}, {k:'street', r:[26,0,6,44]}, {z:2, k:'hall', r:[34,26,22,14], lab:[45,33], cells:7}, {z:4, k:'yard', r:[4,26,20,14], lab:[14,33]}, {z:5, k:'room', r:[4,6,10,8], lab:[9,10]} ],
    walls:[ {pts:[[34,26],[56,26],[56,40],[34,40],[34,26]], w:3} ],
    doors:[ {at:[40,26], w:2.5}, {at:[34,34], o:'v', w:2} ],
    marks:[ {t:'board', at:[30,16], label:'the sign'}, {t:'well', at:[44,10]}, {t:'pillar', at:[45,33], s:1.6}, {t:'anvil', at:[9,11]} ],
    zones:[ {z:3, at:[45,22], n:'nailed upper floor, split beam'}, {z:6, at:[44,4], n:'the well'} ],
    cap:'The common room is divided by blankets on lines into seven households. Charcoal marks climb the split beam year by year with dates: a calendar of the building’s death.' }],
  key:[ {z:1, n:'The crossroads and its sign', d:'Where the Bell Road crosses.', c:'2', dz:'I'}, {z:2, n:'The common room', d:'Divided by blankets on lines into seven households.', c:'1, 3, 4', dz:'I'},
        {z:3, n:'The nailed upper floor and the split beam', h:true, d:'The beam may save or kill the building whether it is dismantled or not. Ossa Denn dates its marks.', c:'2', dz:'IV'}, {z:4, n:'The stable yard', d:'Shared.', c:'2, 5', dz:'I'},
        {z:5, n:"The farrier's shed", d:'Shoeing and harness.', c:'4', dz:'I'}, {z:6, n:'The well', d:'', c:'1', dz:'I'} ]
});
P.push({ id:'charcoal-lodge', region:'bellroad', name:'The Old Charcoal Lodge', alias:'burning floors', unit:5,
  line:'Shelter · a burners’ lodge in the birch woods off a lower track · the Gutter Kin after chapter 14 · danger II to III on the track',
  levels:[{ name:'Sheet 1 · The lodge in the birch', note:'1 square = 10 m', w:80, h:50, ground:'grass', bar:5, gridStep:5,
    areas:[ ...[[16,14],[34,10],[52,16],[24,32],[46,34]].map((c,i)=>({k:'void', c:[c[0],c[1],5], z:i===0?2:undefined, noz:i!==0, lab:i===0?c:undefined})), {z:3, k:'ruin', r:[60,26,14,10], lab:[67,31]}, {z:4, k:'room', r:[60,36,8,6], lab:[64,39]} ],
    walls:[ {pts:[[60,26],[74,26],[74,36]], w:4} ],
    marks:[ ...[[6,6],[10,40],[30,22],[44,24],[70,10],[76,44],[4,24]].map(a=>({t:'tree', at:a, s:.8})), {t:'well', at:[72,44], label:'spring: check it'}, {t:'danger', at:[10,46]} ],
    routes:[ {k:'track', pts:[[0,46],[30,44],[60,38]]} ],
    zones:[ {z:1, at:[16,46], n:'lower track'} ],
    cap:'The burning floors are round clearings of black earth where the clamps stood, still bare after thirty years: perfect black circles in the white birch.' }],
  key:[ {z:1, n:'The lower track', d:'Through the birch; Greymaw country.', c:'2', dz:'III'}, {z:2, n:'The burning floors', d:'Black circles where the charcoal clamps stood.', c:'1, 3', dz:'II'}, {z:3, n:'The lodge', h:true, d:'A standing rear wall, a damaged outer room, a frame-wide door.', c:'2, 4', dz:'II'}, {z:4, n:'The dry bay and the spring', d:'Water whose reliability needs checking.', c:'3', dz:'I'} ]
});
P.push({ id:'split-kiln', region:'bellroad', name:'The Split Kiln', alias:'chalk cut lime Blind Quarry-Troll', unit:2,
  line:'Workplace · two limekilns and a chalk cut, three intermarried households · danger I, IV in the cut',
  levels:[{ name:'Sheet 1 · The kilns and the chalk cut', note:'1 square = 10 m', w:80, h:60, ground:'grass', bar:5, gridStep:5,
    areas:[ {k:'snow', p:[[30,0],[80,0],[80,30],[44,26]]}, {z:5, k:'snow', r:[44,4,32,18], lab:[60,8]}, {k:'water', r:[46,18,12,6], noz:true}, {k:'rock', r:[62,14,10,4], noz:true},
      {z:1, k:'yard', r:[6,30,30,22], lab:[14,44]}, ...[[8,32],[20,32]].map(([x,y])=>({k:'room', r:[x,y,10,6], noz:true})), {z:2, k:'room', c:[30,40,5], lab:[30,40]}, {z:3, k:'ruin', c:[40,32,5], lab:[40,32]}, {z:4, k:'room', r:[22,46,12,6], lab:[28,49]} ],
    marks:[ {t:'fire', at:[30,44], s:.8}, {t:'nest', at:[67,16]}, {t:'danger', at:[64,22]} ],
    routes:[ {k:'track', pts:[[36,40],[46,30],[50,20],[56,12]]}, {k:'beast', pts:[[50,10],[72,6],[72,20]]} ],
    text:[ {at:[67,24], s:'troll shelf', sz:10, acc:true}, {at:[52,26.5], s:'flooded sump', sz:10, soft:true}, {at:[60,2], s:'the only white place in the north', sz:10, it:true, soft:true} ],
    cap:'The working kiln roars white-hot at night; the split kiln is cold, the crack wide enough to walk into. The troll in the cut is blind and hears a step on chalk from the far end.' }],
  key:[ {z:1, n:'The yard and the cottages', d:'Three households, white to the eyebrows.', c:'2, 3, 4', dz:'I'}, {z:2, n:'The working kiln', d:'Its firemouth roaring at night; the troll ignores a firing.', c:'1', dz:'II'}, {z:3, n:'The split kiln', d:'Cold, cracked lip to firemouth.', c:'1', dz:'II'},
        {z:4, n:'The fuel shed', d:'Fuel bought with stone.', c:'1', dz:'I'}, {z:5, n:'The chalk cut', h:true, d:'A white quarry face with ledges, the troll’s shelf, and a flooded sump at its foot. Sea-shells in the chalk.', c:'1', dz:'IV'} ]
});
P.push({ id:'bell-tender', region:'bellroad', name:"The Bell-Tender's House", alias:'Old Edrin tower five stroke code', unit:1,
  line:'Small site · a collapsed chapel and its keeper’s house at the quarry junction · Old Edrin · danger I',
  levels:[{ name:'Sheet 1 · The chapel and the house', note:'1 square = 2 m', w:60, h:40, ground:'grass', bar:5, gridStep:2,
    areas:[ {z:1, k:'ruin', r:[6,6,22,12], lab:[17,12]}, {k:'rock', r:[6,6,6,6], noz:true}, {z:3, k:'room', r:[34,10,10,8], lab:[39,14]}, {z:4, k:'room', r:[44,10,10,8], lab:[49,14]} ],
    walls:[ {pts:[[34,10],[54,10],[54,18],[34,18],[34,10]], w:3} ],
    doors:[ {at:[44,14], o:'v', w:2}, {at:[49,18], w:2} ],
    marks:[ {t:'bell', at:[22,28], s:1.4, label:'Edrin’s bell, wrapped'}, {t:'fire', at:[38,14]} ],
    routes:[ {k:'road', pts:[[0,34],[60,34]]}, {k:'track', pts:[[54,30],[58,4]]} ],
    zones:[ {z:2, at:[28,24], n:''}, {z:5, at:[46,8], n:'roof drain'}, {z:6, at:[58,22], n:'sheep-track over the hill'} ],
    cap:'Edrin’s bell is the fifth tower of the old line. He still knows his father’s stroke code.' }],
  key:[ {z:1, n:'The collapsed chapel', d:'Its tower a stump.', c:'2', dz:'II'}, {z:2, n:'The bell frame', h:true, d:'In the yard, the bell wrapped.', c:'1, 3', dz:'I'}, {z:3, n:'The warm room', d:'Edrin’s.', c:'4', dz:'I'},
        {z:4, n:'The outer workroom', d:'Travellers may shelter with their own fuel.', c:'3', dz:'I'}, {z:5, n:'The roof drain', d:'Rafe clears it in chapter 15.', c:'', dz:'I'}, {z:6, n:'The sheep-track detour', d:'Over the hill round the Roofed Mile.', c:'the Roofed Mile', dz:'III'} ]
});

// ================= ROOK'S STAIR =================
P.push({ id:'rooks-stair', region:'bellroad', name:"Rook's Stair", alias:'Held Benches Hanging Shed Benchwardens Brida', unit:1,
  line:'Great complex · a quarry pit on four benches (+8, +4, 0, −2 m) with old galleries behind · the Benchwardens · danger III to V',
  glance:'Two sheets: the pit in plan with the lore’s lettered zones, and a section through the benches.',
  levels:[{ name:'Sheet 1 · The pit in plan (zones A to J)', note:'1 square = 4 m', w:100, h:80, ground:'grass', bar:5, gridStep:5,
    areas:[ {k:'rock', p:[[10,10],[90,8],[94,72],[8,74]]}, {z:'A', k:'room', r:[40,2,16,8], lab:[48,6]}, {z:'B', k:'street', r:[47,10,3,12], lab:[48.5,16]},
      {z:'C', k:'yard', p:[[16,22],[84,20],[84,32],[16,34]], lab:[30,28]}, {z:'D', k:'cinder', p:[[70,32],[80,32],[72,50],[62,50]], lab:[72,40]}, {z:'E', k:'room', r:[22,34,8,6], lab:[26,37]},
      {z:'G', k:'ground', p:[[16,50],[84,50],[84,66],[16,66]], lab:[40,58]}, {z:'F', k:'water', p:[[84,50],[92,48],[92,68],[84,66]], lab:[88,58]},
      {z:'H', k:'street', p:[[8,56],[16,54],[16,60],[8,62]], lab:[12,58]}, {z:'I', k:'rock', r:[60,60,14,6], lab:[67,63]}, {z:'J', k:'room', r:[40,68,16,6], lab:[48,71]},
      {k:'unknown', r:[0,40,8,30], n:'old galleries', noz:true, nsz:10} ],
    marks:[ ...[[30,56],[50,62],[66,54]].map(a=>({t:'pillar', at:a, s:2})), {t:'board', at:[60,26], label:'inspection board'}, {t:'well', at:[44,28], s:.8}, {t:'lift', at:[26,37]}, {t:'nest', at:[67,63]}, {t:'danger', at:[78,26], label:'failing outer edge'}, {t:'ladder', at:[50,24]} ],
    routes:[ {k:'main', pts:[[48,2],[48.5,22],[50,30],[26,40],[30,50],[48,60],[48,70]], arrow:true}, {k:'short', pts:[[75,33],[68,49]]}, {k:'beast', pts:[[67,63],[40,58],[12,58]]} ],
    zones:[ {z:'S', at:[86,10], n:'Hanging Shed'} ],
    text:[ {at:[48,79], s:'out of the pit’s bottom', sz:10, soft:true}, {at:[86,4], s:'ropes down into the fog', sz:10, soft:true}, {at:[48,13], s:'1.35 m: too narrow for the troll', sz:10, acc:true, a:'start'} ],
    cap:'The service cut is 1.35 m wide, the same as the Watchhouse door, and for the same reason. The inner lane of the middle bench is safe; its outer edge is cracked.' },
  { name:'Sheet 2 · In section through the benches', note:'1 square = 2 m · heights as the lore gives them', w:100, h:40, ground:'sky', bar:5, gridStep:2, north:null,
    areas:[ {k:'rock', p:[[0,4],[20,4],[20,12],[40,12],[40,20],[78,20],[78,24],[100,24],[100,40],[0,40]]}, {k:'water', r:[78,20,22,4]}, {k:'unknown', r:[0,22,14,10]} ],
    text:[ {at:[10,2], s:'A, upper bench +8 m', sz:10}, {at:[30,10], s:'C, middle bench +4 m', sz:10}, {at:[58,18], s:'G, working floor 0 m', sz:10}, {at:[89,30], s:'F, sump shelf −2 m', sz:10}, {at:[7,36], s:'old galleries, Holding marks', sz:10, soft:true} ],
    cap:'Elevations from the lore’s quarry plan.' }],
  key:[ {z:'A', n:'The upper gate', d:'The Benchwardens’ gate, work shelter and trade point. The main exit south.', c:'B', dz:'II'}, {z:'B', n:'The service cut', d:'A 1.35 m passage to the gate and the middle bench, too narrow for the troll’s shoulders. A broken ladder overlooks the sump.', c:'A, C', dz:'II'},
        {z:'C', n:'The middle bench', d:'The settlement’s terrace: inspection board, rope anchor, spring, repairable roofs, and a cracked outer edge. The inner lane is safe.', c:'B, D, E', dz:'II'}, {z:'D', n:'The scree ramp', d:'A loose shortcut down to the working floor, open to view, bad footing.', c:'C, G', dz:'III'},
        {z:'E', n:'The winch', d:'A frayed carrier hanging over a marked lane.', c:'C, G', dz:'III'}, {z:'F', n:'The flooded sump', d:'Cold black water at the floor’s east edge, a shallow margin round it.', c:'G', dz:'IV'},
        {z:'G', n:'The working floor', h:true, d:'Pillars of uncut stone and spoil heaps; a fractured overhang marked over one side. The troll’s ground.', c:'D, E, H, I, J', dz:'IV'}, {z:'H', n:'The lower adit', d:'A gallery into the hill, broad enough for the troll, bending so you cannot see along it.', c:'G, old galleries', dz:'IV'},
        {z:'I', n:'The troll shelf', d:'Its usual resting place.', c:'G', dz:'IV'}, {z:'J', n:'The lower shelter', d:'And the way out of the pit’s bottom.', c:'G', dz:'II'},
        {z:'S', n:'The Hanging Shed', d:'Above everything, over the drop, its ropes down into the fog. Brida works it.', c:'A', dz:'III'}, {z:'-', n:'The old galleries', d:'Behind the lower adit, the first quarrymen’s galleries, Holding marks on the lintels. Nobody goes far in.', c:'H', dz:'IV'} ]
});

// ================= THE ROOFED MILE =================
P.push({ id:'roofed-mile', region:'bellroad', name:'The Roofed Mile', alias:'third arch fifth pier gallery-crawler Annet', unit:20,
  line:'Deep place · an old avalanche gallery a mile long carrying the road under the slope · the gallery-crawler · danger IV',
  levels:[{ name:'Sheet 1 · The gallery, south to north', note:'1 square = 40 m · piers not to scale', w:200, h:50, ground:'rock', bar:5, gridStep:5, north:null,
    areas:[ {k:'street', p:[[0,26],[90,22],[130,18],[200,20],[200,28],[130,26],[90,30],[0,34]]}, {k:'void', p:[[10,16],[90,12],[130,8],[190,10],[190,14],[130,12],[90,16],[10,20]]} ],
    marks:[ ...Array.from({length:22},(_,i)=>i*8.6+8).map((x,i)=>({t:'pillar', at:[x, x<90?26+ (90-x)*0.044 - 0.5 : (x<130? 22-(x-90)*0.1 : 18+(x-130)*0.03)], s:.9})), {t:'loot', at:[22,30]}, {t:'bones', at:[60,14]}, {t:'grave', at:[47,27]}, {t:'nest', at:[150,11]}, {t:'danger', at:[110,10]} ],
    routes:[ {k:'road', pts:[[0,30],[90,26],[130,22],[200,24]]}, {k:'track', pts:[[0,40],[60,46],[140,44],[200,36]]}, {k:'beast', pts:[[20,18],[100,12],[180,12]]} ],
    zones:[ {z:1, at:[4,22]}, {z:2, at:[18,38], n:'arch recesses'}, {z:3, at:[26,22]}, {z:4, at:[36,38], n:"travellers' walls"}, {z:5, at:[47,23]}, {z:6, at:[60,8], n:'roof-space'}, {z:7, at:[110,30], n:'middle stretch'}, {z:8, at:[196,16]}, {z:9, at:[120,48], n:'sheep-track detour'} ],
    cap:'The roof-space above the vault is the crawler’s road, reached through cracks, with bones packed into its corners. In the middle stretch the gallery curves and you cannot see either mouth.' }],
  key:[ {z:1, n:'The south mouth', d:'Where the road goes under, with drag marks crossing from the downhill verge.', c:'2', dz:'III'}, {z:2, n:'The arch recesses', d:'One between each pair of piers: old dung, a split bowl, a pack saddle mended with copper wire.', c:'1, 3', dz:'III'},
        {z:3, n:'The third arch', d:'And the sheep.', c:'2', dz:'III'}, {z:4, n:"The travellers' walls", d:'Centuries of names, dates and marks cut into the inner wall: a boat, a hand, a family’s children with ages, a cart.', c:'', dz:'III'},
        {z:5, n:'The fifth pier', h:true, d:'And the man who died beyond it. We do not know his name.', c:'', dz:'IV'}, {z:6, n:'The roof-space', d:'Above the vault, under the shale: the crawler’s road.', c:'cracks', dz:'V'},
        {z:7, n:'The middle stretch', d:'Where you cannot see either mouth.', c:'', dz:'IV'}, {z:8, n:'The north mouth', d:'And the road on to Saint Vey’s Fold.', c:'', dz:'III'}, {z:9, n:'The sheep-track detour', d:'Over the slope above, exposed, not safe for a loaded cart.', c:'1, 8', dz:'III'} ]
});

// ================= SAINT VEY'S FOLD =================
P.push({ id:'saint-veys-fold', region:'bellroad', name:"Saint Vey's Fold", alias:'painted sky Brother Coll Hathe', unit:1,
  line:'Small complex · a walled hospice: timber front for travellers, stone rear range for orks · danger II, IV in the rear range',
  levels:[{ name:'Sheet 1 · The Fold', note:'1 square = 4 m', w:70, h:50, ground:'grass', bar:5, gridStep:2,
    areas:[ {z:2, k:'yard', r:[10,14,40,20], lab:[30,24]}, {z:3, k:'room', r:[10,34,40,10], lab:[20,39]}, {z:5, k:'hall', r:[10,4,40,10], lab:[30,9], cells:4}, {z:4, k:'room', r:[50,4,10,10], lab:[55,9]}, {z:6, k:'room', r:[50,16,10,24], lab:[55,28], rows:3} ],
    walls:[ {pts:[[10,4],[60,4],[60,44],[10,44],[10,4]]}, {pts:[[10,14],[50,14]], w:6, dash:'2 1'} ],
    doors:[ {at:[30,44], w:4, k:'gate'}, {at:[50,9], o:'v', w:3, k:'sealed'}, {at:[30,14], w:3, k:'sealed'}, {at:[20,34], w:3} ],
    marks:[ ...[14,20,26,32,38,44].map(x=>({t:'bed', at:[x,39]})), {t:'furnace', at:[46,38], s:.8}, {t:'nest', at:[20,9]}, {t:'loot', at:[40,8], label:'plunder pile'}, {t:'rubble', at:[30,15]} ],
    routes:[ {k:'road', pts:[[30,50],[30,44]]}, {k:'beast', pts:[[14,9],[46,9]]} ],
    zones:[ {z:1, at:[30,48]} ],
    text:[ {at:[30,16.5], s:'the wall Rafe builds across the court (ch. 16)', sz:10, acc:true}, {at:[20,42.4], s:'the painted sky on the ceiling', sz:10, it:true, soft:true} ],
    cap:'Nobody crosses the court at night. The rear range has rubble packed into every opening but one; in chapter 16 the court itself is walled.' }],
  key:[ {z:1, n:'The gate', d:'And the road.', c:'2', dz:'II'}, {z:2, n:'The court', d:'Which nobody crosses at night.', c:'1, 3, 5, 6', dz:'III'}, {z:3, n:'The front dormitory', h:true, d:'Bed frames, a broken stove, and the painted sky.', c:'2', dz:'II'},
        {z:4, n:'The walled chapel entrance', d:'Dressed stone across it.', c:'none', dz:'-'}, {z:5, n:'The rear range', d:'The ork den: stone corridors, salt-licked walls, the plunder pile.', c:'2', dz:'IV'}, {z:6, n:"The Fold's houses", d:'Three small stone rooms along the side wall.', c:'2', dz:'I'} ]
});

// ================= THE BENT SPAN =================
P.push({ id:'bent-span', region:'bellroad', name:'The Bent Span', alias:'warm gorge bridge household winch', unit:2,
  line:'Small site · a settled stone bridge over a gorge, kept by a household of four · danger V in the water',
  levels:[{ name:'Sheet 1 · The bridge and the warm gorge', note:'1 square = 10 m', w:80, h:50, ground:'grass', bar:5, gridStep:5,
    areas:[ {k:'garden', p:[[0,18],[80,16],[80,34],[0,32]]}, {z:5, k:'water', p:[[0,22],[80,20],[80,28],[0,28]], lab:[16,25]}, {z:3, k:'deck', r:[36,10,8,30], lab:[40,16]}, {z:2, k:'room', r:[46,40,10,6], lab:[51,43]} ],
    marks:[ {t:'pillar', at:[40,22], s:1.4}, {t:'lift', at:[44,38]}, {t:'deadtree', at:[44,24], s:1.4}, {t:'vent', at:[20,24]}, {t:'vent', at:[64,22]}, {t:'danger', at:[30,16]} ],
    routes:[ {k:'road', pts:[[40,50],[40,0]]}, {k:'track', pts:[[34,30],[34,20],[46,18]]} ],
    zones:[ {z:1, at:[30,46], n:'south approach'}, {z:4, at:[30,32], n:'low-water way'}, {z:6, at:[56,24], n:'the fallen tree'} ],
    text:[ {at:[60,12], s:'the moving bank', sz:10, acc:true} ],
    cap:'Below the settled arch the stream runs warm off the venting slopes and steams in the frost; the gorge walls are green with moss and fern.' }],
  key:[ {z:1, n:'The south approach', d:'', c:'2', dz:'II'}, {z:2, n:'The bridge shelter and its winch', d:'The household winches for a price.', c:'1, 3', dz:'I'}, {z:3, n:'The timbered lane over the settled arch', d:'', c:'2', dz:'II'},
        {z:4, n:'The low-water way', d:'Underneath the bridge.', c:'5', dz:'IV'}, {z:5, n:'The warm gorge', h:true, d:'Stream warm off the venting slopes; small birds winter here.', c:'4, 6', dz:'V'}, {z:6, n:'The fallen tree and the moving bank', d:'Catching debris against a pier.', c:'5', dz:'V'} ]
});

// ================= COLDBARROW =================
P.push({ id:'coldbarrow', region:'bellroad', name:'Coldbarrow', alias:'storehouse remnant hoist chain SOUTH TAKE NOTHING', unit:5,
  line:'Great complex · the last town on the Bell Road, a fortified store town of warehouses and smithies · a storehouse remnant of about five · danger II to IV',
  glance:'Two sheets: the town, and the drains under it.',
  levels:[{ name:'Sheet 1 · The town', note:'1 square = 25 m', w:120, h:90, ground:'grass', bar:4, gridStep:5,
    areas:[ {z:2, k:'room', r:[10,20,36,14], lab:[28,27], cells:4}, {k:'room', r:[10,36,36,12], cells:4}, {z:3, k:'room', r:[60,20,40,10], lab:[80,25], cells:12},
      {z:4, k:'hall', r:[60,40,40,20], lab:[80,50], cells:4, rows:2}, {z:6, k:'hall', r:[24,52,24,18], lab:[36,61]}, {k:'street', r:[48,0,10,90]} ],
    walls:[ {pts:[[6,80],[6,8],[104,8],[104,80]]}, {pts:[[24,52],[48,52],[48,70],[24,70],[24,52]], w:5} ],
    doors:[ {at:[53,8], w:8, k:'gate'}, {at:[48,61], o:'v', w:3, k:'gate'} ],
    marks:[ {t:'lift', at:[20,22], label:'the working hoist, with chain'}, {t:'anvil', at:[66,27], s:1.4, label:'fixed anvil'}, {t:'nest', at:[72,52]}, {t:'nest', at:[90,48]}, {t:'grate', at:[80,58]}, {t:'grate', at:[30,40]}, {t:'danger', at:[96,44]} ],
    routes:[ {k:'road', pts:[[53,90],[53,0]]} ],
    zones:[ {z:1, at:[53,84], n:'open south side: no wall'}, {z:5, at:[80,70], n:'drains (sheet 2)'}, {z:7, at:[44,5]}, {z:8, at:[64,2], n:''} ],
    text:[ {at:[53,13], s:'over the gate: SOUTH; under it: TAKE NOTHING YOU CANNOT CARRY WHEN THE CART BREAKS', sz:10, acc:true}, {at:[72,3], s:'the upper road', sz:10, soft:true, a:'start'} ],
    cap:'The cart stops here: nothing on wheels gets up the upper road. The warehouse hoist and chain are the only tools in the north that can finish the Weight Gate.' },
  { name:'Sheet 2 · The drains', note:'1 square = 25 m', w:120, h:90, ground:'rock', bar:4, gridStep:5,
    areas:[ {k:'street', r:[10,40,100,4]}, {k:'street', r:[30,10,4,70]}, {k:'street', r:[80,10,4,70]}, {k:'street', r:[53,44,4,46]}, {k:'water', r:[0,84,120,6]} ],
    marks:[ {t:'grate', at:[32,40]}, {t:'grate', at:[82,58]}, {t:'grate', at:[32,20]}, {t:'nest', at:[82,50]}, {t:'nest', at:[60,42]} ],
    routes:[ {k:'secret', pts:[[32,12],[32,42],[82,42],[82,78]]} ],
    zones:[ {z:5, at:[60,30], n:'brick vaults, walked stooping'} ],
    text:[ {at:[60,88], s:'out to the stream', sz:10, soft:true} ],
    cap:'Brick-vaulted, wide enough to walk stooping, under the whole town to the stream. Whoever learns them can reach any part of the town unseen.' }],
  key:[ {z:1, n:'The south road and the open south side', d:'No wall.', c:'2', dz:'II'}, {z:2, n:'The warehouses', d:'Tall stone stores with hoist beams; one hoist still works, with its chain.', c:'1', dz:'II'},
        {z:3, n:"The smithies' row", d:'A dozen forges; one fixed anvil too heavy for any cart.', c:'', dz:'II'}, {z:4, n:'The slaughter quarter', d:'Goblin ground: killing floors, hanging racks, blood channels into the drains.', c:'5', dz:'IV'},
        {z:5, n:'The drains', d:'The goblins’ road under the whole town.', c:'4, everywhere', dz:'IV', lv:'sheet 2'}, {z:6, n:'The fortified store', h:true, d:'Walled, iron-shuttered, with the remnant inside: troughs, stores, the only safe beds.', c:'', dz:'I'},
        {z:7, n:'The northern gate', d:'And its two painted words.', c:'8', dz:'II'}, {z:8, n:'The upper road', d:'Out of the gate toward the Citadels.', c:'7', dz:'IV'} ]
});

// ================= THE UPPER ROAD =================
P.push({ id:'upper-road', region:'bellroad', name:'The upper road', alias:"Hewers' Cross", unit:100,
  line:'Open country · switchbacks from Coldbarrow’s shelf to the scarp · trolls, carriers, listeners · danger IV, V in cold',
  levels:[{ name:'Sheet 1 · Coldbarrow to the Slagcrown', note:'1 square = 100 m', w:120, h:120, ground:'cinder', bar:5, gridStep:10,
    areas:[ {k:'rock', p:[[0,0],[120,0],[120,18],[0,24]]}, {k:'water', e:[106,30,10,6]} ],
    routes:[ {k:'road', pts:[[60,118],[30,108],[80,96],[30,84],[76,72],[50,60],[60,44],[56,26]]}, {k:'track', pts:[[50,60],[16,40],[14,30]]}, {k:'track', pts:[[0,72],[120,66]]} ],
    marks:[ {t:'stone', at:[64,70], label:"Hewers' Cross: a cold-light mark worn in its face"}, {t:'vent', at:[30,50]}, {t:'vent', at:[44,40]}, {t:'tower', at:[14,26], label:'Greystair’s glow'}, {t:'tower', at:[56,20], label:'the Slagcrown'}, {t:'tower', at:[106,20], label:'Kell Tor'}, {t:'danger', at:[90,90]} ],
    zones:[ {z:1, at:[46,110], n:'switchbacks'}, {z:2, at:[72,64]}, {z:3, at:[30,56], n:'edge of the venting slopes'}, {z:4, at:[96,40], n:'view of the tarn'}, {z:5, at:[26,40], n:'Greystair fork'}, {z:6, at:[70,36], n:'last climb'} ],
    cap:'Nothing on wheels gets up it. The Citadels’ scarp is seen close for the first time, black and huge, with the Slagcrown’s crown-towers on its rim.' }],
  key:[ {z:1, n:'The switchbacks above Coldbarrow', d:'', c:'2', dz:'IV'}, {z:2, n:"The Hewers' Cross", d:'Where the road crosses the hewers’ old track; a stone cross with a cold-light mark worn into its face.', c:'1, 3', dz:'III'},
        {z:3, n:'The edge of the venting slopes', d:'', c:'2, 5', dz:'IV'}, {z:4, n:"The view of Kell Tor's tarn", d:'And its shut gate.', c:'', dz:'-'}, {z:5, n:'The fork to Greystair', d:'And its furnace glow.', c:'3', dz:'III'}, {z:6, n:'The last climb to the Slagcrown', h:true, d:'', c:'the Slagcrown', dz:'IV'} ]
});
}
