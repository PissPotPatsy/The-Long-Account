{
const P = window.PLANS;

// ================= THE LOW GALLERIES =================
P.push({ id:'low-galleries', region:'deep', name:'The Low Galleries', unit:5,
  line:"Deep place and city · the hewers' old galleries under the hills between Greystair and the Slagcrown, several miles on three levels · held by the listeners, about two hundred · danger I among the listeners, IV in the troll drift",
  glance:'Two sheets: the listeners’ city on its upper and middle levels, then the long drift on the lowest level, where the Dead Calm lies and the troll pair lives, ending at the Slagcrown’s lower gate.',
  levels:[{
    name:'Sheet 1 · The city: upper and middle levels', note:'1 square = 50 m', w:200, h:120, ground:'rock', bar:10, gridStep:10,
    areas:[
      {k:'street', r:[4,54,30,8]},
      {z:1, k:'room', r:[4,50,12,16], lab:[10,58]},
      {z:2, k:'room', r:[34,46,14,14], lab:[41,53]},
      {k:'street', r:[48,50,140,8]},
      {z:3, k:'hall', r:[52,22,46,28], lab:[75,44], cells:6, rows:2},
      {z:4, k:'hall', r:[104,20,44,30], lab:[126,32]},
      {z:5, k:'hall', r:[152,24,28,22], lab:[166,35]},
      {z:6, k:'garden', r:[52,64,50,26], lab:[77,77]},
      {z:7, k:'hall', r:[108,64,24,22], lab:[120,75]},
      {z:8, k:'street', r:[140,62,14,30], lab:[147,77]},
      {z:9, k:'water', r:[160,64,26,22], lab:[173,75]},
      {k:'street', r:[146,92,8,24]}
    ],
    walls:[ [[4,50],[16,50],[16,54],[34,54],[34,46],[48,46],[48,50],[188,50]], [[188,58],[154,58]], [[146,58],[48,58],[48,60],[34,60],[34,62],[16,62],[16,66],[4,66],[4,50]] ],
    doors:[ {at:[16,58], o:'v', w:6, k:'secret'}, {at:[34,58], o:'v', w:3}, {at:[48,54], o:'v', w:5},
            ...[58,66,74,82,90].map(x=>({at:[x,50], w:3})), {at:[126,50], w:6, k:'open'}, {at:[166,50], w:4}, {at:[77,58], w:6, k:'open'}, {at:[120,58], w:4}, {at:[173,58], w:4} ],
    marks:[ {t:'pillar', at:[147,76], s:1.6, label:'uncut pillar', ly:5}, {t:'stone', at:[120,72]}, ...[112,120,128,136,144].map(x=>({t:'table', r:[x-3,26,6,20]})),
      {t:'board', at:[158,28]}, {t:'board', at:[166,28]}, {t:'board', at:[174,28]}, {t:'board', at:[158,42]}, {t:'board', at:[174,42]},
      ...[[58,70],[66,70],[74,70],[82,70],[90,70],[58,82],[66,82],[74,82],[82,82],[90,82]].map(a=>({t:'tree', at:a, s:.6})),
      {t:'light', at:[126,26], s:.6}, {t:'light', at:[24,58], s:.4}, {t:'light', at:[100,54], s:.4}, {t:'light', at:[180,54], s:.4},
      {t:'bed', at:[58,26]}, {t:'bed', at:[66,26]}, {t:'bed', at:[74,26]}, {t:'bed', at:[82,26]}, {t:'bed', at:[90,26]} ],
    stairs:[ {r:[146,96,8,20], d:'n', label:'down to the long drift (sheet 2)'} ],
    routes:[ {k:'listen', pts:[[2,58],[44,56],[140,54],[150,60],[150,114]], arrow:true}, {k:'track', pts:[[2,58],[0,58]]} ],
    text:[ {at:[3,47], s:'three leather curtains', sz:11, soft:true, a:'start'}, {at:[3,72], a:'start', s:'from Greystair’s breathing hollow', sz:11, soft:true},
           {at:[126,16], s:'the widest Holding in the galleries', sz:11, it:true}, {at:[77,94], s:'white cress, blind roots, grey vine', sz:11, it:true, soft:true},
           {at:[100,4], s:'no flame anywhere: blue cold light on the lintels', sz:12, it:true, soft:true} ],
    cap:'Every doorway is hung with leather. The only light is the cold light on the lintels, woken by a whisper. The main gallery is the listeners’ street; the Swearing Stone stands in the middle of the gallery that leads down.'
  },{
    name:'Sheet 2 · The lowest level: the long drift to the Slagcrown', note:'1 square = 50 m', w:200, h:60, ground:'rock', bar:10, gridStep:10,
    areas:[ {k:'street', r:[6,24,20,10]}, {z:10, k:'street', p:[[26,26],[180,24],[180,32],[26,34]], lab:[100,40]}, {k:'void', r:[60,16,36,8]}, {k:'void', r:[110,34,40,10]}, {z:11, k:'room', r:[180,20,14,16], lab:[187,28]} ],
    walls:[ [[6,24],[26,24],[26,26],[180,24]], [[180,32],[26,34],[26,34],[6,34],[6,24]] ],
    doors:[ {at:[180,28], o:'v', w:6, k:'door'} ],
    stairs:[ {r:[6,25,8,8], d:'w'} ],
    marks:[ {t:'danger', at:[78,20]}, {t:'danger', at:[130,40]}, {t:'nest', at:[78,20], s:1.4}, {t:'nest', at:[130,39], s:1.4}, {t:'heart', at:[104,29]} ],
    routes:[ {k:'listen', pts:[[14,29],[178,28]], arrow:true}, {k:'beast', pts:[[78,24],[90,29],[118,30],[130,34]]} ],
    text:[ {at:[104,8], s:'Dead Calm: everything carries half again as far, and the calm does not lift', sz:12, acc:true}, {at:[78,13], s:'troll lie', sz:11, soft:true}, {at:[130,50], s:'troll lie', sz:11, soft:true},
           {at:[16,46], s:'up to the city (sheet 1)', sz:11, soft:true}, {at:[187,44], s:'into the Slagcrown (its sheet 2, zone 11)', sz:11, soft:true} ],
    cap:'The held heart of the galleries is a crossing, not a room. Walk with a shield raised and it makes no sound. A thrown stone draws one troll away. A dropped lamp-cloth costs a life.'
  }],
  key:[
    {z:1, n:'The Greystair mouth', d:"A hewers' adit near Greystair's breathing hollow, its entrance hung with three leather curtains one behind another.", c:'2', dz:'II'},
    {z:2, n:'The Listening Post', d:'A small chamber where a listener always sits with a hand on the stone, feeling for footsteps. Visitors wait here to be met.', c:'1, the main gallery', dz:'I'},
    {z:3, n:'The Hanging Doors', d:'A gallery of leather-hung doorways into the family rooms.', c:'main gallery', dz:'I'},
    {z:4, n:'The Hall of Forty', d:'The common hall under the widest Holding in the galleries, where the listeners eat and meet in silence.', c:'main gallery', dz:'I'},
    {z:5, n:'The Cant Hall', d:"Where children learn the hand-cant before they learn to speak. The cant's thousand signs are cut into the walls as pictures of hands.", c:'main gallery', dz:'I'},
    {z:6, n:'The Lamp Gardens', d:"Pale plants under cold light: white cress, blind roots, a grey vine with small sweet berries. The listeners' food.", c:'main gallery', dz:'I'},
    {z:7, n:"The Penitents' Chapel", d:'A chapel with no bell; its altar is a block of uncut stone. The dead are named here in hand-cant.', c:'main gallery', dz:'I'},
    {z:8, n:'The Swearing Stone', d:'A pillar left uncut in the middle of the gallery that leads down. Outsiders swear the terms here: keep the Quiet on the road home, and wrap any bell you keep.', c:'main gallery, the stair down', dz:'I'},
    {z:9, n:'The cisterns', d:'Still black water fed by seep. The only sound in the galleries is the drip.', c:'main gallery', dz:'I'},
    {z:10, n:'The long drift', h:true, d:'The deepest stretch, where a Dead Calm lies and does not lift. The troll pair lives here, blind, hearing at more than half again the usual distance.', c:'8, 11', dz:'IV', lv:'sheet 2'},
    {z:11, n:"The Slagcrown's lower gate", d:'A small door into the Citadel at the far end, avoiding the open courts.', c:'10, the Slagcrown', dz:'II', lv:'sheet 2'}
  ],
  design:[ 'Proposed: the Greystair mouth’s curtains are drawn as a secret way because from outside they look like a dead adit. The first-time player is met at the Listening Post and guided; breaking the Quiet anywhere on these sheets ends the guiding.',
           'The three levels the atlas names are the city level, the gardens and chapel level a few metres below it (shown together on sheet 1), and the long drift (sheet 2).' ]
});

// ================= THE HEWERS' ROAD =================
P.push({ id:'hewers-road', region:'deep', name:"The Hewers' Road", unit:250,
  line:'Deep place · a road under the scarp about sixty miles long joining the five Citadels · listeners in the middle, orks at the Dunmarrow end, nobody at the Kell Tor end · danger III to V',
  glance:'Two sheets: the whole road as a strip map, west to east, and the Hall of the Lodges, its great hall, drawn to scale.',
  levels:[{
    name:'Sheet 1 · The whole road, west to east (schematic strip)', note:'1 square = 5 km', w:200, h:70, ground:'rock', bar:20, gridStep:10, north:null,
    areas:[ {k:'street', p:[[8,38],[60,34],[100,36],[140,34],[192,38],[192,42],[140,38],[100,40],[60,38],[8,42]]},
      {z:1, k:'room', r:[4,34,10,10], lab:[9,39]}, {z:3, k:'hall', r:[30,30,10,10], lab:[35,35]}, {z:5, k:'hall', r:[66,30,22,12], lab:[77,36]},
      {z:6, k:'room', r:[96,32,8,8], lab:[100,36]}, {z:7, k:'hall', r:[112,28,16,14], lab:[120,35]}, {z:9, k:'water', r:[150,34,22,6], lab:[161,30]}, {z:10, k:'unknown', r:[178,32,12,12], lab:[184,38]} ],
    routes:[ {k:'track', pts:[[50,36],[50,14]]}, {k:'track', pts:[[100,36],[100,58]]}, {k:'track', pts:[[136,37],[136,14]]}, {k:'track', pts:[[100,8],[100,32]]} ],
    stairs:[ {r:[14,36,14,6], d:'w'} ],
    marks:[ {t:'tower', at:[9,10], label:"Hob's Height"}, {t:'tower', at:[50,10], label:'Greystair'}, {t:'tower', at:[100,4], label:'Slagcrown'}, {t:'tower', at:[136,10], label:'Dunmarrow'}, {t:'tower', at:[184,10], label:'Kell Tor'},
      {t:'vent', at:[50,20]}, {t:'nest', at:[136,24]}, {t:'danger', at:[161,44]}, {t:'danger', at:[136,28]}, {t:'heart', at:[120,48], s:.8} ],
    zones:[ {z:2, at:[21,48]}, {z:4, at:[50,26]}, {z:8, at:[136,48]} ],
    text:[ {at:[100,66], s:'down to the Eleventh Gallery', sz:11, soft:true}, {at:[100,58], s:'', sz:11}, {at:[161,52], s:'flooded to the roof for a mile', sz:11, acc:true}, {at:[100,24], s:'shaft', sz:10, soft:true},
           {at:[61,48], s:'listeners’ reaches', sz:11, it:true, soft:true}, {at:[150,24], s:'ork ground', sz:11, it:true, acc:true} ],
    cap:'About sixty miles, rising and falling gently, wide enough for two carts, with a water channel along one side. Every lintel carries a mark; wake one and the marks ahead answer down the road like a line of stars.'
  },{
    name:'Sheet 2 · The Hall of the Lodges', note:'1 square = 20 m', w:160, h:90, ground:'rock', bar:5, gridStep:10,
    areas:[ {k:'street', r:[0,40,30,10]}, {k:'street', r:[130,40,30,10]}, {z:7, k:'hall', e:[80,45,52,38], lab:[80,62]}, {k:'water', r:[0,49,160,1.5]} ],
    marks:[ ...window.ring(80,45,30,10,0).map(a=>({t:'col', at:a, s:1.6})), {t:'stone', at:[80,45], s:1.6}, {t:'heart', at:[80,32]},
      ...window.ring(80,45,49,24,0.1).map(a=>({t:'board', at:a, s:.7})), {t:'light', at:[30,45], s:.6}, {t:'light', at:[130,45], s:.6} ],
    doors:[ {at:[28,45], o:'v', w:8, k:'open'}, {at:[132,45], o:'v', w:8, k:'open'} ],
    routes:[ {k:'main', pts:[[0,45],[160,45]], arrow:true} ],
    text:[ {at:[80,6], s:'roof lost in the dark: the largest Holding ever cut', sz:12, it:true}, {at:[80,88], s:'two hundred years of the names of the dead, all round the walls', sz:11, soft:true},
           {at:[12,36], s:'west: the Slagcrown', sz:11, soft:true}, {at:[148,36], s:'east: Dunmarrow', sz:11, soft:true} ],
    cap:'The five Lodges met here once a year to elect their spokesmen and hear the year’s dead read out. The ring of slag-iron columns is proposed; the atlas gives only the span and the names.'
  }],
  key:[
    {z:1, n:"The Hob's Height station", d:"Under the Bell-Spire's foot, beside the walled galleries.", c:'2', dz:'III'},
    {z:2, n:'The Long Descent', d:'A stair road down three hundred steps, each worn to a hollow.', c:'1, 3', dz:'III'},
    {z:3, n:'The Lamp Hall', d:"Where the road's travellers drew their lamps: a hall of a thousand niches.", c:'2, 4', dz:'III'},
    {z:4, n:'The Greystair branch', d:"Climbing to Greystair's breathing hollow, which is the road breathing.", c:'3, 5, Greystair', dz:'III'},
    {z:5, n:'The Low Galleries', d:"The listeners' city, where the road widens into the old hewers' halls.", c:'4, 6', dz:'I to IV'},
    {z:6, n:'The Slagcrown station', d:'At the drift-head under the main shaft, with a side road down toward the Eleventh Gallery.', c:'5, 7, the Slagcrown', dz:'III'},
    {z:7, n:'The Hall of the Lodges', h:true, d:'The road’s great hall, midway. The largest Holding ever cut, its roof lost in the dark. On its walls, every hewer who died in the five Citadels for two hundred years.', c:'6, 8', dz:'IV (trolls in the dry halls)'},
    {z:8, n:'The Dunmarrow branch', d:'Climbing to the deep forges under Dunmarrow. Ork ground: the packs come down in winter for the warmth.', c:'7, 9, Dunmarrow', dz:'IV'},
    {z:9, n:'The Drowned Mile', d:'East of Dunmarrow the road dips under the tarn country and floods to the roof for a mile. Nobody has passed.', c:'8, 10', dz:'V'},
    {z:10, n:'The Kell Tor station', d:'Beyond the Drowned Mile, under the sealed Citadel. Nobody has reached it since S.1.', c:'9', dz:'unknown'}
  ],
  design:[ 'Sheet 1 is not to scale across its width: the stations are spaced by order, not distance. The road is the north’s fast-travel spine for anyone who knows it.' ]
});

// ================= THE ELEVENTH GALLERY AND THE BLACK SEAM DRIFT =================
P.push({ id:'black-seam', region:'deep', name:'The Eleventh Gallery and the Black Seam drift', unit:5,
  line:"Deep place · the Slagcrown's lowest level and the drift that follows the Black Seam down and east to the breach · held by nobody · danger V",
  glance:'One plan and one section. The plan follows the drift from the Slagcrown station to the breach; the section shows it falling, and the roof changing from timber, to hewn stone, to nothing anyone cut.',
  levels:[{
    name:'Sheet 1 · In plan, west to east', note:'1 square = 50 m', w:200, h:80, ground:'rock', bar:10, gridStep:10,
    areas:[ {z:1, k:'room', r:[4,30,16,14], lab:[12,37]}, {k:'street', r:[20,34,12,6]},
      {z:2, k:'hall', r:[32,28,22,18], lab:[43,40]},
      {k:'street', p:[[54,34],[150,38],[150,44],[54,40]]},
      {z:3, k:'street', r:[76,14,6,22], lab:[79,20]},
      {z:4, k:'hall', r:[86,44,30,22], lab:[101,56]},
      {z:5, k:'street', p:[[116,40],[150,42],[150,46],[116,44]], noz:true},
      {z:6, k:'room', r:[150,34,22,18], lab:[161,47]},
      {k:'iron', r:[171,30,3,26]},
      {k:'unknown', r:[174,30,24,26]} ],
    walls:[ [[4,30],[20,30],[20,34],[32,34],[32,28],[54,28],[54,34]], [[54,40],[54,46],[32,46],[32,40],[20,40],[20,44],[4,44],[4,30]] ],
    doors:[ {at:[79,26], w:5, k:'sealed'}, {at:[100,44], w:5, k:'open'}, {at:[172.5,41], o:'v', w:6, k:'breach'} ],
    marks:[ {t:'lift', at:[12,34]}, {t:'table', r:[60,33,1.5,9]}, {t:'heart', at:[61,30], s:.7}, {t:'rubble', at:[79,24]},
      {t:'furnace', at:[92,50], s:.8}, {t:'furnace', at:[100,50], s:.8}, {t:'furnace', at:[108,50], s:.8}, {t:'cart', at:[96,61]}, {t:'grate', at:[110,61]},
      ...[[154,38],[158,46],[164,38],[167,47]].map(a=>({t:'rubble', at:a, s:.8})), {t:'vent', at:[186,36]}, {t:'danger', at:[166,26]} ],
    stairs:[ {r:[176,38,10,8], d:'w'} ],
    routes:[ {k:'main', pts:[[12,37],[43,37],[100,38],[150,42],[170,42]], arrow:true}, {k:'track', pts:[[150,42],[134,44],[116,42]]} ],
    zones:[ {z:7, at:[172.5,26]}, {z:8, at:[186,50]} ],
    text:[ {at:[12,26], s:"Hewers' Road station", sz:11, soft:true}, {at:[61,24], s:'the Weight Gate', sz:11, acc:true}, {at:[79,10], s:'side passage walled from below', sz:11, soft:true},
           {at:[186,62], s:'the atlas stops here', sz:12, acc:true, b:true}, {at:[101,70], s:'last shift’s tools; pumps seized', sz:11, soft:true}, {at:[132,32], s:'the Black Seam, richer every pace', sz:11, it:true, soft:true} ],
    cap:'Low black galleries, hot and wet, the walls greasy with ore that holds heat for hours. Warm air comes out of the dark, stops, and comes again; the lamp flames lean toward the breach.'
  },{
    name:'Sheet 2 · In section: the fall of the drift', note:'1 square = 50 m along, heights exaggerated', w:200, h:70, ground:'sky', bar:10, gridStep:10, north:null,
    areas:[ {k:'rock', p:[[0,0],[200,0],[200,70],[0,70]]}, {k:'street', p:[[10,14],[60,16],[110,28],[150,40],[172,48],[172,54],[150,46],[110,34],[60,22],[10,20]]}, {k:'unknown', p:[[172,44],[198,52],[198,66],[172,58]]} ],
    marks:[ ...[20,30,40,50].map(x=>({t:'table', r:[x,13.5,1.4,1.6]})), ...[70,80,90,100].map(x=>({t:'pillar', at:[x,17+ (x-60)*0.24], s:.7})) ],
    text:[ {at:[35,8], s:'roof on timber', sz:11, soft:true}, {at:[90,14], s:'roof on hewn stone', sz:11, soft:true}, {at:[150,30], s:'roof on nothing anyone cut', sz:11, acc:true},
           {at:[10,28], s:'Weight Gate level', sz:11, soft:true, a:'start'}, {at:[186,48], s:'steps the wrong height', sz:11, acc:true} ],
    cap:'Six went through on the fourteenth day with lamps and line, Ebba Cray among them. Four came back: Marget Sayle was one. They described stairs going down and galleries wider than any the Slagcrown had cut, and would not describe anything else.'
  }],
  key:[
    {z:1, n:'The Slagcrown station', d:"On the Hewers' Road, with the side road down.", c:'2', dz:'III'},
    {z:2, n:'The drift-head and the Weight Gate', h:true, d:'The gate half built across the drift, tools on the scaffold, three accounts of its purpose: against the heat, against the Tenant, against what comes up the drift. Drawn in detail on the Slagcrown’s sheet 3.', c:'1, 3, 4', dz:'V'},
    {z:3, n:'The side passage walled from below', d:'Rough stone piled across a side passage from the far side: claw-scored rubble, no mortar.', c:'none', dz:'-'},
    {z:4, n:'The Eleventh Gallery', d:"The lowest level the Slagcrown cut: the last shift's tools, the pump house with its rag-and-chain pumps seized, the fire-setting hearths black with soot.", c:'2, 5', dz:'V'},
    {z:5, n:'The Black Seam drift', d:'Following the seam down and east, richer with every pace.', c:'4, 6', dz:'V'},
    {z:6, n:'The fire-setting chamber', d:'Where the crews heated the wall for eleven days and cracked it with water. The floor is ankle-deep in burned wood and split stone.', c:'5, 7', dz:'V'},
    {z:7, n:'The breach', d:'The fallen section of the wall, and the fitted stone on either side: blocks so close a knife will not go between them, the ore running up to and under it.', c:'6, 8', dz:'V'},
    {z:8, n:'The steps', d:'Beyond the first crack, worn in the middle as steps wear, the wrong height for a human stride. Some say too shallow, some too tall. The atlas stops here.', c:'beyond: never drawn', dz:'-'}
  ],
  design:[ 'Nothing beyond the breach is drawn, by rule. The level ends on a sightline, not a room: the steps going down into the dark, and the lamps leaning toward them.' ]
});

// ================= THE EDGE OF THE VAULTS =================
P.push({ id:'vault-edge', region:'deep', name:'The edge of the Vaults and the walled galleries', unit:1,
  line:"The atlas's boundary · the breach face at the bottom of the Black Seam, and the walled galleries at Hob's Height and Kell Tor · lore",
  glance:'Two elevations for builders: the breach as a wall face, and a typical walled gallery. Neither shows what is behind it, and neither ever will without a ruling.',
  levels:[{
    name:'Sheet 1 · The breach, looking east', note:'elevation · 1 square = 1 m', w:40, h:18, ground:'sky', bar:2, gridStep:2, north:null,
    areas:[ {k:'rock', r:[0,0,40,18]}, ...[0,1,2,3,4,5].flatMap(row=>[0,1,2,3,4,5,6,7].map(col=>({k:'hall', r:[4+col*4+(row%2)*2, 2+row*2.4, 3.9, 2.3], noz:true}))).filter(a=>!(a.r[0]>15&&a.r[0]<25&&a.r[1]>5)),
      {k:'void', p:[[16,7],[24,6],[26,16],[14,16]]}, {k:'iron', p:[[0,15],[40,13.5],[40,16],[0,17]]} ],
    marks:[ {t:'rubble', at:[18,15.5], s:1.4}, {t:'vent', at:[20,10]} ],
    text:[ {at:[20,4.6], s:'fitted stone: a knife will not go between the blocks', sz:12}, {at:[20,17.7], s:'the Black Seam running up to and under the wall', sz:11, soft:true}, {at:[20,12], s:'the breach', sz:13, acc:true, b:true} ],
    cap:'The six crafts’ marks will not take on this stone; the hewers tried. The carving is worn almost smooth and nobody can draw it the same way twice.'
  },{
    name:'Sheet 2 · A walled gallery, Hob’s Height or Kell Tor', note:'elevation · 1 square = 1 m', w:24, h:12, ground:'sky', bar:2, gridStep:2, north:null,
    areas:[ {k:'rock', r:[0,0,24,12]}, {k:'room', p:[[6,11],[6,4],[12,1.5],[18,4],[18,11]]}, ...[0,1,2,3].flatMap(r=>[0,1,2].map(c=>({k:'ruin', r:[6.4+c*3.8,4.4+r*1.6,3.6,1.5], noz:true}))) ],
    marks:[ {t:'heart', at:[12,3.6], s:.6} ],
    text:[ {at:[12,2.8], s:'a hand held flat, palm out', sz:11, acc:true}, {at:[12,11.7], s:'hewers’ work, mortared, long before the Breaking', sz:11, soft:true} ],
    cap:'Older hewers said their grandparents said the deepest levels belonged to someone. Kell Tor kept the records of every walled gallery, and then shut its gate.'
  }],
  key:[
    {z:'-', n:'The Deep-Seam Vaults', d:'Everything beyond the breach. The stonework there was not made by people, and who made it is never said. No layout, no inhabitants, no explanation.', c:'none', dz:'-'},
    {z:'-', n:'The walled galleries', d:"At Hob's Height and Kell Tor, walled long before the Breaking and never reopened, each wall cut with the mark of a hand held flat, palm out.", c:'none', dz:'-'}
  ]
});
}
