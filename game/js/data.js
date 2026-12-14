// F3. Loads the world's data: area sheets (A), area books (B), things (C) and rules (D). Plain fetches, no build.
// From the repository the data is one folder up; in the published page it sits beside the page.
const cache = new Map();
let base = null;
async function get(rel) {
  if (cache.has(rel)) return cache.get(rel);
  const p = (async () => {
    for (const b of base ? [base] : ['../data/', 'data/']) {
      try { const r = await fetch(b + rel); if (r.ok) { base = b; return await r.json(); } } catch (e) { /* try the next */ }
    }
    return null;
  })();
  cache.set(rel, p); return p;
}
export const zoneOf = (id) => { const m = /^(z\d+[a-z]?)-/.exec(id) || /^site-(z\d+[a-z]?)-/.exec(id); return m ? m[1] : null; };
export async function loadZone(zone) {
  const [places, rooms, book] = await Promise.all([get(`areas/${zone}.json`), get(`areas/${zone}-rooms.json`), get(`books/${zone}.json`)]);
  if (!places || !book) return null;
  const sheets = new Map(); for (const s of [...places.sheets, ...(rooms ? rooms.sheets : [])]) sheets.set(s.id, s);
  return { zone, name: book.name, sheets, book };
}
export async function loadThings() {
  const [cat, named, prov, crafts] = await Promise.all([get('things/catalogue.json'), get('things/named.json'), get('things/provisions.json'), get('things/crafts.json')]);
  if (!cat) return null;
  const byId = new Map(cat.things.map((t) => [t.id, t]));
  const namedAt = new Map(); for (const n of named ? named.things : []) { if (!namedAt.has(n.place)) namedAt.set(n.place, []); namedAt.get(n.place).push(n); }
  return { count: cat.count, byId, money: cat.money, namedAt, provisions: prov, crafts };
}
export async function loadRules() {
  const [walks, kinds, joint, cold] = await Promise.all([get('rules/walks.json'), get('rules/kinds.json'), get('rules/joint-acts.json'), get('rules/the-cold-and-the-dark.json')]);
  if (!walks) return null;
  return { walks, kinds: new Map(kinds.kinds.map((k) => [k.name, k])), bands: kinds.bands, joint: joint.joint_acts, cold };
}
// what a zone's book says about one place: who is there, which quests pass through, who sells, what is said
export function at(z, id) {
  const here = (x) => (x.at || []).includes(id);
  return {
    sheet: z.sheets.get(id),
    people: z.book.people.filter(here),
    quests: z.book.quests.filter((q) => q.steps.some(here)).map((q) => ({ ...q, step: q.steps.findIndex(here) + 1 })),
    shops: z.book.shops.filter(here),
    road: z.book.road.filter(here),
    cutscenes: z.book.cutscenes.filter(here)
  };
}
// the open rules' test: d20 plus a modifier against a difficulty, with advantage or disadvantage
export function test(rng, mod, dc, edge = 0) {
  const a = 1 + Math.floor(rng() * 20), b = 1 + Math.floor(rng() * 20);
  const die = edge > 0 ? Math.max(a, b) : edge < 0 ? Math.min(a, b) : a;
  return { die, total: die + mod, dc, pass: die + mod >= dc };
}
// F5. The ways between rooms (data/ways, built from the floor plans), and the zone of any place id.
export const loadWays = (zone) => get(`ways/${zone}.json`);
export async function zoneFor(id) { const ix = await get('ways/index.json'); return ix ? ix[id] || null : null; }
export const loadSlice = () => get('slice/causeway-fight.json');   // the party's own numbers, until D1's walks are wired in
export const loadRegion = (zone) => get(`regions/${zone}.json`);   // M1: a whole zone as one frame, in metres
