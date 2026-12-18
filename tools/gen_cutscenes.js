// C0 (sitting 137; O58): the story's great moments, against what the game draws now.
//   node tools/gen_cutscenes.js     writes data/cutscenes/list.json and docs/CUTSCENES.md
// The owner (O58, 2026-12-17): "Any point that a very important part of the story or lore is shown that should be an
// actual rendered cutscene"; "story and lore are law". Each moment below is taken from data/story.json (the winter's
// beats, from the novel Held the Gate and the books), docs/STORY-CONSTRAINTS.md and lore/held-the-gate.md; "book"
// keeps their words where it quotes them. "must" is what the cutscene has to hold, and what it may never show: the
// three shut doors stay shut, nothing beyond the breach is drawn, the whistler and the order stay open, only humans
// are people, and magic is small, spoken and costs warmth. Which moments count as great is Claude's judgement (O58).
const fs = require('fs'), path = require('path');
const R = (p) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', p), 'utf8'));
const story = R('data/story.json'), beats = new Map(story.part_one.map((b) => [b.id + ':' + b.zone, b]));
const region = fs.readFileSync(path.join(__dirname, '..', 'game/js/region.js'), 'utf8');
const staged = new Set([...region.matchAll(/function stage(W\d+)\(/g)].map((m) => m[1]));
const built = new Set(['z3', 'z2', 'z1']), stagedIn = (beat, zone) => staged.has(beat) && !['W22:z3', 'W23:z1'].includes(beat + ':' + zone);      /* W22 and W23 are staged on the Bell Road only */

// [id, beat, zone, kind, title, what the book shows, what the cutscene must hold]
const M = [
  ['tower-fell', 'W0', 'z3', 'opening; the first open thread', 'The night the tower fell',
    'The prologue, "The Squall": the night the tower fell, from Rafe\'s side. Stott holds the stair door. Rafe hears a sound in the squall and does not know what it was. Whether the order to go was given is never settled.',
    'The tower in a cinder-squall; the orks over the wall in silence (orks make no calls); Stott at the stair door; Rafe and Merrick taking the passage, Front and Second; the sound in the squall, never shown, never named, never a bell.'],
  ['outside-fire', 'W1', 'z3', 'arrival', 'They will not come into the firelight',
    'A Greymaw pack paces Rafe and Merrick across the south wet to the Outside Fire; they hold off at its light. Lew Ashby keeps three paces from it: the coughers\' rule.',
    'The pack at the edge of the light; the fire; Lew three paces from it; Merrick\'s forearm.'],
  ['hall-post', 'W2', 'z3', 'a meeting', 'Edda at the hall post',
    'Goblins hold the Watchhouse; Rafe and Merrick take it back in the passage. Edda freed from the hall post. The drain found, not shut.',
    'The passage taken; Edda tied at the post and cut free; the drain left open.'],
  ['the-ward', 'W3', 'z3', 'a working (the first)', 'The ward',
    'A goblin swarm comes up the hearth drain and out of the yard ditch at once. Margery speaks the ward: the first working. It costs her the chill.',
    'Margery speaking the ward aloud over the salt line; nothing more seen of it than the lore allows; the chill taking her after.'],
  ['lew-falls', 'W3', 'z3', 'a death', 'Then not the axe',
    'Lew Ashby goes down at the ditch mouth (chapter 3). Sixty pinches of salt and a cord of wood for his pyre.',
    'Lew at the ditch mouth with the axe; the swarm out of the ditch; his fall heard or seen; the pyre after.'],
  ['three-names', 'W5', 'z3', 'a working (the second)', 'Three names',
    'Four walking dead at the Drowned Graves. Rafe speaks the naming into a west wind; three named, the fourth laid down by the wind.',
    'The three stones, the west wind, the names said aloud; Rafe shaking for an hour after.'],
  ['bright-hour', 'W9', 'z3', 'a ruling of the world', 'The first Bright Hour',
    'The road opens; the first Bright Hour; a coughing family voted out.',
    'The Bright Hour as the lore gives it; the vote, and the family walking out.'],
  ['the-boy', 'W11', 'z2', 'a death that cannot be undone', 'A child nobody will name',
    'A starving boy with a table knife in the dark of Halwen\'s service passage, in a livery coat that was never his. Rafe kills him (O47: as in the novel, whichever way it is met).',
    'The dark passage, the knife, the coat; the stroke; nobody naming him.'],
  ['jude', 'W13', 'z2', 'a death', 'Jude Marle',
    'The Gutter Kin\'s trench at night, wired at ankle and throat height. Jude Marle, a hired road hand, dies.',
    'The wires in the dark; Edda reading them; Jude.'],
  ['sere', 'W14', 'z2', 'a death', 'Find him, Watch',
    'Sere drops the load and steps off the frame, wide of the file; the dogs have her before anyone reaches her. A whistle; Hesh charges Rafe: "Find him, Watch."',
    'Sere stepping off; the dogs; the whistle from the birch, its whistler never seen; Hesh\'s words.'],
  ['third-arch', 'W15', 'z2', 'a sight the books keep', 'The thing in the roof',
    'The thing in the roof of the Roofed Mile. It is driven off, not killed, and never named.',
    'Never seen whole and never named; the lamp lost; Merrick\'s back.'],
  ['harne', 'W16', 'z2', 'a death', 'One stone',
    'The ork den in the Fold\'s rear range. The priest\'s man Harne dies. Coll Hathe carries one stone.',
    'Harne; Coll Hathe and the one stone.'],
  ['gil', 'W17', 'z3', 'a death', 'Gil holds the door',
    'The band at the door on the longest night. Gil holds it open, and dies.',
    'The longest night; the door; Gil in it.'],
  ['osgar', 'W18', 'z3', 'a death', 'The brew-cellar',
    'Osgar in the Drowned Lantern\'s brew-cellar, drowned by Edda.',
    'The cellar, the water, Edda.'],
  ['the-crossing', 'W20', 'z3', 'the second open thread', 'Forty in a Dead Calm',
    'Forty orks cross the Causeway in a Dead Calm, going south. The old white-eyed ork with the long shield is last in the file, looks at the reeds, and goes on.',
    'The Dead Calm (nothing moves); the file; the old ork looking at the reeds. Nobody says why they go south.'],
  ['pim', 'W21', 'z5', 'a death; the first open thread', 'HOLD',
    'Pim Haddow, dying in the lookout at the White Trees, says Kemble gave the order and the bell never rang; Rafe remembers it ringing. Across water, the whistler makes the Watch\'s sign for HOLD.',
    'Pim\'s words and Rafe\'s memory both, neither settled; the whistler across water, never named.'],
  ['north-quiet', 'W22', 'z2', 'a turn of the story', 'The north road is going quiet',
    'Ork packs come south down the road in silence, and Old Edrin\'s runner carries the sentence to the Watchhouse.',
    'The road in silence; the runner; the sentence.'],
  ['second-ward', 'W22', 'z3', 'a working; deaths', 'The ward again',
    'A hundred orks at the Watchhouse; the ward spoken a second time. Dunn, Ansel and Bryce die; the door and the last salt go. The old ork stands at the gallows stump all night.',
    'The ward spoken; the three; the old ork at the stump till dawn.'],
  ['bent-span', 'W23', 'z2', 'a crossing', 'Edda calls the ground',
    'The falling bank at the Bent Span on the way north; Edda calls the ground.',
    'The bank going; Edda\'s call; what is left behind.'],
  ['nessa', 'W24', 'z7', 'a death', 'The furnace night',
    'Greystair and the Bloomery Company; the furnace night, two trolls; Nessa Lowde dies.',
    'The furnace under weather; Nessa.'],
  ['look-at-that', 'W25', 'z1', 'last words', 'Look at that',
    'On the venting slopes Merrick picks a primrose for Rafe and says his last spoken words: "Look at that." Edda cuts his jack open at the lacing.',
    'The grey slopes and the one green; the primrose; the three words; the jack cut open.'],
  ['cold-light', 'W26', 'z7', 'a working (the third)', 'Cold light',
    'In the Quiet, the third working: cold light. A listener boy dies.',
    'Rafe speaking it; the chill; the boy.'],
  ['seam-roll', 'W27', 'z7', 'a turn of the story', 'Did not answer',
    'The Seam Roll: "did not answer", and the tags find their names. Rafe gives Aud tag 412. Edda\'s thigh, to the bone.',
    'The roll, the tags, 412; Edda falling.'],
  ['the-breach', 'W28', 'z7', 'the third shut door, kept', 'Five steps and the breath',
    'Aud walks Rafe down to look at the breach: he sees the wall, five steps and the breath, and goes no further.',
    'The wall, five steps and the breath, and nothing beyond: nothing past the breach is drawn.'],
  ['one-knock', 'W29', 'z7', 'the Seal; a death', 'One knock',
    'Dead Calm. Merrick, back for a few breaths, signs IN THE PASSAGE, THRUST and GO, and strikes the key from below. One knock. Rafe never sees what happens to him.',
    'The signs; the key; one knock; nothing of Merrick after.'],
  ['sealed', 'W30', 'z3', 'the end of the winter', 'Sealed',
    'The thaw. Rafe holds the door alone and the boy turns on them from behind. Then the book, and the muster. Entry 30: "Sealed. We do not know against what. R. Sedley" (O12).',
    'The door; the book; the entry in Rafe\'s hand.'],
];
const SCENES_PLAYED = new Set(['The felt', 'The detour', "The Gardens' gate", 'Possession']);      // drawn in Z2 since sitting 79 (region.js SCENES)
const RENDERED = new Set(['tower-fell', 'outside-fire', 'hall-post', 'the-ward', 'lew-falls', 'the-boy', 'jude', 'sere', 'third-arch', 'harne', 'north-quiet', 'bent-span']);      // sitting 137 (C1); sitting 138 (C2, C3); sitting 139 (C4, C5; C5's pyre is lew-pyre.json); sitting 140 (C6); sitting 141 (C7); sitting 142 (C8); sitting 143 (C9); sitting 144 (C10); sitting 145 (C11, C12)

const list = M.map(([id, beat, zone, kind, title, book, must], i) => { const b = beats.get(beat + ':' + zone) || {};
  const now = RENDERED.has(id) ? 'a rendered cutscene' : stagedIn(beat, zone) && built.has(zone) ? `the beat is staged (stage${beat}): its moment is a line, a card or the play itself` : built.has(zone) ? 'not staged yet: passed over in the winter' : 'its country is not built yet';
  return { id, order: i + 1, beat, chapter: b.chapter, zone, kind, title, book, must, now, status: RENDERED.has(id) ? 'rendered' : stagedIn(beat, zone) && built.has(zone) ? 'to render' : 'waits on its beat' }; });
const scenes = []; for (const z of ['z3', 'z2', 'z1']) for (const c of R('data/books/' + z + '.json').cutscenes || []) scenes.push({ zone: z, title: c.title, part: c.part, at: c.at, now: SCENES_PLAYED.has(c.title) ? 'played as a scene (region.js SCENES)' : 'not drawn yet', beats: c.beats.length });
const out = { made: 'tools/gen_cutscenes.js', status: 'C0 (sitting 137), O58. Which moments count, and every "must", are Claude\'s judgement under the story and the lore (O58); the book lines are the story data\'s.', counts: { moments: list.length, rendered: list.filter((q) => q.status === 'rendered').length, to_render: list.filter((q) => q.status === 'to render').length, waits: list.filter((q) => q.status === 'waits on its beat').length, book_scenes: scenes.length }, moments: list, book_scenes: scenes };
fs.mkdirSync(path.join(__dirname, '..', 'data/cutscenes'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '..', 'data/cutscenes/list.json'), JSON.stringify(out, null, 1) + '\n');
let md = '# The story\'s great moments as rendered cutscenes (C, O58)\n\nWritten by `node tools/gen_cutscenes.js` (data: `data/cutscenes/list.json`). The owner, 2026-12-17: "Any point that a very important part of the story or lore is shown that should be an actual rendered cutscene"; "story and lore are law" (O58). Which moments count, and what each must hold, are Claude\'s judgement under the story and the lore. Each cutscene is played in the game\'s own 3D scene, once, skippable (Escape, Space or Enter), and seen again from the book\'s Seen tab.\n\n';
md += `${out.counts.moments} moments: ${out.counts.rendered} rendered, ${out.counts.to_render} to render (their beats are staged), ${out.counts.waits} waiting on their beat or country.\n\n| # | Beat | Moment | What the book shows | What it must hold | Now |\n|---|---|---|---|---|---|\n`;
for (const q of list) md += `| ${q.order} | ${q.beat} (${q.zone}) | **${q.title}** (${q.kind}) | ${q.book} | ${q.must} | ${q.now} |\n`;
md += '\n## The books\' own scenes\n\nThe area books write twelve short scenes (`cutscenes` in `data/books/`). They are smaller than the moments above and are drawn as they are reached.\n\n| Zone | Scene | Part | Now |\n|---|---|---|---|\n';
for (const s of scenes) md += `| ${s.zone} | ${s.title} | ${s.part} | ${s.now} |\n`;
md += '\n## Order of work\n\nIn story order among what the built game reaches: the night the tower fell (rendered, sitting 137), the Outside Fire and Edda at the hall post (rendered, sitting 138; each plays where its beat reaches the moment, not at the beat\'s start), the ward and Lew\'s fall (rendered, sitting 139: the ward as W3 opens, Lew\'s fall when his stand ends, and his pyre when the drain is done); then the Bell Road\'s: the boy (rendered, sitting 140: played when the stroke has been made, either way it was met), Jude (rendered, sitting 141: played when the terms have been read back twice, in place of his run at the trench), Sere (rendered, sitting 142: played where she steps off the frame, through the whistle to Hesh\'s words), the thing in the roof (rendered, sitting 143: played when the fight under the third arch is won, never seen whole), Harne (rendered, sitting 144: played when the corridor fight is won, through the walling to Coll\'s one stone), the north road going quiet (rendered, sitting 145: as W22 opens, in place of the game\'s own scene), the Bent Span (rendered, sitting 145: when the bank goes with nobody on it; when it keeps someone, the game\'s own fall). The rest wait on their beats and countries.\n';
fs.writeFileSync(path.join(__dirname, '..', 'docs/CUTSCENES.md'), md);
console.log(JSON.stringify(out.counts));
