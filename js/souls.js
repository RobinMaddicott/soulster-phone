// Gods, the god cinematic, choosing ONE creature, the transformation, soul forms, the altars and the Soul Gate.
// soulFeatures(cardId) turns a creature's look into features on the kid (ears, horns, wings, tail, colours, glowing eyes).
const SOUL_DEFAULT = { water: { ears: 'fin' }, fire: { horns: 'small' }, nature: { horns: 'antler' }, cursed: { horns: 'spikes' }, magic: { horns: 'unicorn' },
  universal: { horns: 'crown' }, cute: { ears: 'round' }, heavenly: { horns: 'halo-horns', wings: 1 }, demonic: { horns: 'curl', tail: 1 }, spirits: { ears: 'long' }, glitch: { ears: 'pointy', tail: 1 } };
function soulFeatures(cardId) {
  const card = CARD[cardId]; if (!card) return null;
  const o = parseLook(card.look), C = CAT[card.cat];
  const f = { c1: o.c1 || C.c1, c2: o.c2 || C.c2, c3: o.c3 || C.c3, eyes: C.c3 === 'W' ? '#7af8ff' : (o.c3 || C.c3), horn: o.c3 || 'W' };
  if (o.ears && o.ears !== 'none') f.ears = o.ears;
  else if (['cat', 'quad', 'beast'].includes(o.body)) f.ears = 'cat';
  if (o.horns && o.horns !== 'none') f.horns = o.horns;
  if (o.wings && o.wings !== 'none') f.wings = 1;
  if (o.tail && o.tail !== 'none') f.tail = 1;
  if (!f.ears && !f.horns && !f.wings) Object.assign(f, SOUL_DEFAULT[card.cat]);
  return f;
}
function soulPassive(cardId) { const c = CARD[cardId]; return c ? PASSIVE[c.cat] : null; }

// ---------- the ten gods, drawn in code ----------
function godCanvas(cat) {
  return objCanvas('god' + cat, 96, 112, () => {
    const C = CAT[cat], c1 = col(C.c1), c2 = col(C.c2), c3 = col(C.c3), dk = col(C.dark), cx = 48;
    const circ = (x, y, r, c) => { g.fillStyle = col(c); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const ell = (x, y, rx, ry, c) => { g.fillStyle = col(c); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
    const tri = (a, b, c2_, d, e, f, c) => { g.fillStyle = col(c); g.beginPath(); g.moveTo(a, b); g.lineTo(c2_, d); g.lineTo(e, f); g.fill(); };
    const eyes = (y, c, w = 5, gap = 12) => { rect(cx - gap / 2 - w, y, w, 3, c); rect(cx + gap / 2, y, w, 3, c); rect(cx - gap / 2 - w + 1, y, 2, 1, '#ffffff'); rect(cx + gap / 2 + 1, y, 2, 1, '#ffffff'); };
    // body / robe
    const robe = (c, cTrim) => { g.fillStyle = col(c); g.beginPath(); g.moveTo(cx - 14, 52); g.lineTo(cx + 14, 52); g.lineTo(cx + 34, 112); g.lineTo(cx - 34, 112); g.fill(); rect(cx - 2, 54, 4, 58, cTrim); };
    if (cat === 'water') {
      robe(c2, c3); for (let i = 0; i < 6; i++) ell(cx - 30 + i * 12, 108, 8, 5, c1);
      // wave hair
      for (let i = 0; i < 9; i++) circ(cx - 22 + i * 5.5, 20 + Math.sin(i) * 4, 9, i % 2 ? c1 : shade(c1, 0.2));
      for (let i = 0; i < 5; i++) circ(cx - 26 + i * 2, 30 + i * 6, 6, c1); for (let i = 0; i < 5; i++) circ(cx + 26 - i * 2, 30 + i * 6, 6, c1);
      ell(cx, 34, 13, 16, '#bfefff'); eyes(32, '#0b2e5c', 4, 10); rect(cx - 3, 42, 6, 1, '#4a7ab0');
      for (const [x, h] of [[-10, 8], [-4, 12], [3, 12], [9, 8]]) tri(cx + x - 3, 18, cx + x, 18 - h, cx + x + 3, 18, '#ff8ab0');
    } else if (cat === 'fire') {
      robe('#3a1a14', '#ffcf40'); rect(cx - 26, 54, 52, 14, '#5a2a20'); rect(cx - 30, 54, 8, 30, '#5a2a20'); rect(cx + 22, 54, 8, 30, '#5a2a20');
      ell(cx, 32, 15, 17, '#8a3a20'); for (let i = 0; i < 12; i++) tri(cx - 16 + i * 3, 40, cx - 14 + i * 3, 62 + (i % 3) * 6, cx - 12 + i * 3, 40, i % 2 ? '#ff7a20' : '#ffcf40');
      eyes(28, '#ffcf40', 5, 10); rect(cx - 14, 22, 28, 3, '#3a1a14');
      for (const s of [-1, 1]) { tri(cx + s * 12, 18, cx + s * 26, 0, cx + s * 18, 20, '#2a1414'); }
      rect(cx - 14, 12, 28, 6, '#ffcf40'); for (let i = 0; i < 5; i++) tri(cx - 14 + i * 7, 12, cx - 10 + i * 7, 4, cx - 7 + i * 7, 12, '#ffcf40');
    } else if (cat === 'nature') {
      robe('#3a2a14', '#3f8f3a'); for (let i = 0; i < 10; i++) circ(cx - 30 + i * 7, 60 + (i % 2) * 6, 7, i % 2 ? '#3f8f3a' : '#2d6e2c');
      ell(cx, 32, 14, 18, '#7a5a34'); for (let y = 20; y < 48; y += 4) rect(cx - 12, y, 24, 1, '#6a4a28');
      eyes(30, '#f6e060', 4, 10); for (let i = 0; i < 8; i++) tri(cx - 12 + i * 3, 42, cx - 10 + i * 3, 58 + (i % 2) * 6, cx - 8 + i * 3, 42, '#4c9a3c');
      g.strokeStyle = '#5a3a1e'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 8, 16); g.lineTo(cx + s * 20, 2); g.lineTo(cx + s * 30, 4); g.moveTo(cx + s * 16, 8); g.lineTo(cx + s * 14, 0); g.stroke(); }
      circ(cx + 24, 4, 4, '#4caf44'); circ(cx - 26, 6, 4, '#4caf44');
    } else if (cat === 'cursed') {
      robe('#1a1020', '#5a2a6a'); g.fillStyle = '#120a18'; g.beginPath(); g.moveTo(cx - 22, 52); g.quadraticCurveTo(cx, -10, cx + 22, 52); g.fill();
      ell(cx, 34, 11, 14, '#2a1a30'); circ(cx, 32, 5, '#ff2a55'); circ(cx, 32, 2, '#ffffff');
      for (let i = 0; i < 6; i++) { rect(cx - 6 + i * 2, 40 + (i % 2), 1, 3, '#5a4a60'); }
      g.strokeStyle = '#8a8a98'; g.lineWidth = 2; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(cx - 30 + i * 10, 80 + Math.sin(i) * 3, 4, 3, 0, 0, 7); g.stroke(); }
      for (let i = 0; i < 4; i++) text('?', cx - 30 + i * 18, 96 + (i % 2) * 6, '#ff2a55');
    } else if (cat === 'magic') {
      robe('#2a1a5a', '#ffcf40'); for (let i = 0; i < 8; i++) text(['+', '*', 'O', 'X'][i % 4], cx - 26 + i * 7, 70 + (i % 3) * 12, '#7af8ff');
      ell(cx, 36, 12, 14, '#f0d8c0'); eyes(34, '#6a4ab0', 4, 8); rect(cx - 3, 30, 6, 1, '#d0b8a0');
      for (let i = 0; i < 10; i++) tri(cx - 10 + i * 2, 44, cx - 9 + i * 2, 66 + (i % 3) * 4, cx - 8 + i * 2, 44, '#f4f0ff');
      tri(cx - 18, 26, cx + 4, -2, cx + 18, 26, '#6a4ab0'); rect(cx - 20, 24, 40, 4, '#8050d0'); circ(cx + 4, 0, 3, '#ffcf40');
      g.strokeStyle = '#ffcf40'; g.lineWidth = 1; g.beginPath(); g.arc(cx, 34, 26, 0, 7); g.stroke();
    } else if (cat === 'universal') {
      robe('#0a0c20', '#c0e4ff'); for (let i = 0; i < 30; i++) rect(cx - 30 + hash('u', i) * 60, 56 + hash('v', i) * 54, 1, 1, '#ffffff');
      ell(cx, 32, 14, 17, '#1a1e40'); for (let i = 0; i < 12; i++) rect(cx - 10 + hash('f', i) * 20, 20 + hash('g', i) * 26, 1, 1, '#ffffff');
      eyes(30, '#fee761', 4, 10); g.strokeStyle = '#c0c8e8'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + 30, 110); g.lineTo(cx + 30, 18); g.stroke();
      g.beginPath(); g.arc(cx + 30, 14, 8, Math.PI * 0.6, Math.PI * 1.9); g.stroke(); circ(cx, 8, 4, '#fee761'); circ(cx - 14, 12, 2, '#fee761'); circ(cx + 14, 12, 2, '#fee761');
    } else if (cat === 'cute') {
      circ(cx, 68, 38, '#ffd0e4'); circ(cx, 60, 34, '#ffe0ee'); circ(cx - 28, 30, 10, '#ffd0e4'); circ(cx + 28, 30, 10, '#ffd0e4'); circ(cx - 28, 30, 5, '#ff9ad0'); circ(cx + 28, 30, 5, '#ff9ad0');
      circ(cx - 12, 56, 7, '#1a1020'); circ(cx + 12, 56, 7, '#1a1020'); circ(cx - 10, 53, 3, '#ffffff'); circ(cx + 14, 53, 3, '#ffffff'); circ(cx - 13, 58, 1, '#ffffff');
      ell(cx - 22, 66, 5, 3, '#ff8ab8'); ell(cx + 22, 66, 5, 3, '#ff8ab8'); rect(cx - 3, 66, 2, 1, '#1a1020'); rect(cx + 1, 66, 2, 1, '#1a1020'); rect(cx - 1, 67, 2, 1, '#1a1020');
      rect(cx - 8, 20, 16, 5, '#fee761'); for (let i = 0; i < 3; i++) tri(cx - 8 + i * 6, 20, cx - 5 + i * 6, 14, cx - 2 + i * 6, 20, '#fee761'); circ(cx, 18, 1.5, '#ff5ad2');
    } else if (cat === 'heavenly') {
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) ell(cx + s * (22 + i * 5), 50 + i * 6, 12, 5, i % 2 ? '#ffffff' : '#e8eeff');
      robe('#f4f0e0', '#ffcf40'); ell(cx, 34, 12, 15, '#ffe8c8'); eyes(33, '#3aa0ff', 4, 9);
      rect(cx - 13, 18, 26, 10, '#ffcf40'); rect(cx - 13, 18, 26, 2, '#fff6c8'); tri(cx - 3, 18, cx, 6, cx + 3, 18, '#ffcf40');
      g.strokeStyle = '#fee761'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, 6, 16, 4, 0, 0, 7); g.stroke();
      for (let i = 0; i < 7; i++) tri(cx - 12 + i * 4, 28, cx - 10 + i * 4, 48, cx - 8 + i * 4, 28, '#fff0b0');
    } else if (cat === 'demonic') {
      g.fillStyle = '#3a0810'; g.beginPath(); g.moveTo(cx - 40, 112); g.lineTo(cx - 22, 48); g.lineTo(cx + 22, 48); g.lineTo(cx + 40, 112); g.fill();
      robe('#6b0f1a', '#ff4040'); ell(cx, 32, 14, 16, '#c43040'); eyes(28, '#ffcf40', 5, 10); rect(cx - 7, 40, 14, 2, '#3a0810'); for (let i = 0; i < 4; i++) rect(cx - 6 + i * 4, 40, 2, 3, '#ffffff');
      for (const s of [-1, 1]) { g.strokeStyle = '#2a0408'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx + s * 10, 20); g.quadraticCurveTo(cx + s * 34, 14, cx + s * 30, -4); g.stroke(); }
      rect(cx - 12, 14, 24, 4, '#ffcf40');
    } else if (cat === 'spirits') {
      g.globalAlpha = 0.85; g.fillStyle = '#c8d8ff'; g.beginPath(); g.moveTo(cx - 16, 40); g.quadraticCurveTo(cx, 0, cx + 16, 40); g.lineTo(cx + 30, 104);
      for (let i = 0; i < 6; i++) g.lineTo(cx + 30 - i * 12 - 6, 112 - (i % 2) * 8); g.lineTo(cx - 30, 104); g.fill(); g.globalAlpha = 1;
      ell(cx, 32, 10, 12, '#e8eeff'); eyes(31, '#5a6a90', 3, 8); g.fillStyle = 'rgba(200,216,255,0.6)'; g.fillRect(cx - 14, 18, 28, 4);
      rect(cx + 18, 60, 2, 10, '#8a94b0'); rect(cx + 14, 70, 10, 12, '#5a6a90'); rect(cx + 15, 71, 8, 10, '#fee761'); circ(cx + 19, 76, 6, 'rgba(254,231,97,0.35)');
    } else if (cat === 'glitch') {   // Errata: a hooded shape made of the gaps between things, static for a face, one green eye
      const shape = () => { g.beginPath(); g.moveTo(cx - 13, 40); g.quadraticCurveTo(cx - 24, 46, cx - 27, 58); g.lineTo(cx - 36, 112); g.lineTo(cx + 36, 112); g.lineTo(cx + 27, 58); g.quadraticCurveTo(cx + 24, 46, cx + 13, 40);
        g.lineTo(cx + 14, 20); g.lineTo(cx, 3); g.lineTo(cx - 14, 20); g.closePath(); };
      shape(); g.fillStyle = '#0a0a0e'; g.fill(); g.strokeStyle = '#7dff9a'; g.lineWidth = 1; g.stroke();
      ell(cx, 28, 9, 11, '#141418');                                                   // the face hole
      for (let i = 0; i < 70; i++) rect(cx - 8 + Math.floor(hash('st', i) * 16), 18 + Math.floor(hash('sty', i) * 20), 1, 1, i % 3 ? '#8b8b96' : '#ffffff');
      circ(cx + 2, 27, 4, '#7dff9a'); circ(cx + 2, 27, 2, '#0a0a0a'); rect(cx + 1, 26, 1, 1, '#ffffff');
      for (const sd of [-1, 1]) for (let i = 0; i < 26; i++) rect(cx + sd * (26 + i * 0.5), 58 + i * 1.6, 2, 2, i % 5 === 4 ? '#ff2a55' : '#0a0a0e');   // long thin arms
      for (const sd of [-1, 1]) for (let f = 0; f < 3; f++) rect(cx + sd * (38 + f), 100 + f * 2, 1, 5, '#7dff9a');
      for (let y = 60; y < 112; y += 9) rect(cx - 2, y, 4, 4, hash('seam', y) < 0.5 ? '#2ce8f5' : '#ff2a55');
      for (let k = 0; k < 5; k++) { const y = 10 + Math.floor(hash('band', k) * 96), h = 2 + Math.floor(hash('bh', k) * 3), d = hash('bd', k) < 0.5 ? -4 : 4;   // slices that slipped sideways
        const im = g.getImageData(0, y, 96, h); g.clearRect(0, y, 96, h); g.putImageData(im, d, y); }
      for (let i = 0; i < 10; i++) rect(4 + Math.floor(hash('px', i) * 88), 6 + Math.floor(hash('py', i) * 100), 2, 2, ['#ff2a55', '#2ce8f5', '#7dff9a'][i % 3]);
    }
  });
}
function drawGodHead(cat, x, y) { const c = godCanvas(cat); g.drawImage(c, 8, 0, 80, 80, x, y, 32, 32); }
function drawGod(cat, x, y, scale = 1, glow = true) {
  const C = CAT[cat], c = godCanvas(cat);
  if (glow) { g.globalAlpha = 0.25 + Math.sin(TIME * 2) * 0.08; g.fillStyle = col(C.c3); g.beginPath(); g.ellipse(x + 48 * scale, y + 56 * scale, 50 * scale, 60 * scale, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
  g.drawImage(c, x, y + Math.sin(TIME * 1.5) * 2, 96 * scale, 112 * scale);
}

// a cinematic background scene: a god in their light, under the talking box
class CineScene {
  constructor(drawFn) { this.drawFn = drawFn; this.t = 0; }
  update(dt) { this.t += dt; }
  draw() { this.drawFn(this.t); }
}
// ---------- a god calls you (a category is complete) ----------
async function godCalls(cat) {
  const C = CAT[cat], god = C.god;
  WORLD.busy = true; sfx('rumble'); stopMusic();
  await say(null, ['The ground trembles. Every ' + C.name + ' card in your binder starts to glow...', 'All of them. Together. A light pours out of them!']);
  await fade(1, 0.8, '#ffffff');
  const cine = new CineScene(t => {
    const grd = g.createRadialGradient(W / 2, 60, 10, W / 2, 60, 260); grd.addColorStop(0, shade(col(C.c3), 0.3)); grd.addColorStop(0.4, col(C.c1)); grd.addColorStop(1, col(C.dark)); g.fillStyle = grd; g.fillRect(0, 0, W, H);
    drawRays(W / 2, 60, [C.c1, C.c3, '#ffffff'], 18, 320, 0.15, 0.18);
    drawParticles(THEMES[cat].parts, 0, 0, THEMES[cat]);
    drawGod(cat, W / 2 - 72, Math.min(10, -110 + t * 120), 1.5);
  });
  pushScene(cine); playMusic('transform');
  await fade(0, 1.2); sfx('godvoice');
  await say(cat, [god.lines[0], 'I am ' + god.name + ', ' + god.title + '. ' + god.personality, god.lines[1]]);
  await say(cat, ['You have gathered forty-five of my children, ' + SV.name + '. No human has done this since the Shattering.', 'My world, ' + C.world.name + ', has been locked inside a card for sixty years. You have opened the door.']);
  await say(cat, ['Now choose. ONE of my creatures will merge with your soul.', 'Its strength becomes yours. Its shape becomes part of you. Choose with your heart.']);
  let chosen = null;
  while (!chosen) {
    const id = await chooseCard(cat, 'CHOOSE YOUR SOUL: ' + C.name.toUpperCase());
    const c = CARD[id];
    const k = await ask(cat, 'You choose ' + c.n + '? (' + RAR[c.r].name + ', ' + c.ab + ')', ['Yes, this one!', 'Let me look again']);
    if (k === 0) chosen = id;
  }
  await say(cat, god.lines[2]);
  popScene(cine);
  await transformScene(chosen);
  SV.souls.push(chosen); SV.soul = chosen; setFlag('open_' + cat); healPlayer();
  questTick(); saveGame();
  if (typeof storyOnSoul === 'function') await storyOnSoul(cat);
  await say(null, ['A doorway of light opens in front of you...', 'It leads to ' + C.world.name + '.']);
  await warpTo('world-' + cat, undefined, undefined, 'up', { portal: true });
  WORLD.busy = false;
}

// pick one card of a category (only ones you have)
function chooseCard(cat, title) { return new Promise(res => pushScene(new ChooseScene(cat, title, res))); }
class ChooseScene {
  constructor(cat, title, done) { Object.assign(this, { cat, title, done, sel: 0, t: 0 }); this.list = cardsOf(cat).filter(c => have(c.id)); }
  update(dt) {
    this.t += dt; const n = this.list.length, cols = 10;
    if (PRESS.left) { this.sel = (this.sel + n - 1) % n; sfx('move'); } if (PRESS.right) { this.sel = (this.sel + 1) % n; sfx('move'); }
    if (PRESS.up) { this.sel = (this.sel + n - cols) % n; sfx('move'); } if (PRESS.down) { this.sel = (this.sel + cols) % n; sfx('move'); }
    if (PRESS.a || FAST) { sfx('select'); popScene(this); this.done(this.list[FAST ? this.list.length - 1 : this.sel].id); }
  }
  draw() {
    const C = CAT[this.cat]; rect(0, 0, W, H, C.dark); drawRays(W / 2, H / 2, [C.c1, C.c3], 14, 300, 0.1, 0.08);
    text(this.title, 8, 6, 'Y', { outline: '#000' });
    const cols = 10, sc = 0.62, tw = Math.round(THUMB_W * sc), th = Math.round(THUMB_H * sc);
    this.list.forEach((c, i) => {
      const x = 8 + (i % cols) * (tw + 2), y = 18 + Math.floor(i / cols) * (th + 2);
      g.drawImage(cardThumb(c), x, y, tw, th);
      HITS.push({ x, y, w: tw, h: th, fn: () => { if (this.sel === i) { popScene(this); this.done(c.id); } else this.sel = i; sfx('move'); } });
      if (i === this.sel) { frame(x - 1, y - 1, tw + 2, th + 2, 'Y'); frame(x - 2, y - 2, tw + 4, th + 4, '#000'); }
    });
    const c = this.list[this.sel]; if (c) { drawCard(c, W - CARD_W - 6, 40); text('PASSIVE: ' + PASSIVE[c.cat][0], W - CARD_W - 6, 176, '#ffe070'); textBox(PASSIVE[c.cat][1], W - CARD_W - 6, 184, CARD_W + 4, '#c8c0e0'); }
    text('A: CHOOSE', 8, H - 10, 'W');
  }
}

// ---------- the transformation ----------
function transformScene(cardId) { return new Promise(res => pushScene(new TransformScene(cardId, res))); }
class TransformScene {
  constructor(id, done) { Object.assign(this, { id, done, t: 0, said: false }); this.card = CARD[id]; this.before = playerLook(); const s = SV.soul; SV.soul = id; this.after = playerLook(); SV.soul = s; }
  enter() { sfx('transform'); playMusic('transform'); }
  update(dt) { this.t += FAST ? 10 : dt; if (this.t > 7.5 && (PRESS.a || PTR.click || this.t > 11 || FAST)) { popScene(this); this.done(); } }
  draw() {
    const t = this.t, C = CAT[this.card.cat], cx = W / 2, cy = 110;
    rect(0, 0, W, H, '#05030a');
    const k = Math.min(1, t / 3);
    drawRays(cx, cy, [C.c1, C.c3, '#ffffff'], 20, 300, 0.2 + k, 0.1 + k * 0.25);
    // the creature circles the kid and flows into them
    const art = cardArt(this.card), r = Math.max(0, 70 - Math.max(0, t - 1) * 22), a = t * 2.2;
    if (t < 4.2) { g.globalAlpha = Math.min(1, t) * (t > 3.6 ? (4.2 - t) / 0.6 : 1); g.drawImage(art, cx + Math.cos(a) * r - 32, cy - 30 + Math.sin(a) * r * 0.5 - 32, 64, 64); g.globalAlpha = 1; }
    // particles spiralling in
    for (let i = 0; i < 40; i++) { const pa = i * 0.7 + t * 3, pr = ((i * 13 + t * 60) % 120); g.globalAlpha = 0.7; rect(cx + Math.cos(pa) * pr, cy - 20 + Math.sin(pa) * pr * 0.6, 2, 2, i % 3 ? C.c1 : C.c3); }
    g.globalAlpha = 1;
    // the kid (3x), switching to the new look at the flash
    const look = t < 4.4 ? this.before : this.after, pc = personCanvas(look, 'down', 0);
    g.drawImage(pc, cx - 36, cy - 60, pc.width * 3, pc.height * 3);
    if (t > 3.8 && t < 4.4) { g.globalAlpha = (t - 3.8) / 0.6; g.drawImage(silhouette(pc, '#ffffff'), cx - 36, cy - 60, pc.width * 3, pc.height * 3); g.globalAlpha = 1; }
    if (t > 4.2 && t < 5.6) { g.globalAlpha = 1 - (t - 4.2) / 1.4; rect(0, 0, W, H, '#ffffff'); g.globalAlpha = 1; }
    if (t > 5) {
      const ta = Math.min(1, (t - 5) / 0.8); g.globalAlpha = ta;
      text('SOUL MERGE!', cx, 14, 'Y', { align: 'center', scale: 2, outline: '#000' });
      text('YOU ARE ONE WITH ' + this.card.n.toUpperCase(), cx, 34, C.fg, { align: 'center', outline: '#000' });
      text('PASSIVE: ' + PASSIVE[this.card.cat][0] + ' - ' + PASSIVE[this.card.cat][1], cx, H - 26, '#ffe070', { align: 'center' });
      text('SIGNATURE MOVE: ' + SIGNATURE[this.card.cat].n, cx, H - 14, '#ff9ad0', { align: 'center' });
      g.globalAlpha = 1;
    }
  }
}

// ---------- the altar in a god world ----------
async function altarTalk(cat) {
  const C = CAT[cat], god = C.god;
  if (!isOpenWorld(cat)) { await say(null, 'A cold altar. Nothing happens.'); return; }
  sfx('godvoice');
  const cine = new CineScene(() => { drawWorld(); g.globalAlpha = 0.6; rect(0, 0, W, H, C.dark); g.globalAlpha = 1; drawGod(cat, W / 2 - 48, 2, 1); });
  pushScene(cine);
  if (!SV.beaten['guard-' + cat]) await say(cat, [god.lines[Math.floor(TIME) % 3], 'Prove yourself to my guardian, ' + GUARDIANS[cat][0] + '. Then we will talk.']);
  else if (!SV.flags['bless_' + cat]) {
    await say(cat, ['You defeated my guardian. Good.', god.myth, 'Now listen. ' + god.history, god.relations]);
    await say(cat, ['Take my blessing. ' + god.power]);
    setFlag('bless_' + cat); SV.coins += 400; SV.xp += 120; toast('Blessing of ' + god.name + '! +400 coins', 'Y'); sfx('quest');
    while (SV.xp >= xpNeed(SV.level)) { SV.xp -= xpNeed(SV.level); SV.level++; toast('Level up! Level ' + SV.level, 'g'); }
    if (typeof storyOnBlessing === 'function') await storyOnBlessing(cat);
  } else {
    const k = await ask(cat, pick(god.lines), ['Tell me a story', 'Change my soul form', 'Goodbye']);
    if (k === 0) await say(cat, pick([god.myth, god.history, god.relations, god.power]));
    if (k === 1) await switchSoulMenu();
  }
  popScene(cine); saveGame();
}
async function switchSoulMenu() {
  if (!SV.souls.length) { await say(null, 'You have not merged with any soul yet.'); return; }
  const opts = SV.souls.map(id => CARD[id].n).concat(['Spark (no soul)']);
  const k = await ask(null, 'Which soul form?', opts, { cancel: opts.length - 1 });
  SV.soul = k < SV.souls.length ? SV.souls[k] : null; healPlayer(); sfx('transform'); toast(SV.soul ? 'Soul form: ' + CARD[SV.soul].n : 'Back to normal', 'Y'); saveGame();
}
// ---------- the Soul Gate in the old shed ----------
async function soulGate() {
  if (SV.chapter < 3) { await say(null, ['A stone arch covered in ten strange symbols.', 'It is cold. It feels... like it is waiting for something.']); return; }
  const open = ALL_CATS.filter(c => isOpenWorld(c.id));
  if (!open.length) { sfx('gate'); await say(null, ['The ten symbols glow faintly.', 'A whisper: "Complete a category... and a god will open their door."']); return; }
  sfx('gate');
  const opts = open.map(c => c.world.name).concat(['Stay here']);
  const k = await ask(null, 'The Soul Gate hums. Where do you want to go?', opts, { cancel: opts.length - 1 });
  if (k < open.length) await warpTo('world-' + open[k].id, undefined, undefined, 'up', { portal: true });
}
