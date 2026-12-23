// SOULSTER core: the pixel screen, colours, random numbers, controls (keys, touch, mouse), saving, scenes.
// Every js file is a plain script; they all share one global scope (no two files may use the same top-level name).
const W = 384, H = 216;           // the safe box for menus and battles, in game pixels (the picture is bigger: see VW, VH below)
const cv = document.getElementById('game');
let g = cv.getContext('2d');
g.imageSmoothingEnabled = false;

// colours, one letter each (used by every pixel picture: rows of letters, '.' = see-through)
const PAL = {
  k: '#140c1c', K: '#000000', w: '#ffffff', W: '#f4e9d8', l: '#c2c3c7', s: '#83769c', S: '#5f574f', d: '#3b3049',
  r: '#e43b44', R: '#a22633', x: '#ff2a55', X: '#6b0f1a', o: '#f77622', O: '#b5401b', y: '#feae34', Y: '#fee761',
  a: '#ffcf40', A: '#b8860b', g: '#63c74d', G: '#3e8948', h: '#265c42', e: '#b6e35a', j: '#7ad7a0',
  b: '#0099db', B: '#124e89', c: '#2ce8f5', C: '#a8f4ff', u: '#c0e4ff', U: '#5a6988', z: '#181425',
  t: '#f2c29b', T: '#c98c62', n: '#8a4b38', N: '#4a2a26', f: '#d9a066', F: '#8f563b', q: '#ead4aa', Q: '#c28569',
  p: '#c0509a', P: '#68386c', v: '#9e6ae8', V: '#45286e', m: '#f6757a', M: '#ffb8d0', i: '#e8dcff', I: '#a68cc9',
};

// ---------- random numbers (one place, so the test robot can make them repeatable) ----------
let rndSeed = (Date.now() ^ 0x5eed) >>> 0;
function rnd() { // 0 <= rnd() < 1
  rndSeed = (rndSeed + 0x6D2B79F5) >>> 0; let t = rndSeed;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function rint(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }   // whole number a..b
function pick(list) { return list[Math.floor(rnd() * list.length)]; }
function shuffle(list) { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
// a fixed "random" number from a text or numbers (same input = same answer); used for pictures
function hash(...parts) {
  let h = 2166136261; const s = parts.join('|');
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296;
}

// ---------- screen size: the game fills the WHOLE screen (Isaac, 2026-12-23) ----------
// W x H (384 x 216) is the safe box: menus, talking and battles are laid out inside it. The picture itself is VW x VH, always the
// shape of the screen, so there are never empty borders. The safe box sits OX, OY inside it: scenes draw with (0, 0) = the corner of
// the box, and anything from -OX to VW - OX is visible. Use fillAll() for backgrounds, never rect(0, 0, W, H).
let ZOOM = 1, VW = W, VH = H, OX = 0, OY = 0;
let HUDR = { l: 0, t: 0, r: W, b: H };   // where the coins, place name and goal go (box coordinates; clear of notch and buttons)
// the notch / rounded corners of a phone (CSS safe areas), read once from a hidden probe
function safeArea() {
  let el = document.getElementById('safeProbe');
  if (!el) { el = document.createElement('div'); el.id = 'safeProbe'; el.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.appendChild(el); }
  const s = getComputedStyle(el); return { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 };
}
// works out the picture for a screen of w x h (no drawing, so the robot can test every phone size)
function screenPlan(w, h, dpr, touch, sa) {
  const portrait = h > w, land = touch && !portrait, side = Math.max(sa.l, sa.r);
  const band = land ? Math.round(Math.min(190, Math.max(132, w * 0.16))) : 0;   // the touch buttons left and right of the safe box
  const roomW = land ? w - 2 * (band + side) : w - sa.l - sa.r, roomH = portrait && touch ? h * 0.62 : h - sa.t - sa.b;
  // k = real screen dots per game pixel: a whole number is the crispest; a fraction when that would make the menus much smaller
  const raw = Math.max(0.5, Math.min(roomW / W, roomH / H) * dpr), low = Math.floor(raw), k = touch || raw < 3 || raw / low > 1.2 ? raw : low;
  const z = k / dpr, vw = Math.ceil(w / z - 0.001), vh = Math.ceil(h / z - 0.001);
  const ox = Math.floor((vw - W) / 2), oy = Math.max(0, Math.floor(portrait && touch ? (roomH / z - H) / 2 : (vh - H) / 2));
  const hud = { l: land ? 0 : -ox + Math.ceil(sa.l / z), r: land ? W : vw - ox - Math.ceil(sa.r / z), t: -oy + Math.ceil(sa.t / z), b: (portrait && touch ? Math.floor(roomH / z) : vh - Math.ceil(sa.b / z)) - oy };
  return { portrait, land, band, side, z, vw, vh, ox, oy, hud };
}
function sizeScreen() {
  const B = document.body, S = screenPlan(innerWidth, innerHeight, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1, !!(B.classList.contains && B.classList.contains('touch')), safeArea());
  B.classList.toggle('portrait', S.portrait); B.classList.toggle('land', S.land);
  if (S.land) { const st = B.style; st.setProperty('--band', S.band + 'px'); st.setProperty('--side', S.side + 'px');
    st.setProperty('--bs', Math.floor((S.band - 14) / 3) + 'px'); st.setProperty('--ab', Math.min(64, Math.floor(S.band * 0.44)) + 'px'); }
  ZOOM = S.z; VW = S.vw; VH = S.vh; OX = S.ox; OY = S.oy; HUDR = S.hud;
  if (cv.width !== VW) cv.width = VW; if (cv.height !== VH) cv.height = VH;
  cv.style.width = VW * ZOOM + 'px'; cv.style.height = VH * ZOOM + 'px';
}
addEventListener('orientationchange', () => setTimeout(sizeScreen, 250));
addEventListener('resize', sizeScreen);
// full screen: F key, the FULL button (phones), the title screen and SETTINGS
function isFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
function toggleFull() {
  try {
    const d = document, el = d.documentElement;
    if (isFull()) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return true; }
    const go = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!go) return false;
    const p = go.call(el); if (p && p.catch) p.catch(() => {});
    return true;
  } catch (e) { return false; }
}
addEventListener('keydown', e => { if (e.code === 'KeyF' && !e.repeat && !(typeof TYPING_HOOK !== 'undefined' && TYPING_HOOK)) toggleFull(); });
if (document.addEventListener) document.addEventListener('fullscreenchange', () => setTimeout(sizeScreen, 50));
if (document.addEventListener) document.addEventListener('webkitfullscreenchange', () => setTimeout(sizeScreen, 50));
sizeScreen();

// ---------- controls: buttons up down left right a b menu ----------
const BTN = { up: 0, down: 0, left: 0, right: 0, a: 0, b: 0, menu: 0 };   // held
const PRESS = {};                                                     // pressed this frame
const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  KeyZ: 'a', KeyE: 'a', Space: 'a', Enter: 'a', KeyX: 'b', KeyB: 'b', Escape: 'b', Backspace: 'b', KeyM: 'menu', Tab: 'menu', KeyI: 'menu',
};
function press(b) { if (!BTN[b]) PRESS[b] = true; BTN[b] = 1; audioWake(); }
function release(b) { BTN[b] = 0; }
addEventListener('keydown', e => {
  const b = KEYMAP[e.code]; if (!b) return; e.preventDefault(); if (!e.repeat) press(b);
});
addEventListener('keyup', e => { const b = KEYMAP[e.code]; if (b) release(b); });
addEventListener('blur', () => { for (const b in BTN) BTN[b] = 0; });
// touch buttons (shown on phones and tablets)
for (const el of document.querySelectorAll('.tb')) {
  const b = el.dataset.b;
  if (b === 'full') { el.addEventListener('pointerdown', e => { e.preventDefault(); if (!toggleFull()) alertFull(); }); continue; }
  const on = e => { e.preventDefault(); el.classList.add('on'); press(b); };
  const off = e => { e.preventDefault(); el.classList.remove('on'); release(b); };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off);
  el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
}
function alertFull() { if (typeof toast === 'function') toast('Full screen: use Share > Add to Home Screen', '#ffcf40'); }
addEventListener('touchstart', () => { if (!(document.body.classList.contains && document.body.classList.contains('touch'))) { document.body.classList.add('touch'); sizeScreen(); } }, { passive: true });
if (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) { document.body.classList.add('touch'); sizeScreen(); }
// mouse / finger on the game picture: menus can be clicked or tapped
const PTR = { x: -1, y: -1, click: false, down: false };
let HITS = [], HOVER = null;   // clickable areas made while drawing this frame
function toGame(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * VW - OX, y: (e.clientY - r.top) / r.height * VH - OY }; }
cv.addEventListener('pointerdown', e => { const p = toGame(e); PTR.x = p.x; PTR.y = p.y; PTR.down = true; PTR.click = true; audioWake(); });
cv.addEventListener('pointermove', e => { const p = toGame(e); PTR.x = p.x; PTR.y = p.y; });
addEventListener('pointerup', () => { PTR.down = false; });
function hit(x, y, w, h, fn, id) { HITS.push({ x, y, w, h, fn, id }); return HOVER && HOVER.id !== undefined && HOVER.id === id; }
function hovering(x, y, w, h) { return PTR.x >= x && PTR.x < x + w && PTR.y >= y && PTR.y < y + h; }

// ---------- saving (browser storage, always wrapped in try/catch) ----------
const SAVE_KEY = 'soulster';
function newSave() {
  return {
    v: 1, name: 'KID', started: false, chapter: 1, map: 'home', x: 7, y: 6, dir: 'down',
    coins: 150, cards: {}, seen: {}, items: { potion: 2 }, wear: { hat: null, glasses: null, cape: null }, owned: [],
    souls: [], soul: null, spark: null, level: 1, xp: 0, hp: null,
    quests: {}, flags: {}, found: {}, beaten: {}, history: [], playTime: 0,
    opts: { music: 0.6, sfx: 0.8, textSpeed: 2 }, packsOpened: 0, wins: 0, losses: 0,
  };
}
let SV = newSave();
let saveOff = false;      // the test robot can switch saving off
function saveGame() {
  if (saveOff) return false;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(SV)); return true; } catch (e) { return false; }
}
function loadGame() {
  try {
    const s = localStorage.getItem(SAVE_KEY); if (!s) return false;
    const d = JSON.parse(s); SV = Object.assign(newSave(), d);
    SV.opts = Object.assign(newSave().opts, d.opts || {}); return true;
  } catch (e) { return false; }
}
function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }

// ---------- scenes: one at a time on the bottom, overlays (menus, talking, packs...) on top ----------
let SCENES = [];          // a stack; the top one gets the controls
function goScene(s) {
  for (const o of SCENES) o.exit && o.exit(); SCENES = [s];
  // everything on screen is replaced: cutscenes that were waiting can never finish, so forget them
  if (typeof WORLD !== 'undefined') { WORLD.gen = (WORLD.gen || 0) + 1; WORLD.running = 0; WORLD.busy = false; }
  s.enter && s.enter();
}
function pushScene(s) { SCENES.push(s); s.enter && s.enter(); return s; }
function popScene(s) { const i = s ? SCENES.lastIndexOf(s) : SCENES.length - 1; if (i < 0) return; const [o] = SCENES.splice(i, 1); o.exit && o.exit(); }
function topScene() { return SCENES[SCENES.length - 1]; }

// ---------- small drawing helpers ----------
function col(c) { return PAL[c] || c; }
function rect(x, y, w, h, c) { g.fillStyle = col(c); g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function fillAll(c) { rect(-OX, -OY, VW, VH, c); }   // the whole screen, edge to edge
function fullView(fn) { g.save(); g.translate(-OX, -OY); fn(); g.restore(); }   // draw with (0, 0) = the corner of the screen
function frame(x, y, w, h, c) { rect(x, y, w, 1, c); rect(x, y + h - 1, w, 1, c); rect(x, y, 1, h, c); rect(x + w - 1, y, 1, h, c); }
function newCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return c; }
// a colour made lighter (+) or darker (-), amount -1..1
const SHADE_CACHE = {};
function shade(c, amt) {
  const k = c + amt; if (SHADE_CACHE[k]) return SHADE_CACHE[k];
  const h = col(c).replace('#', ''); let r = parseInt(h.slice(0, 2), 16), gg = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  if (amt > 0) { r += (255 - r) * amt; gg += (255 - gg) * amt; b += (255 - b) * amt; } else { r *= 1 + amt; gg *= 1 + amt; b *= 1 + amt; }
  const out = '#' + [r, gg, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  return (SHADE_CACHE[k] = out);
}
function mix(c1, c2, t) {
  const a = col(c1).replace('#', ''), b = col(c2).replace('#', '');
  const v = i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0');
  return '#' + v(0) + v(2) + v(4);
}
// pixel picture from rows of colour letters -> a small canvas (cached)
const SPR_CACHE = new Map();
function sprCanvas(rows, key, recolour) {
  const k = key || rows.join('/');
  if (SPR_CACHE.has(k)) return SPR_CACHE.get(k);
  const w = Math.max(...rows.map(r => r.length)), h = rows.length, c = newCanvas(w, h), x = c.getContext('2d');
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < rows[yy].length; xx++) {
    const ch = rows[yy][xx]; if (ch === '.' || ch === ' ') continue;
    x.fillStyle = col((recolour && recolour[ch]) || ch); x.fillRect(xx, yy, 1, 1);
  }
  SPR_CACHE.set(k, c); return c;
}
function draw(c, x, y, o = {}) {   // draw a canvas; o.flip mirrors it; o.alpha
  if (!c) return;
  if (o.alpha !== undefined) g.globalAlpha = o.alpha;
  if (o.flip) { g.save(); g.translate(Math.round(x) + c.width, Math.round(y)); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); }
  else if (o.scale) g.drawImage(c, Math.round(x), Math.round(y), c.width * o.scale, c.height * o.scale);
  else g.drawImage(c, Math.round(x), Math.round(y));
  g.globalAlpha = 1;
}
// a silhouette (one colour) of a picture, cached
const SIL_CACHE = new Map();
function silhouette(c, colour) {
  const k = c; if (!SIL_CACHE.has(k)) SIL_CACHE.set(k, {});
  const m = SIL_CACHE.get(k); if (m[colour]) return m[colour];
  const s = newCanvas(c.width, c.height), x = s.getContext('2d');
  x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col(colour); x.fillRect(0, 0, c.width, c.height);
  return (m[colour] = s);
}

// sound starts after the first key/click (browser rule); audio.js fills this in
let audioWake = () => {};
let TIME = 0;   // seconds since the game started (for animations)
