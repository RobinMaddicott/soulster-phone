// TAP TO WALK (Isaac, 2026-12-22): tap (or click) a spot in the world and you walk there by the shortest way;
// tap a person to walk up to them and talk; tap yourself to look at what is in front of you.
// Arrow keys / the d-pad stop the walk at once. Used by WorldScene.update (world.js).
const TAP = { path: null, talk: null, mark: null, markT: 0, pend: null };
function tapCancel() { TAP.path = null; TAP.talk = null; TAP.pend = null; }
// shortest way over walkable tiles (warps only as the last step); null when there is no way
function tapPath(mp, from, to, near) {
  const key = (x, y) => x + ',' + y, prev = new Map([[key(from[0], from[1]), null]]), q = [from];
  const goal = near ? (x, y) => Math.abs(x - to[0]) + Math.abs(y - to[1]) === 1 : (x, y) => x === to[0] && y === to[1];
  const isWarp = (x, y) => mp.warps.some(w => w.x === x && w.y === y);
  let end = null;
  for (let i = 0; i < q.length && i < 6000; i++) {
    const [x, y] = q[i]; if (goal(x, y)) { end = [x, y]; break; }
    if (i > 0 && isWarp(x, y)) continue;   // never walk THROUGH a door
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const a = x + dx, b = y + dy, k = key(a, b); if (prev.has(k) || a < 0 || b < 0 || a >= mp.w || b >= mp.h) continue;
      if (solidAt(mp, a, b, WORLD.p)) continue;
      prev.set(k, [x, y]); q.push([a, b]);
    }
  }
  if (!end) return null;
  const out = []; for (let c = end; c && !(c[0] === from[0] && c[1] === from[1]); c = prev.get(key(c[0], c[1]))) out.unshift(c);
  return out;
}
// a tap in the world: work out what was tapped and make a plan
function tapStart(mp, p, px, py) {
  const [cx, cy] = camera(), tx = Math.floor((px + cx) / TS), ty = Math.floor((py + cy) / TS);
  if (tx < 0 || ty < 0 || tx >= mp.w || ty >= mp.h) return;
  TAP.mark = [tx, ty]; TAP.markT = 0.6;
  if (tx === p.tx && ty === p.ty) { tapCancel(); interact(); return; }
  // a person (tap on their head counts too)
  const who = npcsOn(mp.id).find(n => { const s = WORLD.npcs[n.id]; return s && (s.tx === tx || (s.moving && s.nx === tx)) && (s.ty === ty || s.ty === ty + 1 || (s.moving && s.ny === ty)); });
  if (who) {
    const s = WORLD.npcs[who.id];
    if (Math.abs(s.tx - p.tx) + Math.abs(s.ty - p.ty) === 1) { tapCancel(); tapFace(p, s.tx, s.ty); interact(); return; }
    const path = tapPath(mp, [p.tx, p.ty], [s.tx, s.ty], true); if (!path) { sfx('error'); return; }
    TAP.path = path; TAP.talk = who.id; return;
  }
  // something you look at (a sign, a counter, a shelf...) right next to you
  if (solidAt(mp, tx, ty, p) && Math.abs(tx - p.tx) + Math.abs(ty - p.ty) === 1) { tapCancel(); tapFace(p, tx, ty); interact(); return; }
  // a solid spot further away: walk next to it and look at it
  if (solidAt(mp, tx, ty, p)) { const path = tapPath(mp, [p.tx, p.ty], [tx, ty], true); if (!path) { sfx('error'); return; } TAP.path = path; TAP.talk = [tx, ty]; return; }
  const path = tapPath(mp, [p.tx, p.ty], [tx, ty]); if (!path) { sfx('error'); return; }
  TAP.path = path; TAP.talk = null;
}
function tapFace(p, x, y) { p.dir = x < p.tx ? 'left' : x > p.tx ? 'right' : y < p.ty ? 'up' : 'down'; SV.dir = p.dir; }
// one step of the plan (called when the player stands still on a tile). True when it moved or talked.
function tapStep(mp, p, dt) {
  if (!TAP.path) return false;
  if (!TAP.path.length) {
    const t = TAP.talk; tapCancel(); if (!t) return false;
    if (typeof t === 'string') { const s = WORLD.npcs[t]; if (!s || Math.abs(s.tx - p.tx) + Math.abs(s.ty - p.ty) !== 1) return false; tapFace(p, s.tx, s.ty); }
    else tapFace(p, t[0], t[1]);
    interact(); return true;
  }
  const [x, y] = TAP.path[0];
  if (solidAt(mp, x, y, p)) {   // someone walked into the way: find a new way
    const last = TAP.path[TAP.path.length - 1], t = TAP.talk, s = typeof t === 'string' && WORLD.npcs[t];
    const np = s ? tapPath(mp, [p.tx, p.ty], [s.tx, s.ty], true) : tapPath(mp, [p.tx, p.ty], last);
    if (!np) { tapCancel(); return false; } TAP.path = np; if (!np.length) return tapStep(mp, p, dt);
    return tapStep(mp, p, dt);
  }
  TAP.path.shift(); tapFace(p, x, y);
  p.nx = x; p.ny = y; p.moving = true; stepMover(p, dt, WALK_SPEED); return true;
}
// the little ring where you tapped
function tapDraw(cx, cy) {
  if (TAP.markT <= 0 || !TAP.mark) return; TAP.markT -= 1 / 60;
  const [x, y] = TAP.mark, r = 3 + (0.6 - TAP.markT) * 10; g.globalAlpha = Math.max(0, TAP.markT / 0.6);
  g.strokeStyle = '#fee761'; g.lineWidth = 1; g.beginPath(); g.ellipse(x * TS - cx + 8, y * TS - cy + 12, r, r * 0.5, 0, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1;
}
