{
const P = window.PLANS;
const G = (x,z)=>[x+26, z+26]; // Act I game coordinates (metres, -z north) to sheet units

// ================= THE WAYFARER'S WATCHHOUSE =================
P.push({ id:'watchhouse', region:'blackfen', name:"The Wayfarer's Watchhouse and its ground", alias:'Outside Fire Naming Stone Drowned Graves Spore Hollow Withy Bottom Long Stable Causeway Delph East Choke Point Roofed Gallery', unit:1,
  line:"Small complex · a Crown waystation on the first firm ground at the Causeway's west end, about forty souls · the house holds the inside, the wild holds the ground · danger II to IV",
  glance:"Two sheets. The ground is drawn on the old game's own coordinates (metres, north up), so every site sits where Act I put it. The house is drawn at 4 squares to the metre, with the 1.35 m door that has kept the ogre out.",
  levels:[{
    name:'Sheet 1 · The ground, on the Act I map', note:'1 square = 2 m · the 52 m yard is a compressed slice of country', w:52, h:52, ground:'reed', bar:10, gridStep:2,
    areas:[
      {k:'ground', p:[[12,16],[40,14],[44,30],[38,42],[22,44],[10,36]]},
      {k:'street', p:[[22,20],[38,18],[40,32],[24,34]]},
      {k:'room', r:[27,19,8,8], n:'the house', noz:true, nsz:11},
      {z:2, k:'ground', c:[G(-6.5,4.8)[0], G(-6.5,4.8)[1], 3]},
      {z:4, k:'street', c:[...G(6,12.5), 1.5], lab:G(6,10.5)},
      {z:8, k:'water', r:[41.5,43.5,5.5,3.5], lab:[44,45]},
      {z:9, k:'spore', e:[...G(-20,-2.5), 6, 4.5], lab:G(-19,-1.5)},
      {k:'water', c:[...G(-18.5,-3.5), 1.4]},
      {z:10, k:'yard', r:[8,9,10,11], lab:[13,18], cells:2, rows:5},
      {z:11, k:'water', p:[[37,7],[46,6],[47,15],[38,16]], lab:[42,11]},
      {z:12, k:'ruin', r:[22,30,4,3], lab:[24,31.5], noz:false},
      {z:13, k:'yard', p:[[35,31.5],[41.5,31],[41.5,38.4],[35,38.4]], lab:[38,35]},
      {k:'street', p:[[41.5,33],[52,32],[52,36],[41.5,37]]},
      {k:'water', r:[22,33.5,16,1]}
    ],
    walls:[ {pts:[[27,19],[35,19],[35,27],[27,27],[27,19]], w:4} , {pts:[[18,24],[18,38]], w:1.5, dash:'4 3'}, {pts:[[35.5,31.2],[41.5,31],[41.5,38.6]], w:3.5} ],
    doors:[ {at:[27,23.5], o:'v', w:1.35, k:'door'}, {at:[41.5,32.2], o:'v', w:0.9, k:'open'} ],
    marks:[ {t:'fire', at:G(-6.5,4.8)}, {t:'loot', at:G(-7.9,7.0), label:'doorstep box'}, {t:'loot', at:G(-4.2,2.2)}, {t:'stone', at:G(6,12.5)},
      ...[[42.5,44.5],[44.5,44.5],[46,46]].map(a=>({t:'grave', at:a})), {t:'cart', at:G(-22.5,-1.5), label:'Spore-Choked Cart'}, 
      {t:'bones', at:G(-15,-13), label:'Gnawed Bone Heap'}, {t:'nest', at:G(15.5,-14.5)}, {t:'loot', at:G(13.2,12.4), label:'plunder pile'},
      {t:'board', at:[24.5,21.5], s:.8}, {t:'col', at:[25.5,25.5], s:.8}, {t:'stone', at:[30,40]},
      {t:'danger', at:G(-13.5,-8)}, {t:'danger', at:G(15.5,-11)} ],
    routes:[ {k:'road', pts:[[0,40],[14,40],[30,38],[41.5,35],[52,34]]}, {k:'track', pts:[G(-6.5,4.8), G(-15,-2), G(-20,-2.5)]}, {k:'secret', pts:[[33,23],[30,26],[29,28],[29,33.5]]}, {k:'beast', pts:[[38,18],[40,26],[41,31]]} ],
    zones:[ {z:1, at:[30,42], n:'hard standing'}, {z:3, at:[22,24]}, {z:5, at:[25,23.5]}, {z:6, at:[31,23]}, {z:7, at:[31,31]} ],
    text:[ {at:[4,42], s:"the King's road", sz:11, soft:true, a:'start'}, {at:[50,30.5], s:'the Old Causeway, east', sz:11, soft:true, a:'end'}, {at:[30,35.2], s:'yard ditch', sz:10, soft:true},
           {at:[29.5,47], s:'the Naming Stone is on the road out of the yard', sz:10, soft:true} ],
    cap:'North is up. The house faces west onto the yard. The Outside Fire is in the lee of the west fence; the graves flood in the yard’s south-east corner; the pack walls the Causeway at the east choke point.'
  },{
    name:'Sheet 2 · The house', note:'1 square = 1 m · drawn at 4 units to the metre', w:44, h:44, ground:'ash', bar:8, gridStep:4,
    areas:[ {k:'street', r:[0,18,4,20]},
      {z:4, k:'street', r:[4,23,14,7], lab:[11,26.5]},
      {k:'room', r:[4,4,14,19], n:"wayfarers' room", noz:true, nsz:11},
      {k:'room', r:[4,30,14,6], n:'tally room', noz:true, nsz:11, lab:[13,34]},
      {z:5, k:'hall', r:[18,4,18,32], lab:[25,20]},
      {k:'room', r:[31,16,5,8]},
      {k:'water', r:[0,38,44,2.5]} ],
    walls:[ {pts:[[4,4],[36,4],[36,36],[4,36],[4,4]], w:7}, {pts:[[4,23],[18,23],[18,4]], w:3}, {pts:[[4,30],[18,30],[18,36]], w:3} ],
    doors:[ {at:[4,26.5], o:'v', w:5.4, k:'door'}, {at:[18,12], o:'v', w:3, k:'open'}, {at:[18,33], o:'v', w:2.4, k:'open'}, {at:[18,26.5], o:'v', w:6.8, k:'open'}, {at:[11,30], w:2.5, k:'sealed'} ],
    marks:[ ...[[7,7],[7,13],[7,19],[14,7]].map(a=>({t:'bed', at:a, s:1.4})), {t:'nest', at:[12,14], s:1.6}, {t:'furnace', at:[33.5,20], s:1.6}, {t:'grate', at:[29,20], s:1.3},
      {t:'loot', at:[33,7], s:1.4, label:'strong corner: the chest, the salt'}, {t:'ladder', at:[34,11], s:1.2}, {t:'col', at:[33.5,33], s:1.5}, {t:'board', at:[10,33], s:1.2},
      {t:'board', at:[1.5,20], s:1}, {t:'col', at:[1.5,24], s:.9}, {t:'table', r:[0.4,31,3,5]} ],
    routes:[ {k:'secret', pts:[[29,20],[22,26],[13,27],[8,33],[8,38.5]]}, {k:'main', pts:[[0,26.5],[24,26.5]], arrow:true} ],
    zones:[ {z:3, at:[1.8,14]}, {z:6, at:[24,34]} ],
    text:[ {at:[4,42.8], s:'yard ditch: the drain comes out here', sz:11, soft:true, a:'start'}, {at:[11,22], s:'1.35 m door, then 1.7 m by 3.4 m passage', sz:10, soft:true},
           {at:[33.5,26.5], s:'hearth on its plinth', sz:11, soft:true}, {at:[33.5,37.6], s:'assize corner: the Crown’s ring', sz:10, soft:true, a:'end'},
           {at:[11,32.5], s:'clerk’s hatch, bricked', sz:10, soft:true}, {at:[2,4], s:'nail shrine, barter board and ash-post at the door', sz:10, soft:true, a:'start'} ],
    cap:'One room now: the partitions burned in a hungry winter. The door lies face-down by the step outside. The drain runs from under the hearth, beneath the passage, out to the yard ditch: the goblins’ road in, and the only way in or out that is not the door.'
  }],
  key:[
    {z:1, n:'The gallows stump and the hard standing', d:"The King's road ends in firm ground here. Everyone arriving stops here first, because it is where the house can see you.", c:'2, 3', dz:'II'},
    {z:2, n:'The Outside Fire', d:"A ring of dark stone in the lee of the west fence, where the house puts those it will not have inside. Sleeping hollows in the grass. The doorstep due: one rag, one stick, in a low box.", c:'1, 3, 9', dz:'II'},
    {z:3, n:'The yard', d:'The door face-down by the step. The nail shrine (A NAIL FOR AN OPEN DOOR), the chalked barter board, the ash-post with thirty notches and one year missing. The yard ditch along the south wall.', c:'1, 2, 4, 13', dz:'II'},
    {z:4, n:'The doorway and the Counting Passage', h:true, d:'1.35 m under the lintel, the jamb cut 1.35. DO NOT WIDEN. The passage is 1.7 m by 3.4 m, scarred at blade height. In the passage, thrust.', c:'3, 5', dz:'III'},
    {z:5, n:'The hall', d:"One room. Hearth on a plinth against the east wall with the drain cover in front. Wayfarers' room north (the goblin nest), tally room south, strong corner north-east (the chest, the salt), assize corner south-east (the Crown's ring where Edda was tied).", c:'4, 6', dz:'II'},
    {z:6, n:'The drain', d:'A stone culvert a crawl wide from under the hearth to the yard ditch. The goblins’ road, and the one shortcut.', c:'3, 5', dz:'III'},
    {z:7, n:'The Naming Stone', d:'On the road out of the yard. Names scratched into its top in many hands.', c:'3, 8', dz:'I'},
    {z:8, n:'The Drowned Graves', d:'The flooded south-east corner, squared stones in standing water, most with no names. The Unnamed stand here.', c:'7', dz:'III'},
    {z:9, n:'Withy Bottom (the Spore Hollow)', d:'The sheltered hollow with the only clean pool, the water path, a lime pit and the Spore-Choked Cart. Walking blooms come and stand here.', c:'2', dz:'III'},
    {z:10, n:'The Long Stable', d:"The royal courier stable, a double row of stone piers going off into the fog, each cut with a horse's name. The Blackfen Ogre's feeding ground and its bone heap.", c:'1', dz:'IV'},
    {z:11, n:'The Causeway Delph', d:'The old road quarry: a flooded cut and spoil heaps. The troll’s ground.', c:'1', dz:'IV'},
    {z:12, n:'The Roofed Gallery', d:"A short covered way in the yard's south-west corner where the gallery-crawler has been seen.", c:'3', dz:'III'},
    {z:13, n:'The East Choke Point', d:'Where the yard meets the Causeway: the pack’s rubble wall with one narrow north-east gap, and the plunder pile behind it.', c:'3, the Old Causeway', dz:'IV'}
  ],
  design:[ 'Every outdoor site uses the Godot build’s own positions: sheet unit = game metre + 26. The Long Stable’s piers and the Roofed Gallery’s outline are proposed shapes at the game’s positions.' ]
});

// ================= THE OLD CAUSEWAY AND THE CAUSEWAY TOWER =================
{
  const floors = [['Ground floor: guardroom',0],['First floor: armoury and salt store',1],['Second floor: muster room',2],['The top: bell-loft beam',3]];
  const tw = { name:'Sheet 2 · The Causeway tower, floor by floor', note:'1 square = 2 m', w:120, h:40, ground:'ash', bar:5, gridStep:5, north:null, areas:[], walls:[], doors:[], marks:[], stairs:[], text:[] };
  floors.forEach(([nm,i])=>{ const x=4+i*29; tw.areas.push({k:i===3?'ruin':'room', r:[x,8,24,24]}); tw.walls.push({pts:[[x,8],[x+24,8],[x+24,32],[x,32],[x,8]], w:5}); tw.stairs.push({r:[x+1.5,9.5,6,6], d:'n'}); tw.text.push({at:[x+12,5], s:nm, sz:12, b:true, cond:true}); });
  tw.doors.push({at:[16,32], w:3, k:'sealed'}); tw.areas.push({k:'room', r:[36,22,10,8], n:'salt store', noz:true, nsz:10}); tw.doors.push({at:[41,22], w:3, k:'gate'});
  tw.marks = [ {t:'bones', at:[14,20], s:1.2}, {t:'bones', at:[20,26]}, {t:'loot', at:[50,14], label:'armoury racks'}, {t:'board', at:[76,14], s:1.3, label:'watch-board'}, {t:'bed', at:[84,26]}, {t:'table', r:[66,22,10,3]}, {t:'table', r:[93,19,24,1.5]}, {t:'nest', at:[100,26]}, {t:'grate', at:[22,12]} ];
  tw.routes = [ {k:'secret', pts:[[22,12],[22,36],[2,38]]} ];
  tw.text.push({at:[16,37], s:'door stopped with stone', sz:10, soft:true}, {at:[2,36.5], s:'culvert stair to the water gate', sz:10, acc:true, a:'start'}, {at:[105,30], s:'best view in the fen', sz:10, it:true, soft:true});
  tw.text.push({at:[8,15.5], s:'stair', sz:9, soft:true}, {at:[37,15.5], s:'stair', sz:9, soft:true}, {at:[66,15.5], s:'stair', sz:9, soft:true}, {at:[95,15.5], s:'stair', sz:9, soft:true});
  tw.zones = [ {z:3, at:[16,22]}, {z:4, at:[22,16]} ];
  tw.cap = 'The spiral stair is in the north-west corner of every floor, turning so that the defender above has the sword arm. The roof is gone; only the bell-loft beam spans the walls.';
  P.push({ id:'causeway', region:'blackfen', name:'The Old Causeway and the Causeway tower', alias:'toll house Leaning Team drowned inns Three Swans Wayfarer’s Rest', unit:200,
    line:"A road and its tower · the King's raised road east across the wet, about 60 miles from the Watchhouse to Brackenreach, five days on foot, and the Watch's tower at its west end · ork-held at the west end · danger III to IV",
    glance:'Three sheets: the whole road as a strip, the tower floor by floor, and the toll house halfway.',
    levels:[{
      name:'Sheet 1 · The road, west to east', note:'1 square = 200 m across the road · schematic in length: the road is about 60 miles', w:200, h:50, ground:'reed', bar:10, gridStep:10, north:null,
      areas:[ {k:'street', p:[[4,22],[196,20],[196,26],[4,28]]}, {z:1, k:'yard', r:[6,18,8,14], lab:[10,25]}, {z:2, k:'yard', r:[16,14,10,10], lab:[21,19]}, {z:3, k:'room', r:[20,16,4,4], noz:true},
        {z:7, k:'room', r:[106,18,8,10], lab:[110,23]}, ...[[64,10],[136,32],[160,10]].map((a,i)=>({k:'ruin', r:[a[0],a[1],8,6], noz:true})), {z:9, k:'ground', r:[186,14,10,20], lab:[191,24]} ],
      marks:[ ...[30,42,54,66,78,90,118,130,142,154,166,178].map(x=>({t:'stone', at:[x,19.5], s:.7})), ...[46,70,94,130,154].map(x=>({t:'tower', at:[x,31], s:.5})), {t:'cart', at:[80,24], s:1.2},
        {t:'bones', at:[84,24]}, {t:'nest', at:[18,26]}, {t:'danger', at:[60,36]}, {t:'grate', at:[18,30], s:.7} ],
      routes:[ {k:'road', pts:[[0,25],[200,23]]}, {k:'secret', pts:[[22,20],[22,32],[18,40]]}, {k:'beast', pts:[[40,40],[70,36],[100,40]]} ],
      zones:[ {z:4, at:[22,38], n:''}, {z:5, at:[70,40], n:'passing places'}, {z:6, at:[82,14]}, {z:8, at:[150,40], n:'drowned inns'} ],
      text:[ {at:[2,12], s:'the Watchhouse yard', sz:11, soft:true, a:'start'}, {at:[196,12], s:'Brackenreach; the Salt Trace south', sz:11, soft:true, a:'end'}, {at:[68,7], s:'Three Swans', sz:10, it:true, soft:true},
             {at:[140,42], s:"Wayfarer's Rest", sz:10, it:true, soft:true}, {at:[164,7], s:'sign lost', sz:10, it:true, soft:true}, {at:[100,47], s:'leaning markers, each cut with its number and a horn', sz:10, soft:true} ],
      cap:'Mile on mile of exposed road. Passing places every half mile, where Greymaw wait. Under the road, the Causeway rests on the oldest stakes in the fen.'
    }, tw, {
      name:'Sheet 3 · The toll house, halfway', note:'1 square = 1 m', w:30, h:20, ground:'reed', bar:4, gridStep:2,
      areas:[ {k:'street', r:[0,7,30,6]}, {z:7, k:'room', r:[10,3,10,14], lab:[15,6]} ],
      walls:[ {pts:[[10,3],[20,3],[20,17],[10,17],[10,3]], w:4} ],
      doors:[ {at:[10,10], o:'v', w:2, k:'gate'}, {at:[20,10], o:'v', w:2, k:'gate'} ],
      marks:[ {t:'table', r:[2,9.6,7,0.8]}, {t:'fire', at:[17,14]}, {t:'nest', at:[13,14]}, {t:'loot', at:[17,5.5]} ],
      routes:[ {k:'road', pts:[[0,10],[30,10]]} ],
      text:[ {at:[5,8.4], s:'toll bar', sz:11, soft:true}, {at:[15,19.2], s:"the Watch's second post: empty, or denned, depending on the year", sz:10, soft:true} ],
      cap:'The road runs through the house: carts paid at the bar and passed under the arch.'
    }],
    key:[
      {z:1, n:'The East Choke Point', d:'Where the Watchhouse yard meets the road: the pack’s wall of tower rubble across the Causeway with one narrow north-east gap, and the plunder pile behind it, salt and iron uppermost.', c:'2', dz:'IV'},
      {z:2, n:'The tower yard', d:'A walled yard on the first good stone. The bell lies on its side in the mud, its tongue gone.', c:'1, 3', dz:'III'},
      {z:3, n:'The tower', h:true, d:'One door at the foot, stopped with stone. Guardroom with the Watch’s dead; spiral stair in the north-west corner; armoury and salt store behind an iron door; muster room with the watch-board and serjeant’s quarters; the roofless top with the bell-loft beam.', c:'2, 4', dz:'IV', lv:'sheet 2'},
      {z:4, n:'The culvert', d:'A stone stair from the guardroom floor down inside the wall to a water gate on the fen side, half under water. The one shortcut. Rafe and Merrick left this way.', c:'3, the fen', dz:'III', lv:'sheets 1, 2'},
      {z:5, n:'The long straight', d:'Exposed road with leaning numbered markers. Passing places every half mile, where Greymaw wait.', c:'4, 6', dz:'III'},
      {z:6, n:'The Leaning Team', d:'Five horse skeletons tangled in harness under an overturned stone freight wagon. When the water rises it hides the harness first.', c:'5', dz:'II'},
      {z:7, n:'The toll house', d:'Halfway: a squat stone house across the road with a toll bar, the Watch’s second post.', c:'5, 8', dz:'III', lv:'sheets 1, 3'},
      {z:8, n:'The drowned inns', d:'The upper floors and signs of three coaching inns above the water: the Three Swans, the Wayfarer’s Rest, and one whose sign has lost its name.', c:'7, 9', dz:'II'},
      {z:9, n:'The east end', d:'Where the Causeway comes down onto firm ground at Brackenreach and the Salt Trace branches south.', c:'Brackenreach, the Salt Trace', dz:'II'}
    ],
    design:[ 'The tower is the Act I fortress: the front door is stopped, so the intended way in is the culvert from the water side, up the stair inside the wall into the guardroom.' ]
  });
}

// ================= THE BURNING BANK =================
P.push({ id:'burning-bank', region:'blackfen', name:'The Burning Bank', unit:10,
  line:'Deep place (new) · peat caverns under the east fen burned out by the underburn · the Bank folk live at the fire’s edge · danger II to V',
  glance:'One sheet: a cave system that gets hotter and older as it goes down and east, from the cutters’ banks to the Bell Pool.',
  levels:[{
    name:'Sheet 1 · From the cutters’ banks down to the Bell Pool', note:'1 square = 100 m', w:200, h:110, ground:'rock', bar:10, gridStep:10,
    areas:[ {z:1, k:'reed', r:[0,0,200,14], lab:[30,7]}, {k:'pit', c:[30,20,4], noz:true},
      {z:2, k:'cinder', p:[[20,22],[60,20],[70,34],[52,44],[24,40]], lab:[44,32]},
      {z:3, k:'room', p:[[60,20],[96,18],[98,30],[70,34]], lab:[84,26]},
      {z:4, k:'hall', p:[[24,40],[52,44],[66,62],[40,70],[18,58]], lab:[40,56]},
      {z:5, k:'room', p:[[66,62],[96,58],[104,74],[72,80]], lab:[86,70]},
      {z:6, k:'void', p:[[96,30],[130,24],[140,46],[110,52],[98,40]], lab:[118,38]},
      {z:7, k:'water', p:[[110,52],[140,46],[150,64],[124,72]], lab:[132,60]},
      {z:8, k:'deck', p:[[104,74],[124,72],[180,88],[176,96],[120,84]], lab:[150,86]},
      {z:9, k:'water', c:[184,94,9], lab:[184,94]} ],
    walls:[ {pts:[[20,22],[60,20],[96,18],[130,24],[140,46],[150,64],[180,88]], w:3}, {pts:[[24,40],[18,58],[40,70],[72,80],[120,84],[176,96]], w:3} ],
    marks:[ {t:'ladder', at:[30,20]}, ...[[22,4],[40,4],[58,4]].map(a=>({t:'bed', at:a})), ...[[64,22],[72,22],[80,22],[88,22]].map(a=>({t:'fire', at:a, s:.6})),
      ...[[30,50],[36,48],[42,52],[30,58],[46,60],[52,56],[36,62]].map(a=>({t:'col', at:a, s:1.1})), ...[[76,64],[84,62],[92,66],[80,74]].map(a=>({t:'grave', at:a})),
      {t:'vent', at:[110,34]}, {t:'vent', at:[126,30]}, {t:'danger', at:[132,40]}, {t:'vent', at:[136,58]}, {t:'heart', at:[184,94]}, {t:'bell', at:[184,104], s:.8} ],
    routes:[ {k:'main', pts:[[30,16],[30,30],[44,32],[78,26],[100,36],[124,62],[150,82],[180,92]], arrow:true}, {k:'short', pts:[[124,62],[100,46],[82,30]]} ],
    text:[ {at:[30,10.6], s:'the fire-well', sz:11, soft:true}, {at:[118,13], s:'smoke from the moss above', sz:11, it:true, soft:true}, {at:[150,76], s:'a road of split oak, older than the Sleepers', sz:10, it:true, soft:true},
           {at:[112,50], s:'fallen fire-well', sz:10, acc:true}, {at:[120,20], s:'walls glowing red and orange', sz:10, acc:true} ],
    cap:'The cold, burned-out halls lie near the surface; the live face, the Red Seam, burns further east and deeper. Smoke and bad air pool in every low place. The fallen fire-well from the Steam Hollows is the shortcut back to the Warm Rows.'
  }],
  key:[
    {z:1, n:"The cutters' banks", d:'Long black peat faces, stacks, the cutters’ huts, smoke from the moss. The way in is a fire-well with cutters’ ladders down its side.', c:'2', dz:'II'},
    {z:2, n:'The Ash Halls', d:'Burned out long ago and cold enough to walk. Floors of soft ash that hold every footprint. Root-mat roofs letting down grey light.', c:'1, 3, 4', dz:'II'},
    {z:3, n:'The Warm Rows', d:'Where the Bank folk live: rooms cut into a cooled peat wall at the fire’s edge, warm all winter without fuel. Reed hangings; cooking holes dug down to the glow.', c:'2, 6', dz:'I'},
    {z:4, n:'The Black Wood', d:'The peat burned away from a drowned forest: black oak trunks hard as iron standing floor to roof like the pillars of a hall.', c:'2, 5', dz:'III'},
    {z:5, n:'The Sleepers', d:'Bog dead two thousand years old, brown as leather, perfect to the eyelashes, hands folded in the walls. One holds a small bronze bell.', c:'4, 8', dz:'II'},
    {z:6, n:'The Red Seam', d:'The live face: walls glowing red and orange, heat like an open oven, the floor cracking into fire.', c:'3, 7', dz:'V'},
    {z:7, n:'The Steam Hollows', d:'Where a mere has broken in from above: roaring steam and hot black pools. The fallen fire-well here drops straight back to the Warm Rows.', c:'6, 8, 3 (shortcut)', dz:'V'},
    {z:8, n:'The Trackway', d:'Deepest of all: a road of split oak planks laid on the old bog, running down and east into the dark further than anyone has followed it.', c:'5, 7, 9', dz:'IV'},
    {z:9, n:'The Bell Pool', h:true, d:'Where the Trackway ends, a black pool in a round chamber. On still nights, the Bank folk say, a bell sounds from under the water.', c:'8', dz:'IV'}
  ]
});

// ================= LOW HARROW AND THE DRY WAYS =================
P.push({ id:'low-harrow', region:'blackfen', name:'Low Harrow and the dry ways', alias:'Stakeby Cold Passing stake-heads', unit:10,
  line:'A drowned town and the old roads under the reeds · the dry ways known to a handful of stake-hands · danger II to IV',
  glance:'Two sheets: the drowned town, crossed by its roof road, and the dry ways with Stakeby and the way back up onto the Causeway at the Cold Passing.',
  levels:[{
    name:'Sheet 1 · Low Harrow, the drowned town', note:'1 square = 10 m · roofs drawn, streets under water', w:120, h:80, ground:'water', bar:5, gridStep:5,
    areas:[ {z:1, k:'ground', p:[[0,60],[30,56],[36,64],[0,70]], lab:[14,64]},
      ...[[30,40,12,8],[44,40,10,8],[30,28,10,8],[56,26,12,10],[74,30,10,8],[44,16,12,8],[86,44,12,8],[60,50,10,8],[78,56,10,8],[96,22,10,8]].map(r=>({k:'ruin', r, noz:true})),
      {z:3, k:'hall', r:[56,40,14,8], lab:[63,44]}, {z:7, k:'room', r:[96,58,12,10], lab:[102,63]}, {z:6, k:'room', r:[86,30,6,6], lab:[89,33]},
      {z:8, k:'ruin', r:[44,28,10,10], lab:[49,33]} ],
    marks:[ {t:'stone', at:[74,46], s:1.2}, {t:'boat', at:[78,48]}, {t:'bell', at:[89,38], s:.8}, {t:'bones', at:[101,70]}, {t:'nest', at:[104,64]}, {t:'cart', at:[110,12], s:1.2}, {t:'loot', at:[48,31]} ],
    routes:[ {k:'track', pts:[[30,58],[36,44],[40,44],[36,32],[49,30],[50,20],[62,24],[62,40]]}, {k:'track', pts:[[70,44],[79,34],[88,36],[92,48],[83,58],[96,62]]}, {k:'secret', pts:[[56,44],[74,46]]} ],
    zones:[ {z:2, at:[34,52], n:'roof road'}, {z:4, at:[74,52], n:''}, {z:5, at:[66,66], n:'drowned lanes'}, {z:9, at:[110,18], n:'the drowned end'} ],
    text:[ {at:[65,38], s:'stone mouth: the rope across open water', sz:10, acc:true}, {at:[74,42], s:'market cross', sz:10, soft:true}, {at:[110,6], s:'a cart with its ox still in the traces', sz:10, it:true, soft:true}, {at:[102,74.5], s:'sluice cellars: the eels’ lair', sz:10, acc:true} ],
    cap:'The roof road goes the long way round because some roofs will not take a weight. The boat at the market cross is always bailed; nobody has met its owner.'
  },{
    name:'Sheet 2 · The dry ways, Stakeby and the Cold Passing', note:'1 square = 50 m', w:160, h:90, ground:'reed', bar:10, gridStep:10,
    areas:[ {z:4, k:'water', c:[118,40,14], lab:[118,40]}, ...window.ring(118,40,4,6,0).map(p=>({k:'room', r:[p[0]-2,p[1]-2,4,4], noz:true})),
      {z:3, k:'yard', r:[42,62,14,8], lab:[49,66]}, {k:'street', p:[[0,72],[160,66],[160,72],[0,78]]} ],
    marks:[ ...window.ring(118,40,12,18,0).map(p=>({t:'col', at:p, s:.6})), ...window.ring(64,36,4,8,0).map(p=>({t:'col', at:p, s:.6})), ...window.ring(30,52,4,8,0).map(p=>({t:'col', at:p, s:.6})), {t:'loot', at:[45,65], label:'buried salt'}, {t:'cart', at:[53,66]}, {t:'fire', at:[49,69], s:.7}, {t:'rubble', at:[14,75]}, {t:'nest', at:[9,75]}, {t:'danger', at:[26,81.5]} ],
    routes:[ {k:'track', pts:[[0,20],[30,52],[64,36],[104,40]]}, {k:'track', pts:[[30,52],[47,62]]}, {k:'track', pts:[[64,36],[90,10],[140,8]]}, {k:'secret', pts:[[0,66],[12,63],[30,65],[43,68]]}, {k:'track', pts:[[118,54],[112,68]]} ],
    zones:[ {z:1, at:[16,34], n:'stake-heads'}, {z:2, at:[64,26], n:'junctions'}, {z:5, at:[19,60.5], n:''} ],
    text:[ {at:[110,64], s:'the Old Causeway', sz:11, soft:true}, {at:[29,82.5], s:'the Fen Gate: the ork wall', sz:10, acc:true, a:'start'}, {at:[23,59.5], s:"Edda's line, at low water", sz:10, acc:true, a:'start'}, {at:[2,70.5], s:'to the Watchhouse', sz:10, soft:true, a:'start'}, {at:[57.5,65], s:'the Cold Passing', sz:10, soft:true, a:'start'},
           {at:[118,58], s:'Stakeby: houses on piles', sz:11, soft:true}, {at:[80,4], s:'every stake-head notched: how deep, which way, how old', sz:10, it:true, soft:true} ],
    cap:'The dry ways are drowned older roads held up by stakes driven with a word. Only stake-hands read the notches. Stakeby broke up in the autumn of S.29. The Cold Passing is a passing place on the Causeway itself, east of the Fen Gate. The sheet is not to scale along the road: the Cold Passing is five miles out, and Stakeby about thirty-one miles south-east.'
  }],
  key:[
    {z:1, n:'The embankment', d:'The approach along the old flood bank, the last dry ground.', c:'2', dz:'I'},
    {z:2, n:'The roof road', d:'Roof ridges, walls and upper windows joined by planks, the long way round.', c:'1, 3, 4', dz:'III'},
    {z:3, n:'The stone mouth', d:'A carved face on a guildhall wall, mouth open, with a rope through it across a gap of open water. Everyone crossing hauls hand over hand under that face.', c:'2, 4', dz:'III'},
    {z:4, n:'The market cross', d:'Standing out of the drowned square, with the boat tied to it, always bailed. Its owner leaves eel lines baited along the roofs.', c:'3, 6', dz:'II'},
    {z:5, n:'The drowned lanes', d:'The streets below the water, seen when it is clear or frozen.', c:'4', dz:'IV'},
    {z:6, n:'The chapel tower', d:'Its belfry above the water, its bell hanging in the flooded upper chamber. Under ice it seems to sound on still nights; the ice cracking does that.', c:'4, 7', dz:'II'},
    {z:7, n:'The sluice-house', h:true, d:'The broken sluice gate and the cellars under it, flooded black: the harrow eels’ lair. Bones on the cellar steps.', c:'6', dz:'IV'},
    {z:8, n:'The last roofs', d:'The last camps: a cradle lashed to a chimney, a rain-barrel, a door laid flat for a floor, a name chalked on slates.', c:'2', dz:'I'},
    {z:9, n:'The drowned end', d:'Past the chapel, a lane, a cart with its ox still in the traces, upright in the water, kept by the cold.', c:'6', dz:'II'},
    {z:'d1', n:'The stake-heads', d:'Every stake notched on its head in a code only stake-hands read: how deep, which way, how old.', c:'dry ways', dz:'II', lv:'sheet 2, zone 1'},
    {z:'d2', n:'The junctions', d:'Where droves crossed. Stakes driven in rings.', c:'dry ways', dz:'II', lv:'sheet 2, zone 2'},
    {z:'d3', n:'The Cold Passing', d:'A passing place on the Causeway east of the Fen Gate, where the dry ways come back up onto the road. The Watch buried salt here for patrols caught out in a squall. Edda kept the fire here for nine winters, and showed the band the salt. A carter’s cart still stands where its oxen were left yoked.', c:'dry ways, the Causeway', dz:'II', lv:'sheet 2, zone 3'},
    {z:'d4', n:'Stakeby', d:'The stake-hands’ hamlet: houses on piles in a ring of drowned stakes, reached only by the dry ways. Broken up in the autumn of S.29; empty, or nearly.', c:'dry ways', dz:'I', lv:'sheet 2, zone 4'},
    {z:'d5', n:'The way round the ork wall', d:'The line Edda drove herself, east past the gap at low water.', c:'the Causeway', dz:'III', lv:'sheet 2, zone 5'}
  ]
});

// ================= SAINT ORRA'S STEPS =================
{
  const sw = []; for(let i=0;i<11;i++){ const y=92-i*7; sw.push([i%2?34:86, y]); sw.push([i%2?86:34, y-3.5]); }
  P.push({ id:'saint-orras-steps', region:'blackfen', name:"Saint Orra's Steps", unit:5,
    line:'Great complex and spire · a hospice and ossuary on a rock in the west fen, at the end of the Corpseway · held by the Keepers of the Steps · danger I above, IV at the Lower Door',
    glance:'Two sheets: the rock from outside, with the Pilgrim Stair, the hospice and the Candle; and the galleries cut into it, from the Upper Ossuary down to the Lower Door.',
    levels:[{
      name:'Sheet 1 · The rock: stair, hospice and Candle', note:'1 square = 50 m', w:120, h:110, ground:'reed', bar:10, gridStep:10,
      areas:[ {k:'rock', p:[[26,10],[94,8],[104,40],[98,98],[60,104],[22,96],[16,50]]},
        {z:1, k:'ground', r:[40,100,40,10], lab:[60,105]},
        {z:2, k:'room', r:[52,92,16,8], lab:[60,96]},
        {z:5, k:'garden', p:[[24,60],[44,58],[46,80],[22,82]], lab:[34,70]},
        {z:6, k:'hall', r:[54,40,14,10], lab:[61,45]},
        {z:7, k:'room', c:[60,18,6], lab:[60,18]} ],
      marks:[ ...sw.filter((p,i)=>i%2===0).map(p=>({t:'stone', at:p, s:.6})), {t:'lift', at:[100,92]}, {t:'well', at:[86,78], s:.8}, {t:'fire', at:[30,66]}, ...[[28,62],[38,62],[30,76],[40,76]].map(a=>({t:'bed', at:a, s:.8})),
        {t:'light', at:[60,18], s:.9}, {t:'grave', at:[48,106]}, {t:'grave', at:[72,106]} ],
      routes:[ {k:'road', pts:[[60,110],[60,100]]}, {k:'road', pts:[[60,92]].concat(sw).concat([[60,24]])}, {k:'main', pts:[[60,92]].concat(sw).concat([[60,24]]), arrow:true}, {k:'short', pts:[[100,90],[100,40],[92,30]]} ],
      zones:[ {z:3, at:[108,70], n:'corpse-lift'}, {z:4, at:[16,40], n:'Pilgrim Stair'} ],
      text:[ {at:[60,108.8], s:'the Corpseway’s last benches: avoid a lower door', sz:10, soft:true}, {at:[86,84], s:'spring behind a wall', sz:10, soft:true}, {at:[60,4], s:'the widest view west of the Causeway tower', sz:10, it:true, soft:true} ],
      cap:'Seven hundred steps in eleven switchbacks, a shrine at every turn. The corpse-lift up the sheer east face has been broken since S.9; mending it is the shortcut from the hospice back to the foot.'
    },{
      name:'Sheet 2 · Inside the rock: the ossuaries', note:'1 square = 10 m', w:120, h:80, ground:'rock', bar:5, gridStep:5,
      areas:[ {k:'street', r:[0,10,20,6]}, {z:9, k:'hall', r:[20,6,22,16], lab:[31,14]},
        {z:8, k:'room', r:[42,10,70,8], lab:[60,14], cells:14, rows:2}, {k:'room', r:[42,26,70,8], cells:14, rows:2}, {k:'room', r:[42,42,60,8], cells:12, rows:2}, {k:'street', r:[42,18,70,8]}, {k:'street', r:[42,34,70,8]},
        {k:'street', r:[104,18,8,40]}, {z:11, k:'void', r:[20,58,92,20], lab:[66,70]} ],
      walls:[ {pts:[[20,58],[112,58]], w:6} ],
      doors:[ {at:[108,58], w:6, k:'sealed'} ],
      stairs:[ {r:[104,44,8,12], d:'n'} ],
      marks:[ {t:'board', at:[26,10]}, {t:'board', at:[34,10]}, {t:'table', r:[24,16,14,2]}, ...[30,40,50,60,70,80,90,100].map(x=>({t:'bones', at:[x,64]})), ...[30,40,50,60,70,80,90,100].map(x=>({t:'bones', at:[x,72]})), {t:'heart', at:[66,64]} ],
      routes:[ {k:'main', pts:[[0,13],[42,22],[106,22],[108,56]], arrow:true} ],
      zones:[ {z:10, at:[100,62]} ],
      text:[ {at:[10,8], s:'from the chapel', sz:10, soft:true}, {at:[77,39], s:'every niche with its name cut above it', sz:10, it:true, soft:true}, {at:[86,55], s:'the Lower Door: threshold-words round the frame, cold through the mortar', sz:10, acc:true} ],
      cap:'The named dead lie still in dry air above. Below the Lower Door lie the dead of S.1 and S.2 in rows without names, thousands of them. The threshold holds them in, for now.'
    }],
    key:[
      {z:1, n:"The Corpseway's end", d:'The last paired resting benches, cut with names and warnings. The last reads avoid a lower door.', c:'2', dz:'II'},
      {z:2, n:'The Foot Gate and the almonry', d:'A gatehouse in the rock with a hatch where the dead are received and named, and a room where the penitents sleep.', c:'1, 3, 4', dz:'I'},
      {z:3, n:'The corpse-lift', d:'A rope lift up the sheer east face for stretchers, broken since S.9. Mending it opens the shortcut.', c:'2, 5', dz:'II'},
      {z:4, n:'The Pilgrim Stair', d:'Seven hundred steps, eleven switchbacks, a shrine at every turn. A spring behind a wall at the third turn.', c:'2, 5, 6, 7', dz:'II'},
      {z:5, n:'The hospice', d:'Three wards stepped up the south shoulder, an infirmary, a herb garth on terraces, a kitchen hearth unbroken since S.0.', c:'3, 4', dz:'I'},
      {z:6, n:'The Chapel of Saint Orra', d:'Cut into the rock: a long low room, her beacon-fire carved over the altar, the first names worn almost smooth.', c:'4, 8', dz:'I'},
      {z:7, n:'The Candle', d:'The lamp-tower on the crown, glass on four sides, lit every night with the fen’s offered oil.', c:'4', dz:'I'},
      {z:8, n:'The Upper Ossuary', d:'Galleries back into the rock, niches floor to ceiling, every niche named. Dry air; nothing fruits.', c:'6, 9, 10', dz:'I', lv:'sheet 2'},
      {z:9, n:'The Register Hall', d:'The names kept twice: in stone, and in the Steps’ register, the only complete record of the west fen’s dead.', c:'8', dz:'I', lv:'sheet 2'},
      {z:10, n:'The Lower Door', d:'At the foot of the deepest gallery: a walled doorway with threshold-words round the frame and cold through the mortar.', c:'8, 11', dz:'IV', lv:'sheet 2'},
      {z:11, n:'The Lower Ossuary', h:true, d:'The dead of S.1 and S.2 laid in rows without names. Thousands. Whatever stands up behind that wall stays behind it, for now.', c:'10', dz:'V', lv:'sheet 2'}
    ]
  });
}
}
