{
const P = window.PLANS;

// ================= THE SLAGCROWN =================
{
  const heaps = window.ring(100, 90, 70, 9, -Math.PI/2);
  const towers = window.ring(100, 90, 57, 9, -Math.PI/2);
  const surf = {
    name:'Sheet 1 · The surface: the city, the courts and the crown', note:'1 square = 50 m', w:200, h:166, ground:'cinder', bar:10, gridStep:10,
    areas:[
      {k:'yard', p:[[8,40],[192,40],[194,160],[6,160]]},
      {k:'rock', p:[[0,0],[200,0],[200,36],[160,44],[140,47],[60,47],[40,44],[0,36]]},
      {k:'street', p:[[54,47],[146,47],[160,62],[160,122],[146,136],[54,136],[40,122],[40,62]]},
      ...heaps.map((h,i)=>({k:'heap', c:[h[0],h[1],9], noz:true})),
      {z:3, k:'room', r:[90,136,20,13], lab:[100,143]},
      {k:'ruin', r:[46,122,46,10], cells:8, rows:2, hearth:true}, {k:'ruin', r:[108,122,46,10], cells:8, rows:2, hearth:true},
      {k:'ruin', r:[46,108,46,10], z:4, lab:[69,113], cells:8, rows:2, hearth:true}, {k:'ruin', r:[108,108,46,10], cells:8, rows:2, hearth:true},
      {k:'ruin', r:[48,94,30,10], cells:5, rows:2, hearth:true}, {k:'ruin', r:[122,94,30,10], cells:5, rows:2, hearth:true},
      {k:'ruin', r:[82,94,14,10], cells:2, rows:2, hearth:true}, {k:'ruin', r:[104,94,14,10], cells:2, rows:2, hearth:true},
      {z:5, k:'hall', r:[46,62,20,24], lab:[56,78]},
      {z:6, k:'hall', r:[124,56,32,9], lab:[140,60.5]}, {k:'hall', r:[124,67,32,9]}, {k:'hall', r:[124,78,32,9]},
      {k:'iron', p:[[127,84.5],[146,84],[151,86.5],[152,90],[148,91],[147,87],[127,86.5]]},
      {z:7, k:'room', r:[70,50,16,10], lab:[78,55]},
      {z:10, k:'room', r:[112,18,18,12], lab:[121,24]}
    ],
    walls:[ [[54,47],[146,47],[160,62],[160,122],[146,136],[110,136]], [[90,136],[54,136],[40,122],[40,62],[54,47]],
            [[90,136],[90,149],[96,149]], [[104,149],[110,149],[110,136]] ],
    doors:[ {at:[100,136], w:5, k:'gate'}, {at:[100,149], w:5, k:'gate'}, {at:[100,47], w:9, k:'gate'},
            {at:[66,74], o:'v', w:3}, {at:[124,60.5], o:'v', w:3}, {at:[124,71.5], o:'v', w:3}, {at:[124,82.5], o:'v', w:3}, {at:[78,60], w:3} ],
    marks:[
      ...towers.map(t=>({t:'winding', at:t})),
      {t:'bell', at:[60,66], label:'bell, rope cut short', s:1.1},
      {t:'furnace', at:[131,60.5]},{t:'furnace', at:[141,60.5]},{t:'furnace', at:[151,60.5]},
      {t:'furnace', at:[131,71.5]},{t:'furnace', at:[141,71.5]},{t:'furnace', at:[151,71.5]},
      {t:'furnace', at:[131,81]},{t:'furnace', at:[141,81]},
      {t:'col', at:[73,53], s:.5},{t:'col', at:[76,53], s:.5},{t:'col', at:[79,53], s:.5},{t:'col', at:[82,53], s:.5},{t:'col', at:[73,57], s:.5},{t:'col', at:[76,57], s:.5},{t:'col', at:[79,57], s:.5},{t:'col', at:[82,57], s:.5},
      {t:'shaft', at:[126,24], s:.9}, {t:'lift', at:[117,24], s:.8},
      {t:'danger', at:[28,142]}, {t:'danger', at:[176,118]},
      {t:'loot', at:[64,113], label:'a cradle'}, {t:'loot', at:[132,127], label:'stove plate on a hearth'}
    ],
    routes:[
      {k:'road', pts:[[100,166],[100,149]]},
      {k:'main', pts:[[100,164],[100,104],[96,90],[100,62],[100,49]], arrow:true},
      {k:'beast', pts:[[194,96],[176,132],[140,156],[70,156],[22,132],[10,96]]},
      {k:'main', pts:[[100,60],[78,61]]},
      {k:'track', pts:[[146,47],[150,40],[130,28]]}
    ],
    zones:[ {z:1, at:[22,58], n:'the crown'}, {z:2, at:[170,146], n:'the open courts'}, {z:8, at:[100,40]} ],
    text:[
      {at:[100,30], s:'the hill', it:true, soft:true, sz:13},
      {at:[100,163], s:'cart lane from the upper road', soft:true, sz:11},
      {at:[137,94], s:'frozen river of iron', sz:11, it:true},
      {at:[100,54], s:'great doors to the hall (sheet 2)', sz:11, soft:true},
      {at:[121,15], s:'main pithead, cage to sheets 2 and 3', sz:11, soft:true},
      {at:[100,120], s:'the warrens', sz:12, it:true}
    ],
    cap:'The city fills the bowl between the hill and the crown of nine spoil heaps. The open courts are the danger: no cover between the heaps and the wall, and the hall pack crosses them at dusk.'
  };
  const hall = {
    name:'Sheet 2 · Inside the hill: the hall and the counting house', note:'1 square = 20 m', w:140, h:84, ground:'rock', bar:10, gridStep:10,
    areas:[
      {k:'street', r:[65,58,10,26]},
      {z:8, k:'hall', r:[30,12,80,46], lab:[70,53]},
      {z:9, k:'room', r:[112,16,24,20], lab:[124,32]},
      {z:10, k:'room', r:[112,40,24,16], lab:[118,48]},
      {k:'street', p:[[4,33],[30,33],[30,39],[11,39],[11,78],[4,78]]},
      {k:'pit', r:[36,13,68,5], noz:true}
    ],
    walls:[ [[30,12],[110,12],[110,58],[75,58]], [[65,58],[30,58],[30,12]], [[112,16],[136,16],[136,56],[112,56],[112,16]], [[112,36],[136,36]] ],
    doors:[ {at:[70,58], w:8, k:'open'}, {at:[70,84], w:9, k:'gate'}, {at:[110,26], o:'v', w:3}, {at:[110,48], o:'v', w:3}, {at:[30,36], o:'v', w:5}, {at:[7.5,78], w:6, k:'door'} ],
    marks:[
      ...[38,48,58,82,92,102].map(x=>({t:'pillar', at:[x,26], s:1.4})), ...[38,48,58,82,92,102].map(x=>({t:'pillar', at:[x,48], s:1.4})),
      {t:'table', r:[36,30,68,1.6]}, {t:'table', r:[36,35,26,1.6]}, {t:'table', r:[78,35,26,1.6]}, {t:'table', r:[36,41,26,1.6]}, {t:'table', r:[78,41,26,1.6]}, {t:'table', r:[36,45,68,1.6]},
      {t:'table', r:[46,20,48,2.4]}, {t:'chair', at:[70,18.6], s:1.1, label:"Vane's chair, cloaked", ly:-2.6},
      {t:'light', at:[70,38], s:1.1},
      {t:'nest', at:[44,15.5]}, {t:'nest', at:[60,15]}, {t:'nest', at:[82,15]}, {t:'nest', at:[97,15.5]}, {t:'danger', at:[106,20]},
      {t:'anvil', at:[118,21]}, {t:'anvil', at:[124,21]}, {t:'table', r:[115,26,8,1.5]}, {t:'table', r:[126,26,8,1.5]}, {t:'loot', at:[130,21], label:'the Seam Roll', lacc:true},
      {t:'lift', at:[128,48], s:1.1}
    ],
    stairs:[ {r:[4,44,7,18], d:'n'} ],
    routes:[ {k:'main', pts:[[70,83],[70,52],[70,44]], arrow:true}, {k:'listen', pts:[[7.5,77],[7.5,36],[30,36],[44,38]]}, {k:'beast', pts:[[52,16],[34,24],[34,52],[62,56]]} ],
    zones:[ {z:11, at:[7.5,70]} ],
    text:[ {at:[70,80.5], s:'from the great doors (sheet 1)', sz:11, soft:true}, {at:[70,9.5], s:'the den behind the high table', sz:11, acc:true},
           {at:[124,59.5], s:'cage: the great shortcut', sz:11, acc:true}, {at:[18,82], s:'lower gate: to the Low Galleries and the upper slope', sz:11, soft:true, a:'start'},
           {at:[70,62.5], s:'column of grey daylight from the vent shaft', sz:11, it:true, soft:true} ],
    cap:'A thousand-seat hall under a span no pillar could carry: the Holding marks in the roof still hold. The listeners come and go by the lower gate and never cross the hall floor.'
  };
  const deep = {
    name:'Sheet 3 · Eleven levels down: the drift-head and the Weight Gate', note:'1 square = 20 m', w:150, h:66, ground:'rock', bar:10, gridStep:10,
    areas:[
      {z:10, k:'room', r:[5,24,15,15], lab:[12.5,35], noz:false},
      {z:12, k:'hall', r:[20,19,30,26], lab:[35,39]},
      {k:'street', r:[30,3,6,16]},
      {k:'street', p:[[50,28],[146,30],[146,38],[50,36]]},
      {k:'street', r:[117,12,5,17]},
      {k:'iron', r:[99,27.5,3,10.5]},
      {k:'pit', r:[103,37,7,6], noz:true}
    ],
    walls:[ [[5,24],[20,24],[20,19],[30,19]], [[36,19],[50,19],[50,28]], [[50,36],[50,45],[20,45],[20,39],[5,39],[5,24]] ],
    doors:[ {at:[20,31.5], o:'v', w:5, k:'open'}, {at:[119.5,28.6], w:5, k:'sealed'} ],
    marks:[ {t:'lift', at:[12.5,30], s:1.1}, {t:'board', at:[25,21.5]}, {t:'board', at:[33,21.5]}, {t:'board', at:[41,21.5]},
            {t:'heart', at:[100.5,33]}, {t:'danger', at:[106.5,40], label:'the trip, on the Vault side', lacc:true, ly:6},
            {t:'table', r:[93,26,5,1.2]}, {t:'table', r:[93,39,5,1.2]}, {t:'rubble', at:[119.5,24], s:1.1}, {t:'vent', at:[140,26]} ],
    routes:[ {k:'main', pts:[[20,31.5],[60,32],[97,33]], arrow:true}, {k:'short', pts:[[12.5,37],[12.5,50],[4,56]]} ],
    zones:[ {z:13, at:[100.5,48]} ],
    text:[ {at:[33,1.8], s:"Hewers' Road: west to Greystair, east to Dunmarrow", sz:11, soft:true}, {at:[23,62], s:'cage up to the hall: the great shortcut', sz:11, acc:true, a:'start'},
           {at:[75,27.5], s:'the main drift, falling east', sz:11, it:true, soft:true}, {at:[132,44], s:'down to the Black Seam (see The Deep)', sz:11, soft:true},
           {at:[119.5,9.5], s:'side passage walled from the far side', sz:11, soft:true}, {at:[95,22.5], s:'scaffold, tools left on it', sz:11, soft:true} ],
    cap:'The Weight Gate is the held heart of the whole Citadel: a half-built slag-iron counterweighted gate whose release was set below it, on the Vault side. Warm air breathes up the drift from the east, stops, and breathes again.'
  };
  P.push({ id:'slagcrown', region:'citadels', name:'The Slagcrown', unit:5,
    line:'Great complex · a walled mining city for four thousand on the scarp rim, a hall cut into the hill, shafts eleven levels deep · an ork pack dens in the hall · danger III to V',
    glance:'Three sheets, top to bottom: the city in its crown of spoil heaps, the hall inside the hill, and the drift-head eleven levels down where the Weight Gate stands half built.',
    levels:[surf, hall, deep].map((l,i)=>Object.assign(l, i>0?{}:{})),
    key:[
      {z:1, n:'The crown', d:'Nine conical spoil heaps of grey slag, each with an iron winding-tower on its pithead, ringing the city half a mile across. Seen from everywhere in the north.', c:'2', dz:'III', lv:'sheet 1'},
      {z:2, n:'The open courts', d:'Wide paved yards between the heaps and the wall where ore carts were loaded. No cover on any side; ork packs cross them.', c:'1, 3', dz:'III', lv:'sheet 1'},
      {z:3, n:'The outer gate and barbican', d:'Gates open. The toll-free cart lane is worn into the stone by two hundred years of iron.', c:'2, 4', dz:'II', lv:'sheet 1'},
      {z:4, n:'The warrens', d:'Terraces of stone rows for four thousand, stepping up to the hill, alleys a cart wide, doors marked with crew tally numbers. Rooms left as they were: a cradle, spare boots, a stove plate on the hearth.', c:'3, 5, 6, 7', dz:'II', lv:'sheet 1'},
      {z:5, n:'The house of the Keeping', d:"Abbot Strand's chapel, where the seam beyond the wall was blessed. Its bell, which Father Lynde rang against orders. The rope is still there, cut short.", c:'4', dz:'I', lv:'sheet 1'},
      {z:6, n:'The smelting halls', d:'Three halls of cold furnaces the size of houses. In the casting floor a river of slag-iron frozen mid-pour in its channel, black and glassy.', c:'4', dz:'II', lv:'sheet 1'},
      {z:7, n:'The lamp-room', d:'Rows of lamps on hooks, every one numbered to a hewer. Vane spoke here the night before the Breaking.', c:'4, 8', dz:'I', lv:'sheet 1'},
      {z:8, n:'The hall', d:"Cut into the hill for a thousand. Slag-iron pillars and a span no pillar could carry. One column of grey daylight from a vent shaft. Tables laid for a meal nobody finished. Cerrin Vane's chair at the far end with a cloak over it. An ork pack dens behind the high table.", c:'7, 9, 10, 11', dz:'III', lv:'sheet 2'},
      {z:9, n:'The counting house', d:'Weighbeams where the iron was weighed for the Fifth, the clerks’ desks, and the Seam Roll: "did not answer" in a dozen hands, no payment against any name.', c:'8', dz:'I', lv:'sheet 2'},
      {z:10, n:'The pitheads and the main shaft', d:'Winding gear and cages on slag-iron chain. The cage still runs if someone works the winch: the great shortcut, hall to drift-head and back.', c:'8, 12', dz:'V', lv:'sheets 1 to 3'},
      {z:11, n:'The lower gate', d:"A small door low in the hill: the listeners' way in from the Low Galleries, avoiding the open courts.", c:'8, the Low Galleries, the upper slope', dz:'II', lv:'sheet 2'},
      {z:12, n:'The drift-head', d:'At the bottom of the main shaft. The miners’ tally boards, whose last marks are cut in hand-cant, as if someone wanted to count and not be heard counting.', c:"10, 13, the Hewers' Road", dz:'III', lv:'sheet 3'},
      {z:13, n:'The Weight Gate', h:true, d:'A slag-iron counterweighted gate across the main drift, half built, tools on the scaffold, three accounts of its purpose in three hands. The release is set below it, on the Vault side. A side passage beyond is walled with claw-scored rubble from the far side. The drift goes on down to the Black Seam.', c:'12, the Black Seam drift', dz:'V', lv:'sheet 3'}
    ],
    design:[
      'The loop: the player enters by the barbican (3), crosses the warrens (4) under the eyes of the courts (2), and reaches the hall (8) by the great doors. The hall is the first wall. Clearing the den opens the counting house (9) and the cage room (10). Working the winch turns the cage into the shortcut that brings every later trip from the hall straight down to the drift-head (12).',
      'The second way in is the lower gate (11), reached from the Low Galleries. It skips the courts entirely and is the route the novel uses. A player who comes this way sees the hall from the west passage first, and the den from behind.',
      'Scale is proposed: the hall at about 160 by 90 metres, the drift-head about 600 metres below the surface. The crown is half a mile across, as the atlas says.'
    ]
  });
}

// ================= GREYSTAIR =================
{
  const terr = []; for (let i=0;i<11;i++){ const y = 30 + i*11.5; terr.push(y); }
  const areas = [
    {k:'rock', p:[[0,0],[120,0],[120,14],[0,14]]},
    {z:1, k:'room', r:[50,14,12,7], lab:[56,17.5]},
    {z:2, k:'ruin', r:[18,21.5,32,7.5], lab:[26,25.5]},
    {z:5, k:'pit', r:[62,21.5,24,7.5], lab:[70,25.5]},
  ];
  terr.forEach((y,i)=>{ areas.push({k:'ruin', r:[16,y,36,8], cells:9, rows:2, hearth:true}); areas.push({k:'ruin', r:[60,y,26,8], cells:6, rows:2, hearth:true}); });
  areas.push({z:4, k:'ruin', r:[16,41.5,36,8], lab:[34,45.5], cells:9, rows:2, hearth:true});
  areas.push({z:6, k:'hall', r:[62,111.5,22,8], lab:[73,115.5]});
  areas.push({z:7, k:'room', r:[50,157,12,8], lab:[56,161]});
  areas.push({z:8, k:'heap', e:[103,72,13,34], lab:[103,72]});
  areas.push({z:9, k:'hall', r:[90,112,22,14], lab:[96,119]});
  areas.push({z:10, k:'ruin', r:[90,130,22,12], lab:[101,136]});
  areas.push({k:'water', r:[112,100,6,44]});
  const levels = [{
    name:'Sheet 1 · The terraces, the great stair and the bloomery', note:'1 square = 100 m', w:120, h:172, ground:'cinder', bar:10, gridStep:10,
    areas,
    walls:[ [[12,21],[30,21]], [[82,21],[88,21],[88,152],[62,165]], [[50,165],[12,152],[12,21]] ],
    stairs: terr.map((y,i)=>({r:[52,y-2.5,8,11.5], d:'n'})).concat([{r:[52,21,8,6], d:'n'}]),
    doors:[ {at:[56,21], w:5, k:'gate'}, {at:[56,165], w:5, k:'gate'}, {at:[88,118], o:'v', w:5, k:'open'} ],
    marks:[ {t:'vent', at:[78,25.5]}, {t:'rubble', at:[46,26]}, {t:'rubble', at:[64,27.5]},
      ...[22,28,34,40].map(x=>({t:'board', at:[x,22.6], s:.7})),
      {t:'loot', at:[72,114.5], label:'refuge register, chained'}, {t:'furnace', at:[96,117], s:1.2}, {t:'anvil', at:[103,121]}, {t:'anvil', at:[107,121]},
      ...[93,96,99,102,105,108].map(x=>({t:'col', at:[x,124.5], s:.45})),
      {t:'fire', at:[96,135]}, {t:'bed', at:[104,135]}, {t:'bed', at:[107,135]},
      {t:'danger', at:[88,104], label:'terrace edge'}, {t:'shaft', at:[112,30], s:.9} ],
    routes:[ {k:'main', pts:[[56,170],[56,30],[56,16]], arrow:true}, {k:'track', pts:[[62,150],[86,140],[96,126]]}, {k:'beast', pts:[[80,29],[86.5,44],[86.5,96],[88,108]]}, {k:'track', pts:[[112,34],[112,58]]} ],
    zones:[ {z:3, at:[56,92], n:''}, {z:11, at:[112,40]} ],
    text:[ {at:[56,10], s:'upper road and the scarp', it:true, soft:true}, {at:[70,170], s:'lower gate to the venting slopes', sz:11, soft:true, a:'start'},
           {at:[115,98], s:'leat for the bellows', sz:11, soft:true, rot:-90},
           {at:[103,25], s:'old drifts toward the Slagcrown', sz:11, soft:true}, {at:[34,165], s:'eleven terraces, houses in rows, a stove in every room', sz:11, it:true, soft:true} ],
    cap:'A mile from the upper gate to the lower. The upper courts fell into the workings in the first years: a terrace of broken stone over a hollow that breathes warm air. The great stair runs straight down the middle. The Company lives by the bloomery on the east side; the rest of the town is roofless and empty.'
  }];
  P.push({ id:'greystair', region:'citadels', name:'Greystair', unit:10,
    line:'Great complex · a Citadel built down a hillside in terraces, a mile from top gate to bottom, its upper courts fallen into its own workings · held by the Bloomery Company, about forty people · danger III, IV on the furnace nights',
    glance:'One long sheet down the hill. The town is a stair; the Company is a camp at its side; the old drifts behind the spoil heaps lead toward the Slagcrown.',
    levels,
    key:[
      {z:1, n:'The upper gate', d:'Where the pack came down in S.2 and Rohese Tarrant was last seen.', c:'2', dz:'III'},
      {z:2, n:'The upper courts', d:'Collapsed into the workings in the first years: a terrace of broken stone where the Tarrant house stood. One wall of its plate showroom still stands at the edge, cast plates hanging on it over the drop: wheat, ships, the Keeper’s hand, a stag.', c:'1, 3', dz:'II'},
      {z:3, n:'The great stair', d:'Eleven flights straight down the middle of the town, upper gate to lower, the top flight broken off where the courts fell.', c:'1 to 7', dz:'II'},
      {z:4, n:'The terraces', d:'Row on row of houses with a stove in every room, doors marked with the refuge register’s numbers.', c:'3', dz:'II'},
      {z:5, n:'The breathing hollow', d:'Under the broken terrace of the upper courts: the pit they fell into, open to the old workings, where warm air comes up steady day and night. Nobody sleeps near it. The trolls come up from below here.', c:'3, the old workings', dz:'IV'},
      {z:6, n:'The register hall', d:'The refuge register still chained to its desk: the list of who ate, the last pages in a hand that shakes.', c:'3', dz:'I'},
      {z:7, n:'The lower gate', d:'Where the crowd was refused and the gate was forced from inside.', c:'3, the venting slopes', dz:'II'},
      {z:8, n:'The spoil heaps', d:'A mountain of slag the Company works by hand for the iron left in it.', c:'9, 11', dz:'II'},
      {z:9, n:'The bloomery', h:true, d:'Relit: stone furnace, water-driven bellows on a leat, the hammer floor, racks of heat-stones glowing in rows. The terrace edge beside it drops sheer to the next step of the hill: on the furnace night the trolls come down from the hollow, and the bellows are the lure that draws them to the brink.', c:'8, 10', dz:'IV'},
      {z:10, n:"The Company's camp", d:'In the old casting sheds by the bloomery, with the children.', c:'9', dz:'II'},
      {z:11, n:'The old drifts', d:'Behind the spoil heaps. Tobin means to follow them toward the Slagcrown’s Black Seam. They join the Hewers’ Road.', c:"8, the Hewers' Road", dz:'III'}
    ],
    design:[ 'The held heart is the bloomery on the furnace night, not a room: forty people who must stand still, two blind trolls, and a pair of bellows that can be worked as a lure. The terrace edge is the arena’s hazard and its answer.',
             'Scale: a mile top to bottom is as the atlas gives it. Terrace widths are proposed at about 80 metres, each with two rows of houses either side of the stair.' ]
  });
}

// ================= DUNMARROW =================
{
  const forges = window.ring(80, 70, 20, 16, 0);
  P.push({ id:'dunmarrow', region:'citadels', name:'Dunmarrow and the Marking Hall', unit:5,
    line:'Great complex · a fortress Citadel round a forge-court, barracks for a thousand, armouries cut into the rock · held by orks in force, about a hundred · danger IV',
    glance:'Two sheets: the fortress on its spur, and the deep forges under the court that join the Hewers’ Road.',
    levels:[{
      name:'Sheet 1 · The fortress on the spur', note:'1 square = 50 m', w:160, h:150, ground:'cinder', bar:10, gridStep:10,
      areas:[ {k:'rock', p:[[0,0],[160,0],[160,22],[120,28],[40,28],[0,22]]},
        {k:'street', p:[[34,30],[126,30],[136,44],[136,112],[96,124],[64,124],[24,112],[24,44]]},
        {z:3, k:'hall', r:[28,46,14,56], lab:[35,74]}, {k:'hall', r:[118,46,14,56]},
        {z:4, k:'yard', c:[80,70,26], lab:[80,70]},
        {z:5, k:'hall', r:[52,32,18,10], lab:[61,37]},
        {z:6, k:'room', r:[72,14,30,14], lab:[87,21]},
        {z:7, k:'room', c:[118,36,8], lab:[118,36]},
        {k:'room', r:[44,104,72,12]} ],
      walls:[ [[34,30],[126,30],[136,44],[136,112],[96,124],[84,124]], [[76,124],[64,124],[24,112],[24,44],[34,30]] ],
      doors:[ {at:[80,124], w:4, k:'gate'}, {at:[24,78], o:'v', w:6, k:'sealed'}, {at:[136,78], o:'v', w:6, k:'sealed'}, {at:[86,28], w:4, k:'open'}, {at:[70,37], o:'v', w:3}, {at:[42,74], o:'v', w:4, k:'open'}, {at:[118,74], o:'v', w:4, k:'open'}, {at:[118,44], w:3, k:'sealed'}, {at:[80,4], w:4, k:'sealed'} ],
      marks:[ ...forges.map(f=>({t:'anvil', at:f, s:.8})), ...[34,40,46,52].map(y=>({t:'nest', at:[35,y+10], s:.8})), ...[60,70,80,90].map(y=>({t:'nest', at:[125,y], s:.8})),
        {t:'rubble', at:[24,78]}, {t:'rubble', at:[136,78]}, {t:'rubble', at:[118,40]}, {t:'board', at:[56,34.5], s:.7}, {t:'board', at:[61,34.5], s:.7}, {t:'board', at:[66,34.5], s:.7},
        {t:'heart', at:[61,39.5], s:.8}, {t:'loot', at:[80,18], label:'racks of blades, helmets, mail'}, {t:'tower', at:[46,134]}, {t:'tower', at:[114,134]}, {t:'tower', at:[80,142]},
        {t:'shaft', at:[80,70], s:.9}, {t:'danger', at:[80,96]} ],
      routes:[ {k:'road', pts:[[80,150],[40,146],[112,138],[60,130],[80,124]]}, {k:'main', pts:[[80,148],[44,145],[110,137],[62,130],[80,122],[80,98]], arrow:true}, {k:'beast', pts:[[35,96],[60,100],[100,100],[125,96]]} ],
      zones:[ {z:1, at:[136,140], n:'the approach'}, {z:2, at:[90,127]}, {z:8, at:[89,70]}, {z:9, at:[80,10]} ],
      text:[ {at:[80,113], s:'outer ward', sz:11, it:true, soft:true}, {at:[80,6.8], s:'postern, walled', sz:11, soft:true}, {at:[24,86], s:'gate packed with rubble', sz:11, soft:true, a:'start'},
             {at:[80,104], s:'forty forges round the court', sz:11, it:true, soft:true}, {at:[118,26], s:'keep stair choked', sz:11, soft:true} ],
      cap:'One way in: the switchback under three towers, then the wicket in the old gate. Every other gate is packed with rubble from the inside. The packs den in the barracks on both sides of the court.'
    },{
      name:'Sheet 2 · Under the court: the deep forges', note:'1 square = 20 m', w:120, h:70, ground:'rock', bar:10, gridStep:10,
      areas:[ {z:8, k:'hall', r:[30,14,60,30], lab:[60,22]}, {k:'water', r:[36,32,14,8]}, {k:'water', r:[70,32,14,8]}, {k:'street', r:[56,44,8,22]}, {k:'street', p:[[90,26],[118,26],[118,32],[90,32]]} ],
      walls:[ [[30,14],[90,14],[90,26]], [[90,32],[90,44],[64,44]], [[56,44],[30,44],[30,14]] ],
      marks:[ {t:'lift', at:[60,18], s:1}, {t:'furnace', at:[44,24]}, {t:'furnace', at:[76,24]}, {t:'anvil', at:[54,28]}, {t:'anvil', at:[66,28]}, {t:'shaft', at:[60,60]} ],
      routes:[ {k:'main', pts:[[60,20],[60,58]], arrow:true}, {k:'track', pts:[[90,29],[116,29]]} ],
      text:[ {at:[60,10], s:'shaft up to the forge-court', sz:11, soft:true}, {at:[43,42.5], s:'quench pools', sz:11, soft:true}, {at:[60,68], s:"shafts down to the Hewers' Road", sz:11, soft:true}, {at:[104,24], s:'water drawn from the hill', sz:11, soft:true} ],
      cap:'Blades were quenched here in water drawn from the hill. The shafts below join the Hewers’ Road, which is the only other way into Dunmarrow, and the way a careful player comes.'
    }],
    key:[
      {z:1, n:'The approach', d:'A single switchback road up the spur, overlooked by three towers.', c:'2', dz:'V'},
      {z:2, n:'The gate', d:'The only opening not packed with rubble: a narrow way through the old gate’s wicket.', c:'1, 3', dz:'IV'},
      {z:3, n:'The outer ward and the barracks', d:'Long stone halls for a thousand soldiers, now the packs’ dens: bedding of stolen cloth, salt-licked walls, plunder piles.', c:'2, 4', dz:'IV'},
      {z:4, n:'The forge-court', d:'The heart of the Citadel: forty forges round a paved court, the anvils still in place.', c:'3, 5, 6, 7, 8', dz:'IV'},
      {z:5, n:'The Marking Hall', h:true, d:'The glim-wrights’ workshop. Benches with tools laid out; walls cut with every mark the wrights knew, in rows like an alphabet, the words for them nowhere written. The only complete record of the marks in the world.', c:'4', dz:'IV'},
      {z:6, n:'The armouries', d:'Cut into the rock behind the court: racks of blades, helmets and mail, much of it still there.', c:'4', dz:'III'},
      {z:7, n:'The Corbet keep', d:'The lord’s tower, its stair choked with rubble. Whether Bertram Corbet is among the dead inside nobody knows.', c:'4', dz:'III'},
      {z:8, n:'The deep forges', d:'Below the court, with quench pools fed from the hill, and shafts down to the Hewers’ Road.', c:"4, the Hewers' Road", dz:'III', lv:'sheet 2'},
      {z:9, n:'The postern', d:'A small door on the far side of the spur, walled by the garrison and never opened.', c:'none', dz:'-'}
    ],
    design:[ 'The front door is a death trap by design: the switchback is in view of three towers for its whole length. The intended way in is from below, by the Hewers’ Road into the deep forges and up the shaft into the forge-court, which puts the player in the middle of the packs with the Marking Hall as the goal.',
             'Proposed, not in the atlas: the walled postern can be opened from inside as the shortcut out.' ]
  });
}

// ================= HOB'S HEIGHT =================
{
  const sp = window.spiral(70, 64, 46, 12, 7, 420, Math.PI/2);
  P.push({ id:'hobs-height', region:'citadels', name:"Hob's Height and the Bell-Spire", unit:5,
    line:'Great complex and spire · the smallest and highest Citadel, a town wound round a needle of rock about 200 m tall · one listener keeps the bells · danger III, V on the climb',
    glance:'Two sheets: the spire from above, with the Spiral climbing seven turns, and the spire in section, which shows what is at each height.',
    levels:[{
      name:'Sheet 1 · From above: the foot, the Spiral and the summit', note:'1 square = 50 m', w:140, h:130, ground:'cinder', bar:10, gridStep:10,
      areas:[ {k:'rock', c:[70,64,50]}, {z:1, k:'hall', r:[52,112,36,14], lab:[70,119]}, {z:2, k:'yard', r:[8,90,30,30], lab:[23,105]},
        {z:7, k:'room', c:[70,64,7], lab:[70,64]}, {z:6, k:'unknown', r:[96,8,26,12], lab:[109,14]} ],
      routes:[ {k:'road', pts:sp}, {k:'main', pts:[[70,112],[70,111]].concat(sp.slice(0,420)), arrow:true}, {k:'short', pts:[[70,104],[70,84]]} ],
      marks:[ ...sp.filter((p,i)=>i%30===15).map(p=>({t:'bell', at:p, s:.6})), {t:'furnace', at:[60,119]}, {t:'furnace', at:[80,119]}, {t:'board', at:[86,123]},
        ...[[14,96],[22,96],[30,96],[14,110],[30,110]].map(a=>({t:'fire', at:a, s:.6})), {t:'bell', at:[70,61], s:1.3}, {t:'nest', at:[104,26]}, {t:'danger', at:[118,64]} ],
      zones:[ {z:3, at:[30,62], n:'the Spiral'}, {z:4, at:[70,92], n:'Tuning Stair'}, {z:5, at:[86,52], n:"Haddons' hall"} ],
      text:[ {at:[70,130], s:'foundry at the foot; the Bell Road below', sz:11, soft:true}, {at:[109,4.5], s:'walled galleries in the foot', sz:11, soft:true},
             {at:[118,72], s:'the climb in wind and ice', sz:11, acc:true} ],
      cap:'The Spiral is one road round the needle, seven turns to the belfry, with a wrapped bell in a frame on every turn. The Tuning Stair cuts straight through the rock halfway up and is the shortcut between turns.'
    },{
      name:'Sheet 2 · In section, looking north', note:'1 square = 20 m of height', w:140, h:120, ground:'sky', bar:10, gridStep:10, north:null,
      areas:[ {k:'rock', p:[[52,116],[56,40],[62,14],[70,8],[78,14],[84,40],[88,116]]},
        {z:7, k:'room', r:[63,6,14,8], lab:[70,10]},
        ...[0,1,2,3,4,5,6].map(i=>({k:'street', r:[i%2?84:44, 104-i*13.5, 12, 3], noz:true})),
        {z:1, k:'hall', r:[24,108,40,10], lab:[32,113]}, {z:2, k:'yard', r:[96,108,30,10], lab:[111,113]},
        {z:5, k:'room', r:[84,46,14,7], lab:[91,49.5]}, {z:6, k:'unknown', r:[58,104,24,10], lab:[70,109]}, {k:'cinder', r:[0,118,140,2]} ],
      stairs:[ {r:[66,52,8,28], d:'n'} ],
      marks:[ {t:'bell', at:[70,11], s:1.6, label:'the Mother Bell', ly:6}, ...[0,1,2,3,4,5,6].map(i=>({t:'bell', at:[i%2?93:47, 101-i*13.5], s:.6})), ...[56,62,68,74].map(y=>({t:'bell', at:[70,y], s:.45})) ],
      zones:[ {z:3, at:[38,79], n:'seven turns'}, {z:4, at:[70,86]} ],
      text:[ {at:[70,2.5], s:'200 m', sz:11, soft:true}, {at:[104,96], s:'turn 1', sz:11, soft:true}, {at:[104,23], s:'turn 7', sz:11, soft:true}, {at:[86,66], s:'bells in niches, a scale up the stair', sz:11, soft:true, a:'start'} ],
      cap:'The section is schematic: turns alternate sides as the Spiral winds. The walled galleries lie in the foot of the needle, below the foundry floor, and the goblins came up beside them.'
    }],
    key:[
      {z:1, n:'The foundry', d:'At the foot: casting pits where bells were poured into moulds of clay and dung, the furnaces, and the pattern store with wooden templates of every bell the foundry ever cast.', c:'2, 3', dz:'III'},
      {z:2, n:'The charcoal yards', d:'Where the burners’ clamps stood. Black earth and the burners’ sheds.', c:'1', dz:'II'},
      {z:3, n:'The Spiral', d:'The one road, climbing seven turns round the spire past the houses, the Keeping’s house and the Haddons’ hall. A wrapped bell in a frame on every turn.', c:'1, 4, 5, 7', dz:'V in wind and ice'},
      {z:4, n:'The Tuning Stair', d:'Halfway up, a stair cut through the rock with bells in niches the whole way, hand-bells at the bottom to bells taller than a man at the top. Struck in order they sound a scale that climbs the spire.', c:'3', dz:'III'},
      {z:5, n:"The Haddons' hall", d:'Small and plain for a Slag-Lord’s: Adam Haddon’s chair and his Keeping books. Wat Corley lives near it.', c:'3', dz:'I'},
      {z:6, n:'The walled galleries', d:'In the spire’s foot, walled up by the old hewers long before the Breaking. The goblins came up beside them, not through them.', c:'none known', dz:'III'},
      {z:7, n:'The belfry', h:true, d:'At the summit: the Mother Bell, three metres across the mouth, the head of the carrying line, its tongue lashed to the frame with chain. The view is all of Orlen, and on clear days the sea.', c:'3', dz:'V'}
    ],
    design:[ 'This is a vertical level. The Spiral is long, exposed and windy; the Tuning Stair is the shortcut that cuts out three turns. Any bell struck is the alarm for everything on the crag.' ]
  });
}

// ================= KELL TOR =================
P.push({ id:'kell-tor', region:'citadels', name:'Kell Tor and its black tarn', unit:5,
  line:'Great complex, sealed · the oldest Citadel, on a crag over a black tarn that never freezes · held by whoever is inside, if anyone · danger unknown',
  glance:'Only the outside is known. Everything inside the walls is drawn dashed, from the old Bell Road plans, and has not been seen since S.1.',
  levels:[{
    name:'Sheet 1 · The crag and the tarn', note:'1 square = 50 m', w:150, h:120, ground:'cinder', bar:10, gridStep:10,
    areas:[ {k:'rock', p:[[40,10],[110,8],[126,30],[120,64],[96,74],[54,72],[32,56],[30,24]]},
      {z:1, k:'water', e:[76,96,40,16], lab:[76,96]},
      {k:'unknown', r:[52,48,16,10], n:'assay house', noz:true}, {k:'unknown', r:[72,20,26,14], n:'granaries in the crag', noz:true},
      {k:'unknown', r:[96,50,18,14], n:'pump houses', noz:true}, {k:'unknown', r:[46,24,18,14], n:'Marne library', noz:true} ],
    walls:[ [[44,18],[106,16],[118,32],[114,62],[92,68],[58,66],[40,54],[38,26],[44,18]] ],
    doors:[ {at:[60,66.6], w:6, k:'sealed'} ],
    marks:[ {t:'tower', at:[100,24], label:'beacon, cold since S.1', ly:5}, {t:'vent', at:[60,98]}, {t:'vent', at:[92,94]}, {t:'light', at:[70,102], s:.5}, {t:'light', at:[86,98], s:.5}, {t:'shaft', at:[105,58], s:.7} ],
    routes:[ {k:'road', pts:[[0,90],[30,84],[52,76],[60,68]]}, {k:'track', pts:[[106,66],[100,84]]} ],
    zones:[ {z:2, at:[60,74], n:'the gate, a blank wall'} ],
    text:[ {at:[76,116], s:'the black tarn: warm, pumped from the deep, never frozen', sz:11, it:true}, {at:[80,42], s:'deep levels below: unknown', sz:11, soft:true} ],
    cap:'The gateway is dressed stone mortared from the inside. The pump houses once lifted water from the deep levels into the tarn. Pale lights drift across the tarn at night: marsh gas at the warm vents, most likely.'
  }],
  key:[
    {z:1, n:'The black tarn', d:'Still black water filling a hollow under the crag, never frozen, always steaming. Small pale lights drift across it at night and go out.', c:'2', dz:'III'},
    {z:2, n:'The gate', d:'A blank wall of dressed stone, mortared shut from the inside in the autumn of S.1. Behind it, from the old plans: the assay house, the granaries, the pump houses, the beacon tower, the Marne library with the records of every walled gallery, and deep levels below.', c:'none', dz:'unknown'}
  ],
  design:[ 'The atlas’s rule holds: Kell Tor is never entered in the novel, and entering it in a game is a ruling for the owner first. This sheet is drawn only so the crag can be built as a landmark seen from the upper road.' ]
});

// ================= VENTING SLOPES =================
P.push({ id:'venting-slopes', region:'citadels', name:'The venting slopes and the Bloom drifts', unit:20,
  line:'Open country · several miles of warm hillside under the scarp between Greystair and the Slagcrown · held by nobody living · danger III to V',
  levels:[{
    name:'Sheet 1 · The slopes, west to east', note:'1 square = 200 m', w:200, h:110, ground:'grass', bar:10, gridStep:10,
    areas:[ {k:'rock', p:[[0,0],[200,0],[200,16],[0,22]]}, {z:5, k:'cinder', p:[[0,22],[200,16],[200,32],[0,36]], lab:[100,26]},
      {z:4, k:'spore', e:[52,52,18,8], lab:[52,52]}, {k:'spore', e:[118,46,14,6]}, {k:'spore', e:[160,56,12,6]},
      {z:3, k:'garden', p:[[20,60],[180,58],[184,78],[16,80]], lab:[100,70]},
      {z:1, k:'cinder', p:[[0,82],[200,80],[200,110],[0,110]], lab:[100,96]},
      {k:'heap', c:[64,92,5], noz:true}, {k:'heap', c:[122,90,5], noz:true}, {k:'cinder', c:[90,94,5], noz:true} ],
    marks:[ ...[20,38,56,74,92,110,128,146,164,182].map((x,i)=>({t:'vent', at:[x, 44+(i%2)*4]})), ...[[46,52],[56,50],[116,46],[162,56]].map(a=>({t:'bones', at:a, s:.8})),
      {t:'danger', at:[100,102], label:'the ogre feeds here'}, {t:'loot', at:[58,55], label:'brass tags'}, {t:'tower', at:[12,26]}, {t:'tower', at:[190,20]} ],
    routes:[ {k:'main', pts:[[8,104],[30,90],[60,74],[100,64],[140,62],[176,44],[190,26]], arrow:true}, {k:'beast', pts:[[40,100],[100,90],[160,98]]} ],
    zones:[ {z:2, at:[100,40], n:'the vent line'} ],
    text:[ {at:[12,32], s:'Greystair', b:true, cond:true, sz:13}, {at:[190,12], s:'Slagcrown, lower gate', b:true, cond:true, sz:13}, {at:[64,99], s:'stone heap', sz:11, soft:true}, {at:[90,101], s:'loose cinder', sz:11, acc:true}, {at:[122,97], s:'stone heap', sz:11, soft:true} ],
    cap:'Snow does not lie here. In the last weeks of winter the flower ground is in bloom, and the still hollows hold spore clouds as long as a Dead Calm would. The ash hides which heaps are stone and which are loose cinder: only stone stops the ogre’s charge.'
  }],
  key:[
    {z:1, n:'The lower slope', d:'Open cinder where an ogre feeds. Heaps of stone and heaps of loose cinder look the same under the ash.', c:'2, 3', dz:'IV'},
    {z:2, n:'The vent line', d:'A row of cracks and fumaroles across the hill, hot enough to boil water in places.', c:'1, 3, 4', dz:'V'},
    {z:3, n:'The flower ground', d:'The warmest turf, in bloom out of season: primroses, coltsfoot, bees a month early, steam off the stones.', c:'1, 2, 4', dz:'II'},
    {z:4, n:'The Bloom drifts', d:'Still hollows full of hanging spores. The miners’ dead lie among them with their brass tags; walking blooms stand among the flowers, some of them the Company’s people.', c:'3, 5', dz:'V'},
    {z:5, n:'The upper slope', d:'Steep scree to the scarp’s foot and the Slagcrown’s lower gate.', c:'4, the Slagcrown', dz:'III'}
  ]
});
}
