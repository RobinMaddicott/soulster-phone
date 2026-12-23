// The game loop: update the top scene, draw every scene from the bottom up, handle clicks/taps.
// A loading screen draws the 500 card pictures first (a few per frame) so the game never stutters later.
let LAST = 0, LOAD_I = 0, LOADED = false, STEP_TIMER = null;
const LOADING = { update() {}, draw() {
  fillAll('#05030a'); const k = LOAD_I / CARDS.length;
  text('SOULSTER', W / 2, 80, 'Y', { align: 'center', scale: 3, outline: '#5c1048' });
  text('DRAWING ' + CARDS.length + ' CREATURES...', W / 2, 112, '#c8c0e0', { align: 'center' });
  rect(W / 2 - 80, 124, 160, 6, '#1a1428'); rect(W / 2 - 79, 125, Math.round(158 * k), 4, '#ff5ad2');
  const c = CARDS[Math.min(LOAD_I, CARDS.length - 1)]; if (c && ART_CACHE.has(c.id)) g.drawImage(cardArt(c), W / 2 - 16, 140, 32, 32);
} };
function loadStep(n = 12) {
  for (let i = 0; i < n && LOAD_I < CARDS.length; i++, LOAD_I++) { const c = CARDS[LOAD_I]; cardArt(c); cardThumb(c); }
  if (LOAD_I >= CARDS.length && !LOADED) { LOADED = true; goScene(new TitleScene()); }
}
function frameStep(dt) {
  dt = Math.min(0.05, dt); TIME += dt;
  if (!LOADED) loadStep(FAST ? 500 : 12);
  // a click/tap goes to the newest clickable thing under the pointer (from the last drawing)
  // only the scene on top can be clicked (a tap during a pack must not buy things in the shop underneath)
  const top0 = topScene(); if (PTR.click && top0 && top0.cool > 0) PTR.click = false;
  if (PTR.click) { for (let i = HITS.length - 1; i >= HITS_TOP; i--) { const h = HITS[i]; if (PTR.x >= h.x && PTR.x < h.x + h.w && PTR.y >= h.y && PTR.y < h.y + h.h) { h.fn(); PTR.click = false; break; } } }
  const top = topScene(); if (top && top.update) top.update(dt);
  // the world keeps animating under menus
  if (SCENES[0] && SCENES[0] !== top && SCENES[0] instanceof WorldScene && !(top instanceof BattleScene)) { /* paused */ }
  HITS = [];
  drawAll(dt);
  for (const k in PRESS) delete PRESS[k]; PTR.click = false;
}
let HITS_TOP = 0;   // HITS before this index belong to scenes underneath (not clickable)
function drawAll(dt) {
  g.setTransform(1, 0, 0, 1, OX, OY); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
  // draw from the last scene that covers the whole screen
  let start = 0; for (let i = SCENES.length - 1; i >= 0; i--) { const s = SCENES[i]; if (!s.overlay && !(s instanceof TalkScene)) { start = i; break; } }
  let faded = false;
  for (let i = start; i < SCENES.length; i++) { const s = SCENES[i]; if (s.aboveFade && !faded) { drawFade(); faded = true; } if (i === SCENES.length - 1) HITS_TOP = HITS.length; s.draw && s.draw(); }
  if (!faded) drawFade();
  drawToasts(dt);
}
function loop(ts) {
  const dt = LAST ? (ts - LAST) / 1000 : 0.016; LAST = ts;
  if (!GAME.useTimer) frameStep(dt);
  requestAnimationFrame(loop);
}
// ---------- for the test robot and screenshots ----------
const GAME = {
  useTimer: false,
  step(n = 1, dt = 0.05) { for (let i = 0; i < n; i++) frameStep(dt); },
  timer(on) { GAME.useTimer = on; clearInterval(STEP_TIMER); if (on) STEP_TIMER = setInterval(() => frameStep(0.033), 16); },
  fast(on) { FAST = on; GAME_AUTO = on; },
  loadAll() { loadStep(9999); },
  newGame(name = 'TESTER') { SV = newSave(); SV.name = name; SV.started = true; SV.lookBase = { style: 'spiky', shirt: '#3b5dc9' }; setFlag('woke'); goScene(new WorldScene()); enterMap('home', 2, 3, 'down'); },
  go(map, x, y, dir) { if (!(SCENES[0] instanceof WorldScene)) goScene(new WorldScene()); enterMap(map, x, y, dir); },
  press(b) { PRESS[b] = true; },
  hold(b, v = 1) { BTN[b] = v; },
  giveCards(cat, n = 50) { for (const c of cardsOf(cat)) { if (haveCount(cat) >= n) break; if (!have(c.id)) addCard(c); } },   // until you own n of that category
  scenes() { return SCENES.map(s => s.constructor.name); },
  get sv() { return SV; },
};
window.GAME = GAME;
// start (scripts load at the end of the page, so the canvas exists)
addEventListener('keydown', e => { if (TYPING_HOOK && TYPING_HOOK(e)) e.stopImmediatePropagation(); }, true);
goScene(LOADING);
addEventListener('resize', () => { HITS = []; drawAll(0); });   // a new size wipes the picture (sizeScreen in core.js): draw it again at once, no black flash
requestAnimationFrame(loop);
