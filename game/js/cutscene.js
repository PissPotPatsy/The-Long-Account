// C (O58, sitting 137): the story's great moments as rendered cutscenes, played in the game's own 3D scene.
// A cutscene is data (data/cutscenes/<id>.json): a place to stand on (an anchor the region resolves), the people and
// beasts in it (actors: a figure kind, where they stand, when they move and what they do), and shots (how long, where the
// eye is and where it looks, moving from one to the other, and the line said under it). Positions are metres from the
// anchor; heights from the ground there. Played once and saved; Escape, Space or Enter skips; the book's Seen tab plays
// it again. Everything here is new (O58).
export async function loadCutscene(id) { for (const b of ['../data/', 'data/']) { try { const r = await fetch(b + 'cutscenes/' + id + '.json'); if (r.ok) return await r.json(); } catch (e) { /* the next */ } } return null; }
const SEEN_KEY = 'long-account-seen-1';
export function seenList() { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '[]'); } catch (e) { return []; } }
export function markSeen(id, title) { const s = seenList().filter((q) => q.id !== id); s.push({ id, title }); try { localStorage.setItem(SEEN_KEY, JSON.stringify(s)); } catch (e) { /* this visit only */ } }
export const wasSeen = (id) => seenList().some((q) => q.id === id);
const ease = (t) => t * t * (3 - 2 * t);
const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// env: { at: [x, y, z] the anchor's ground, makeFig(kind, x, z, face), dropFig(fig), vec(x, z), setView(v), onEnd() }
export class Cutscene {
  constructor(def, env) {
    this.def = def; this.env = env; this.t = 0; this.done = false; this.shotIx = -1;
    const [ax, ay, az] = env.at, P = (p) => [ax + p[0], ay + p[1], az + p[2]];
    this.shots = []; let t0 = 0; for (const s of def.shots) { this.shots.push({ ...s, t0, eye: P(s.eye), at: P(s.at), eye2: s.eye2 ? P(s.eye2) : null, at2: s.at2 ? P(s.at2) : null }); t0 += s.dur; } this.len = t0;
    this.actors = (def.actors || []).map((a) => { const f = env.makeFig(a.kind, ax + a.at[0], az + a.at[1], a.face || 1, { kit: a.kit, yaw: a.yaw, ready: a.ready, small: a.small, lift: a.lift }); return { a, f, k: 0 }; });      /* sitting 138: an actor may carry other gear than the game gives it (Edda has no maul until W3), face any way (yaw, radians from +z), and stand ready or not */
    this.lights = (def.lights || []).map((l) => env.makeLight ? env.makeLight(ax + l.at[0], ay + l.at[1], az + l.at[2], l.color || '#ffb070', l.power || 6, l.reach || 9) : null).filter(Boolean);      /* a lamp or a fire the moment is lit by */
    this.ui = overlay(def.title);
  }
  skip() { if (!this.done) { this.t = this.len; this.step(0); } }
  step(dt) {
    if (this.done) return false; this.t += dt; const t = Math.min(this.t, this.len), [ax, , az] = this.env.at;
    for (const A of this.actors) { const { a, f } = A;
      for (const m of a.moves || []) if (t >= m.t && !m.on) { m.on = true; A.speed = m.speed || 1.2; f.to = this.env.vec(ax + m.to[0], az + m.to[1]); A.yawEnd = m.yaw; A.going = true; }
      for (const p of a.plays || []) if (t >= p.t && !p.on) { p.on = true; if (p.lift != null) f.lift = p.lift; if (p.kit) { if (this.env.arm) this.env.arm(f, p.kit); } else if (p.anim) f.play(p.anim, p.dur || 0.6, !!p.hold); }      /* sitting 142: a play may set how high the actor is carried (Sere off the frame) */      /* a play may change what the actor carries (a shield slung to the back) */
      if (f.to && Math.hypot(f.to.x - f.pos.x, f.to.z - f.pos.z) < 0.05) f.to = null;
      if (f.to) { f.yawTo = null; f.face = Math.sign(f.to.x - f.pos.x) || f.face; f.update(dt, A.speed); } else f.update(dt);
      if (A.going && !f.to) { A.going = false; if (A.yawEnd != null) f.yawTo = A.yawEnd; } }      /* where a move ends, the way to face then */
    if (this.env.tick) this.env.tick(t);      /* sitting 142: the place itself may change as the moment runs (the load dropped from the frame) */
    let i = this.shots.length - 1; while (i > 0 && this.shots[i].t0 > t) i--; const s = this.shots[i], k = ease(Math.min(1, (t - s.t0) / s.dur));
    if (i !== this.shotIx) { this.shotIx = i; if (this.env.place) this.env.place(!!s.inside); this.ui.line(s.line || '');      /* sitting 140: a shot may say how much of the day's light reaches it (dim, 0 to 1, and dim2 to move to) */      /* a shot inside a house opens it as it opens to the party */ if (s.title) this.ui.title(s.title); }
    this.env.setView({ eye: s.eye2 ? lerp3(s.eye, s.eye2, k) : s.eye, at: s.at2 ? lerp3(s.at, s.at2, k) : s.at });
    if (s.dim != null && this.env.dim) this.env.dim(s.dim2 != null ? s.dim + (s.dim2 - s.dim) * k : s.dim);
    if (this.t >= this.len) this.end(); return !this.done;
  }
  end() { if (this.done) return; this.done = true; if (this.env.dim) this.env.dim(null); for (const A of this.actors) this.env.dropFig(A.f); for (const l of this.lights) this.env.dropLight(l); this.ui.remove(); this.env.setView(null); this.env.onEnd(this); }
}

// the bars, the title and the line under the picture
function overlay(title) {
  const d = (css) => { const e = document.createElement('div'); e.style.cssText = css; document.body.append(e); return e; };
  const bar = 'position:fixed;left:0;right:0;height:11vh;background:#050505;z-index:40;pointer-events:none;';
  const top = d(bar + 'top:0'), bot = d(bar + 'bottom:0'), ln = d('position:fixed;left:8vw;right:8vw;bottom:3vh;z-index:41;color:#e8e1cf;font:20px/1.4 Georgia,serif;text-align:center;pointer-events:none;transition:opacity .6s');
  const tt = d('position:fixed;left:0;right:0;top:3.5vh;z-index:41;color:#cfc6b2;font:italic 18px Georgia,serif;text-align:center;letter-spacing:.06em;pointer-events:none;transition:opacity 1.2s');
  const hint = d('position:fixed;right:2vw;top:3.6vh;z-index:41;color:#8a8578;font:12px Georgia,serif;pointer-events:none'); hint.textContent = 'Escape: skip';
  tt.textContent = title || ''; setTimeout(() => { tt.style.opacity = '0'; }, 4500);
  for (const id of ['tell', 'orders', 'hint', 'title', 'sub', 'where', 'tacwrap', 'marks']) { const e = document.getElementById(id); if (e) { e.dataset.csHid = e.style.visibility; e.style.visibility = 'hidden'; } }
  return { line: (s) => { ln.style.opacity = '0'; setTimeout(() => { ln.textContent = s; ln.style.opacity = '1'; }, 250); }, title: (s) => { tt.textContent = s; tt.style.opacity = '1'; setTimeout(() => { tt.style.opacity = '0'; }, 3500); },
    remove: () => { for (const e of [top, bot, ln, tt, hint]) e.remove(); for (const id of ['tell', 'orders', 'hint', 'title', 'sub', 'where', 'tacwrap', 'marks']) { const e = document.getElementById(id); if (e && e.dataset.csHid !== undefined) { e.style.visibility = e.dataset.csHid; delete e.dataset.csHid; } } } };
}
