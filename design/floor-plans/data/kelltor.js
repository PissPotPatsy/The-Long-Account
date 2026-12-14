// Kell Tor from the inside: four more sheets and fifteen key entries, drawn from the design the owner approved
// (data/places/kell-tor.json; rulings O34 and O35, 2026-12-14). Loaded after detail.js. The room sizes and where each
// room sits inside the walls are new drawing, laid over the dashed boxes of Sheet 1. What is behind the three walls
// is never seen, named, drawn or described, here or anywhere.
(() => {
  const p = window.PLANS.find(q => q.id === 'kell-tor'); if (!p) { console.warn('kelltor: no plan'); return; }
  const hand = (x, y, s = 1) => [{ k: 'iron', r: [x - 1 * s, y, 2 * s, 1.5 * s] }, ...[0, 1, 2, 3].map(i => ({ k: 'iron', r: [x - 1 * s + i * 0.53 * s, y - 1.6 * s + (i === 0 || i === 3 ? 0.3 * s : 0), 0.4 * s, 1.7 * s] })), { k: 'iron', r: [x + 1.08 * s, y + 0.2 * s, 0.4 * s, 1.0 * s] }];
  p.line = 'Great complex, sealed · the oldest Citadel, on a crag over a black tarn that never freezes · held by two keepers · opened only after the main ending (O34) · danger unknown';
  p.glance = 'The outside is as the atlas gives it. The inside is drawn from the design approved on 2026-12-14 (O35): the upper house, the Marne library, the pump shaft down to the Mark, and the eighth level. Below the Mark there is only water, and what the plan chest draws.';
  p.design = ['The atlas’s rule holds in the books: Kell Tor is never entered in the novel. In the game it opens late, after the main ending (O34), and the thing sealed below is shown by its signs only.',
    'Sheets 2 to 5 are drawn from the approved design. Where each room sits inside the walls, and its size, is new drawing over the dashed boxes of Sheet 1.',
    'Ways in, from the design: bread on the gate’s step and the keepers’ door; the Reserve’s culvert when the tarn is let down; the Drowned Mile at the bottom of a Draw.'];
  p.fabric = Object.assign({}, p.fabric, { 'Inside': 'Dressed black stone, swept. The upper house steams where the pumped water runs. Below, ten levels numbered down from the pithead, dry to the eighth; the Ninth Stair goes down into water held at the Mark.' });
  const s1 = p.levels[0];
  s1.doors = (s1.doors || []).concat([{ at: [100, 65.8], w: 2.4, k: 'secret' }]);
  s1.text = (s1.text || []).concat([{ at: [110, 72], s: 'the keepers’ door', sz: 10, acc: true, a: 'start' }]);
  s1.text.forEach(t => { if (t.s === 'deep levels below: unknown') t.s = 'deep levels below: Sheets 4 and 5'; });
  s1.areas.forEach(a => { if (a.n === 'granaries in the crag') a.n = 'granaries, empty'; });

  // ---- Sheet 2: the upper house
  const bays = []; for (let row = 0; row < 2; row++) for (let i = 0; i < 7; i++) bays.push({ k: 'room', r: [70 + i * 7, 22 + row * 15, 7, 11] });
  p.levels.push({ name: 'Sheet 2 · The upper house, inside the walls', note: '1 square = 25 m · where the rooms sit is new drawing', w: 172, h: 124, ground: 'cinder', bar: 10, gridStep: 10,
    areas: [ { k: 'rock', p: [[10,0],[150,0],[172,36],[166,108],[118,124],[40,124],[0,96],[0,24]] },
      { k: 'street', p: [[18,16],[142,12],[166,44],[158,104],[114,116],[46,112],[10,88],[6,32]] },
      { z: 9, k: 'hall', r: [20, 28, 36, 28], n: 'the Marne library', lab: [38, 40] },
      ...bays, { z: 5, k: 'street', r: [70, 33, 49, 4], n: 'the granaries: fourteen bays, swept bare', lab: [94.5, 15] },
      { z: 4, k: 'hall', r: [26, 72, 28, 18], n: 'the assay house', lab: [40, 79] },
      { k: 'garden', r: [60, 92, 50, 4] }, { k: 'garden', r: [62, 98, 48, 4] }, { z: 6, k: 'garden', r: [66, 104, 42, 4], n: 'the warm beds', lab: [87, 89] },
      { z: 7, k: 'hall', r: [120, 70, 34, 26], n: 'the Wheel Hall', lab: [137, 74] },
      { k: 'water', p: [[140,96],[144,96],[146,107],[142,108]] },
      { z: 8, k: 'room', c: [134, 26, 5], n: 'the beacon tower', lab: [134, 36] } ],
    walls: [ [[18,16],[142,12],[166,44],[158,104],[114,116],[46,112],[10,88],[6,32],[18,16]] ],
    doors: [ { at: [50, 112.3], w: 8, k: 'sealed' }, { at: [130, 111.6], w: 3, k: 'secret' }, { at: [38, 56], w: 3, k: 'door' }, { at: [40, 72], w: 3, k: 'door' }, { at: [126, 70], w: 3, k: 'door' }, { at: [134, 31], w: 2, k: 'door' } ],
    stairs: [ { r: [146, 82, 5, 10], d: 'n' } ],
    marks: [ { t: 'winding', at: [126, 86] }, { t: 'winding', at: [133, 86] }, { t: 'winding', at: [140, 86], label: 'three treadwheels', ly: 6 }, { t: 'shaft', at: [148, 78], s: .7 },
      { t: 'grate', at: [142, 99] }, { t: 'loot', at: [48, 84], label: 'the seed chest', ly: 4 }, { t: 'table', r: [29, 84, 6, 4] }, { t: 'table', r: [42, 100, 10, 2] } ],
    zones: [ { z: 3, at: [50, 104], n: 'the gate, from the inside' } ],
    text: [ { at: [47, 96.5], s: 'the bench, and the banner', sz: 10, soft: true }, { at: [148.5, 94.5], s: 'stair down', sz: 9, soft: true }, { at: [137, 118], s: 'the keepers’ door, at the wall’s foot', sz: 10, acc: true }, { at: [152, 101], s: 'sluice to the Reserve', sz: 10, soft: true, a: 'start' },
      { at: [94.5, 52], s: 'every tally: ‘Out. To the tenth.’', sz: 10, it: true }, { at: [87, 111.5], s: 'two terraces still dug; the rest gone to moss', sz: 10, soft: true }, { at: [38, 24], s: 'the house’s only glass', sz: 10, soft: true },
      { at: [86, 121.5], s: 'south: the wall, and below it the Reserve', sz: 10, it: true, soft: true } ],
    cap: 'The back of the blank gate carries two hundred and twelve hands pressed into the mortar while it was soft. The granaries are empty: the seven years of grain went down in one week of the autumn of S.1. The house has lived since on the warm beds.' });

  // ---- Sheet 3: the Marne library
  const rods = []; for (let i = 0; i < 14; i++) rods.push({ k: 'iron', r: [16 + i * 5.8, 12, 0.5, 18] });
  p.levels.push({ name: 'Sheet 3 · The Marne library', note: '1 square = 10 m · high in the west of the crag', w: 112, h: 88, ground: 'rock', bar: 10, gridStep: 10,
    areas: [ { k: 'rock', p: [[0,0],[112,0],[112,88],[0,88]] },
      { z: 11, k: 'hall', r: [12, 10, 86, 22], n: 'the Hanging Walls', lab: [55, 34.5] }, ...rods,
      { z: 10, k: 'room', r: [12, 38, 30, 24], n: 'the wall books', lab: [27, 44] },
      { z: 12, k: 'room', r: [44, 38, 24, 24], n: 'the plan chest', lab: [56, 44] },
      { z: 13, k: 'room', r: [70, 38, 28, 24], n: 'the clerk’s desk', lab: [84, 44] },
      { k: 'street', r: [12, 64, 86, 12] } ],
    walls: [ [[12,10],[98,10],[98,76],[12,76],[12,10]] ],
    doors: [ { at: [55, 76], w: 4, k: 'door' }, { at: [27, 62], w: 3, k: 'door' }, { at: [56, 62], w: 3, k: 'door' }, { at: [84, 62], w: 3, k: 'door' }, { at: [55, 32], w: 4, k: 'open' } ],
    marks: [ { t: 'board', at: [18, 52] }, { t: 'board', at: [24, 52] }, { t: 'board', at: [30, 52] }, { t: 'board', at: [21, 57], s: .9 }, { t: 'board', at: [27, 57], s: .9 },
      { t: 'table', r: [50, 50, 12, 7] }, { t: 'table', r: [76, 49, 10, 5] }, { t: 'chair', at: [81, 56.5] }, { t: 'loot', at: [92, 57], label: 'sealed rolls', ly: -4, lacc: true } ],
    text: [ { at: [27, 48.5], s: 'three for Kell Tor, two for Hob’s Height', sz: 9, soft: true }, { at: [56, 60], s: 'every level, to the span', sz: 9, soft: true }, { at: [8, 21], s: 'glass', sz: 10, soft: true },
      { at: [55, 8], s: 'rubbings on rods, each the full size of its wall, generation behind generation', sz: 10, it: true }, { at: [55, 71], s: 'gallery', sz: 10, soft: true }, { at: [55, 82], s: 'from the upper house', sz: 10, soft: true },
      { at: [84, 48], s: 'house roll · letter-book · the last record', sz: 9, soft: true } ],
    cap: 'The Marnes kept the record of every walled gallery three ways. Every drawing of the tenth level in the plan chest stops at three walls, each drawn as a flat hand. Three rods in the Hanging Walls are empty; their rolls are in the rack under the desk, sealed, with an order: ‘Not to be hung. Not to be burned.’' });

  // ---- Sheet 4: the pump shaft, in section
  const lv = (n) => 24 + n * 10, drifts = []; for (let n = 1; n <= 8; n++) { drifts.push({ k: 'street', r: [22, lv(n), 36, 3] }); drifts.push({ k: 'street', r: [70, lv(n), n === 8 ? 18 : 30, 3] }); }
  p.levels.push({ name: 'Sheet 4 · In section: the pump shaft, levels one to ten', note: 'heights exaggerated · below the Mark, drawn only as the plan chest draws it', w: 124, h: 148, ground: 'sky', bar: 10, gridStep: 10, north: null,
    areas: [ { k: 'rock', p: [[0,22],[30,18],[94,18],[124,24],[124,148],[0,148]] }, { k: 'water', e: [108, 21.5, 13, 2.5] },
      { z: 7, k: 'hall', r: [46, 9, 34, 11], n: 'the Wheel Hall', lab: [63, 6] },
      { k: 'void', r: [58, 20, 6, 86] }, { k: 'street', r: [64, 20, 4, 86] }, ...drifts,
      { z: 15, k: 'hall', r: [90, 101, 24, 7], n: 'the Lodges’ station', lab: [102, 98.5] },
      { k: 'water', r: [58, 106, 10, 21] }, { k: 'water', r: [22, 114, 80, 3] }, { k: 'water', r: [20, 124, 82, 3] }, { k: 'water', r: [114, 104, 8, 4] },
      { k: 'room', p: [[44,123.8],[44,119],[52,118],[53,123.8]] },
      { k: 'water', r: [23, 127, 3, 6] }, { k: 'water', r: [31, 127, 3, 6] }, { k: 'water', r: [39, 127, 3, 6] },
      ...hand(24.5, 135.6, .9), ...hand(32.5, 135.6, .9), ...hand(40.5, 135.6, .9),
      { k: 'iron', r: [65.6, 100, 0.8, 9] } ],
    doors: [ { at: [89, 105.5], o: 'v', w: 3, k: 'secret' } ],
    marks: [ { t: 'winding', at: [54, 15], s: .8 }, { t: 'winding', at: [63, 15], s: .8 }, { t: 'winding', at: [72, 15], s: .8 } ],
    zones: [ { z: 14, at: [16, lv(4) + 1.5], n: 'levels one to seven' }, { z: 16, at: [94, 110.5], n: 'the Ninth Stair' }, { z: 17, at: [108, 125.5], n: 'the Drowned Levels' } ],
    text: [ ...[1,2,3,4,5,6,7,8].map(n => ({ at: [104, lv(n) + 2.6], s: ['one','two','three','four','five','six','seven','eight'][n - 1], sz: 10, soft: true })), { at: [112, 116.6], s: 'nine', sz: 10, soft: true }, { at: [112, 122.5], s: 'ten', sz: 10, soft: true },
      { at: [70, 111.2], s: 'the Mark', sz: 11, acc: true, a: 'start' }, { at: [70, 99], s: 'the Staff', sz: 10, soft: true, a: 'start' }, { at: [108, 16.5], s: 'the Reserve', sz: 10, it: true },
      { at: [42.5, 121.6], s: 'the dry stope: seven years of grain', sz: 10, acc: true, a: 'end' }, { at: [32.5, 141.5], s: 'three walls, each drawn as a flat hand', sz: 10, it: true }, { at: [32.5, 146], s: 'nothing is drawn past the hand', sz: 10, soft: true },
      { at: [40, 28], s: 'worked out, dry, warm and empty', sz: 10, soft: true }, { at: [55, 60], s: 'pumps', sz: 9, soft: true }, { at: [73, 60], s: 'stair', sz: 9, soft: true } ],
    cap: 'Rag-and-chain pumps in stages, each lifting to a cistern and the next lifting from it. The water is held at the Mark on the Staff, at the head of the Ninth Stair. Levels nine and ten are under it and are known only from the plan chest: the three walled galleries on the tenth, and beside them the dry stope, which holds its air like a bell.' });

  // ---- Sheet 5: level eight and the head of the Ninth Stair
  p.levels.push({ name: 'Sheet 5 · Level eight, and the head of the Ninth Stair', note: '1 square = 10 m · the last dry level', w: 144, h: 92, ground: 'rock', bar: 10, gridStep: 10,
    areas: [ { k: 'rock', p: [[0,0],[144,0],[144,92],[0,92]] },
      { k: 'street', r: [18, 44, 86, 5] }, { k: 'ruin', r: [46, 51, 16, 12] }, { k: 'ruin', r: [72, 51, 14, 10] }, { k: 'ruin', r: [30, 32, 12, 10] },
      { z: 15, k: 'hall', r: [58, 12, 46, 22], n: 'the Kell Tor station of the Hewers’ Road', lab: [81, 5.5] },
      { k: 'street', r: [104, 19, 14, 7] }, { k: 'water', r: [116, 16, 26, 13] },
      { k: 'street', r: [68, 34, 5, 10] },
      { k: 'water', p: [[6,62],[30,62],[30,84],[6,84]] } ],
    doors: [ { at: [70.5, 44], w: 3, k: 'secret' }, { at: [70.5, 34], w: 3, k: 'open' } ],
    stairs: [ { r: [22, 50, 6, 14], d: 'n' }, { r: [10, 41, 7, 5], d: 'w', label: 'stair up' } ],
    marks: [ { t: 'shaft', at: [14, 50], s: .7 }, { t: 'light', at: [66, 18], s: .5 }, { t: 'light', at: [80, 16], s: .5 }, { t: 'light', at: [94, 18], s: .5 }, { t: 'light', at: [74, 29], s: .5 }, { t: 'light', at: [90, 29], s: .5 },
      { t: 'table', r: [84, 21, 9, 3] }, { t: 'pillar', at: [25, 68], label: 'the Staff', ly: 4 }, { t: 'board', at: [31, 66], s: .9 } ],
    zones: [ { z: 16, at: [16, 74], n: 'the Ninth Stair' } ],
    text: [ { at: [88.5, 27.5], s: 'the bench: a trowel, a tub of lime gone hard', sz: 10, soft: true }, { at: [129, 13], s: 'the road goes down into black water', sz: 10, it: true }, { at: [129, 33.5], s: 'the Drowned Mile, east', sz: 10, soft: true },
      { at: [33, 70], s: 'the five orders, cut above the last dry step', sz: 10, acc: true, a: 'start' }, { at: [54, 58], s: 'stopes, worked out', sz: 10, soft: true }, { at: [33, 80], s: 'water at the Mark: black, warm and still', sz: 10, it: true, a: 'start' }, { at: [78, 41], s: 'a door the Marnes did not know was a door until S.1', sz: 10, soft: true, a: 'start' },
      { at: [61, 46.9], s: 'level eight', sz: 10, soft: true }, { at: [14, 56], s: 'pump shaft', sz: 9, soft: true } ],
    cap: 'This is as far down as anyone goes. The orders, as cut: Do not sound the wall. Do not count aloud on the Ninth Stair. What the water returns is entered, not kept. At the Mark, let down the Reserve. Whoever is below. Draw nothing past the hand.' });

  // ---- the key
  const K = (z, n, d, look, inn, c, dz, h) => ({ z, n, d, look, in: inn, c, dz: dz || 'unknown', h: !!h });
  p.key.find(k => k.z === 2).d = 'A blank wall of dressed stone, mortared shut from the inside in the autumn of S.1. At the wall’s foot on the tarn side, where the miners’ path down the face comes to it, a low iron door: the keepers’ door.';
  p.key.push(
    K(3, 'The gate, from the inside', 'The back of the blank wall. Dressed stone, and across the whole of it the prints of hands pressed into the mortar while it was soft: flat, palm out, the walled galleries’ own mark. Small hands low down.', 'Hands in mortar, wall to wall.', 'Two hundred and twelve hands, if anyone counts. The banner, folded on a bench under them. The keepers’ door.', '2, 4'),
    K(4, 'The assay house', 'Where every bar was weighed and stamped. After S.1 it weighed bread. The great balance stands in the middle of the floor, a loaf’s weight still in one pan in iron.', 'A great balance in a bare hall.', 'The grade stamps, one peg empty. The master weights. The ration board, most of its pegs drawn. The seed chest, sealed, its lid cut: ‘Seed. Not ours. For whoever opens the gate.’', '3, 9', '', true),
    K(5, 'The granaries', 'Fourteen bays cut into the crag in two rows, said to hold seven years of grain. Every one is swept bare. Each door carries a lead seal and a tally, and all fourteen tallies give the same week of the autumn of S.1 and the same three words.', 'Fourteen swept bays, sealed doors standing open.', '‘Out. To the tenth.’ Sack-barrows stacked in the last bay, their wheels worn flat on one side from the stair.', '4, 7'),
    K(6, 'The warm beds', 'Terraces inside the south wall, where the overflow of the pumped water runs in stone channels under beds of black soil. They steam in snow. Barley, beans and kale grow there thin and pale under the Dim.', 'Steaming black terraces, mostly moss.', 'Two terraces still dug. The blighted terraces of S.17, never replanted, with the scorch of the burning on the wall-walk above.', '3, 7'),
    K(7, 'The Wheel Hall', 'Three treadwheels, each the height of a house, in a hall that steams. Under them the pump shaft goes down beside a stair. Two wheels are chocked. One still turns when there is anyone to walk it.', 'Three great wheels in steam.', 'The rising pipes, which sound one low note before a Draw. The sluice to the Reserve and its lever. Boots in rows by the wheels, many more pairs than there are keepers.', '5, 6, 14', '', true),
    K(8, 'The beacon tower', 'Cold since the fourth night. The basket is clean. The tower’s log is on its shelf.', 'A clean iron basket under the sky.', 'The last three entries of the log, ending: ‘The Mark stands. Fire out. Fuel to the ovens.’', '5'),
    K(9, 'The Marne library', 'High in the west of the crag, dry, with the house’s only glass. The Marnes kept the record of every walled gallery three ways, because they kept everything three ways. Sheet 3.', 'Glass windows in black stone.', 'The wall books, the Hanging Walls, the plan chest and the clerk’s desk.', '4, 10 to 13'),
    K(10, 'The wall books', 'One bound book for each walled gallery: three for Kell Tor and two for Hob’s Height. Leaves headed for the Slagcrown, Greystair and Dunmarrow read ‘None found.’', 'Five bound books on a long shelf.', 'On the first leaf of every one, the standing rule for surveyors: ‘Do not sound the wall.’ And: ‘Found walled. The Lodge says: ours, and before your charter. Reason not given.’', '11, 12'),
    K(11, 'The Hanging Walls', 'A long hall where the rubbings hang from rods, each the full size of the wall it was taken from, generation behind generation, so that a reader walks between cloth walls with the same flat hand at the centre of every one.', 'Cloth walls, a flat hand on each.', 'Two hundred years of one wall, laid over each other against the windows: a crack creeping a finger’s width, a course renewed. Three rods hang empty.', '10, 13', '', true),
    K(12, 'The plan chest', 'Every level of Kell Tor drawn to the span. Every drawing of the tenth level stops at three walls, each drawn as a flat hand. The Marnes, who drew everything, drew nothing past them.', 'A wide chest of shallow drawers.', 'The drawings Sheet 4 is taken from. The dry stope beside the walls, marked with the grain.', '10, 13'),
    K(13, 'The clerk’s desk', 'The house roll, the letter-book and the last record, in the hand of the gallery-clerk Wymark Ley, written the night before he went down.', 'A desk under the glass, a rack beneath it.', 'Beside each of forty-one names on the roll, a stamp struck into the page: first grade. Ysmay Marne’s letter in her own copy. The last record’s end: ‘I have entered what we measured. I have not entered what we thought.’ Under the desk, three sealed rolls: ‘Not to be hung. Not to be burned.’', '11, 12', '', true),
    K(14, 'Levels one to seven', 'Worked-out drifts and stopes, square-cut, with tally numbers on the walls. Dry, warm and empty. The house stripped the timber for fuel long ago, level by level from the bottom up.', 'Square-cut drifts with no timber in them.', 'Tally numbers. The Level Book says which year each level’s timber was taken.', '7, 15'),
    K(15, 'Level eight and the Lodges’ station', 'The last dry level. Off it, behind a door the Marnes did not know was a door until S.1, the Lodges’ Kell Tor station of the Hewers’ Road: a hall marked with cold light, and at its far end the road going down into black water.', 'Cold light on a hewn hall.', 'On a bench in the station, a pointing trowel and a tub of lime gone hard.', '14, 16', '', true),
    K(16, 'The Ninth Stair', 'The stair goes down into water. The Staff stands in it, and the water’s face lies at the Mark, black and warm and perfectly still. This is as far down as anyone goes.', 'A stair into still black water.', 'Ysmay Marne’s five orders, cut in the wall above the last dry step. The Staff, a measured post of slag-iron, cut in spans and fingers.', '15', '', true),
    K(17, 'The Drowned Levels', 'Levels nine and ten, under the water, known only from the plan chest. The three walled galleries are on the tenth, and beside them the dry stope, with the seven years of grain in it.', 'Not seen.', 'Nothing of them is seen. Nothing past the walls is drawn.', 'none'));
})();
