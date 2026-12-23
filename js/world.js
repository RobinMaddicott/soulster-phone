// Walking around: the player moves tile by tile, the camera follows, doors take you to other maps,
// A talks to people / reads signs / searches secret spots, MENU opens the menu.
const WALK_SPEED = 84;                          // pixels per second (about 5 tiles)
const WORLD = { map: null, p: null, npcs: {}, busy: false, running: 0, banner: 0, groundCache: {}, enterT: 0 };
const OBJ_CH = 'TbLBFMRPZQAnuy';                 // tiles that are drawn as standing objects (outside)

// what the player looks like: clothes from the shop + soul form features
function playerLook() {
  const L = { skin: SKINS[1], hair: '#4a2a26', style: 'short', shirt: '#3b5dc9', pants: '#29366f', shoes: '#e43b44' };
  Object.assign(L, SV.lookBase || {});
  const w = SV.wear || {};
  if (w.hat) L.hat = itemColour(w.hat); if (w.glasses) L.glasses = itemColour(w.glasses); if (w.cape) L.cape = itemColour(w.cape);
  if (SV.soul && typeof soulFeatures === 'function') L.soul = soulFeatures(SV.soul);
  return L;
}
function itemColour(id) { return (typeof ITEMS !== 'undefined' && ITEMS[id] && ITEMS[id].colour) || '#e43b44'; }

function isOpenWorld(cat) { return !!SV.flags['open_' + cat]; }
function solidAt(mp, x, y, who) {
  const ch = mapTile(mp, x, y);
  if (SOLID.has(ch) && !(mp.theme === 'inside' && ch === 'b' && false)) return true;
  if (ch === 'X') return true;
  for (const b of mp.buildings) if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h && !(x === b.door && y === b.y + b.h - 1)) return true;
  for (const n of npcsOn(mp.id)) { const s = WORLD.npcs[n.id]; if (s && s !== who && s.tx === x && s.ty === y) return true; if (s && s !== who && s.moving && s.nx === x && s.ny === y) return true; }
  if (who && who !== WORLD.p && WORLD.p && WORLD.p.tx === x && WORLD.p.ty === y) return true;
  if (who && who !== WORLD.p && WORLD.p && WORLD.p.moving && WORLD.p.nx === x && WORLD.p.ny === y) return true;
  return false;
}
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

// put the player in a map
function enterMap(id, tx, ty, dir) {
  if (typeof tapCancel === 'function') tapCancel();
  if (id === 'town' || id === 'home') applyHome();   // your chosen house and plot
  const mp = MAPS[id]; WORLD.map = mp; SV.map = id;
  if (tx === undefined) [tx, ty] = mp.start || [1, 1];
  WORLD.p = { tx, ty, x: tx * TS, y: ty * TS, dir: dir || SV.dir || 'down', moving: false, nx: tx, ny: ty, step: 0, anim: 0 };
  SV.x = tx; SV.y = ty;
  WORLD.npcs = {};
  for (const n of npcsOn(id)) { const [x, y] = n.place ? n.place() : [n.x, n.y];
    WORLD.npcs[n.id] = { id: n.id, tx: x, ty: y, x: x * TS, y: y * TS, hx: x, hy: y, dir: n.dir, moving: false, nx: x, ny: y, timer: 1 + hash(n.id) * 3, anim: 0 }; }
  WORLD.banner = 2.5; WORLD.enterT = TIME;
  if (typeof playMusic === 'function') playMusic(mp.music);
  if (typeof storyOnEnter === 'function') runScript(() => storyOnEnter(id));
}
// warp with a fade
async function warpTo(id, tx, ty, dir, o = {}) {
  WORLD.busy = true;
  sfx(o.portal ? 'portal' : 'door');
  await fade(1, o.portal ? 0.8 : 0.25, o.portal ? '#ffffff' : '#000');
  if (tx === undefined) [tx, ty] = arrivalOf(id, WORLD.map.id);
  enterMap(id, tx, ty, dir || (id === 'town' ? 'down' : 'up'));
  saveGame();
  await fade(0, o.portal ? 0.8 : 0.25);
  WORLD.busy = false;
}
// run a story script (async function); the player can't walk while it runs
async function runScript(fn) {
  const gen = WORLD.gen; WORLD.running++;
  try { await fn(); } catch (e) { console.error(e); }
  if (WORLD.gen === gen) WORLD.running = Math.max(0, WORLD.running - 1);
}
function worldBusy() { return WORLD.busy || WORLD.running > 0; }

function stepMover(m, dt, speed) {
  if (!m.moving) return false;
  const tx = m.nx * TS, ty = m.ny * TS, d = speed * dt;
  m.x += clamp(tx - m.x, -d, d); m.y += clamp(ty - m.y, -d, d); m.anim += dt;
  if (m.x === tx && m.y === ty) { m.tx = m.nx; m.ty = m.ny; m.moving = false; return true; }
  return false;
}

class WorldScene {
  update(dt) {
    const mp = WORLD.map, p = WORLD.p; if (!mp) return;
    SV.playTime += dt; WORLD.banner = Math.max(0, WORLD.banner - dt);
    // safety net: frozen with no cutscene running and nothing on top? unfreeze after a moment
    if (WORLD.busy && WORLD.running === 0 && topScene() === this) { WORLD.stuckT = (WORLD.stuckT || 0) + dt; if (WORLD.stuckT > 1.5) WORLD.busy = false; } else WORLD.stuckT = 0;
    // the people walk about
    for (const n of npcsOn(mp.id)) {
      const s = WORLD.npcs[n.id]; if (!s) continue;
      stepMover(s, dt, 40);
      if (s.moving || worldBusy() || n.move === 'still') continue;
      s.timer -= dt; if (s.timer > 0) continue;
      s.timer = 1.2 + hash(n.id, TIME) * 3;
      let d;
      if (n.move === 'pace') d = (Math.floor(TIME / 4 + hash(n.id) * 4) % 2) ? 'left' : 'right';
      else d = ['up', 'down', 'left', 'right'][Math.floor(hash(n.id, 'w', Math.floor(TIME * 3)) * 4)];
      s.dir = d; const [dx, dy] = DIRS[d], x2 = s.tx + dx, y2 = s.ty + dy;
      if (Math.abs(x2 - s.hx) > 3 || Math.abs(y2 - s.hy) > 2) continue;
      const ch = mapTile(mp, x2, y2);
      if (!solidAt(mp, x2, y2, s) && !mp.warps.some(w => w.x === x2 && w.y === y2) && ch !== 'y') { s.nx = x2; s.ny = y2; s.moving = true; }
    }
    // the player
    const arrived = stepMover(p, dt, WALK_SPEED);
    if (arrived) {
      SV.x = p.tx; SV.y = p.ty;
      const w = mp.warps.find(w => w.x === p.tx && w.y === p.ty);
      if (w) {
        const no = w.locked || (w.door && typeof storyCanEnter === 'function' && storyCanEnter(w.to));
        if (no) { p.tx = p.nx = w.x; p.ty = p.ny = w.y + 1; p.x = p.tx * TS; p.y = p.ty * TS; p.dir = 'down'; runScript(async () => { sfx('error'); await say(null, no); }); return; }
        if (w.to === 'town' && mp.exit && !w.door) { runScript(() => warpTo('town', w.tx, w.ty, 'down', { portal: w.portal })); return; }
        runScript(() => warpTo(w.to, undefined, undefined, undefined)); return;
      }
      if (typeof storyOnStep === 'function') { const r = storyOnStep(mp.id, p.tx, p.ty); if (r) { runScript(() => r); return; } }
    }
    if (worldBusy() || topScene() !== this) { if (!p.moving) p.anim = 0; tapCancel(); return; }
    if (PTR.click) { PTR.click = false; TAP.pend = [PTR.x, PTR.y]; }   // tap to walk (tapwalk.js)
    if (PRESS.menu || PRESS.b && false) { sfx('open'); openMenu(); return; }
    if (!p.moving) {
      const held = ['up', 'down', 'left', 'right'].find(d => BTN[d]);
      if (!held && TAP.pend) { const [a, b] = TAP.pend; TAP.pend = null; tapStart(mp, p, a, b); if (worldBusy() || p.moving) return; }
      if (held) { tapCancel();
        p.dir = held; SV.dir = held; const [dx, dy] = DIRS[held];
        const x2 = p.tx + dx, y2 = p.ty + dy;
        if (!solidAt(mp, x2, y2, p)) { p.nx = x2; p.ny = y2; p.moving = true; stepMover(p, dt, WALK_SPEED); }
      } else if (!tapStep(mp, p, dt)) p.anim = 0;
      if (PRESS.a && !p.moving) { tapCancel(); interact(); }
    }
  }
  draw() { drawWorld(); }
}

// what is in front of the player?
function frontTile() { const p = WORLD.p, [dx, dy] = DIRS[p.dir]; return [p.tx + dx, p.ty + dy]; }
function interact() {
  const mp = WORLD.map, p = WORLD.p; let [fx, fy] = frontTile();
  const npcAt = (x, y) => npcsOn(mp.id).find(n => { const s = WORLD.npcs[n.id]; return s && ((s.tx === x && s.ty === y) || (s.moving && s.nx === x && s.ny === y)); });
  let n = npcAt(fx, fy);
  if (!n && 'kt'.includes(mapTile(mp, fx, fy))) { const [dx, dy] = DIRS[p.dir]; n = npcAt(fx + dx, fy + dy); }   // talking over a counter
  if (n) {
    const s = WORLD.npcs[n.id]; s.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[p.dir]; s.timer = 4;
    sfx('talk'); runScript(() => n.talk ? n.talk() : say(n.id, '...')); return;
  }
  const spot = mp.spots.find(s => (s.x === fx && s.y === fy) || (s.x === p.tx && s.y === p.ty));
  if (spot && !(SV.found[spot.id] && spot.kind !== 'clue')) { runScript(() => searchSpot(spot)); return; }
  const sign = mp.signs.find(s => s.x === fx && s.y === fy);
  if (sign) { sfx('talk'); runScript(() => say(null, sign.text)); return; }
  if (mp.altar && fx === mp.altar[0] && fy === mp.altar[1]) { runScript(() => altarTalk(mp.world)); return; }
  if (mp.id === 'shed' && fy === 2 && (fx === 7 || fx === 8)) { runScript(() => soulGate()); return; }
  if (mapTile(mp, fx, fy) === 'G') { sfx('open'); pushScene(new CreatorScene('mirror')); return; }   // the mirror: change how you look
  const ch = mapTile(mp, fx, fy);
  const FLAVOUR = { S: ['Shelves full of books and old card binders.', 'A dusty book: "Mythical creatures and where to (not) find them".', 'Cereal boxes. One says "FREE SOULSTER CARD INSIDE!" It lied.'],
    K: ['The fridge hums a little song.', 'Milk, eggs and a suspicious yoghurt.'], C: ['A cupboard full of coats.', 'Nothing in here but socks.'], v: ['The TV is showing a SOULSTER tournament. Someone just pulled a Mythical!', 'A cartoon about a talking toaster.'],
    b: ['A comfy bed. No time to sleep now!'], e: ['A comfy bed. No time to sleep now!'], g: ['A glass case of super rare cards. Not for sale. Look but don\'t touch!'], x: ['The blackboard says: "TEST ON FRIDAY". Uh oh.'], l: ['Lockers. Someone stuck a card sticker on one.'],
    n: ['A notice board. "LOST: one shoe. FOUND: one different shoe."'], Z: ['A fountain. Someone has thrown a card in it for luck.'], M: ['A letterbox.'], p: ['A happy little plant.'], u: ['A basketball hoop.'] };
  if (FLAVOUR[ch] && !(ch === 'b' && mp.theme !== 'inside')) { sfx('talk'); runScript(() => say(null, pick(FLAVOUR[ch]))); return; }
  if (ch === '~' && mp.theme === 'town') { runScript(() => say(null, pick(['The pond is calm. A duck looks at you like it knows something.', 'You see your reflection. For a second, it has glowing eyes.']))); }
}

// searching a secret spot
async function searchSpot(s) {
  if (s.kind === 'clue') {
    const first = !SV.flags[s.flag]; setFlag(s.flag); SV.found[s.id] = true;
    const t = s.text || loreLine(s.id); sfx(first ? 'secret' : 'talk'); await say(null, t);
    if (first) { toast('Secret found!', 'Y'); addCoins(25); questTick(); }
    saveGame(); return;
  }
  SV.found[s.id] = true; sfx('secret');
  if (s.text) await say(null, s.text); else toast('You found something!', 'Y');
  const gv = s.give || {};
  if (gv.coins) addCoins(gv.coins, true);
  if (gv.item) { SV.items[gv.item] = (SV.items[gv.item] || 0) + 1; toast('Got: ' + ITEMS[gv.item].name, 'g'); }
  if (gv.pack) await openPack(gv.pack, true);
  if (gv.card) { const c = randomCard({ rarity: gv.card }); await revealSingle(c); }
  if (gv.glitch) { const c = randomGlitch(gv.glitch); await revealSingle(c); }
  questTick(); saveGame();
}
function loreLine(id) {
  const cat = CAT[id.split('-')[0]]; if (!cat) return 'Nothing here.';
  return 'Ancient words glow on the stone: "' + cat.god.history + '"';
}
function addCoins(n, show) { SV.coins += n; if (show !== false) toast('+' + n + ' Soul Coins', 'Y', coinIcon()); sfx('coin'); }

// ---------- drawing the world ----------
function groundCanvas(mp) {
  if (WORLD.groundCache[mp.id]) return WORLD.groundCache[mp.id];
  const c = newCanvas(mp.w * TS, mp.h * TS), x = c.getContext('2d');
  for (let y = 0; y < mp.h; y++) for (let xx = 0; xx < mp.w; xx++) {
    let ch = mp.rows[y][xx]; if (mp.theme !== 'inside' && OBJ_CH.includes(ch)) ch = '.';
    if (ch === 'y') ch = '.';
    x.drawImage(tileCanvas(mp.theme, ch, Math.floor(hash(mp.id, xx, y) * 4)), xx * TS, y * TS);
  }
  // soft edges between grass and path/road (a slightly darker line)
  return (WORLD.groundCache[mp.id] = c);
}
// how much the world is zoomed in (whole numbers: crisp). Small rooms get bigger so they fill the screen; outside, the map must reach every edge.
function worldZoom(mp) {
  if (mp.theme === 'inside') return Math.max(1, Math.min(Math.round(VW / ((mp.w - 2) * TS)), Math.round(VH / ((mp.h - 1) * TS))));
  return Math.max(1, Math.ceil(Math.max(VW / (mp.w * TS), VH / (mp.h * TS))));
}
// a point on the screen (box coordinates, like PTR) <-> a point in the world
function screenToWorld(x, y) { const z = worldZoom(WORLD.map), [cx, cy] = camera(); return [(x + OX) / z + cx, (y + OY) / z + cy]; }
function worldToScreen(x, y) { const z = worldZoom(WORLD.map), [cx, cy] = camera(); return [(x - cx) * z - OX, (y - cy) * z - OY]; }
function camera() {   // the world pixel in the top left corner of the screen
  const mp = WORLD.map, p = WORLD.p, z = worldZoom(mp), vw = VW / z, vh = VH / z, mw = mp.w * TS, mh = mp.h * TS;
  let cx = Math.round(p.x + 8 - vw / 2), cy = Math.round(p.y + 8 - vh / 2);
  cx = mw <= vw ? Math.round((mw - vw) / 2) : clamp(cx, 0, Math.floor(mw - vw));
  cy = mh <= vh ? Math.round((mh - vh) / 2) : clamp(cy, 0, Math.floor(mh - vh));
  return [cx, cy];
}
function drawWorld(hud = true) {
  const mp = WORLD.map; if (!mp) return; const T = THEMES[mp.theme], p = WORLD.p, zoom = worldZoom(mp), vw = Math.ceil(VW / zoom), vh = Math.ceil(VH / zoom);
  g.save(); g.translate(-OX, -OY); g.scale(zoom, zoom);   // from here (0, 0) = the corner of the screen, in world pixels
  rect(0, 0, vw, vh, mp.theme === 'inside' ? '#120c18' : (T.sky || '#1a1020'));
  const [cx, cy] = camera();
  // rooms: the brick walls of the building go on to the edges of the screen
  if (mp.theme === 'inside') for (let y = Math.floor(cy / TS); y * TS < cy + vh; y++) for (let x = Math.floor(cx / TS); x * TS < cx + vw; x++)
    if (x < 0 || y < 0 || x >= mp.w || y >= mp.h) g.drawImage(tileCanvas('inside', 'X', 0), x * TS - cx, y * TS - cy);
  g.drawImage(groundCanvas(mp), -cx, -cy);
  // moving water sparkles
  const x0 = Math.max(0, Math.floor(cx / TS)), y0 = Math.max(0, Math.floor(cy / TS)), x1 = Math.min(mp.w, x0 + Math.ceil(vw / TS) + 2), y1 = Math.min(mp.h, y0 + Math.ceil(vh / TS) + 2);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (mp.rows[y][x] === '~') {
    const ph = (TIME * 1.5 + hash(x, y) * 6) % 6; if (ph < 1.2) { g.globalAlpha = 0.6 * (1 - Math.abs(ph - 0.6) / 0.6); rect(x * TS - cx + 3 + hash(x, y, 'a') * 8, y * TS - cy + 4 + hash(x, y, 'b') * 8, 3, 1, T.liquid2); g.globalAlpha = 1; }
  }
  // standing things, sorted by where their feet are
  const list = [];
  if (mp.theme !== 'inside') for (let y = y0; y < Math.min(mp.h, y1 + 2); y++) for (let x = Math.max(0, x0 - 1); x < x1 + 1; x++) {
    const ch = mp.rows[y][x]; if (!OBJ_CH.includes(ch)) continue;
    const v = Math.floor(hash(mp.id, x, y, 'o') * 4), fx = x * TS - cx, fy = y * TS - cy;
    if (ch === 'T') list.push([fy + 16, () => draw(treeCanvas(mp.theme, v), fx - 8, fy + 16 - 40)]);
    else if (ch === 'b' || ch === 'y') list.push([fy + 16, () => draw(bushCanvas(mp.theme, ch === 'y' ? 9 : v), fx, fy)]);
    else list.push([fy + 16, () => draw(propCanvas(ch, mp.theme), fx, fy - 16)]);
  }
  for (const b of mp.buildings) { const c = buildingCanvas(b); list.push([(b.y + b.h) * TS - cy, () => draw(c, b.x * TS - cx, (b.y + b.h) * TS - cy - c.height)]); }
  for (const n of npcsOn(mp.id)) { const s = WORLD.npcs[n.id]; if (!s) continue;
    if (n.creature) { const a = cardArt(CARD[n.creature]), sc = a.width > 40 ? 0.5 : 1, bob = Math.round(Math.sin(TIME * 4 + hash(n.id) * 6) * 1.5);
      list.push([s.y - cy + 16, () => { g.globalAlpha = 0.25; rect(s.x - cx + 2, s.y - cy + 13, 12, 3, '#000'); g.globalAlpha = 1; g.drawImage(a, Math.round(s.x - cx + 8 - a.width * sc / 2), Math.round(s.y - cy + 16 - a.height * sc + bob), a.width * sc, a.height * sc); }]); continue; }
    const fr = s.moving ? 1 + (Math.floor(s.anim * 6) % 2) : 0; list.push([s.y - cy + 16, () => drawPerson(n.look, s.x - cx, s.y - cy, s.dir, fr, { bob: n.world && n.id.startsWith('spirit') ? Math.round(Math.sin(TIME * 3) * 1.5) - 2 : 0 })]); }
  const pl = playerLook(), pf = p.moving ? 1 + (Math.floor(p.anim * 7) % 2) : 0;
  if (p.sleep) { const bx = 1 * TS - cx, by = 2 * TS - cy;   // asleep: only your head shows on the pillow, the duvet over you
    list.push([by + 40, () => { const c = personCanvas(pl, 'down', 0); g.drawImage(c, 0, 0, c.width, 12, bx - 4, by - 2, c.width, 12); rect(bx + 2, by + 9, 12, 19, '#3b5dc9'); rect(bx + 2, by + 9, 12, 1, '#5a7de9');
      for (let i = 0; i < 3; i++) { const t = (TIME * 0.6 + i / 3) % 1; g.globalAlpha = 1 - t; text('Z', bx + 14 + t * 10 + i * 2, by - 4 - t * 14, '#c8c0ff'); g.globalAlpha = 1; } }]); }
  else list.push([p.y - cy + 16.5, () => { if (SV.soul) drawAura(p.x - cx, p.y - cy); drawPerson(pl, p.x - cx, p.y - cy, p.dir, pf); }]);
  // the soul gate in the old shed
  if (mp.id === 'shed') list.push([3 * TS - cy, () => drawSoulGate(7 * TS - cx, 2 * TS - cy - 14)]);
  if (mp.altar) list.push([(mp.altar[1] + 1) * TS - cy + 1, () => drawAltarGlow(mp.altar[0] * TS - cx, mp.altar[1] * TS - cy, mp.world)]);
  list.sort((a, b) => a[0] - b[0]); for (const [, f] of list) f();
  // sparkles on spots you can find (hidden ones only glint now and then)
  for (const s of mp.spots) { if (SV.found[s.id] && s.kind !== 'clue') continue; if (SV.found[s.id]) continue;
    const ph = (TIME + hash(s.id) * 9) % (s.hidden ? 7 : 1.6); if (ph > 0.5) continue;
    const sx = s.x * TS - cx + 8, sy = s.y * TS - cy + 4, a = 1 - Math.abs(ph - 0.25) / 0.25;
    g.globalAlpha = a; rect(sx - 2, sy, 5, 1, '#ffffff'); rect(sx, sy - 2, 1, 5, '#ffffff'); rect(sx, sy, 1, 1, 'Y'); g.globalAlpha = 1; }
  if (typeof tapDraw === 'function') tapDraw(cx, cy);
  // the god worlds have their own light and particles
  if (T.tint) { g.fillStyle = T.tint; g.fillRect(0, 0, vw, vh); }
  if (T.parts) drawParticles(T.parts, cx, cy, T, vw, vh);
  if (mp.theme === 'town') { const grd = g.createLinearGradient(0, 0, 0, vh); grd.addColorStop(0, 'rgba(255,240,200,0.06)'); grd.addColorStop(1, 'rgba(40,20,60,0.06)'); g.fillStyle = grd; g.fillRect(0, 0, vw, vh); }
  g.restore();
  if (hud) drawHud();
}
function drawParticles(kind, cx, cy, T, vw = VW, vh = VH) {   // over a view of vw x vh (menus: inside fullView)
  for (let i = 0; i < Math.round(26 * Math.max(1, vw * vh / (W * H))); i++) {
    const sp = 6 + hash(kind, i) * 14, ph = (TIME * sp / 60 + hash(kind, 'p', i)) % 1;
    let x = (hash(kind, 'x', i) * (vw + 40) - cx * 0.3) % (vw + 40), y; if (x < 0) x += vw + 40; x -= 20;
    const up = ['bubbles', 'embers', 'wisps', 'fireflies', 'runes'].includes(kind);
    y = up ? vh - ph * (vh + 20) : -10 + ph * (vh + 20);
    x += Math.sin(TIME * 1.5 + i) * 4;
    const a = Math.sin(ph * Math.PI);
    g.globalAlpha = a * 0.8;
    if (kind === 'bubbles') { frame(x, y, 3, 3, '#bfefff'); }
    else if (kind === 'embers') rect(x, y, 1 + (i % 2), 1 + (i % 2), i % 3 ? '#ffb040' : '#ff5a10');
    else if (kind === 'fireflies') { if (Math.sin(TIME * 4 + i * 2) > 0) { rect(x, y, 2, 2, '#f6f080'); g.globalAlpha = a * 0.3; rect(x - 1, y - 1, 4, 4, '#f6f080'); } }
    else if (kind === 'eyes') { if (Math.sin(TIME * 0.7 + i * 3) > 0.6) { rect(x, (hash(kind, 'y', i) * vh), 2, 1, '#ff2a55'); rect(x + 4, (hash(kind, 'y', i) * vh), 2, 1, '#ff2a55'); } }
    else if (kind === 'runes') { const r = ['+', 'X', 'O', '*'][i % 4]; text(r, x, y, '#7af8ff'); }
    else if (kind === 'stars') { const yy = hash(kind, 'y', i) * vh; if (Math.sin(TIME * 2 + i) > -0.2) { rect(x, yy, 1, 1, '#ffffff'); if (i % 5 === 0) { rect(x - 1, yy, 3, 1, '#c0e4ff'); rect(x, yy - 1, 1, 3, '#c0e4ff'); } } }
    else if (kind === 'hearts') text('♥', x, y, i % 2 ? '#ff8ab8' : '#ffffff');
    else if (kind === 'feathers') { rect(x, y, 3, 1, '#ffffff'); rect(x + 1, y + 1, 2, 1, '#e8e0c8'); }
    else if (kind === 'ash') rect(x, y, 1, 1, i % 2 ? '#8a8a8a' : '#ff4040');
    else if (kind === 'wisps') { rect(x, y, 2, 2, '#e8dcff'); g.globalAlpha = a * 0.3; rect(x - 1, y - 1, 4, 4, '#c8d8ff'); }
  }
  g.globalAlpha = 1;
}
function drawAltarGlow(x, y, cat) {
  const c = CAT[cat]; g.globalAlpha = 0.35 + Math.sin(TIME * 2) * 0.15; g.fillStyle = col(c.c3);
  g.beginPath(); g.arc(x + 8, y - 6, 12 + Math.sin(TIME * 3) * 2, 0, 7); g.fill(); g.globalAlpha = 1;
  draw(catSymbol(cat), x + 5, y - 22 + Math.round(Math.sin(TIME * 2) * 2));
}
function drawSoulGate(x, y) {
  const open = SV.chapter >= 3;
  rect(x, y + 4, 4, 26, '#5a5a68'); rect(x + 28, y + 4, 4, 26, '#5a5a68'); rect(x, y, 32, 6, '#6a6a78'); rect(x + 2, y + 1, 28, 1, '#8a8a98');
  for (let i = 0; i < 5; i++) rect(x + 5 + i * 5, y + 2, 2, 2, open ? col(CATS[(i * 2 + Math.floor(TIME * 2)) % 10].c1) : '#3a3a48');
  if (open) { g.globalAlpha = 0.6 + Math.sin(TIME * 3) * 0.2; const grd = g.createRadialGradient(x + 16, y + 18, 1, x + 16, y + 18, 14); grd.addColorStop(0, '#ffffff'); grd.addColorStop(0.5, '#b26bff'); grd.addColorStop(1, 'rgba(60,20,120,0)'); g.fillStyle = grd; g.fillRect(x + 4, y + 6, 24, 24); g.globalAlpha = 1; }
  else rect(x + 4, y + 6, 24, 24, '#1a1424');
}
function drawAura(x, y) {
  const card = CARD[SV.soul]; if (!card) return; const c = CAT[card.cat];
  for (let i = 0; i < 6; i++) { const a = TIME * 1.5 + i * 1.05, r = 9 + Math.sin(TIME * 2 + i) * 2;
    g.globalAlpha = 0.5; rect(x + 8 + Math.cos(a) * r, y + 6 + Math.sin(a) * r * 0.6, 1, 1, i % 2 ? c.c3 : c.c1); }
  g.globalAlpha = 1;
}
function drawHud() {
  const mp = WORLD.map, L = HUDR.l, R = HUDR.r, top = HUDR.t, B = HUDR.b;   // the corners of the screen (between the buttons on a phone)
  // coins (top right)
  const s = String(SV.coins), w = textW(s) + 20;
  panel(R - w - 4, top + 4, w, 14, 'dark'); draw(coinIcon(), R - w + 2, top + 8); text(s, R - 9, top + 9, 'Y', { align: 'right' });
  // place name when you arrive
  if (WORLD.banner > 0) { const a = Math.min(1, WORLD.banner / 0.5); g.globalAlpha = a; const nw = textW(mp.name) + 16; panel(L + 6, top + 4, nw, 14, 'gold'); text(mp.name, L + 14, top + 9, 'Y'); g.globalAlpha = 1; }
  // the current quest goal (small, bottom left)
  const goal = typeof currentGoal === 'function' ? currentGoal() : ''; if (goal && !worldBusy()) { g.globalAlpha = 0.85; const gw = textW('► ' + goal) + 10; rect(L + 4, B - 14, gw, 11, '#0d0a16'); text('► ' + goal, L + 8, B - 11, '#ffe070'); g.globalAlpha = 1; }
  if (!document.body.classList.contains('touch') && SV.playTime < 60 && !worldBusy()) { const hw = textW('ARROWS: WALK   Z/SPACE: TALK   M: MENU') + 8; g.globalAlpha = 0.85; rect(R - hw - 4, B - 27, hw, 11, '#0d0a16'); g.globalAlpha = 1; text('ARROWS: WALK   Z/SPACE: TALK   M: MENU', R - 8, B - 24, '#c8c0e0', { align: 'right' }); }
}
