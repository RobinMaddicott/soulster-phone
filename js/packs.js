// Packs of SOULSTER cards: kinds, odds, opening animation, your collection (SV.cards = { cardId: how many }).
// Extra copies are "spares": Vince buys them, Bea swaps 6 for a pack, Mr. Penhallow buys them too.
const PACKS = {
  standard: { name: 'Standard Pack', price: 100, n: 5, boost: {}, colour: '#3b5dc9', colour2: '#8fd3ff', desc: '5 cards from every category.' },
  premium: { name: 'Premium Pack', price: 300, n: 5, boost: { C: 0.4, U: 1, R: 2.2, E: 3, L: 4, M: 5 }, guarantee: 'R', colour: '#1a1020', colour2: '#ffcf40', desc: '5 cards, much better odds. One is Rare or better!' },
  event: { name: 'Starfall Event Pack', price: 250, n: 5, boost: { C: 0.6, U: 1, R: 1.5, E: 2.5, L: 3, M: 3 }, colour: '#5d275d', colour2: '#ff5ad2', event: true, desc: 'Only at weekends and holidays! 3x Legendary odds.' },
};
for (const c of CATS) PACKS[c.id] = { name: c.name + ' Pack', price: 180, n: 5, cat: c.id, boost: { R: 1.2 }, colour: col(c.c1), colour2: col(c.c3), desc: '5 ' + c.name + ' cards. Prefers ones you don\'t have!' };
PACKS.glitch = { name: '??? Pack', price: 900, n: 3, cat: 'glitch', boost: { R: 1.3, E: 1.3 }, colour: '#101014', colour2: '#7dff9a', secret: true, desc: '3 ??? cards. The wrapper is warm. And humming.' };
function eventOn() { const d = new Date(), day = d.getDay(), m = d.getMonth(), dt = d.getDate(); return day === 0 || day === 6 || (m === 11 && dt >= 15) || (m === 0 && dt <= 5) || (m === 9 && dt >= 25); }

function have(id) { return (SV.cards[id] || 0) > 0; }
function haveCount(cat) { return cardsOf(cat).filter(c => have(c.id)).length; }
function totalHave() { return CARDS.filter(c => have(c.id)).length; }
function categoriesOwned() { return CATS.filter(c => haveCount(c.id) > 0).length; }
function countDuplicates() { let n = 0; for (const id in SV.cards) n += Math.max(0, SV.cards[id] - 1); return n; }
function spareList() { return CARDS.filter(c => (SV.cards[c.id] || 0) > 1); }
function removeDuplicates(n) {   // gives away the cheapest spares first
  const list = spareList().sort((a, b) => RAR[a.r].i - RAR[b.r].i);
  for (const c of list) { while (n > 0 && SV.cards[c.id] > 1) { SV.cards[c.id]--; n--; } if (!n) break; }
}

// pick a card. o: { cat, rarity, boost, prefer (new cards first) }
function randomRarity(boost = {}) {
  let tot = 0; const ws = RARITIES.map(r => { const w = r.w * (boost[r.id] ?? 1); tot += w; return w; });
  let x = rnd() * tot; for (let i = 0; i < ws.length; i++) { x -= ws[i]; if (x < 0) return RARITIES[i].id; } return 'C';
}
function randomCard(o = {}) {
  const r = o.rarity || randomRarity(o.boost);
  let pool = (o.cat === 'glitch' ? SECRET_CARDS : CARDS).filter(c => c.r === r && (!o.cat || c.cat === o.cat));
  if (o.prefer) { const fresh = pool.filter(c => !have(c.id)); if (fresh.length && rnd() < o.prefer) pool = fresh; }
  return pick(pool);
}
function rollPack(type) {
  const P = PACKS[type], boost = Object.assign({}, P.boost);
  if (SV.lucky > 0) { for (const k of ['R', 'E', 'L', 'M']) boost[k] = (boost[k] ?? 1) * 2; SV.lucky--; }
  const out = [];
  for (let i = 0; i < P.n; i++) {
    let r = randomRarity(boost);
    if (i === P.n - 1 && P.guarantee && RAR[r].i < RAR[P.guarantee].i) r = P.guarantee;
    out.push(randomCard({ rarity: r, cat: P.cat, prefer: P.cat ? 0.7 : 0.35 }));
  }
  // bad-luck help: every 12 packs without a Legendary or better, one card becomes Legendary
  if (out.some(c => RAR[c.r].i >= 4)) SV.pity = 0; else { SV.pity = (SV.pity || 0) + 1; if (SV.pity >= 12) { SV.pity = 0; out[P.n - 1] = randomCard({ rarity: 'L', cat: P.cat, prefer: 0.8 }); } }
  return out.sort((a, b) => RAR[a.r].i - RAR[b.r].i);
}
// adds a card to your collection; returns true when it is new
function addCard(c) {
  const isNew = !have(c.id); SV.cards[c.id] = (SV.cards[c.id] || 0) + 1; SV.seen[c.id] = true;
  if (isNew) { milestoneCheck(c.cat); if (haveCount(c.cat) >= GOD_NEED && !SV.flags['complete_' + c.cat]) { setFlag('complete_' + c.cat); SV.godQueue = (SV.godQueue || []).concat(c.cat); } }
  return isNew;
}
// a random ??? card (only the Hooded Dealer and a few secrets give them); prefers ones you do not have yet
function randomGlitch(r) { let pool = SECRET_CARDS.filter(c => !r || c.r === r); const fresh = pool.filter(c => !have(c.id)); if (fresh.length && rnd() < 0.75) pool = fresh; return pick(pool.length ? pool : SECRET_CARDS); }
function givePackNow(type) { SV.packs = SV.packs || {}; SV.packs[type] = (SV.packs[type] || 0) + 1; toast('Got a ' + PACKS[type].name + '!', 'Y'); sfx('secret'); }
function packCount() { let n = 0; for (const k in SV.packs || {}) n += SV.packs[k]; return n; }

// open a pack now. free = no coins taken (found or given). Returns a Promise for when the animation ends.
function openPack(type, free, count = 1) {
  return new Promise(res => {
    const sc = pushScene(new PackScene(type, count, () => { saveGame(); res(); afterCards(); }));
    sc.free = free;
  });
}
// after packs: if a category was just completed, its god calls you
function afterCards() { if (SV.godQueue && SV.godQueue.length && typeof godCalls === 'function') { const cat = SV.godQueue.shift(); runScript(() => godCalls(cat)); } }

// ---------- the pack picture ----------
const PACK_W = 64, PACK_H = 92;
function packCanvas(type) {
  return objCanvas('pack' + type, PACK_W, PACK_H, () => {
    const P = PACKS[type], c1 = P.colour, c2 = P.colour2;
    rect(0, 4, PACK_W, PACK_H - 8, shade(c1, -0.45)); rect(1, 5, PACK_W - 2, PACK_H - 10, c1);
    for (let x = 0; x < PACK_W; x += 4) { rect(x, 0, 3, 5, shade(c1, -0.3)); rect(x, PACK_H - 5, 3, 5, shade(c1, -0.3)); }   // crimped ends
    // shine stripes
    for (let i = 0; i < 6; i++) { g.globalAlpha = 0.12; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(i * 14 - 10, 5); g.lineTo(i * 14 - 4, 5); g.lineTo(i * 14 + 26, PACK_H - 5); g.lineTo(i * 14 + 20, PACK_H - 5); g.fill(); }
    g.globalAlpha = 1;
    // the big circle with the symbol / creature
    g.fillStyle = col(shade(c1, -0.25)); g.beginPath(); g.arc(PACK_W / 2, 44, 21, 0, 7); g.fill();
    g.strokeStyle = col(c2); g.lineWidth = 2; g.beginPath(); g.arc(PACK_W / 2, 44, 21, 0, 7); g.stroke();
    if (P.cat) { const best = cardsOf(P.cat).find(c => c.r === 'L'); const art = cardArt(best); g.drawImage(art, PACK_W / 2 - 18, 26, 36, 36); }
    else { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.drawImage(catSymbol(CATS[i].id), Math.round(PACK_W / 2 - 3 + Math.cos(a) * 14), Math.round(44 - 3 + Math.sin(a) * 14)); }
      text(type === 'premium' ? '★' : type === 'event' ? '*' : '•', PACK_W / 2, 42, c2, { align: 'center' }); }
    rect(4, 10, PACK_W - 8, 11, shade(c1, -0.5)); text('SOULSTER', PACK_W / 2, 13, c2, { align: 'center' });
    const lbl = P.cat ? CAT[P.cat].name : type === 'premium' ? 'PREMIUM' : type === 'event' ? 'STARFALL' : 'STANDARD';
    rect(4, 70, PACK_W - 8, 11, shade(c1, -0.5)); text(lbl, PACK_W / 2, 73, '#ffffff', { align: 'center' });
  });
}

// rotating light rays behind something
function drawRays(x, y, colours, n = 14, len = 240, spin = 0.4, alpha = 0.35) {
  len = Math.max(len, VW, VH);   // always past the edges of the screen
  g.save(); g.translate(x, y); g.rotate(TIME * spin);
  for (let i = 0; i < n; i++) { g.globalAlpha = alpha; g.fillStyle = col(colours[i % colours.length]); g.beginPath(); g.moveTo(0, 0);
    const a = i / n * Math.PI * 2, b = a + Math.PI / n; g.lineTo(Math.cos(a) * len, Math.sin(a) * len); g.lineTo(Math.cos(b) * len, Math.sin(b) * len); g.fill(); }
  g.restore(); g.globalAlpha = 1;
}
const RAINBOW = ['#ff5a5a', '#ffb040', '#fee761', '#63c74d', '#3aa0ff', '#b26bff', '#ff5ad2'];

class PackScene {
  constructor(type, count, done) { Object.assign(this, { type, count, done, phase: 'shake', t: 0, cards: [], i: -1, flip: 0, opened: 0, shakeHits: 0, news: [] }); this.overlay = true; }
  enter() { sfx('open'); }
  start() {
    if (!this.free) {
      const P = PACKS[this.type]; if (SV.coins < P.price) { sfx('error'); this.close(); return; }
      SV.coins -= P.price;
    }
    this.cards = rollPack(this.type); this.news = this.cards.map(c => addCard(c)); SV.packsOpened++;
    this.phase = 'tear'; this.t = 0; sfx('tear'); saveGame();
  }
  close() { popScene(this); this.done(); }
  next() {
    this.i++; this.flip = 0; this.t = 0;
    if (this.i >= this.cards.length) { this.phase = 'sum'; sfx('select'); return; }
    sfx('flip'); const c = this.cards[this.i], r = RAR[c.r].i;
    if (r >= 5) sfx('mythical'); else if (r === 4) sfx('legendary'); else if (r === 3) sfx('epic'); else if (r === 2) sfx('rare'); else if (this.news[this.i]) sfx('newcard'); else sfx('dup');
    this.phase = 'show';
  }
  update(dt) {
    this.t += dt; const go = PRESS.a || PTR.click || FAST;
    if (this.phase === 'shake') { if (go || this.t > 2.2) { this.shakeHits++; sfx('shake'); this.start(); } }
    else if (this.phase === 'tear') { if (this.t > 0.9 || FAST) { this.next(); } }
    else if (this.phase === 'show') { this.flip = Math.min(1, this.flip + dt * 4); if (go && this.t > 0.25 || FAST) this.next(); }
    else if (this.phase === 'sum') {
      if (PRESS.b) { this.close(); return; }
      if (go && this.t > 0.2) {
        this.opened++;
        if (this.opened < this.count && (this.free || SV.coins >= PACKS[this.type].price)) { this.phase = 'shake'; this.t = 0; this.i = -1; this.cards = []; }
        else this.close();
      }
    }
  }
  draw() {
    g.globalAlpha = 0.86; fillAll('#07050d'); g.globalAlpha = 1;
    const P = PACKS[this.type], cx = W / 2, cy = H / 2;
    if (this.phase === 'shake') {
      drawRays(cx, cy, [P.colour2, '#ffffff'], 12, 200, 0.3, 0.12);
      const s = Math.sin(this.t * 30) * Math.min(3, this.t * 2);
      g.save(); g.translate(cx + s, cy); g.rotate(s * 0.02); draw(packCanvas(this.type), -PACK_W / 2, -PACK_H / 2); g.restore();
      text(P.name, cx, 12, 'Y', { align: 'center', outline: '#000' });
      text(Math.floor(this.t * 3) % 2 ? 'PRESS A / TAP TO OPEN!' : '', cx, H - 18, 'W', { align: 'center' });
      if (this.count > 1) text('PACK ' + (this.opened + 1) + ' OF ' + this.count, cx, 24, '#c8c0e0', { align: 'center' });
      return;
    }
    if (this.phase === 'tear') {
      const k = Math.min(1, this.t / 0.5);
      g.globalAlpha = 1 - k; drawRays(cx, cy, ['#ffffff'], 16, 260, 1, 0.5); g.globalAlpha = 1;
      const pc = packCanvas(this.type);
      g.drawImage(pc, 0, 18, PACK_W, PACK_H - 18, cx - PACK_W / 2, cy - PACK_H / 2 + 18 + k * 120, PACK_W, PACK_H - 18);
      g.save(); g.translate(cx - PACK_W / 2 + k * 60, cy - PACK_H / 2 - k * 90); g.rotate(k * 1.5); g.drawImage(pc, 0, 0, PACK_W, 18, 0, 0, PACK_W, 18); g.restore();
      g.globalAlpha = Math.max(0, 0.9 - k); fillAll('#ffffff'); g.globalAlpha = 1;
      return;
    }
    if (this.phase === 'show') {
      const c = this.cards[this.i], r = RAR[c.r], x = cx - CARD_W / 2, y = cy - CARD_H / 2 - 4;
      if (r.i >= 5) { drawRays(cx, y + CARD_H / 2, RAINBOW, 21, 300, 0.5, 0.35); if (this.t < 0.5) { g.globalAlpha = 1 - this.t * 2; fillAll('#ffffff'); g.globalAlpha = 1; } }
      else if (r.i === 4) drawRays(cx, y + CARD_H / 2, ['#ffcf40', '#fff6c8'], 16, 260, 0.4, 0.3);
      else if (r.i >= 2) drawRays(cx, y + CARD_H / 2, [r.c], 12, 200, 0.3, 0.15);
      // the flip: the back shrinks, the face grows
      const f = this.flip, sx = Math.abs(Math.cos(f * Math.PI));
      const sh = r.i >= 4 && f < 1 ? Math.sin(this.t * 60) * 2 : 0;
      if (f < 0.5) g.drawImage(cardBack(), cx - CARD_W / 2 * sx + sh, y, CARD_W * sx, CARD_H);
      else { const face = cardFace(c); g.drawImage(face, cx - CARD_W / 2 * sx, y, CARD_W * sx, CARD_H); if (f >= 1) cardFx(c, x, y, CARD_W, CARD_H, TIME); }
      if (f >= 1) {
        text(r.name.toUpperCase() + '!', cx, 6, r.c, { align: 'center', outline: '#000', scale: r.i >= 4 ? 2 : 1 });
        if (this.news[this.i]) { const bob = Math.round(Math.sin(TIME * 6) * 2); panel(x + CARD_W - 18, y - 8 + bob, 30, 13, 'gold'); text('NEW!', x + CARD_W - 3, y - 4 + bob, 'Y', { align: 'center' }); }
        else text('SPARE (YOU HAVE ' + SV.cards[c.id] + ')', cx, y + CARD_H + 4, '#c8c0e0', { align: 'center' });
        text(CAT[c.cat].name + ' • ' + haveCount(c.cat) + '/50', cx, H - 10, CAT[c.cat].fg, { align: 'center' });
      }
      text((this.i + 1) + '/' + this.cards.length, W - 8, H - 10, '#8a80a8', { align: 'right' });
      return;
    }
    // summary
    text('YOU GOT:', cx, 14, 'Y', { align: 'center' });
    const n = this.cards.length, gap = 8, tw = n * THUMB_W * 1.5 + (n - 1) * gap;
    this.cards.forEach((c, i) => {
      const x = cx - tw / 2 + i * (THUMB_W * 1.5 + gap), y = 50;
      g.drawImage(cardThumb(c), x, y, THUMB_W * 1.5, THUMB_H * 1.5);
      if (this.news[i]) text('NEW!', x + THUMB_W * 0.75, y + THUMB_H * 1.5 + 4, 'Y', { align: 'center' });
      text(c.n.length > 10 ? c.n.slice(0, 9) + '.' : c.n, x + THUMB_W * 0.75, y - 9, RAR[c.r].c, { align: 'center' });
    });
    const more = this.opened + 1 < this.count;
    text(more ? 'A: NEXT PACK   B: STOP' : 'A: CONTINUE', cx, H - 20, 'W', { align: 'center' });
    text('COLLECTION: ' + totalHave() + '/500', cx, H - 34, '#c8c0e0', { align: 'center' });
  }
}

// one single card (a gift or found card): flip and show
function revealSingle(c) {
  return new Promise(res => {
    const sc = new PackScene('standard', 1, () => { saveGame(); res(); afterCards(); });
    sc.free = true; sc.cards = [c]; sc.news = [addCard(c)]; sc.phase = 'tear'; sc.t = 1; sc.enter = () => sfx('secret');
    sc.update = function (dt) { this.t += dt; const go = PRESS.a || PTR.click || FAST; if (this.phase === 'tear') { this.next(); return; } if (this.phase === 'show') { this.flip = Math.min(1, this.flip + dt * 4); if ((go && this.t > 0.3) || FAST) this.close(); } else this.close(); };
    pushScene(sc);
  });
}
