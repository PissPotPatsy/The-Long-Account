// The book: what the area sheets, the area book and the catalogue say about where the party stands.
// It opens with B, searches with F, and writes what is found into the Account.
import { loadZone, loadThings, loadRules, at, test } from './data.js';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
export async function openBook(ctx) {
  const root = el('aside'); root.id = 'acct'; root.hidden = true; root.setAttribute('aria-label', 'The book');
  document.body.append(root);
  const [zone, things, rules] = await Promise.all([loadZone(ctx.zone), loadThings(), loadRules()]);
  const state = { tab: 'here', found: [], tried: new Set(), ready: !!(zone && things && rules), zone, things, rules };
  if (!state.ready) { root.append(el('p', 'lead', 'The book could not be loaded.')); return api(); }
  const part = ctx.part || 'winter';
  const inPart = (x) => !x.part || x.part === part || x.part === 'both';
  function draw() {
    const id = ctx.where(), a = at(zone, id), s = a.sheet;
    root.replaceChildren();
    const head = el('header'); head.append(el('h2', null, s ? s.name : id), el('p', 'sub', zone.name.replace(/^Z\w+, /, '')));
    const nav = el('nav');
    for (const [k, label] of [['here', 'Here'], ['people', 'People'], ['quests', 'Quests'], ['trade', 'Trade'], ['found', `Found (${state.found.length})`], ...(ctx.seen ? [['seen', 'Seen']] : [])]) { const b = el('button', state.tab === k ? 'on' : null, label); b.type = 'button'; b.onclick = () => { state.tab = k; draw(); }; nav.append(b); }
    root.append(head, nav);
    const body = el('div', 'body'); root.append(body);
    const none = (t) => body.append(el('p', 'none', t));
    if (state.tab === 'here') {
      if (!s) return none('This place has no sheet.');
      for (const [k, v] of [['Light', s.light], ['Sound', s.sound], ['Smell', s.smell]]) if (v) { const p = el('p'); p.append(el('b', null, k + '. '), v); body.append(p); }
      for (const r of a.road.filter(inPart)) { const p = el('p', 'road'); p.append(el('b', null, r.title + '. '), r.what); body.append(p); }
      const left = s.finds.filter((f, i) => !state.tried.has(id + '#' + i)).length;
      const b = el('button', 'act', left ? `Search (F): ${left} thing${left === 1 ? '' : 's'} not yet looked for` : 'Nothing more to look for here'); b.type = 'button'; b.disabled = !left || !ctx.canSearch(); b.onclick = search; body.append(b);
      if (s.hunts && s.hunts.length) body.append(el('p', 'hunts', 'Hunts here: ' + s.hunts.map((h) => h.what || h.who || h).join('; ')));
    } else if (state.tab === 'people') {
      const ps = zone.book.people; if (!ps.length) return none('Nobody is written here.');
      const hereNames = new Set(a.people.map((p) => p.name));
      for (const p of [...ps].sort((x, y) => hereNames.has(y.name) - hereNames.has(x.name)).slice(0, 14)) { const d = el('p'); d.append(el('b', null, p.name + (hereNames.has(p.name) ? ' (here). ' : '. ')), p.who); body.append(d); const ln = zone.book.lines.find((l) => l.who.includes(p.name) && inPart(l)); if (ln) body.append(el('p', 'say', `"${ln.say}"`)); }
    } else if (state.tab === 'quests') {
      const qs = (a.quests.length ? a.quests : zone.book.quests).filter(inPart).slice(0, 8); if (!qs.length) return none('No quest is written for this part.');
      if (!a.quests.length) body.append(el('p', 'none', 'None passes through this place. These are the country\'s.'));
      for (const q of qs) { const d = el('p'); d.append(el('b', null, q.title + '. '), q.need); body.append(d); const ol = el('ol'); for (const st of q.steps) ol.append(el('li', null, st.do)); body.append(ol); }
    } else if (state.tab === 'trade') {
      const sh = zone.book.shops.filter(inPart); if (!sh.length) return none('Nobody trades here.');
      for (const k of sh.slice(0, 4)) { const d = el('p'); d.append(el('b', null, k.keeper + '. '), k.how); body.append(d); const ul = el('ul'); for (const it of k.stock) ul.append(el('li', null, `${it.what}: ${it.price}`)); body.append(ul); }
      body.append(el('p', 'none', `The catalogue holds ${things.count.toLocaleString()} things. A measure of salt is the money here.`));
    } else if (state.tab === 'seen') {      // C (O58): the cutscenes seen, to watch again
      const sn = ctx.seen(); if (!sn.length) return none('Nothing seen yet.');
      for (const q of sn) { const b = el('button', 'act', q.title); b.type = 'button'; b.title = 'Watch it again'; b.onclick = () => { root.hidden = true; ctx.replay(q.id); }; body.append(b); }
    } else {
      if (!state.found.length) return none('Nothing found yet.');
      for (const f of state.found) { const d = el('p'); d.append(el('b', null, f.name + '. '), f.says + (f.rule ? ' ' + f.rule : '')); body.append(d); }
    }
  }
  function search() {
    if (!ctx.canSearch()) return null;
    const id = ctx.where(), s = zone.sheets.get(id); if (!s) return null;
    const i = s.finds.findIndex((f, n) => !state.tried.has(id + '#' + n)); if (i < 0) { ctx.say('Nothing more to look for here.'); return null; }
    const f = s.finds[i]; state.tried.add(id + '#' + i);   // one try each: no scare and no search is repeated
    const r = test(ctx.rng, ctx.mod || 2, f.dc || 10);
    if (r.pass) {
      const nm = (things.namedAt.get(id) || []).find((n) => f.what.toLowerCase().includes(n.the_sheet_says.toLowerCase()) || n.the_sheet_says.toLowerCase().includes(f.what.toLowerCase().slice(0, 18)));
      state.found.push({ place: id, name: nm ? nm.name : f.what[0].toUpperCase() + f.what.slice(1), says: nm ? `${s.name}: ${f.what}.` : `Found at ${s.name}.`, rule: nm ? nm.rule : '' });
      ctx.say(`Found: ${f.what}. (${r.die} + ${ctx.mod || 2} against ${r.dc})`);
      if (ctx.found) ctx.found(f, id);
    } else ctx.say(`Nothing, where there might have been something. (${r.die} + ${ctx.mod || 2} against ${r.dc})`);
    if (!root.hidden) draw();
    return { ...r, what: f.what };
  }
  function toggle(on) { root.hidden = on == null ? !root.hidden : !on; if (!root.hidden) draw(); }
  addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); if (k === 'b') toggle(); else if (k === 'f') search(); else if (k === 'escape') toggle(false); });
  function api() { return { get ready() { return state.ready; }, toggle, search, tab(k) { state.tab = k; draw(); }, get found() { return state.found; }, get counts() { return state.ready ? { sheets: zone.sheets.size, people: zone.book.people.length, quests: zone.book.quests.length, shops: zone.book.shops.length, things: things.count, walks: rules.walks.walks.length, kinds: rules.kinds.size, joint: rules.joint.length } : null; } }; }
  return api();
}
