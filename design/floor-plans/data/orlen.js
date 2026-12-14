{
const P = window.PLANS;

P.push({ id:'grange-hold', region:'orlen', name:'A grange-hold on the Downs', alias:'Downs wintermen stewards White Horse toll-post', unit:2,
  line:'Fortified farm (typical) · one of the walled grange-holds on the chalk downs between the fen and the coast · held by a steward and wintermen · danger II, III at the granary',
  glance:'One typical grange-hold, zone by zone, to be reused across the Downs with changes.',
  levels:[{ name:'Sheet 1 · A grange-hold', note:'1 square = 10 m', w:100, h:70, ground:'grass', bar:5, gridStep:5,
    areas:[ {z:2, k:'garden', r:[0,44,100,26], lab:[80,60], cells:8}, {z:4, k:'yard', r:[24,10,56,30], lab:[40,32]}, {k:'hall', r:[28,14,26,10], n:'tithe barn', noz:true, nsz:10}, {z:5, k:'room', r:[60,14,14,10], lab:[67,19]},
      {z:6, k:'room', r:[28,26,14,10], lab:[35,31]}, {z:7, k:'room', r:[60,28,16,8], lab:[68,32], cells:4} ],
    walls:[ {pts:[[24,10],[80,10],[80,40],[56,40]]}, {pts:[[48,40],[24,40],[24,10]]} ],
    doors:[ {at:[52,40], w:8, k:'gate'}, {at:[41,24], w:5, k:'gate'} ],
    marks:[ ...[[62,15],[66,15],[70,15],[62,23],[66,23],[70,23]].map(a=>({t:'col', at:a, s:.7})), {t:'chair', at:[35,29], label:"the march-lord's empty chair"}, {t:'tower', at:[78,12]} ],
    routes:[ {k:'road', pts:[[8,0],[8,70]]} ],
    zones:[ {z:1, at:[14,8], n:'toll-post'}, {z:3, at:[52,46]}, {z:8, at:[88,10], n:'watch tower'} ],
    text:[ {at:[8,66], s:'the Salt Trace', sz:10, soft:true, rot:-90}, {at:[67,8], s:'granary on staddle stones', sz:10, soft:true} ],
    cap:'From each watch tower the next grange-hold’s tower can be seen. On the highest down, a horse a quarter of a mile long is cut into the turf; every hold scours its own stretch each spring.' }],
  key:[ {z:1, n:'The toll-post', d:'On the Trace, with its chain.', c:'2', dz:'II'}, {z:2, n:'The outer field', d:'Sown in strips.', c:'3', dz:'II'}, {z:3, n:'The wall and its gate', d:'Wide enough for a wagon.', c:'2, 4', dz:'II'},
        {z:4, n:'The yard and the tithe barn', d:'Timber-framed, the size of a church; its great doors blessed by the Keeping.', c:'3, 5, 6, 7', dz:'II'}, {z:5, n:'The granary', h:true, d:'On staddle stones, under guard day and night.', c:'4', dz:'III'},
        {z:6, n:"The steward's house", d:'With the march-lord’s empty chair kept in the hall.', c:'4', dz:'I'}, {z:7, n:"The wintermen's barracks", d:'Hired guards paid in grain.', c:'4', dz:'III'}, {z:8, n:'The watch tower', d:'From which the next grange-hold’s tower can be seen.', c:'4', dz:'II'} ]
});

P.push({ id:'wexhaven', region:'orlen', name:'Wexhaven and the Burned Quay', alias:'Gytha Marrin Receipt-Wife customs vaults Wat Hebble Small Mercy Corvin Hale plate-reavers Hugh Ardern', unit:10,
  line:'Burned royal city · a deep-water inlet on the south coast · a few hundred in the customs vaults; the upper town quarried by reavers · danger III to V',
  glance:'Two sheets: the city round its inlet, and the customs vaults under the quay.',
  levels:[{ name:'Sheet 1 · The city and the inlet', note:'1 square = 100 m', w:160, h:110, ground:'grass', bar:5, gridStep:5,
    areas:[ {k:'water', p:[[60,110],[56,70],[66,44],[84,40],[96,60],[100,110]]}, {k:'water', r:[0,100,160,10]},
      {z:2, k:'ruin', p:[[10,8],[60,6],[64,30],[16,34]], lab:[36,20], cells:6, rows:3}, {k:'ruin', r:[100,10,46,24], cells:5, rows:3},
      {k:'ruin', p:[[16,36],[60,32],[56,64],[22,66]], cells:5, rows:3}, {z:4, k:'yard', r:[30,46,16,10], lab:[38,51]},
      {z:5, k:'iron', p:[[50,66],[58,62],[60,96],[52,98]], lab:[54,80]}, {z:6, k:'hall', r:[38,70,10,20], lab:[43,80]}, {z:7, k:'room', r:[40,92,10,6], lab:[45,95]},
      {z:8, k:'street', p:[[96,96],[100,98],[136,86],[134,82]], lab:[118,88]} ],
    marks:[ ...[[66,70],[72,60],[78,52],[70,82],[82,76],[88,64],[76,90],[86,92],[64,96]].map(a=>({t:'boat', at:a, s:.8})), {t:'tower', at:[136,84], label:'dead light-tower'}, {t:'chair', at:[56,64], label:"Gytha's chair"}, {t:'heart', at:[76,92], s:.8}, {t:'nest', at:[80,94]}, {t:'well', at:[38,51]} ],
    routes:[ {k:'road', pts:[[0,4],[40,6]]}, {k:'main', pts:[[2,6],[36,20],[38,40],[40,62],[46,70]], arrow:true}, {k:'short', pts:[[60,30],[58,62]]}, {k:'track', pts:[[60,80],[76,92]]} ],
    zones:[ {z:1, at:[6,12]}, {z:3, at:[64,40], n:'the Long Steps'}, {z:9, at:[78,58], n:'inlet of drowned hulls'} ],
    text:[ {at:[78,102], s:'the Constance, in the deep end', sz:10, acc:true}, {at:[150,8], s:'salt-pans east: who boils them is not said', sz:10, soft:true, a:'end'}, {at:[36,4], s:'the upper town: every chimney broken open for its stove', sz:10, soft:true, a:'start'} ],
    cap:'From the Trace you see the upper town first, then the black shelf of the quay, then the inlet: a forest of masts standing out of grey water at every angle.' },
  { name:'Sheet 2 · The customs vaults under the quay', note:'1 square = 4 m', w:80, h:40, ground:'rock', bar:5, gridStep:4,
    areas:[ ...[0,1,2,3,4].map(i=>({k:'hall', r:[6+i*14,8,12,22], noz:i!==2, z:i===2?6:undefined, lab:i===2?[40,26]:undefined})), {k:'street', r:[6,30,68,4]} ],
    marks:[ ...[12,26,40,54,68].map(x=>({t:'fire', at:[x,14], s:.7})), ...[10,16,24,30,52,58,66].map(x=>({t:'bed', at:[x,22]})), {t:'loot', at:[40,14], label:'eleven thousand receipts', lacc:true} ],
    stairs:[ {r:[36,34,8,6], d:'s'} ],
    cap:'Stone-roofed and unburned. A few hundred people live here, warm with a few saved stoves. Gytha Marrin keeps the receipts in the middle vault.' }],
  key:[ {z:1, n:'The Trace road in', d:'Past the last grange-hold’s toll-post.', c:'2', dz:'II'}, {z:2, n:'The upper town', d:'Houses gutted for their stoves; Corvin Hale’s crew camps wherever the current job is.', c:'1, 3', dz:'III'},
        {z:3, n:'The Long Steps', d:'The stair down through the burned lower city. A shortcut opens later through a fallen warehouse’s hoist-shaft.', c:'2, 4, 5', dz:'III'}, {z:4, n:'The harbour square', d:'Where the proclamation was read; its fountain dry and full of ash.', c:'3', dz:'II'},
        {z:5, n:'The Burned Quay', d:'Black warehouse ribs, fallen cranes, and Gytha Marrin’s chair set where she can see the inlet.', c:'3, 6, 7, 9', dz:'IV'}, {z:6, n:'The customs vaults', d:'Stone-roofed, unburned, below the quay: a few hundred people and the receipts.', c:'5', dz:'I', lv:'sheet 2'},
        {z:7, n:"Wat Hebble's slip", d:'Where the shipwright built the Small Mercy from wreck timber over nine years.', c:'5', dz:'II'}, {z:8, n:'The Breakwater', d:'A stone arm out to a dead light-tower whose glass catches the dusk.', c:'5', dz:'III'},
        {z:9, n:'The inlet of drowned hulls', h:true, d:'Crossed hull to hull at dead low water, with the Constance at its deep end.', c:'5, the Constance', dz:'V'} ]
});

P.push({ id:'constance', region:'orlen', name:'The Constance', alias:'galley stove hulk-conger royal ship', unit:1,
  line:'Drowned royal ship · burned at her mooring in S.3, lying on her side in the deep end of the inlet · held by a hulk-conger · danger V',
  levels:[{ name:'Sheet 1 · The hull, plan from above at dead low water', note:'1 square = 2 m', w:70, h:30, ground:'water', bar:5, gridStep:2, north:null,
    areas:[ {z:1, k:'deck', p:[[4,15],[14,6],[56,5],[66,12],[64,18],[56,24],[14,24]], lab:[30,9]}, {z:2, k:'ruin', r:[16,9,36,5], noz:false, lab:[44,11.5]}, {z:3, k:'room', r:[16,15,30,5], lab:[22,17.5]},
      {z:4, k:'room', r:[28,15,8,5], lab:[32,17.5]}, {z:5, k:'water', r:[16,20,36,3], lab:[24,21.5]}, {z:6, k:'room', r:[52,9,10,12], lab:[57,15]} ],
    marks:[ {t:'furnace', at:[32,17.5], s:1.2}, {t:'nest', at:[40,21.5]}, {t:'danger', at:[46,21.5]}, {t:'heart', at:[34,15], s:.6}, {t:'loot', at:[58,11]} ],
    text:[ {at:[35,28], s:'the tide comes back twice a day', sz:10, acc:true}, {at:[60,3], s:'carved stern lettering, legible at low tide', sz:10, soft:true} ],
    cap:'Lifting the galley stove is a two-person load with the tide as the clock. The conger holds the dark hold and strikes whatever enters it: bait it out with meat on a line, or wait for low tide.' }],
  key:[ {z:1, n:'The exposed side', d:'Walked like a sloping street at dead low water.', c:'2', dz:'IV'}, {z:2, n:'The upper deck', d:'Burned to the beams.', c:'1, 3', dz:'III'}, {z:3, n:'The gun deck', d:'Half flooded.', c:'2, 4', dz:'IV'},
        {z:4, n:'The galley', h:true, d:'The slag-iron stove on its iron bed, too heavy for one.', c:'3', dz:'IV'}, {z:5, n:'The hold', d:'Under water and dark, where the conger lies.', c:'3', dz:'V'}, {z:6, n:'The great cabin', d:'At the stern, windows staved in.', c:'2', dz:'III'} ]
});

P.push({ id:'wreckers-cove', region:'orlen', name:"A wreckers' cove on the Wrack Shore", alias:'Wrack Shore oil-bonds Skerry boat-masters hoar-bear signal fires', unit:2,
  line:'Cliff village (typical) · Orlen’s west coast facing the Skerries · a few dozen wreckers · danger III, IV in pack-ice winters',
  levels:[{ name:'Sheet 1 · A cove', note:'1 square = 10 m', w:80, h:60, ground:'water', bar:5, gridStep:5,
    areas:[ {k:'rock', p:[[0,0],[80,0],[80,20],[54,26],[48,40],[32,40],[26,26],[0,20]]}, {k:'cinder', p:[[26,26],[54,26],[50,44],[30,44]]},
      {z:3, k:'yard', r:[44,30,8,8], lab:[48,34]}, {z:4, k:'ruin', r:[30,28,12,8], lab:[36,32], cells:3, rows:2}, {z:5, k:'room', r:[34,40,10,4], lab:[39,42]}, {z:6, k:'unknown', r:[20,22,8,8], lab:[24,26]} ],
    marks:[ {t:'tower', at:[64,8], label:'fire-cradle'}, {t:'fire', at:[64,8]}, {t:'lift', at:[50,26]}, {t:'boat', at:[40,50]}, {t:'boat', at:[30,52]}, {t:'danger', at:[14,30]} ],
    routes:[ {k:'track', pts:[[70,0],[60,14],[52,20],[46,26]]} ],
    zones:[ {z:1, at:[70,20], n:'cliff path'}, {z:2, at:[72,12]} ],
    cap:'Cliffs two hundred feet high, a cove where a boat can land on one tide in three. Skerry boat-masters sit in the bond shed with their ledgers, buying seven years at the try-pots for passage and keep.' }],
  key:[ {z:1, n:'The cliff path', d:'Down, with a rope for the bad stretch.', c:'2, 4', dz:'IV'}, {z:2, n:'The headland fire-cradle', d:'An iron basket on a stone tower; the oldest are slag-iron.', c:'1', dz:'II'},
        {z:3, n:'The wreck yard', d:'Timber and salvage sorted into what burns and what sells.', c:'4', dz:'II'}, {z:4, n:'The huts', d:'Roofed with hull planking; wind-knots hang in every one.', c:'1, 3, 5', dz:'II'},
        {z:5, n:'The bond shed', h:true, d:'On the beach, where the Skerry boat-masters sit with their ledgers.', c:'4', dz:'III'}, {z:6, n:'The sea caves', d:'Behind the cove, where the village keeps what it does not show.', c:'4', dz:'III'} ]
});

P.push({ id:'long-marrow', region:'orlen', name:'The Long Marrow and the Warm Valley', alias:'Kettle prospectors', unit:500,
  line:'Mountain range · the highlands running east from the Citadels to the Weald’s edge · danger IV',
  levels:[{ name:'Sheet 1 · The range, west to east', note:'1 square = 2.5 km', w:160, h:60, ground:'snow', bar:4, gridStep:8,
    areas:[ ...[[20,30],[44,26],[70,34],[96,28],[124,32],[148,26]].map(([x,y])=>({k:'rock', e:[x,y,14,8], noz:true})), {z:1, k:'garden', e:[84,46,8,4], lab:[84,46]} ],
    marks:[ {t:'vent', at:[18,20]}, {t:'vent', at:[30,24]}, {t:'pool', at:[84,46]}, ...[[40,40],[60,44],[110,44]].map(a=>({t:'stone', at:a, s:.7})) ],
    routes:[ {k:'road', pts:[[0,50],[50,48],[100,44],[160,46]]} ],
    text:[ {at:[10,10], s:'the Citadels', sz:11, b:true, cond:true}, {at:[150,10], s:'the Weald', sz:11, b:true, cond:true}, {at:[84,54], s:'the Warm Valley: snow never lies; the Kettle', sz:10, acc:true}, {at:[100,52], s:'the Marrow Passes road', sz:10, soft:true} ],
    cap:'Vents smoke on the western slopes nearest the Citadels, fewer going east. The Weald believes the range is burning inside; one warm valley is all the evidence there is.' }],
  key:[ {z:1, n:'The Warm Valley', h:true, d:'One high valley where snow never lies and a hot spring steams in a stone basin that may be cut or may be natural. Prospectors called it the Kettle.', c:'', dz:'III'} ]
});

P.push({ id:'marrow-passes', region:'orlen', name:'The Marrow Passes', alias:'Lower Gate Saddle Wall Weald Steps orks', unit:10,
  line:'Mountain road and its walls · the old carting road east to the Weald · ork-held since about S.6 · danger IV, V at the walls',
  levels:[{ name:'Sheet 1 · The pass road, west to east', note:'1 square = 100 m', w:160, h:70, ground:'snow', bar:5, gridStep:5,
    areas:[ {k:'rock', p:[[0,0],[160,0],[160,22],[0,26]]}, {k:'rock', p:[[0,52],[160,48],[160,70],[0,70]]}, {z:1, k:'room', r:[16,30,10,16], lab:[21,38]}, {z:3, k:'room', r:[96,28,10,18], lab:[101,37]} ],
    walls:[ {pts:[[26,26],[26,52]], w:6}, {pts:[[106,24],[106,50]], w:6} ],
    doors:[ {at:[26,38], o:'v', w:4, k:'sealed'}, {at:[106,37], o:'v', w:4, k:'sealed'} ],
    marks:[ {t:'nest', at:[21,34]}, {t:'nest', at:[101,32]}, {t:'danger', at:[101,46]}, ...[[44,40],[58,34],[70,42]].map(a=>({t:'cart', at:a})), ...[[86,20],[96,14],[110,16],[120,20]].map(a=>({t:'stone', at:a, s:.7})) ],
    routes:[ {k:'road', pts:[[0,38],[40,44],[60,32],[80,42],[106,37],[130,38],[160,40]]}, {k:'secret', pts:[[84,24],[96,14],[116,16],[124,30]]} ],
    zones:[ {z:2, at:[60,46], n:'the Climb'}, {z:4, at:[140,46], n:'the Weald Steps'} ],
    text:[ {at:[100,8], s:"old prospectors' trail round the wall, by the cairns", sz:10, acc:true} ],
    cap:'The packs hold the parapet in silence. No cart has crossed since about S.6. Why none of them went on east into the Weald is not known.' }],
  key:[ {z:1, n:'The Lower Gate', d:'A Crown toll-house and wall across the valley mouth, now a pack’s den.', c:'2', dz:'V'}, {z:2, n:'The Climb', d:'Switchbacks under cliffs, fallen carts still in the ditches.', c:'1, 3', dz:'IV'},
        {z:3, n:'The Saddle Wall', h:true, d:'A second wall at the pass’s height. A secret: the prospectors’ trail round it, found by the cairns.', c:'2, 4', dz:'V'}, {z:4, n:'The Weald Steps', d:'The long descent east into forest.', c:'3, the Weald', dz:'III'} ]
});
}
