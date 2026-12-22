// All SOULSTER cards, built from CARD_SETS (the cards-<category>.js files), and how a card is drawn.
const FX_INFO = {
  strike: 'A mighty hit.', multi: 'Hits 2 or 3 times.', pierce: 'Ignores defence.', drain: 'Hits and heals you.',
  burn: 'Hits and BURNS: damage every turn.', soak: 'Hits and SOAKS: weaker attacks.', poison: 'POISONS: damage every turn.',
  curse: 'CURSES: lower defence.', sleep: 'Puts the foe to SLEEP.', charm: 'CHARMS: the foe may skip a turn.',
  stun: 'Hits and may STUN.', heal: 'Heals you a lot.', shield: 'Blocks most of the next hit.', boost: 'Raises your attack.',
  guard: 'Raises your defence.',
};
const CARDS = [], CARD = {};
for (const cat of CATS) {
  const set = CARD_SETS[cat.id] || [];
  set.forEach((c, i) => {
    const card = Object.assign({}, c, { id: cat.id + '-' + String(i + 1).padStart(2, '0'), cat: cat.id, no: CARDS.length + 1, ci: i });
    CARDS.push(card); CARD[card.id] = card;
  });
}
// ??? cards: in CARD (so saves, battles and pictures work) but NOT in CARDS (packs, the 500, the ten gods)
const SECRET_CARDS = [];
(CARD_SETS.glitch || []).forEach((c, i) => {
  const card = Object.assign({}, c, { id: 'glitch-' + String(i + 1).padStart(2, '0'), cat: 'glitch', no: 500 + i + 1, ci: i, secret: true });
  SECRET_CARDS.push(card); CARD[card.id] = card;
});
function cardsOf(catId) { return catId === 'glitch' ? SECRET_CARDS : CARDS.filter(c => c.cat === catId); }
function cardByName(n) { return CARDS.find(c => c.n === n); }

// ---------- pictures ----------
const ART_CACHE = new Map();
function cardArt(card) {
  if (ART_CACHE.has(card.id)) return ART_CACHE.get(card.id);
  let c = card.art ? makeArt(card.art, card.id) : makeCreature(card.look, card.cat, card.n);
  if (card.r === 'L' || card.r === 'M') c = withGlow(c, card.r === 'M' ? 'w' : CAT[card.cat].c3);
  ART_CACHE.set(card.id, c); return c;
}
// a soft glow around a picture (legendary and mythical cards)
function withGlow(src, colour) {
  const w = src.width, h = src.height, c = newCanvas(w, h), x = c.getContext('2d');
  const d = src.getContext('2d').getImageData(0, 0, w, h).data, out = x.createImageData(w, h);
  const rgb = col(colour).replace('#', ''), R = parseInt(rgb.slice(0, 2), 16), G2 = parseInt(rgb.slice(2, 4), 16), B = parseInt(rgb.slice(4, 6), 16);
  const solid = (xx, yy) => xx >= 0 && yy >= 0 && xx < w && yy < h && d[(yy * w + xx) * 4 + 3] > 0;
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
    if (solid(xx, yy)) continue; let near = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (solid(xx + dx, yy + dy)) near = Math.max(near, Math.abs(dx) + Math.abs(dy) <= 1 ? 2 : 1);
    if (near) { const i = (yy * w + xx) * 4; out.data[i] = R; out.data[i + 1] = G2; out.data[i + 2] = B; out.data[i + 3] = near === 2 ? 150 : 60; }
  }
  x.putImageData(out, 0, 0); x.drawImage(src, 0, 0); return c;
}
// category symbols (7 x 7)
const SYM_ART = {
  drop: ['...b...', '..bcb..', '.bccCb.', 'bccccCb', 'bccccbb', '.bbcbb.', '..bbb..'],
  flame: ['...y...', '..yo...', '..oyo..', '.oyYyo.', 'royYyor', 'roYYYor', '.rrrrr.'],
  leaf: ['....gG.', '...ggG.', '..geGG.', '.gegG..', '.geG...', '.G.....', 'G......'],
  eye: ['..PPP..', '.PwwwP.', 'PwxkxwP', 'PwkXkwP', 'PwxkxwP', '.PwwwP.', '..PPP..'],
  star: ['...v...', '...M...', 'vvMMMvv', '.vMwMv.', '..vMv..', '.vM.Mv.', 'v.....v'],
  planet: ['..BBB..', '.BlBBl.', 'vvvvvvv', 'vBBlBBv', '.BBBBB.', '..BBB..', '.......'],
  heart: ['.mm.mm.', 'mMmmmmm', 'mmmmmmm', '.mmmmm.', '..mmm..', '...m...', '.......'],
  halo: ['.aaaaa.', 'a.....a', '.aaaaa.', '...W...', '..WuW..', '.WWuWW.', '..W.W..'],
  horns: ['x.....x', 'X.....X', '.x...x.', '.XxxxX.', '.XXkXX.', '..XXX..', '...X...'],
  lantern: ['...s...', '..sss..', '.sIiIs.', '.siwis.', '.sIiIs.', '..sss..', '...s...'],
  qmark: ['.jjjjj.', 'jj...jj', '.....jj', '...jjj.', '...j...', '.......', '...j...'],
};
function catSymbol(catId) { const c = CAT[catId]; return sprCanvas(SYM_ART[c.sym], 'sym:' + c.sym); }

// ---------- card faces ----------
const CARD_W = 96, CARD_H = 132, THUMB_W = 36, THUMB_H = 46;
const FACE_CACHE = new Map();
function rarityStars(r) { return '★'.repeat(RAR[r].i + 1); }
function cardFace(card) {   // the big card, drawn once (moving effects are added by drawCard)
  if (FACE_CACHE.has(card.id)) return FACE_CACHE.get(card.id);
  const c = newCanvas(CARD_W, CARD_H), x = c.getContext('2d'), rr = RAR[card.r], cat = CAT[card.cat];
  withCtx(x, () => {
    // frame
    rect(0, 0, CARD_W, CARD_H, rr.c2); rect(1, 1, CARD_W - 2, CARD_H - 2, rr.c); rect(3, 3, CARD_W - 6, CARD_H - 6, rr.c2);
    rect(4, 4, CARD_W - 8, CARD_H - 8, cat.bg);
    if (rr.i >= 2) { rect(5, 5, CARD_W - 10, 1, shade(cat.bg, 0.25)); rect(5, CARD_H - 6, CARD_W - 10, 1, shade(cat.bg, -0.3)); }
    // name
    const lines = wrap(card.n, CARD_W - 14);
    if (lines.length === 1) text(lines[0], CARD_W / 2, 7, cat.fg, { align: 'center', shadow: '#000' });
    else lines.slice(0, 2).forEach((l, i) => text(l, CARD_W / 2, 5 + i * 6, cat.fg, { align: 'center', shadow: '#000' }));
    // art window: a little scene behind the creature
    const ax = 15, ay = 17;
    rect(ax - 1, ay - 1, 66, 66, rr.c2);
    artBackground(card, ax, ay);
    g.drawImage(cardArt(card), ax, ay, 64, 64);
    g.drawImage(catSymbol(card.cat), 6, 18);
    // rarity, stats, ability, description
    text(rarityStars(card.r) + ' ' + rr.name, CARD_W / 2, 83, rr.c, { align: 'center', shadow: '#000' });
    text('† ' + card.atk, 12, 92, '#ff9a8a', { shadow: '#000' });
    text('¤ ' + card.def, CARD_W - 12, 92, '#9ad0ff', { align: 'right', shadow: '#000' });
    text('• ' + card.ab, 8, 100, 'Y', { shadow: '#000' });
    const dl = wrap(card.d, CARD_W - 14).slice(0, 3);
    dl.forEach((l, i) => text(l, 8, 108 + i * 6, shade(cat.fg, -0.15)));
    // corner gems for rare and up
    if (rr.i >= 2) for (const [gx, gy] of [[1, 1], [CARD_W - 4, 1], [1, CARD_H - 4], [CARD_W - 4, CARD_H - 4]]) { rect(gx, gy, 3, 3, rr.c); rect(gx + 1, gy + 1, 1, 1, 'w'); }
  });
  FACE_CACHE.set(card.id, c); return c;
}
// draw with another canvas as the screen for a moment (so rect/text work on it)
function withCtx(ctx, fn) { const old = g; G_SWAP(ctx); try { fn(); } finally { G_SWAP(old); } }
function G_SWAP(ctx) { g = ctx; }
function artBackground(card, ax, ay) {
  const cat = CAT[card.cat], rr = RAR[card.r];
  for (let yy = 0; yy < 64; yy += 2) rect(ax, ay + yy, 64, 2, mix(shade(cat.bg, 0.25), shade(cat.bg, -0.25), yy / 64));
  // rays for rare and up, starburst for mythical
  if (rr.i >= 3) { g.save(); g.beginPath(); g.rect(ax, ay, 64, 64); g.clip(); g.globalAlpha = rr.i >= 5 ? 0.35 : 0.2;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = i % 2 ? rr.c : '#ffffff'; g.beginPath(); g.moveTo(ax + 32, ay + 36);
      g.lineTo(ax + 32 + Math.cos(a) * 60, ay + 36 + Math.sin(a) * 60); g.lineTo(ax + 32 + Math.cos(a + 0.22) * 60, ay + 36 + Math.sin(a + 0.22) * 60); g.fill(); }
    g.restore(); }
  // ground
  rect(ax, ay + 56, 64, 8, shade(cat.bg, -0.35)); rect(ax, ay + 56, 64, 1, shade(cat.bg, 0.1));
  for (let i = 0; i < 6; i++) rect(ax + hash(card.id, i) * 60, ay + 4 + hash(card.id, 'y', i) * 44, 1, 1, shade(cat.fg, -0.3));
}
function cardThumb(card) {
  const k = 't:' + card.id; if (FACE_CACHE.has(k)) return FACE_CACHE.get(k);
  const c = newCanvas(THUMB_W, THUMB_H), x = c.getContext('2d'), rr = RAR[card.r], cat = CAT[card.cat];
  withCtx(x, () => {
    rect(0, 0, THUMB_W, THUMB_H, rr.c2); rect(1, 1, THUMB_W - 2, THUMB_H - 2, rr.c); rect(2, 2, THUMB_W - 4, THUMB_H - 4, cat.bg);
    rect(2, 2, 32, 32, shade(cat.bg, 0.15)); rect(2, 28, 32, 6, shade(cat.bg, -0.2));
    g.drawImage(cardArt(card), 2, 2);
    for (let i = 0; i <= rr.i; i++) rect(4 + i * 5, 38, 4, 4, rr.c), rect(5 + i * 5, 39, 2, 2, 'w');
  });
  FACE_CACHE.set(k, c); return c;
}
function cardMissing(card) {   // a dark shape for cards you do not have yet
  const k = 'm:' + card.id; if (FACE_CACHE.has(k)) return FACE_CACHE.get(k);
  const c = newCanvas(THUMB_W, THUMB_H), x = c.getContext('2d');
  withCtx(x, () => { rect(0, 0, THUMB_W, THUMB_H, '#1a1626'); rect(1, 1, THUMB_W - 2, THUMB_H - 2, '#26203a'); g.drawImage(silhouette(cardArt(card), '#0d0a16'), 2, 2); text('?', 18, 37, '#4a4060', { align: 'center' }); });
  FACE_CACHE.set(k, c); return c;
}
// moving effects on top of a card (epic shimmer, legendary sparkles, mythical rainbow)
function cardFx(card, x, y, w, h, t) {
  const r = RAR[card.r].i; if (r < 3) return;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  // shimmer band
  const p = ((t * 0.5) % 1.6) - 0.3, bx = x + p * (w + h);
  g.globalAlpha = r >= 5 ? 0.3 : 0.18; g.fillStyle = '#ffffff';
  g.beginPath(); g.moveTo(bx, y); g.lineTo(bx + 10, y); g.lineTo(bx + 10 - h, y + h); g.lineTo(bx - h, y + h); g.fill();
  g.globalAlpha = 1;
  if (r >= 4) for (let i = 0; i < (r === 5 ? 9 : 5); i++) {   // sparkles
    const ph = (t * 1.3 + i * 0.37) % 1, sx = x + hash(card.id, 'sp', i, Math.floor(t * 1.3 + i * 0.37)) * w, sy = y + hash(card.id, 'sq', i, Math.floor(t * 1.3 + i * 0.37)) * h;
    const a = Math.sin(ph * Math.PI); g.globalAlpha = a; rect(sx, sy, 1, 1, 'w'); if (a > 0.5) { rect(sx - 1, sy, 3, 1, 'Y'); rect(sx, sy - 1, 1, 3, 'Y'); rect(sx, sy, 1, 1, 'w'); }
  }
  g.globalAlpha = 1; g.restore();
  if (r === 5) {   // rainbow frame
    const n = 2 * (w + h);
    for (let i = 0; i < n; i += 2) {
      const hue = (i / n * 360 + t * 120) % 360; g.fillStyle = 'hsl(' + hue + ',90%,65%)';
      const [px, py] = i < w ? [x + i, y] : i < w + h ? [x + w - 2, y + i - w] : i < 2 * w + h ? [x + w - (i - w - h), y + h - 2] : [x, y + h - (i - 2 * w - h)];
      g.fillRect(Math.round(px), Math.round(py), 2, 2);
    }
  }
}
function drawCard(card, x, y, t = TIME) { draw(cardFace(card), x, y); cardFx(card, x, y, CARD_W, CARD_H, t); }
function drawThumb(card, x, y, have, t = TIME) { if (!have) { draw(cardMissing(card), x, y); return; } draw(cardThumb(card), x, y); cardFx(card, x, y, THUMB_W, THUMB_H, t); }
// card back (for packs and face-down cards)
function cardBack(w = CARD_W, h = CARD_H) {
  const k = 'back:' + w; if (FACE_CACHE.has(k)) return FACE_CACHE.get(k);
  const c = newCanvas(w, h), x = c.getContext('2d');
  withCtx(x, () => {
    rect(0, 0, w, h, '#1b1030'); rect(1, 1, w - 2, h - 2, '#f4e9d8'); rect(3, 3, w - 6, h - 6, '#2a1650');
    for (let yy = 4; yy < h - 4; yy += 4) for (let xx = 4 + (yy % 8 ? 2 : 0); xx < w - 4; xx += 4) rect(xx, yy, 1, 1, '#3c2470');
    const cx = w / 2, cy = h / 2;
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2; g.drawImage(sprCanvas(SYM_ART[CATS[i].sym], 'sym:' + CATS[i].sym), Math.round(cx - 3 + Math.cos(a) * w * 0.3), Math.round(cy - 3 + Math.sin(a) * w * 0.3)); }
    if (w > 60) text('SOULSTER', cx, cy - 2, 'Y', { align: 'center', outline: '#1b1030' });
    else rect(cx - 3, cy - 3, 6, 6, 'Y');
  });
  FACE_CACHE.set(k, c); return c;
}
