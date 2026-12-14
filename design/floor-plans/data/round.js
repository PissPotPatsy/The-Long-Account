{
const P = window.PLANS;

P.push({ id:'slate-sea', region:'round', name:'The Slate Sea', alias:'Unpaid Follower Dead Calm Royal Roads Ice Line Narrows of Sable', unit:5000,
  line:'Open sea · the middle of the Round · the least governed region of all · danger III in summer, V in winter',
  levels:[{ name:'Sheet 1 · The Round, schematic', note:'not to scale: Wexhaven to the Sable Shore is about a week under sail', w:160, h:110, ground:'water', bar:10, gridStep:10,
    areas:[ {k:'grass', p:[[20,0],[110,0],[104,14],[60,20],[24,16]]}, {k:'snow', p:[[0,0],[20,0],[24,16],[0,24]]}, {k:'grass', p:[[110,0],[160,0],[160,30],[120,24]]},
      {k:'grass', p:[[0,70],[30,74],[50,96],[0,110]]}, {k:'grass', p:[[50,96],[100,90],[130,110],[50,110]]}, {k:'grass', p:[[130,80],[160,70],[160,110],[130,110]]},
      {k:'ice', p:[[30,22],[90,24],[86,32],[34,30]]} ],
    marks:[ ...[[6,40],[10,48],[4,54],[12,34]].map(a=>({t:'stone', at:a, s:.7})), {t:'boat', at:[70,50]}, {t:'boat', at:[96,60]}, {t:'tower', at:[44,80]}, ...window.ring(80,60,5,8,0).map(p=>({t:'col', at:p, s:.6})), {t:'danger', at:[60,30]} ],
    routes:[ {k:'track', pts:[[66,18],[60,40],[44,78],[90,92],[140,82],[120,50],[70,22]]} ],
    zones:[ {z:1, at:[44,72], n:'the Narrows of Sable'}, {z:2, at:[60,36], n:'the Ice Line'}, {z:3, at:[80,68], n:'the Royal Roads'} ],
    text:[ {at:[64,8], s:'Orlen', b:true, cond:true, sz:13}, {at:[10,10], s:'the Scald and the Hoar', sz:10}, {at:[136,12], s:'the Weald', sz:10}, {at:[8,52], s:'the Skerries', sz:10, a:'start'},
           {at:[14,90], s:'the Sable Shore', sz:10}, {at:[86,104], s:'Vauclere; the Saltbacks', sz:10}, {at:[146,96], s:'Sephar', sz:10}, {at:[80,46], s:'the Round', it:true, soft:true} ],
    cap:'Nobody sails north on purpose except the reavers in the thaw, and nobody sails in winter without a slag-iron galley stove. The Unpaid gather at the Royal Roads to divide what they take.' }],
  key:[ {z:1, n:'The Narrows of Sable', d:'Where the coast pinches toward Port Sable and the Lazaret Rocks; every ship passes within sight of the chain.', c:'', dz:'III'}, {z:2, n:'The Ice Line', d:'The edge of the winter pack, drawn on new charts in pencil because it moves.', c:'', dz:'V'},
        {z:3, n:'The Royal Roads', h:true, d:'An open-sea anchorage marked by old slag-iron buoys, still ringing faintly in a swell. The Unpaid meet here. The Follower trails any hull with dying aboard.', c:'', dz:'IV'} ]
});

P.push({ id:'scald', region:'round', name:'The Scald crossing', alias:'Sinks Glass Field Cairn Line', unit:100,
  line:'Venting moor north of the Citadels · held by nobody · danger V',
  levels:[{ name:'Sheet 1 · South to north across the Scald', note:'1 square = 200 m', w:80, h:120, ground:'cinder', bar:5, gridStep:5, north:0,
    areas:[ {z:1, k:'rock', r:[0,108,80,12], lab:[40,114]}, {z:3, k:'void', e:[24,70,8,5], lab:[24,70]}, {k:'void', e:[56,50,7,4]}, {k:'void', e:[30,36,6,4]}, {z:4, k:'iron', p:[[44,74],[70,70],[74,86],[48,90]], lab:[60,80]}, {z:5, k:'snow', r:[0,0,80,14], lab:[40,7]} ],
    marks:[ ...[[40,100],[42,88],[38,76],[44,62],[40,48],[46,34],[40,22]].map(a=>({t:'stone', at:a, s:.7})), ...[[16,92],[66,60],[18,48],[64,30],[24,20]].map(a=>({t:'vent', at:a})), {t:'bones', at:[24,72]} ],
    routes:[ {k:'track', pts:[[40,108],[42,88],[38,76],[44,62],[40,48],[46,34],[40,14]]} ],
    zones:[ {z:2, at:[52,96], n:'the Cairn Line'} ],
    cap:'A brown and yellow plain under the Dim, crusted with sulphur. The Sinks hold bad air that takes anyone who goes down into them for shelter; cold light is the only safe light.' }],
  key:[ {z:1, n:'The Scarp Foot', d:'Below Kell Tor and the Slagcrown.', c:'2', dz:'IV'}, {z:2, n:'The Cairn Line', d:'The old prospectors’ track, safe where the cairns still stand.', c:'1, 5', dz:'IV'}, {z:3, n:'The Sinks', h:true, d:'Hollows of still bad air; birds lie dead at the bottom.', c:'2', dz:'V'},
        {z:4, n:'The Glass Field', d:'Ground that has run and cooled into sheets of black glass that cut boots.', c:'2', dz:'IV'}, {z:5, n:'The Cold Edge', d:'Where the venting stops and the snow begins.', c:'2, the Hoar', dz:'IV'} ]
});

P.push({ id:'bald-hills', region:'round', name:'The Hoar and the Bald Hills rings', alias:'Hoarfolk ice-walkers seal fat', unit:5,
  line:'Tundra and a ring site · north of the Scald · the Hoarfolk · danger IV, V in cold',
  levels:[{ name:'Sheet 1 · The rings on the warm hilltop', note:'1 square = 25 m', w:100, h:80, ground:'snow', bar:4, gridStep:5,
    areas:[ {z:1, k:'garden', e:[50,40,40,32], lab:[20,20]} ],
    marks:[ ...[[50,40,24],[40,30,8],[66,48,10],[34,54,6],[62,26,5],[50,40,14],[72,34,4],[28,40,5],[58,58,7],[44,22,4],[78,50,3]].flatMap(([x,y,r])=>window.ring(x,y,r,Math.max(8,Math.round(r*2.2)),0).map(p=>({t:'col', at:p, s:.6}))),
      {t:'stone', at:[50,40], s:1.3, label:'never frosted', ly:4}, {t:'heart', at:[50,34], s:.6}, {t:'bones', at:[86,72]}, {t:'fire', at:[84,70]} ],
    zones:[ {z:2, at:[50,46]}, {z:3, at:[84,64], n:'a Hoarfolk camp'} ],
    cap:'Eleven rings from a stride across to a hundred strides, nested and overlapping, on bare warm earth. At dusk frost forms everywhere except inside the stones. The plain reading: frost sorts stones into rings without help.' }],
  key:[ {z:1, n:'The bald hilltop', d:'Warm ground where, in the Hoarfolk’s grandmothers’ time, snow never lay. Green moss in midwinter.', c:'2', dz:'III'}, {z:2, n:'The great ring and the flat stone', h:true, d:'At the centre of the largest ring, a flat stone never frosted. The Hoarfolk leave seal fat on it in the dark of the year and will not say why.', c:'1', dz:'II'},
        {z:3, n:'A Hoarfolk camp', d:'Hide tents round the bones of herds they do not bury.', c:'1', dz:'II'} ]
});

P.push({ id:'skerries', region:'round', name:'The Skerries and the Sunk Stair', alias:'Boat-Thing try-works Fire Chain dark island oil-bonds wind-knot grey whales', unit:50,
  line:'Island group · forty-odd islands west of Orlen · the boat-owners under the Boat-Thing · danger II ashore, IV at a dark beacon',
  glance:'Two sheets: a typical island with its try-works and beacon, and the Sunk Stair in its sea cave.',
  levels:[{ name:'Sheet 1 · An island, its harbour and its try-works', note:'1 square = 50 m', w:100, h:70, ground:'water', bar:4, gridStep:5,
    areas:[ {k:'grass', p:[[20,10],[80,8],[90,40],[70,62],[24,60],[10,34]]}, {z:1, k:'water', p:[[40,60],[56,60],[54,70],[42,70]], lab:[48,64]}, {z:2, k:'hall', r:[56,40,16,10], lab:[64,45]}, {k:'room', r:[30,40,20,8], n:"bond-workers' longhouse", noz:true, nsz:10} ],
    walls:[ {pts:[[38,62],[42,70]], w:6}, {pts:[[58,62],[54,70]], w:6} ],
    marks:[ {t:'tower', at:[50,16], label:'the beacon'}, {t:'fire', at:[50,16]}, {t:'furnace', at:[60,45]}, {t:'furnace', at:[68,45]}, ...[[44,58],[52,58]].map(a=>({t:'boat', at:a})), {t:'table', r:[42,64,12,1]} ],
    zones:[ {z:3, at:[50,24], n:'the Fire Chain beacon'} ],
    text:[ {at:[48,68.5], s:'boom across the harbour', sz:10, soft:true} ],
    cap:'Low green-black islands with no trees. A dark beacon means sickness ashore, and no boat lands until it is lit again.' },
  { name:'Sheet 2 · The Sunk Stair, outermost Skerry', note:'1 square = 2 m', w:60, h:40, ground:'rock', bar:5, gridStep:2,
    areas:[ {z:4, k:'water', p:[[0,16],[10,14],[10,24],[0,26]], lab:[5,20]}, {k:'street', p:[[10,14],[40,12],[44,28],[10,24]]}, ...[0,1,2,3,4,5].map(i=>({k: i<3?'room':'water', r:[44+i*2.6,12+i*0.6,2.4,16-i*1.2], noz:true})), {z:5, k:'water', r:[46,18,14,6], lab:[54,32]} ],
    marks:[ {t:'loot', at:[45,10], label:'a fish on the top ledge'} ],
    text:[ {at:[4,10], s:'mouth: lowest spring tides only', sz:10, soft:true, a:'start'}, {at:[30,34], s:'one more ledge showing each year?', sz:10, acc:true} ],
    cap:'Ledges like steps going down under the tideline, each a little too regular. The plain reading: wave-cut benches.' }],
  key:[ {z:1, n:'The harbour and its boom', d:'Shut since S.2; boats drawn up and guarded at night.', c:'2', dz:'III'}, {z:2, n:'The try-works', d:'Pots, flensing slip, oil-stores; bond-workers in the longhouse. The smell carries a mile.', c:'1', dz:'II'},
        {z:3, n:'The beacon', d:'Each island keeps one: the Fire Chain.', c:'', dz:'I'}, {z:4, n:'The cave mouth', d:'Reached only at the lowest spring tides.', c:'5', dz:'IV', lv:'sheet 2'},
        {z:5, n:'The Sunk Stair', h:true, d:'Ledges going down into green water.', c:'4', dz:'IV', lv:'sheet 2'} ]
});

P.push({ id:'weald', region:'round', name:'The Weald and the Moot-ground', alias:'name-posts Standing Dead Swathe Brand-wind Deer Yards dead-edge wolf', unit:100,
  line:'Great forest · east of the Long Marrow, eight days deep · the free steadings under the Moot of Posts · danger II, IV on the dead edge',
  levels:[{ name:'Sheet 1 · The dead edge, a steading and the Moot-ground', note:'1 square = 250 m', w:160, h:90, ground:'grass', bar:4, gridStep:5,
    areas:[ {z:1, k:'ruin', r:[0,0,52,90], lab:[26,46]}, {z:2, k:'cinder', r:[52,0,8,90], lab:[56,46]}, {z:3, k:'yard', r:[66,30,18,14], lab:[75,40]}, {z:4, k:'garden', c:[120,44,16], lab:[120,44]}, {z:5, k:'spore', e:[30,76,10,6], lab:[30,76]} ],
    marks:[ ...Array.from({length:36},(_,i)=>({t:'deadtree', at:[4+(i%6)*8, 6+Math.floor(i/6)*12], s:.7})), ...Array.from({length:20},(_,i)=>({t:'tree', at:[92+(i%5)*14, 6+Math.floor(i/5)*22], s:.8})).filter(m=>Math.hypot(m.at[0]-120,m.at[1]-44)>18),
      ...window.ring(120,44,12,18,0).map(p=>({t:'stone', at:p, s:.5})), {t:'stone', at:[75,34], label:'name-post'}, {t:'danger', at:[46,40]} ],
    routes:[ {k:'beast', pts:[[40,10],[46,40],[40,70]]}, {k:'track', pts:[[60,37],[66,37]]}, {k:'track', pts:[[84,37],[104,42]]} ],
    zones:[ {z:6, at:[122,84], n:'edge posts: trade with the Grass'} ],
    text:[ {at:[26,4], s:'west: the Long Marrow', sz:10, soft:true} ],
    cap:'The Standing Dead: grey barkless trunks with nothing growing under them, silent, the light coming straight down. When the Brand-wind blows, no open flame outdoors, a traveller’s torch included.' }],
  key:[ {z:1, n:'The Standing Dead', d:'The ash-killed western third, still standing: the largest pile of dry fuel on the Round.', c:'2', dz:'IV'}, {z:2, n:'The Swathe', d:'The firebreak each dead-edge steading cuts every year. Skip it and the neighbours burn you out.', c:'1, 3', dz:'III'},
        {z:3, n:'A steading', d:'Longhouse, pitch kilns, charcoal clamps, a palisade, the name-post in the yard.', c:'2, 4', dz:'II'}, {z:4, n:'The Moot-ground', h:true, d:'A clearing where every steading has set up a copy of its post: the Moot meets surrounded by every name in the Weald, and it is running out of room.', c:'3', dz:'I'},
        {z:5, n:'The Deer Yards', d:'Hollows where whole herds died together and were never limed. They still bloom.', c:'1', dz:'IV'}, {z:6, n:'The edge posts', d:'On the far eastern side, where the Weald trades with the Grass.', c:'', dz:'II'} ]
});

P.push({ id:'port-sable', region:'round', name:'Port Sable', alias:'Compact of Quays Exchange ash-paper Limewalks Greys Bloom Quarter Chain Towers Lucan Daw', unit:20,
  line:'Walled port city · the chief of the eleven ports of the Compact of Quays · held by its counting-houses · danger II to IV',
  levels:[{ name:'Sheet 1 · The city on its harbour hook', note:'1 square = 100 m', w:160, h:110, ground:'water', bar:5, gridStep:5,
    areas:[ {k:'grass', p:[[0,0],[160,0],[160,60],[120,66],[96,50],[60,52],[20,70],[0,72]]}, {z:2, k:'water', p:[[50,56],[100,52],[110,72],[60,76]], lab:[80,64]},
      {z:3, k:'room', p:[[40,52],[100,48],[100,54],[44,58]], lab:[70,52], noz:false}, {z:4, k:'hall', r:[70,30,22,12], lab:[81,36]}, {z:5, k:'room', r:[66,6,40,14], lab:[86,13], cells:6},
      {z:6, k:'spore', r:[110,20,24,22], lab:[122,31]}, {z:7, k:'ruin', p:[[0,30],[30,26],[34,44],[0,50]], lab:[14,38], cells:4} ],
    walls:[ {pts:[[36,52],[34,24],[60,4],[140,4],[146,46],[120,62]]}, {pts:[[110,20],[134,20],[134,42],[110,42],[110,20]], w:3} ],
    doors:[ {at:[34.5,38], o:'v', w:5, k:'gate'}, {at:[110,31], o:'v', w:3, k:'sealed'} ],
    marks:[ {t:'tower', at:[98,74], label:'Chain Tower'}, {t:'tower', at:[118,68]}, {t:'boat', at:[76,90]}, {t:'boat', at:[90,96]}, {t:'board', at:[86,33]}, {t:'nest', at:[60,54]}, ...window.ring(40,100,6,3,0).map(p=>({t:'stone', at:p, s:1.2})) ],
    routes:[ {k:'road', pts:[[0,36],[34,38],[60,40],[70,36]]}, {k:'secret', pts:[[98,72],[118,68]]} ],
    zones:[ {z:1, at:[90,92], n:'the Roads'}, {z:8, at:[40,92], n:'the Lazaret Rocks'} ],
    text:[ {at:[108,77], s:'the harbour chain', sz:10, acc:true}, {at:[14,54], s:'Limewalks: kilns, dead-carts, white dust', sz:10, soft:true}, {at:[86,2.5], s:'counting-houses on the crown', sz:10, soft:true} ],
    cap:'Pale stone rising in walled terraces to the counting-houses. The chain lies across the harbour mouth between two towers and rises at dusk, streaming weed.' }],
  key:[ {z:1, n:'The Roads', d:'The outer anchorage, where ships wait for the chain.', c:'2', dz:'II'}, {z:2, n:'The harbour and the Chain Towers', d:'The chain’s winding-house between the towers.', c:'1, 3', dz:'III'},
        {z:3, n:'The Quays', d:'Warehouses, cranes, lime-sheds, oil-stores. Hold-goblins in the drains.', c:'2, 4', dz:'II'}, {z:4, n:'The Exchange', h:true, d:'A colonnaded hall where everything on the Round is priced; Orlen’s receipts trade as ash-paper at about a hundredth of face. Lucan Daw of Daw and Sturry.', c:'3, 5', dz:'III'},
        {z:5, n:'The Counting-houses', d:'Fortified houses with their own strongrooms and notaries, who keep the bound word.', c:'4', dz:'II'}, {z:6, n:'The Bloom Quarter', d:'A district walled off and given up to the corpse-caps, which fruit in days in southern warmth.', c:'none', dz:'IV'},
        {z:7, n:'The Limewalks', d:'Outside the landward wall: lime-washed huts of the Greys along the kilns.', c:'the gate', dz:'III'}, {z:8, n:'The Lazaret Rocks', d:'Three islands off the port. See their own plan.', c:'1', dz:'IV'} ]
});

P.push({ id:'lazaret', region:'round', name:'The Lazaret Rocks', alias:'the Forty Bryde Hallam sealed hulks Hulk Number Nine', unit:10,
  line:'Quarantine islands · three bare islands off Port Sable ringed with moored hulks · the Compact’s keepers · danger IV, V in a sealed hulk',
  levels:[{ name:'Sheet 1 · The three rocks and the Ring', note:'1 square = 50 m', w:120, h:80, ground:'water', bar:4, gridStep:5,
    areas:[ {z:1, k:'rock', e:[40,40,14,10], lab:[40,40]}, {z:3, k:'rock', e:[70,26,8,6], lab:[70,26]}, {z:4, k:'rock', e:[96,58,7,5], lab:[96,58]} ],
    marks:[ ...window.ring(52,40,30,22,0).map((p,i)=>({t:'boat', at:p, s:.8})), {t:'furnace', at:[36,38]}, {t:'tower', at:[46,36], label:'signal mast'}, ...[[66,24],[70,28],[74,24]].map(a=>({t:'grave', at:a})), {t:'boat', at:[102,56], s:1.2}, {t:'danger', at:[100,52]}, {t:'heart', at:[82,40], s:.7} ],
    zones:[ {z:2, at:[22,64], n:'the Ring of hulks'} ],
    text:[ {at:[82,46], s:'Hulk Number Nine: sealed since S.3, papers missing', sz:10, acc:true}, {at:[96,66], s:'a sealed hulk wedged on the reef', sz:10, soft:true} ],
    cap:'Lanterns on the waiting ships at night, none on the sealed hulks. Bryde Hallam was posted for one year, eleven years ago.' }],
  key:[ {z:1, n:"Keeper's Rock", d:'The keeper’s house, the lime kiln that never goes out, the signal mast, the anchorage.', c:'2', dz:'III'}, {z:2, n:'The Ring', h:true, d:'Moored hulks walked deck to deck along gangplanks, each numbered in lime. Some open, some sealed; congers in the sealed ones.', c:'1, 3', dz:'V'},
        {z:3, n:'Bone Rock', d:'Where the dead of the Forty are limed and buried in the shingle.', c:'2', dz:'IV'}, {z:4, n:'The Outer Rock', d:'Bare, unvisited; a sealed hulk broke its moorings and lies wedged on the reef.', c:'none', dz:'V'} ]
});

P.push({ id:'saint-aumere', region:'round', name:'Saint-Aumere', alias:'Vauclere Queen Ysabeau Osbert the Fifth Keeping in Exile Prior Lambert Strand Orlen Court', unit:20,
  line:'Royal city · a hill city above a river, capital of Vauclere · held by the Crown of Vauclere · danger II, III in a Hunger',
  levels:[{ name:'Sheet 1 · The city on its hill', note:'1 square = 100 m', w:140, h:100, ground:'grass', bar:5, gridStep:5,
    areas:[ {k:'water', p:[[0,82],[140,76],[140,90],[0,96]]}, {z:1, k:'room', p:[[10,62],[130,58],[128,76],[12,80]], lab:[40,70], cells:10},
      {z:2, k:'hall', r:[92,62,20,10], lab:[102,67]}, {z:3, k:'hall', r:[54,12,32,18], lab:[70,18]}, {z:4, k:'hall', r:[86,14,18,14], lab:[95,21]},
      {z:5, k:'hall', r:[24,26,20,14], lab:[34,33]}, {z:6, k:'unknown', r:[58,30,24,6], lab:[70,33]}, {z:7, k:'room', r:[30,46,16,10], lab:[38,51]} ],
    walls:[ {pts:[[50,10],[108,10],[108,32],[50,32],[50,10]]} ],
    marks:[ {t:'chair', at:[95,18], label:'a throne nobody else sits in'}, {t:'loot', at:[34,30], label:"Orlen's registers"}, ...[[18,10],[124,8],[130,40]].map(a=>({t:'grave', at:a, s:.8})) ],
    routes:[ {k:'road', pts:[[0,70],[60,66],[70,40],[70,32]]} ],
    text:[ {at:[124,4], s:'gibbets at the crossroads from the last Hunger', sz:10, soft:true, a:'end'}, {at:[70,96], s:'the river; rye on the old wine terraces', sz:10, soft:true} ],
    cap:'Terraced valleys climbing from slow rivers, the terraces brown with rye where vines once stood. The Queen’s Granary is the largest building after the palace, because whoever holds the grain rules.' }],
  key:[ {z:1, n:'The river town', d:'Cloth halls and granaries under guard.', c:'2, 3', dz:'II'}, {z:2, n:"The Queen's Granary", d:'', c:'1', dz:'III'}, {z:3, n:'The palace', d:'Queen Ysabeau.', c:'1, 4, 6', dz:'III'},
        {z:4, n:'The Orlen Court', h:true, d:'A wing given to Osbert’s household: Orlen’s banners, a throne nobody else sits in, a chancery issuing paper under his seal.', c:'3', dz:'III'}, {z:5, n:'The Priory of the Keeping in Exile', d:'Prior Lambert Strand. The register hall: every name the fen ever wrote down, filed in a foreign city.', c:'1', dz:'I'},
        {z:6, n:'The treasury vaults', d:'Under the palace, where the treasury ships’ cargo went. Nobody will say what remains.', c:'3', dz:'?'}, {z:7, n:'The guest-house', d:'Where a company may winter, and owe for it.', c:'1', dz:'I'} ]
});

P.push({ id:'sephar', region:'round', name:"Sephar's temples and the Garden of Hours", alias:'Qesh Marrah Unconquered Day Debt of Light the Guest ditch-monitor kindle oldest temple', unit:20,
  line:'River empire · the far south-east · held by the Throne and the temples · danger II, III on the canals at dawn',
  glance:'Two sheets: the Garden of Hours, and the oldest temple in section.',
  levels:[{ name:'Sheet 1 · The Garden of Hours', note:'1 square = 10 m', w:100, h:70, ground:'cinder', bar:5, gridStep:5,
    areas:[ {k:'garden', r:[10,10,80,50]}, ...[[18,16],[40,16],[62,16],[18,38],[62,38]].map(([x,y])=>({k:'yard', r:[x,y,18,14], noz:true})), {z:1, k:'room', r:[40,38,18,14], lab:[49,45]}, {k:'water', r:[0,62,100,8]} ],
    walls:[ {pts:[[10,10],[90,10],[90,60],[10,60],[10,10]]} ],
    doors:[ {at:[50,60], w:5, k:'gate'} ],
    marks:[ ...[[27,23],[49,23],[71,23],[27,45],[71,45]].map(a=>({t:'light', at:a, s:.8})), {t:'chair', at:[49,42], label:'the Guest'}, {t:'nest', at:[30,66]}, {t:'danger', at:[70,66], label:'ditch-monitors: move at dawn'} ],
    cap:'Every hour of the lessened day marked in stone and watered at the Throne’s expense. At dusk every dial’s shadow lengthens together.' },
  { name:'Sheet 2 · The oldest temple, in section', note:'1 square = 2 m', w:60, h:40, ground:'sky', bar:5, gridStep:2, north:null,
    areas:[ {k:'grass', p:[[0,20],[20,12],[40,12],[60,20],[60,40],[0,40]]}, {z:2, k:'hall', r:[22,4,16,8], lab:[30,8]}, {z:3, k:'room', r:[16,20,28,8], lab:[22,24]}, {k:'iron', r:[34,20,10,8]}, {z:4, k:'unknown', r:[44,22,14,4], lab:[51,24]} ],
    doors:[ {at:[44,24], o:'v', w:4, k:'sealed'} ],
    marks:[ {t:'light', at:[30,2], s:.8} ],
    text:[ {at:[30,32], s:'Sepharine brick meets grey fitted stone of another hand', sz:10, acc:true}, {at:[51,30], s:'walled up, a sun-disc in the mortar', sz:10, soft:true} ],
    cap:'Foundations set on older courses nobody can date. The plain reading: masons reuse what is there.' }],
  key:[ {z:1, n:'The Garden of Hours', h:true, d:'A walled garden of sundials and shadow-courts at the Throne’s seat. The Guest lives here as surety for the Debt of Light. Qesh and Marrah keep their rival registers of noon light elsewhere in the empire.', c:'', dz:'II'},
        {z:2, n:'The sanctuary', d:'On its mound, under a bronze sun-disc.', c:'3', dz:'I', lv:'sheet 2'}, {z:3, n:'The crypt', d:'Where the temple’s brick meets grey fitted stone.', c:'2, 4', dz:'II', lv:'sheet 2'}, {z:4, n:'The walled passage', d:'Walled by Sepharine masons with a sun-disc pressed into the mortar.', c:'none', dz:'?', lv:'sheet 2'} ]
});

P.push({ id:'halsing', region:'round', name:'Halsing and the White Deeps', alias:'Saltbacks Deeps Company Ines Corrant Edith Brode Low Lodge Chapel Gallery landlord’s share wall', unit:10,
  line:'Mine town and salt galleries · six hundred years deep under the Saltbacks · the Deeps Company · danger II to V',
  glance:'Two sheets: the town, and the galleries down to the wall across the seam.',
  levels:[{ name:'Sheet 1 · Halsing town', note:'1 square = 50 m', w:120, h:70, ground:'snow', bar:4, gridStep:5,
    areas:[ {k:'rock', p:[[0,0],[120,0],[120,14],[0,18]]}, {z:1, k:'room', r:[10,30,40,26], lab:[30,50], cells:5, rows:3}, {k:'hall', r:[56,30,20,12], n:'Company offices', noz:true, nsz:10}, {k:'room', r:[56,46,24,14], n:'bunkhouses', noz:true, nsz:10, cells:4}, {z:2, k:'yard', r:[84,22,30,18], lab:[99,31]} ],
    marks:[ {t:'winding', at:[90,26]}, {t:'winding', at:[100,26]}, {t:'winding', at:[110,26]}, {t:'furnace', at:[100,36], label:'the pumping house, steaming'}, {t:'grave', at:[20,26]} ],
    routes:[ {k:'road', pts:[[0,64],[60,62],[120,58]]} ],
    cap:'A town of stone and salt-block houses, chapels, bunkhouses and carting yards, with the Company’s new pumping house steaming beside the old pit-heads.' },
  { name:'Sheet 2 · The galleries, down to the wall', note:'1 square = 25 m', w:140, h:80, ground:'rock', bar:4, gridStep:5,
    areas:[ {z:3, k:'snow', r:[10,8,90,20], lab:[30,18], cells:4}, {k:'snow', r:[10,32,90,16], cells:4}, {k:'unknown', r:[100,8,16,20], n:"landlord's share", noz:true, nsz:10}, {k:'unknown', r:[100,32,16,16]},
      {z:4, k:'hall', r:[40,10,20,16], lab:[50,18]}, {z:5, k:'pit', r:[60,52,10,8], lab:[65,56]}, {k:'street', p:[[70,58],[120,62],[120,68],[70,64]]}, {z:6, k:'room', r:[30,52,16,10], lab:[38,57]}, {k:'iron', r:[120,58,3,12]} ],
    marks:[ {t:'furnace', at:[34,57]}, {t:'heart', at:[121.5,64], s:.8}, {t:'vent', at:[128,62]}, {t:'danger', at:[110,72]} ],
    stairs:[ {r:[4,10,6,40], d:'n'} ],
    zones:[ {z:7, at:[132,72], n:'the wall'} ],
    text:[ {at:[64,4], s:'white salt halls level below level', sz:10, it:true, soft:true}, {at:[96,76], s:'warm draught; lamps lean toward the crack; cold light gutters', sz:10, acc:true} ],
    cap:'Nothing lives here: no rats, bats or beetles, no goblins in the drains. The Company cites this as proof the deep is empty. The hewers say nothing came up at the Slagcrown either, until the wall was broken.' }],
  key:[ {z:1, n:'Halsing town', d:'The Company’s offices, the carters’ and bakers’ lanes, the chapels, the bunkhouses where the bonded hewers live.', c:'2', dz:'II'}, {z:2, n:'The Old Pit-heads', d:'Six hundred years of winding gear and stair-heads, and the Company’s pumping house.', c:'1, 3', dz:'II'},
        {z:3, n:'The White Galleries', d:'Salt halls large enough for a church, level below level; each level’s last gallery left uncut as the landlord’s share.', c:'2, 4, 5', dz:'III', lv:'sheet 2'}, {z:4, n:'The Chapel Gallery', d:'A hall carved entirely in salt, altar and saints, lit by a hundred lamps; the saints weep brine in the warm draught.', c:'3', dz:'I', lv:'sheet 2'},
        {z:5, n:'The Sump', d:'Where the salt floor was broken in S.27, and the ore workings below it.', c:'3, 6, 7', dz:'IV', lv:'sheet 2'}, {z:6, n:'The pumps', d:'The Company’s engines that keep the seam dry. Break them on a Dead Calm night and the ore drowns for years.', c:'5', dz:'IV', lv:'sheet 2'},
        {z:7, n:'The Wall', h:true, d:'Close-jointed stone across the seam. A warm draught. Fire-setting is planned for the thaw of S.32: eleven days, as at the Slagcrown.', c:'5', dz:'V', lv:'sheet 2'} ]
});
}
