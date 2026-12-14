{
const P = window.PLANS;

// ================= DUNMERE =================
P.push({ id:'dunmere', region:'blackfen', name:'Dunmere', alias:'Wardmote Garran’s Lantern Pit Ward Undercroft Granary Vault Saint Wenna', unit:5,
  line:'City · a walled town on an old fort mound in the south fen, behind two walls · held by the Wardmote · danger II outside, I inside, IV in the Pit Ward and the Undercroft',
  glance:'Two sheets: the town on its mound behind two walls, and the Undercroft under it, down to the Granary Vault.',
  levels:[{
    name:'Sheet 1 · The mound and its two walls', note:'1 square = 50 m', w:180, h:150, ground:'water', bar:10, gridStep:10,
    areas:[ {k:'ground', c:[96,76,66]}, {z:1, k:'ruin', p:[[20,110],[44,100],[50,124],[24,132]], lab:[34,118]},
      {z:2, k:'street', p:[[0,128],[40,118],[44,122],[4,134]], lab:[18,130]},
      {z:4, k:'ruin', r:[60,106,26,10], lab:[73,111], cells:5, rows:2}, {k:'ruin', r:[104,106,26,10], cells:5, rows:2}, {k:'ruin', r:[72,120,48,8], cells:8}, {k:'ruin', r:[50,84,10,16], rows:3}, {k:'ruin', r:[132,94,14,12], cells:2, rows:2}, {k:'ruin', r:[56,40,12,20], rows:3}, {k:'yard', r:[42,56,10,14], n:'livestock yard', noz:true, nsz:10},
      {z:5, k:'spore', r:[124,46,26,40], lab:[137,66]},
      {k:'street', c:[96,70,30]}, {z:7, k:'yard', r:[80,64,24,14], lab:[92,71]}, {k:'room', r:[80,56,24,8], n:'old inn', noz:true, nsz:11},
      {z:8, k:'hall', r:[106,64,16,12], lab:[114,70]}, {z:9, k:'hall', r:[86,40,20,12], lab:[96,46]} ],
    walls:[ {pts:window.ring(96,76,58,40,0).concat([window.ring(96,76,58,40,0)[0]])}, {pts:window.ring(96,70,32,32,0).concat([window.ring(96,70,32,32,0)[0]]), w:3.5} ],
    doors:[ {at:[46,118], o:'v', w:6, k:'gate'}, {at:[96,102], w:5, k:'gate'}, {at:[124,66], o:'v', w:4, k:'sealed'} ],
    marks:[ {t:'tower', at:[44,112], s:.8}, {t:'tower', at:[48,124], s:.8}, {t:'fire', at:[40,118]}, {t:'board', at:[38,112], s:.8}, ...[[26,116],[30,124],[36,126]].map(a=>({t:'grave', at:a})), {t:'tower', at:[96,42], s:1.2, label:'spire: Wenna’s bell, silent since S.2', ly:-5}, ...[[132,56],[142,70],[134,80]].map(a=>({t:'nest', at:a})), {t:'danger', at:[140,92]} ],
    routes:[ {k:'road', pts:[[0,131],[44,120]]}, {k:'main', pts:[[2,131],[50,118],[90,108],[96,98],[96,80]], arrow:true}, {k:'beast', pts:[[150,128],[120,110],[70,108]]} ],
    zones:[ {z:3, at:[52,112], n:''}, {z:6, at:[96,94], n:''}, {z:10, at:[60,72], n:'Undercroft entries'}, {z:11, at:[96,30]} ],
    text:[ {at:[40,106], s:"Garran's Lantern, in the arch", sz:10, acc:true}, {at:[34,138], s:'the Lee: the refused, and the dead of S.2', sz:10, soft:true}, {at:[96,100.5], s:'inner gate, the Wardmote’s watch', sz:10, soft:true},
           {at:[148,40], s:'the Pit Ward, shut', sz:11, acc:true}, {at:[4,140], s:'the Mere Causeway', sz:11, soft:true, a:'start'} ],
    cap:'One narrow causeway to a two-towered gatehouse with the Conditions cut into its arch. The outer town is no longer held; the town is the inner ring round the market and the church at the top of the mound.'
  },{
    name:'Sheet 2 · The Undercroft and the Granary Vault', note:'1 square = 10 m', w:160, h:90, ground:'rock', bar:5, gridStep:5,
    areas:[ {k:'street', r:[10,40,140,6]}, {k:'street', r:[40,10,6,70]}, {k:'street', r:[110,10,6,70]}, {k:'street', r:[40,70,76,6]},
      ...[[14,20,20,14],[50,20,20,14],[80,20,24,14],[120,20,24,14],[14,52,20,14],[50,52,24,14],[120,52,24,14]].map(r=>({k:'room', r, noz:true, cells:3})),
      {k:'water', r:[84,52,20,14]}, {k:'unknown', r:[124,78,32,10]}, {z:11, k:'hall', r:[64,80,20,10], lab:[74,85]} ],
    doors:[ {at:[120,70], o:'v', w:4, k:'sealed'}, {at:[30,46], w:4, k:'sealed'}, {at:[74,80], w:4, k:'gate'} ],
    stairs:[ {r:[40,2,6,8], d:'n'}, {r:[110,2,6,8], d:'n'} ],
    marks:[ {t:'loot', at:[74,86], label:'the seed grain, locked'}, {t:'well', at:[94,59]}, {t:'heart', at:[80,84], s:.7}, {t:'bones', at:[60,43]}, {t:'danger', at:[140,82]} ],
    routes:[ {k:'main', pts:[[43,4],[43,73],[74,73],[74,80]], arrow:true}, {k:'secret', pts:[[113,4],[113,73],[90,73]]} ],
    text:[ {at:[43,1], s:'from the church', sz:10, soft:true}, {at:[113,1], s:'from the Moot Hall', sz:10, soft:true}, {at:[94,50], s:'cistern', sz:10, soft:true}, {at:[140,76], s:'walled off since the riot of S.2', sz:10, soft:true}, {at:[60,38], s:'where the riot happened', sz:10, acc:true} ],
    cap:'Miles of low passages, cisterns and store-rooms cut into the old fort. Parts were walled after the riot and nobody alive has walked all of it. The plan shows the walked part.'
  }],
  key:[
    {z:1, n:'The Lee', d:'The ruins of the camp outside the wall where the refused lived, and the dead of S.2 where they lay. Corpse-caps every autumn.', c:'2', dz:'III'},
    {z:2, n:'The Mere Causeway and the gate', d:'One narrow causeway to a two-towered gatehouse. The Conditions are cut into the arch and read aloud to everyone who asks to come in.', c:'1, 3, 4', dz:'II'},
    {z:3, n:"Garran's Lantern", d:'A lamp in the gate arch every night since the first autumn, for the ones not yet come.', c:'2', dz:'I'},
    {z:4, n:'The outer town', d:'The lower lanes inside the first wall: roofless, picked clean, the livestock yard grown over. Ash-rats, scavengers, Greymaw in hard frosts.', c:'2, 5, 6', dz:'III'},
    {z:5, n:'The Pit Ward', d:'A walled quarter where the Collapse dead were put when the lime ran out. Shut. Walking blooms in its lanes.', c:'4', dz:'IV'},
    {z:6, n:'The inner wall', d:'And its one gate, kept by the Wardmote’s watch.', c:'4, 7', dz:'I'},
    {z:7, n:'The market square', d:'Still held every week, with the old inn on its north side; newcomers sleep their one night in the inn yard.', c:'6, 8, 9', dz:'I'},
    {z:8, n:'The Moot Hall', d:'Where the Wardmote sits and the registers are kept. Three have been burned and rewritten since S.1.', c:'7, 10', dz:'I'},
    {z:9, n:'The church of Saint Wenna the Ferrywoman', d:'At the top of the mound; its spire is the tallest thing in the south fen. Its bell was cast at Hob’s Height and has not rung since S.2.', c:'7, 10', dz:'I'},
    {z:10, n:'The Undercroft', d:'The old fort’s tunnels and the granary vaults under the mound. The riot of S.2 happened here.', c:'8, 9, 11', dz:'IV', lv:'sheet 2'},
    {z:11, n:'The Granary Vault', h:true, d:'The deepest store under the church, where the seed grain is kept under lock and the Wardmote decides each winter who eats.', c:'10', dz:'III', lv:'sheet 2'}
  ]
});

// ================= BRACKENREACH =================
P.push({ id:'brackenreach', region:'blackfen', name:'Brackenreach', alias:'Upper Row Lower Market Far Bank Piers Ferrant', unit:5,
  line:'Town · a river freight town at the Causeway’s east end, about ninety in the Upper Row · danger II, III in the Lower Market and on the Far Bank',
  levels:[{
    name:'Sheet 1 · The town on its river terrace', note:'1 square = 50 m', w:180, h:110, ground:'grass', bar:10, gridStep:10,
    areas:[ {k:'water', p:[[0,70],[180,62],[180,84],[0,92]]}, {k:'water', p:[[120,0],[136,0],[140,64],[124,66]]},
      {z:1, k:'street', r:[0,24,24,8], lab:[10,28]},
      {z:2, k:'room', r:[30,30,90,10], lab:[75,35], cells:15}, {k:'street', r:[24,40,96,6]},
      {z:3, k:'yard', r:[8,36,22,22], lab:[19,47]},
      {z:4, k:'ruin', r:[30,50,80,18], lab:[70,59], cells:10, rows:2},
      {z:5, k:'ruin', r:[60,10,30,16], lab:[75,18], cells:6, rows:2},
      {z:6, k:'ruin', r:[96,12,20,14], lab:[106,19]},
      {z:8, k:'ruin', r:[140,90,36,16], lab:[158,98]}, {k:'room', r:[140,94,36,4], noz:true} ],
    marks:[ ...[100,110,120,130,140].map((x,i)=>({t:'pillar', at:[x,78-(i*1.6)], s:1.3})), {t:'well', at:[15,43]}, {t:'stone', at:[24,52]}, {t:'boat', at:[60,74]}, {t:'pool', at:[40,20]}, {t:'pool', at:[46,22]}, {t:'nest', at:[164,99]}, {t:'danger', at:[106,22]}, {t:'board', at:[22,28]} ],
    routes:[ {k:'road', pts:[[0,28],[24,28],[30,40]]}, {k:'secret', pts:[[96,76],[144,72],[160,90]]}, {k:'track', pts:[[60,46],[60,52]]}, {k:'track', pts:[[24,30],[24,0]]} ],
    zones:[ {z:7, at:[120,82], n:'the bridge'}, {z:9, at:[132,8], n:'the weir'} ],
    text:[ {at:[2,22], s:'the Causeway comes down', sz:10, soft:true, a:'start'}, {at:[24,4], s:'the Salt Trace south', sz:10, soft:true, a:'start'}, {at:[75,27.5], s:'ladders pulled in at dark', sz:10, soft:true}, {at:[120,88], s:'five piers and a rope', sz:10, acc:true}, {at:[40,26], s:'tan pits', sz:10, soft:true} ],
    cap:'A long riverside town reduced to one barricaded street. Fixing the weir would drain the Lower Market in a season, and the Upper Row would lose its salvage trade.'
  }],
  key:[
    {z:1, n:"The Causeway's end", d:'Where the road comes down onto the river terrace. The old toll post, empty.', c:'2, 3', dz:'II'},
    {z:2, n:'The Upper Row', h:true, d:'A single street of shopfronts barricaded with doors, carts and bridge planking. Ladders to first-floor entrances, pulled inside at night. About ninety people.', c:'1, 3, 4', dz:'II'},
    {z:3, n:'The livestock square', d:'Empty pens, a locked well, and the market cross where salvage access is bought and sold. Piers Ferrant sells ladder passage here.', c:'1, 2', dz:'I'},
    {z:4, n:'The Lower Market', d:'Drowned streets below the Row: roofless stores and flooded cellars by plank and boat. Salvage, eels, floors that give way.', c:'2, 7', dz:'III'},
    {z:5, n:'The tannery quarter', d:'Pits that still stink after thirty years, a drying loft, and lime enough to cure a hundred hides, which the town keeps secret.', c:'2', dz:'II'},
    {z:6, n:"The wheelwright's yard", d:'The best seasoned timber in the fen under a failing roof that will come down on whoever takes it.', c:'2', dz:'III'},
    {z:7, n:'The bridge', d:'Five stone piers and a rope, hand over hand above fast water.', c:'4, 8', dz:'III'},
    {z:8, n:'The Far Bank', d:'Cut-off workshops: smithy, cooperage, a ropewalk with its long shed intact. Greymaw den in the ropewalk.', c:'7', dz:'III'},
    {z:9, n:'The weir', d:'The broken weir upstream, where the river comes down in a white roar.', c:'the river', dz:'IV'}
  ]
});

// ================= MEREWICK =================
P.push({ id:'merewick', region:'blackfen', name:'Merewick', alias:'Mara Venn record room mill', unit:5,
  line:'Village · a working mill village on a tributary at the fen’s rising edge · held by its households · danger I',
  levels:[{
    name:'Sheet 1 · The village', note:'1 square = 25 m', w:140, h:100, ground:'grass', bar:4, gridStep:5,
    areas:[ {k:'water', p:[[0,40],[60,44],[140,40],[140,50],[60,54],[0,50]]}, {z:2, k:'water', p:[[30,20],[56,18],[60,42],[28,40]], lab:[44,30]},
      {k:'water', p:[[56,24],[90,26],[92,30],[58,28]]},
      {z:3, k:'room', r:[58,32,12,10], lab:[64,37]}, {z:4, k:'hall', r:[80,8,20,14], lab:[90,15]}, {z:5, k:'room', r:[104,6,10,8], noz:false, lab:[109,10]}, {k:'room', r:[104,18,10,8]}, {k:'room', r:[118,10,10,8]},
      {z:6, k:'reed', p:[[60,60],[140,56],[140,96],[60,96]], lab:[100,78]}, {z:7, k:'room', r:[80,26,8,6], lab:[84,29]} ],
    marks:[ {t:'furnace', at:[56,37], s:.9}, {t:'table', r:[60,33,8,2]}, {t:'board', at:[86,12]}, {t:'loot', at:[94,12], label:'chests with three keys'}, {t:'deadtree', at:[100,60]}, {t:'deadtree', at:[124,58]}, {t:'stone', at:[80,62]}, {t:'grave', at:[90,30]} ],
    routes:[ {k:'road', pts:[[20,96],[20,46],[30,46]]}, {k:'track', pts:[[20,46],[20,0]]}, {k:'track', pts:[[70,36],[84,22]]} ],
    zones:[ {z:1, at:[20,58], n:'patched bridge'} ],
    text:[ {at:[70,98], s:"boundaries run from a missing post to a bent willow; Eda's grant among them", sz:10, soft:true}, {at:[74,22], s:'diversion channel', sz:10, soft:true} ],
    cap:'A mill on a moving stream, a chapel with a record room, and plots downstream whose boundaries are argued every season. The miller levels his measures on an open table so anyone can watch.'
  }],
  key:[
    {z:1, n:'The patched bridge', d:'Kept by the miller’s duty. Its supports shift every winter.', c:'2, 6', dz:'II'},
    {z:2, n:'The millpond and the diversion channel', d:'Where upstream runoff and debris start every quarrel.', c:'3', dz:'II'},
    {z:3, n:'The mill', d:'Wheel turning; the miller’s measures on an open table.', c:'2, 4', dz:'I'},
    {z:4, n:'The chapel and the record room', h:true, d:'Mara Venn’s stitched books between boards, the copies with their presenters and witnesses, the shared fragments in chests with three keys.', c:'3, 5', dz:'I'},
    {z:5, n:'The higher houses', d:'Where households keep their own scraps sewn into gloves, crocks and curtain cloth.', c:'4', dz:'I'},
    {z:6, n:'The reed plots', d:'Downstream, each boundary from a missing post to a bent willow.', c:'1', dz:'I'},
    {z:7, n:"The gravedigger's shed", d:'Burial scraps grouped by place and time in wrappers.', c:'4', dz:'I'}
  ]
});

// ================= THE DROWNED LANTERN =================
P.push({ id:'drowned-lantern', region:'blackfen', name:'The Drowned Lantern', alias:'Corwen Dole tally wall Ashbound band', unit:1,
  line:'Small complex · a ruined coaching inn half sunk in its mere in the east fen · held by the Ashbound band · danger III',
  glance:'Two sheets: the inn on its island, and the cellars under it.',
  levels:[{
    name:'Sheet 1 · The island and the inn', note:'1 square = 4 m', w:100, h:70, ground:'water', bar:10, gridStep:4,
    areas:[ {k:'ground', p:[[16,10],[86,8],[92,58],[12,62]]}, {z:1, k:'deck', r:[0,30,18,6], lab:[8,33]},
      {z:2, k:'ruin', r:[22,14,30,40], lab:[37,42], cells:3}, {z:3, k:'hall', r:[56,16,26,18], lab:[64,25]}, {k:'ruin', r:[56,34,26,20]},
      {z:5, k:'room', c:[84,14,5], lab:[84,14]} ],
    walls:[ {pts:[[56,16],[82,16],[82,34],[56,34],[56,16]], w:3.5} ],
    doors:[ {at:[56,26], o:'v', w:3}, {at:[69,34], w:3, k:'open'} ],
    stairs:[ {r:[74,40,6,10], d:'n'} ],
    marks:[ {t:'boat', at:[6,40]}, {t:'cart', at:[30,20]}, {t:'cart', at:[44,20]}, {t:'board', at:[78,18], label:'the tally wall'}, {t:'table', r:[66,18,1.5,12]}, {t:'fire', at:[60,30]}, {t:'light', at:[84,14], s:.8}, {t:'danger', at:[50,58]} ],
    routes:[ {k:'road', pts:[[0,33],[18,33]]}, {k:'main', pts:[[2,33],[30,34],[56,26]], arrow:true} ],
    zones:[ {z:4, at:[70,46], n:'upper floors, open to the sky'} ],
    text:[ {at:[2,26], s:"the Causeway's old spur", sz:10, soft:true, a:'start'}, {at:[84,4], s:'lantern tower: lit over the water', sz:10, soft:true}, {at:[77,52], s:'down to the cellars (sheet 2)', sz:10, soft:true} ],
    cap:'The taproom is the only roofed room above ground. The great lantern in its tower is lit every night and shines across the east fen in fog.'
  },{
    name:'Sheet 2 · The cellars', note:'1 square = 2 m', w:60, h:40, ground:'rock', bar:5, gridStep:2,
    areas:[ {z:6, k:'room', r:[6,6,48,14], lab:[30,13], cells:4}, {z:7, k:'water', r:[6,24,48,12], lab:[30,30]} ],
    walls:[ {pts:[[6,6],[54,6],[54,20],[6,20],[6,6]], w:4}, {pts:[[6,24],[54,24],[54,36],[6,36],[6,24]], w:4} ],
    stairs:[ {r:[48,6,6,6], d:'n'}, {r:[10,19,6,6], d:'n'} ],
    marks:[ {t:'loot', at:[16,10], label:"the Watch's salt"}, {t:'loot', at:[28,10], label:'rope, needles'}, ...[[36,14],[40,14],[44,14]].map(a=>({t:'bed', at:a})), {t:'nest', at:[40,30]}, {t:'heart', at:[24,30], s:.8} ],
    text:[ {at:[30,39], s:'waist-deep black water, eels: Osgar’s end', sz:10, acc:true} ],
    cap:'Stone-vaulted dry cellars where the band sleeps and keeps its stores, and below them the flooded brew-cellar.'
  }],
  key:[
    {z:1, n:'The landing', d:'Where the Causeway’s old spur comes onto the island, and the band’s boat.', c:'2', dz:'II'},
    {z:2, n:'The yard and the stables', d:'Roofless, used for the band’s hand-carts.', c:'1, 3', dz:'II'},
    {z:3, n:'The taproom', d:'The only roofed room above ground, with the tally wall behind the bar: thousands of notches, every share the band has given.', c:'2, 4, 6', dz:'III'},
    {z:4, n:'The upper floors', d:'Open to the sky, where lookouts sit in the rain.', c:'3, 5', dz:'II'},
    {z:5, n:'The lantern tower', d:'A spiral stair to the lamp-room and its glass.', c:'4', dz:'II'},
    {z:6, n:'The dry cellars', d:'Stone-vaulted; the band sleeps and keeps its stores here: the Watch’s salt from the Cold Passing, the Watchhouse’s rope, the healer’s needles.', c:'3, 7', dz:'III', lv:'sheet 2'},
    {z:7, n:'The brew-cellar', h:true, d:'Below the dry cellars, flooded waist-deep and black, with eels.', c:'6', dz:'IV', lv:'sheet 2'}
  ]
});

// ================= THE SALT TRACE AND THE WHITE TREES =================
P.push({ id:'salt-trace', region:'blackfen', name:'The Salt Trace and the White Trees', alias:'Long Wade Ferry Stump Pole Bridge Cinder Factors heronry', unit:250,
  line:'A route and a grove · the salt road south from the Causeway’s east end to the Downs · walked by the Cinder Factors’ carriers · danger II to V at the crossings',
  levels:[{
    name:'Sheet 1 · The Trace, north to south', note:'1 square = 250 m · schematic', w:80, h:160, ground:'reed', bar:8, gridStep:10, north:0,
    areas:[ {z:1, k:'ground', r:[30,0,20,10], lab:[40,5]}, {k:'water', p:[[0,60],[80,56],[80,64],[0,68]]}, {k:'water', p:[[0,92],[80,88],[80,96],[0,100]]}, {k:'water', p:[[0,118],[80,114],[80,120],[0,124]]},
      {z:5, k:'garden', c:[40,138,10], lab:[40,138]}, {z:6, k:'ground', r:[30,150,20,10], lab:[40,155]} ],
    routes:[ {k:'road', pts:[[40,10],[44,40],[36,60],[42,92],[38,118],[40,150]]}, {k:'track', pts:[[44,40],[60,42],[62,60]]} ],
    marks:[ {t:'stone', at:[36,63]}, {t:'boat', at:[42,94]}, {t:'table', r:[34,116,8,1.5]}, ...window.ring(40,138,6,8,0).map(p=>({t:'deadtree', at:p, s:.8})), {t:'ladder', at:[46,134]}, {t:'loot', at:[33,142], label:'fallen salt store'}, {t:'danger', at:[26,62]} ],
    zones:[ {z:2, at:[56,30], n:'embankments'}, {z:3, at:[64,50], n:'towpath'}, {z:4, at:[14,92], n:'three crossings'} ],
    text:[ {at:[52,64], s:'Long Wade (it moves)', sz:10, acc:true, a:'start'}, {at:[52,96], s:'the Ferry Stump', sz:10, soft:true, a:'start'}, {at:[52,122], s:'Pole Bridge', sz:10, soft:true, a:'start'},
           {at:[54,138], s:'the White Trees: herons, the lookout steps', sz:10, soft:true, a:'start'}, {at:[40,13], s:'from Brackenreach', sz:10, soft:true} ],
    cap:'Salt came up this road for centuries. The crossings move: Long Wade has moved twice in ten years. At the White Trees, fresh steps cut in a dead trunk make a lookout over both approaches.'
  }],
  key:[
    {z:1, n:"The Trace's mouth", d:'At the Causeway’s east end by Brackenreach.', c:'2', dz:'I'},
    {z:2, n:'The embankments', d:'Firm in summer, sinking in winter.', c:'1, 3', dz:'II'},
    {z:3, n:'The towpath', d:'Where boats were hauled by horses, now walked.', c:'2, 4', dz:'II'},
    {z:4, n:'The three crossings', d:'Long Wade, a ford that has moved twice in ten years; the Ferry Stump, where a raft is sometimes left; Pole Bridge, lashed poles the Cinder Factors rebuild every spring.', c:'3, 5', dz:'V'},
    {z:5, n:'The White Trees', h:true, d:'The grove, the heron rookery, the fallen salt store, the transfer landing. Steps cut in one trunk make a lookout over both roads. Pim Haddow dies here.', c:'4, 6', dz:'III'},
    {z:6, n:'The southern reach', d:'Where the Trace leaves the fen for the Downs and the sea roads.', c:'5, the Downs', dz:'II'}
  ]
});

// ================= THE CORPSEWAY AND THE TWO CHAPELS =================
P.push({ id:'corpseway', region:'blackfen', name:"The Corpseway, Saint Ebbe's and Saint Leof's", alias:'Weeping Bench vestry press Wick Hollow Crake Ford fifty-one names', unit:2,
  line:'A road and two chapels · the Corpseway west to Saint Orra’s Steps, Saint Ebbe’s at Wick Hollow, Saint Leof’s at Crake Ford · held by the penitents and by nobody · danger II',
  glance:'Three sheets: the road with its bench pairs, Saint Ebbe’s, and Saint Leof’s by its ford.',
  levels:[{
    name:'Sheet 1 · The Corpseway', note:'schematic: twenty-two bench pairs, a mile apart', w:200, h:40, ground:'reed', bar:10, gridStep:10, north:null,
    areas:[ {z:1, k:'ground', r:[180,12,18,16], lab:[189,20]}, {z:5, k:'room', r:[2,14,10,12], lab:[7,20]} ],
    routes:[ {k:'road', pts:[[180,20],[12,20]]} ],
    marks:[ ...Array.from({length:22},(_,i)=>[170-i*7.4,0]).flatMap(([x])=>[{t:'stone', at:[x,15], s:.6},{t:'stone', at:[x,25], s:.6}]), {t:'grave', at:[100,32]} ],
    zones:[ {z:2, at:[120,8], n:'the bench line'}, {z:3, at:[96,34], n:'the Weeping Bench'}, {z:4, at:[30,8], n:'the last mile, on a raised bank'} ],
    text:[ {at:[190,36], s:'parish end, north fen', sz:10, soft:true}, {at:[7,36], s:"Saint Orra's Foot Gate", sz:10, soft:true, a:'start'} ],
    cap:'Paired low stone benches every mile take a stretcher without putting its burden in the mud. The penitents cut names and warnings on them: water beyond a wall, avoid a lower door, the ford has moved.'
  },{
    name:"Sheet 2 · Saint Ebbe's at Wick Hollow", note:'1 square = 2 m', w:60, h:40, ground:'grass', bar:5, gridStep:2,
    areas:[ {k:'yard', r:[4,4,52,32]}, {z:6, k:'hall', r:[16,12,26,12], lab:[26,18]}, {z:7, k:'room', r:[42,12,8,7], lab:[46,15.5]}, {k:'room', r:[42,19,8,5], n:'oil store', noz:true, nsz:10} ],
    walls:[ {pts:[[16,12],[50,12],[50,24],[16,24],[16,12]], w:3} ],
    doors:[ {at:[16,18], o:'v', w:3, k:'door'}, {at:[42,15.5], o:'v', w:2} ],
    marks:[ {t:'grave', at:[10,30], label:'Wilkin'}, {t:'table', r:[36,15,3,6]}, {t:'loot', at:[46,14], label:'the vestry press'}, {t:'bell', at:[30,32], label:'bell buried, S.1', s:.8} ],
    text:[ {at:[12,10], s:'targe over the door', sz:10, soft:true} ],
    cap:'Kept open nineteen years by its cleaner after Father Anselm Crewe left in S.22 with the silver lamp. In the vestry press: the Watch’s fair copies of each winter’s admittance roll.'
  },{
    name:"Sheet 3 · Saint Leof's at Crake Ford", note:'1 square = 5 m', w:60, h:40, ground:'grass', bar:4, gridStep:2,
    areas:[ {k:'water', p:[[0,16],[60,14],[60,22],[0,24]]}, {z:8, k:'hall', r:[24,4,14,9], lab:[31,8.5]}, {k:'yard', r:[40,2,16,11], cells:6, rows:2}, {z:9, k:'ruin', r:[6,28,48,10], lab:[30,33], cells:8} ],
    doors:[ {at:[31,13], w:3, k:'sealed'} ],
    marks:[ {t:'stone', at:[30,19], s:1.2, label:'the ford-stone', ly:4} ],
    routes:[ {k:'track', pts:[[30,13],[30,28]]} ],
    text:[ {at:[48,1.5], s:'fifty-one graves, all named', sz:10, soft:true}, {at:[31,1.5], s:'doors nailed from outside', sz:10, acc:true} ],
    cap:'Every year on the longest night someone comes to the ford-stone and says fifty-one names in order. Ottor Blewitt’s mother and two sisters are among them.'
  }],
  key:[
    {z:1, n:'The parish end', d:'At the edge of the north fen.', c:'2', dz:'I'},
    {z:2, n:'The bench line', d:'Twenty-two pairs of low stone benches a mile apart, cut with names and warnings.', c:'1, 3, 4', dz:'II'},
    {z:3, n:'The Weeping Bench', d:'Where the penitents leave the names of the people they could not carry.', c:'2', dz:'I'},
    {z:4, n:'The last mile', d:'On a raised bank to the Foot Gate.', c:'2, 5', dz:'II'},
    {z:5, n:"Saint Orra's Foot Gate", d:'See Saint Orra’s Steps.', c:'4', dz:'I'},
    {z:6, n:"Saint Ebbe's nave", d:'The altar cloth boiled for rags.', c:'7', dz:'I', lv:'sheet 2'},
    {z:7, n:'The vestry and its press', h:true, d:'The fair copies of each winter’s admittance roll: proof of who revised the record.', c:'6', dz:'I', lv:'sheet 2'},
    {z:8, n:"Saint Leof's chapel", d:'Doors nailed shut from outside since S.2. Fifty-one died inside its threshold.', c:'9', dz:'II', lv:'sheet 3'},
    {z:9, n:'Crake Ford', d:'About forty people who do not open their doors to strangers.', c:'8', dz:'II', lv:'sheet 3'}
  ]
});

// ================= SMALL SITES =================
P.push({ id:'stakeby', region:'blackfen', name:'Stakeby', alias:'stake-hands driving frame the count', unit:1,
  line:'Hamlet on piles in the drowned middle, reached only by the dry ways · broken up in S.29, a few old hands left at most · danger II',
  levels:[{
    name:'Sheet 1 · The hamlet', note:'1 square = 4 m', w:80, h:80, ground:'water', bar:10, gridStep:4,
    areas:[ ...window.ring(40,40,16,6,Math.PI/6).map((p,i)=>({k:'deck', r:[p[0]-5,p[1]-4,10,8], z:i===0?3:undefined, lab:i===0?[p[0],p[1]]:undefined, noz:i!==0})), {z:2, k:'deck', r:[2,36,12,8], lab:[8,40]}, {z:4, k:'deck', c:[40,40,5]} ],
    marks:[ ...window.ring(40,40,30,40,0).map(p=>({t:'col', at:p, s:.55})), {t:'ladder', at:[40,40], s:1.2}, ...[[60,70],[64,72],[68,70]].map(a=>({t:'col', at:a, s:.9})) ],
    routes:[ {k:'track', pts:[[0,40],[14,40],[24,40]]}, {k:'track', pts:window.ring(40,40,16,6,Math.PI/6).concat([window.ring(40,40,16,6,Math.PI/6)[0]])} ],
    zones:[ {z:1, at:[40,6], n:'the count'}, {z:5, at:[58,64], n:'stake-yards under the houses'}, {z:6, at:[66,76], n:'burial stakes'} ],
    text:[ {at:[2,32], s:'from the dry ways', sz:10, soft:true, a:'start'}, {at:[40,50], s:'driving frame', sz:10, soft:true} ],
    cap:'A ring of drowned stakes the stake-hands call the count; six houses on oak piles joined by plank walks; the driving frame in the middle where the young learned to drive. The hamlet broke up in the autumn of S.29, when the Watch’s salt stopped.'
  }],
  key:[ {z:1, n:'The count', d:'The outer ring of drowned stakes.', c:'2', dz:'II'}, {z:2, n:'The landing', d:'Where the dry ways arrive.', c:'1, 3', dz:'I'}, {z:3, n:'The six houses', d:'On oak piles, joined by plank walks.', c:'2, 4', dz:'I'},
        {z:4, n:'The driving frame', h:true, d:'A tall timber tripod with a beetle on a rope where the young learned to drive. If any old hand is still here, the last whole stake-word is here too.', c:'3', dz:'I'}, {z:5, n:'The stake-yards', d:'Under each house, seasoned oak kept wet so it will not split.', c:'3', dz:'I'},
        {z:6, n:'The burial stakes', d:'Each dead stake-hand marked by a stake driven without the word, so it will go down.', c:'3', dz:'I'} ]
});
P.push({ id:'tavins', region:'blackfen', name:"Tavin's road station and Alder Fold", unit:2,
  line:'A ruined road station and three empty farmsteads on the south road · empty · danger II',
  levels:[{
    name:'Sheet 1 · The station and the fold', note:'1 square = 10 m', w:100, h:60, ground:'grass', bar:5, gridStep:5,
    areas:[ {z:1, k:'room', r:[8,10,18,8], lab:[17,14], cells:4}, {k:'room', r:[8,22,10,8], n:"keeper's house", noz:true, nsz:10}, {z:2, k:'garden', p:[[50,6],[96,8],[94,54],[48,50]], lab:[72,10]},
      ...[[56,18,12,8],[74,28,12,8],[60,38,12,8]].map((r,i)=>({k:'room', r, z:i===0?3:undefined, noz:i!==0, lab:i===0?[62,22]:undefined})) ],
    marks:[ {t:'well', at:[24,26], label:'TAVIN KEPT THIS. KEEP IT.'}, ...[[54,14],[88,16],[52,46],[90,46],[70,20],[86,36]].map(a=>({t:'tree', at:a})), {t:'bed', at:[78,32]} ],
    routes:[ {k:'road', pts:[[0,34],[40,34],[100,34]]}, {k:'track', pts:[[40,34],[44,4],[60,0]]} ],
    text:[ {at:[52,2], s:'the old charcoal path: Oren Vey went this way', sz:10, acc:true, a:'start'}, {at:[80,40], s:'a wedding blanket on a bed', sz:10, it:true, soft:true} ],
    cap:'The well is still good. Alder Fold’s doors are shut, a dog’s bowl by a step.'
  }],
  key:[ {z:1, n:"Tavin's road station", d:'A Crown post: stone stable, well and keeper’s house, kept by Tavin until S.2.', c:'2', dz:'II'}, {z:2, n:'The alder carr', d:'The path into Alder Fold.', c:'1, 3', dz:'II'}, {z:3, n:'Alder Fold', h:true, d:'Three farmsteads left in the first autumn and never come back to.', c:'2', dz:'II'} ]
});
P.push({ id:'moss-hythe', region:'blackfen', name:'Moss Hythe', alias:'Brede last stack cutters peat banks Amis Brough cairn', unit:5,
  line:'The cutters’ banks on the high fen about 7 miles north of the Watchhouse · one woman, Brede, in the gang’s turf hut · danger II, V on the moss',
  levels:[{
    name:'Sheet 1 · The banks, the hut and the last stack', note:'1 square = 20 m', w:100, h:60, ground:'reed', bar:5, gridStep:5,
    areas:[ ...[12,22,32].map(y=>({k:'cinder', r:[10,y,52,4], noz:true})), {z:3, k:'room', r:[70,22,10,8], lab:[75,26]}, {k:'heap', c:[88,28,5], noz:true}, {z:4, k:'water', c:[40,48,6], lab:[40,48]} ],
    marks:[ {t:'heart', at:[88,28], s:.8}, {t:'danger', at:[48,52]}, {t:'fire', at:[75,33], s:.7}, {t:'stone', at:[24,46]} ],
    routes:[ {k:'track', pts:[[100,58],[84,40],[78,31]]}, {k:'track', pts:[[70,26],[62,24]]} ],
    zones:[ {z:1, at:[90,46], n:''}, {z:2, at:[36,8], n:'the cut banks'}, {z:5, at:[24,41], n:''} ],
    text:[ {at:[98,55], s:'track down to the Watchhouse', sz:10, soft:true, a:'end'}, {at:[40,58], s:'the sink: a skin of moss over water', sz:10, acc:true}, {at:[88,37], s:'the last stack', sz:10, it:true, soft:true}, {at:[24,50], s:'the cutters’ cairn', sz:10, soft:true} ],
    cap:'A gang of six cut these banks. Amis Brough went through the moss into a sink in S.24, and three more died of the cough. Brede lives alone in the gang’s hut beside the stack cut in the last thaw.'
  }],
  key:[ {z:1, n:'The track up from the Watchhouse', d:'About seven miles over the high fen.', c:'3', dz:'II'},
        {z:2, n:'The cut banks', d:'Long black peat faces, striped brown and black, old stacks gone grey. Bog-oak in the cut faces.', c:'3, 5', dz:'II'},
        {z:3, n:'The hut and the last stack', h:true, d:'The gang’s turf hut, where Brede lives alone, and she coughs. Beside it the stack cut in the last thaw: dry peat enough for the Watchhouse hearth all winter, 23 kg to a carry. She will not give it to a refuge that argues every winter about letting coughers in.', c:'1, 2', dz:'I'},
        {z:4, n:'The sink', d:'Where Amis Brough, the gang’s eldest, went through a skin of moss in S.24, marked by a slane left standing in the moss.', c:'2', dz:'V'},
        {z:5, n:'The cutters’ cairn', d:'Where the gang left a turf for what lives in the water. It does nothing, and the cutters leave it anyway.', c:'2', dz:'I'} ]
});
P.push({ id:'lost-towns', region:'blackfen', name:'The four lost towns', alias:'Reedwake Nailhouse Bellwether Yard Nine Stakes return-bread Haskett Odo Starke', unit:5,
  line:'Reedwake, the Nailhouse, Bellwether Yard and the Nine Stakes · names in the archive, everything else new · danger I to II',
  levels:[{
    name:'Sheet 1 · Reedwake, the moorings', note:'1 square = 20 m', w:60, h:40, ground:'water', bar:5, gridStep:2,
    areas:[ {z:2, k:'room', r:[40,4,14,8], lab:[47,8]}, {z:3, k:'deck', r:[6,26,16,8], lab:[14,30]} ],
    marks:[ ...Array.from({length:6},(_,r)=>Array.from({length:8},(_,c)=>({t:'col', at:[8+c*4,4+r*3.4], s:.6}))).flat(), {t:'boat', at:[36,22]}, {t:'boat', at:[30,32]}, {t:'loot', at:[20,7], label:'a stone where a loaf sat'} ],
    zones:[ {z:1, at:[22,18], n:'the posts'} ],
    cap:'Mooring posts in rows like a drowned forest. Some posts still get bread.'
  },{
    name:'Sheet 2 · The Nailhouse', note:'1 square = 10 m', w:60, h:40, ground:'water', bar:5, gridStep:2,
    areas:[ {k:'ground', c:[30,20,17]}, {z:1, k:'hall', r:[22,12,14,10], lab:[29,17]}, {z:2, k:'yard', r:[14,24,14,8], lab:[21,28]}, {z:3, k:'room', r:[36,12,8,6], lab:[40,15]}, {z:4, k:'water', r:[34,24,10,6], lab:[39,27]} ],
    marks:[ {t:'furnace', at:[26,15]}, {t:'anvil', at:[32,19]} ],
    cap:'A village of smiths on a low island. The forge house has a roof of iron nail-plates. The Haskett family.'
  },{
    name:'Sheet 3 · Bellwether Yard', note:'1 square = 10 m', w:60, h:40, ground:'grass', bar:5, gridStep:2,
    areas:[ ...window.ring(30,20,13,16,0).map(p=>({k:'yard', r:[p[0]-2.5,p[1]-2.5,5,5], noz:true})), {z:2, k:'hall', r:[46,2,12,8], lab:[52,6]} ],
    marks:[ {t:'tower', at:[30,20], s:.8, label:'the bell post'} ],
    zones:[ {z:1, at:[12,36], n:'the pen ring'} ],
    cap:'Stone pens in a great ring, a drovers’ hall, and a post from which a bell once hung.'
  },{
    name:'Sheet 4 · The Nine Stakes', note:'1 square = 10 m', w:60, h:40, ground:'reed', bar:5, gridStep:2,
    areas:[ {z:2, k:'room', r:[8,4,30,6], lab:[23,7], cells:6}, {z:3, k:'yard', r:[42,4,14,10], lab:[49,9]} ],
    marks:[ ...window.ring(30,26,10,9,0).map(p=>({t:'col', at:p, s:1})), {t:'stone', at:[30,26], label:'the bargain stone'} ],
    zones:[ {z:1, at:[14,26], n:'the nine stakes'} ],
    cap:'Nine boundary stakes driven by Stakeby in the old way mark the village’s peat rights.'
  }],
  key:[ {z:'R', n:'Reedwake', d:'1 the posts in rows; 2 the boat-shed on its island; 3 the chapel barge grounded in the mud. Return-bread left on mooring posts.', c:'', dz:'II'},
        {z:'N', n:'The Nailhouse', d:'1 the forge house with its nail-plate roof; 2 the scrap yard; 3 the nail-loft; 4 the flooded bog-iron pits.', c:'', dz:'I'},
        {z:'B', n:'Bellwether Yard', d:'1 the ring of stone pens; 2 the drovers’ hall; the bell post in the middle. Drovers say a wether bell from Hob’s Height brings a flock home through fog.', c:'', dz:'II'},
        {z:'S', n:'The Nine Stakes', d:'1 the nine stakes; 2 the cutters’ row; 3 the drying racks; the bargain stone where trades are sworn.', c:'', dz:'II'} ]
});
}
