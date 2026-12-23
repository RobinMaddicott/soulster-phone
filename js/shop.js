// Shops: Shuffle Shack (packs + the Card Finder for one missing card), Mo's corner shop (items and clothes),
// Vince the Collector (buys your spare cards).
const FINDER_PRICE = { C: 40, U: 90, R: 220, E: 480, L: 900, M: 2000 };
// THE HOODED DEALER in Whisperwood sells ??? cards (Isaac, 2026-12-22): 6 shadows, new ones every day; a sold shadow is replaced at once
const DEALER_PRICE = { C: 100, U: 200, R: 400, E: 800, L: 1600, M: 3200 };
const DEALER_TALK = ['These? Lost pieces. Bits of a god nobody talks about. Heh.', 'The ten gods locked one of their own away. These cards are what fell through the cracks.', 'Collect enough of them and someone might... knock. From the other side.', 'I never ask where they come from. They never ask where they go.'];
function dateKey() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function dealerRoll(salt) {
  const w = { C: 40, U: 28, R: 16, E: 9, L: 5, M: 2 }, v = hash('dealer', SV.name, dateKey(), salt) * 100; let a = 0, r = 'C';
  for (const k in w) { a += w[k]; if (v < a) { r = k; break; } }
  const pool = SECRET_CARDS.filter(c => c.r === r), fresh = pool.filter(c => !have(c.id)), list = fresh.length ? fresh : pool;
  return list[Math.floor(hash('dealerc', SV.name, dateKey(), salt) * list.length)].id;
}
function dealerStock() {
  if (!SV.dealer || SV.dealer.day !== dateKey()) SV.dealer = { day: dateKey(), n: 0, stock: [0, 1, 2, 3, 4, 5].map(i => dealerRoll(i)) };
  return SV.dealer.stock;
}
function openShop(id) { return new Promise(res => pushScene(new ShopScene(id, res))); }

class ShopScene {
  constructor(id, done) { Object.assign(this, { id, done, st: { sel: 0, top: 0 }, t: 0, busy: false }); this.aboveFade = false; }
  enter() { sfx('open'); }
  title() { return { penhallow: 'SHUFFLE SHACK', mo: "MO'S CORNER SHOP", vince: 'VINCE BUYS SPARES', dealer: 'THE HOODED DEALER' }[this.id]; }
  items() {
    const L = [];
    if (this.id === 'penhallow') {
      for (const k of ['standard', 'premium', 'event']) { const P = PACKS[k]; if (P.event && !eventOn()) { L.push({ label: P.name, right: 'WEEKENDS', disabled: true, desc: P.desc + ' Come back at the weekend!', pack: k }); continue; }
        L.push({ label: P.name, right: P.price, desc: P.desc, pack: k, fn: () => this.buyPack(k) }); }
      for (const c of CATS) { const P = PACKS[c.id]; L.push({ label: P.name, right: P.price, desc: P.desc + ' You have ' + haveCount(c.id) + '/50.', pack: c.id, icon: catSymbol(c.id), fn: () => this.buyPack(c.id) }); }
      L.push({ label: 'Card Finder', right: '...', desc: 'Mr. Penhallow orders ONE card you are missing. Commons are cheap, Mythicals are not!', fn: () => this.finder() });
      L.push({ label: 'Sell all spares', right: '+' + spareValue(1), desc: 'Sell every spare card for a small price. (Vince on the street pays double!)', fn: () => this.sellAll(1) });
    }
    if (this.id === 'mo') {
      for (const k in ITEMS) { const it = ITEMS[k], wearable = ['hat', 'glasses', 'cape'].includes(it.kind), owned = wearable && SV.owned.includes(k);
        L.push({ label: it.name, right: owned ? 'OWNED' : it.price, disabled: owned, desc: it.desc + (it.kind === 'use' ? ' (You have ' + (SV.items[k] || 0) + ')' : it.kind === 'lucky' ? ' (Charms left: ' + (SV.lucky || 0) + ')' : wearable ? ' Wear it from the menu (BAG).' : ''), fn: () => this.buyItem(k) }); }
    }
    if (this.id === 'vince') {
      const sp = spareList();
      L.push({ label: 'Sell ALL spares', right: '+' + spareValue(2), desc: 'Vince buys every spare card at double price.', disabled: !sp.length, fn: () => this.sellAll(2) });
      for (const c of sp) L.push({ label: c.n + ' x' + (SV.cards[c.id] - 1), right: '+' + RAR[c.r].dup * 2, c: RAR[c.r].c, desc: RAR[c.r].name + ' ' + CAT[c.cat].name + ' card. Keep one, sell the spare.', card: c, fn: () => this.sellOne(c) });
      if (!sp.length) L.push({ label: 'No spare cards', disabled: true, desc: 'Open more packs and come back!' });
    }
    if (this.id === 'dealer') {
      const st = dealerStock(), n = SECRET_CARDS.filter(c => have(c.id)).length;
      L.push({ label: PACKS.glitch.name, right: PACKS.glitch.price, c: '#7dff9a', desc: PACKS.glitch.desc + ' You have ' + n + '/50.', pack: 'glitch', fn: () => this.buyPack('glitch') });   // first in the list, so nobody misses it
      st.forEach((id, i) => { const c = CARD[id], p = DEALER_PRICE[c.r];
        L.push({ label: '??? ' + RAR[c.r].name, right: p, c: RAR[c.r].c, shadow: c, desc: 'A ' + RAR[c.r].name + ' ??? card. You only see its shadow until you pay.' + (have(c.id) ? ' (Psst: you might have this one already...)' : ''), fn: () => this.buyGlitch(i) }); });
      L.push({ label: 'Ask about ???', desc: 'What ARE these cards?', fn: () => runScript(async () => { await say('dealer', pick(DEALER_TALK)); }) });
    }
    const ex = this.id !== 'vince' && this.id !== 'dealer' && WORLD.map && WORLD.map.exit;
    if (ex) L.push({ label: 'Leave the shop', desc: 'Walk back outside. (B just closes this list.)', fn: () => { this.close(); runScript(() => warpTo(ex.to, ex.tx, ex.ty, 'down')); } });
    else L.push({ label: 'Leave', desc: 'See you soon!', fn: () => this.close() });
    return L;
  }
  close() { sfx('close'); popScene(this); this.done(); }
  async buyPack(k) {
    const P = PACKS[k]; if (SV.coins < P.price) { sfx('error'); toast('Not enough Soul Coins!', '#ff5a5a'); return; }
    const max = Math.min(5, Math.floor(SV.coins / P.price));
    let n = 1;
    if (max > 1) { const opts = ['1 pack (' + P.price + ')', max + ' packs (' + P.price * max + ')', 'Cancel']; const c = await ask(null, 'How many ' + P.name + 's?', opts, { cancel: 2 }); if (c === 2) return; n = c === 1 ? max : 1; }
    else { const c = await ask(null, 'Buy a ' + P.name + ' for ' + P.price + ' Soul Coins?', ['Yes, buy it!', 'Cancel'], { cancel: 1 }); if (c === 1) return; }
    sfx('buy'); await openPack(k, false, n); questTick();
  }
  async finder() {
    const k = await ask(null, 'Which category?', CATS.map(c => c.name + ' (' + haveCount(c.id) + '/50)').concat(['Cancel']), { cancel: 10 }); if (k === 10) return;
    const missing = cardsOf(CATS[k].id).filter(c => !have(c.id));
    if (!missing.length) { await say('penhallow', 'You have every single one! Remarkable.'); return; }
    const id = await new Promise(res => pushScene(new FinderScene(missing, res)));
    if (!id) return; const c = CARD[id], price = FINDER_PRICE[c.r];
    if (SV.coins < price) { sfx('error'); await say('penhallow', 'That one costs ' + price + ' Soul Coins. Come back when you have enough!'); return; }
    const yes = await ask('penhallow', 'A ' + RAR[c.r].name + ' card for ' + price + ' coins?', ['Buy it!', 'No thanks']); if (yes) return;
    SV.coins -= price; sfx('buy'); await revealSingle(c); questTick(); saveGame();
  }
  async buyGlitch(i) {
    const st = dealerStock(), c = CARD[st[i]], p = DEALER_PRICE[c.r];
    if (SV.coins < p) { sfx('error'); await say('dealer', 'Heh. Come back when your pockets jingle, kid. ' + p + ' coins.'); return; }
    const k = await ask('dealer', 'This shadow? ' + p + ' Soul Coins. No refunds.', ['Deal!', 'No way'], { cancel: 1 }); if (k) return;
    SV.coins -= p; sfx('buy'); SV.dealer.stock[i] = dealerRoll('n' + (SV.dealer.n = (SV.dealer.n || 0) + 1));
    await revealSingle(c); questTick(); saveGame();
  }
  async buyItem(k) {
    const it = ITEMS[k]; if (SV.coins < it.price) { sfx('error'); toast('Not enough Soul Coins!', '#ff5a5a'); return; }
    SV.coins -= it.price; sfx('buy');
    if (it.kind === 'use') SV.items[k] = (SV.items[k] || 0) + 1;
    else if (it.kind === 'lucky') SV.lucky = (SV.lucky || 0) + 1;
    else { SV.owned.push(k); SV.wear[it.kind] = k; toast('You put on the ' + it.name + '!', 'g'); }
    toast('Bought: ' + it.name, 'Y'); questTick(); saveGame();
  }
  sellOne(c) { SV.cards[c.id]--; addCoins(RAR[c.r].dup * 2); questTick(); saveGame(); }
  sellAll(x) { const v = spareValue(x); if (!v) { sfx('error'); return; } for (const c of spareList()) SV.cards[c.id] = 1; addCoins(v); saveGame(); }
  update(dt) {
    this.t += dt; if (topScene() !== this) { this.cool = 1; return; }
    if (this.cool > 0) { this.cool -= dt; return; }   // just came back from a pack or a question: ignore extra presses for a moment
    if (PRESS.b) { this.close(); return; }
    this.list = this.items(); listMenu(this.list, 14, 34, 200, 14, this.st, { lh: 11, passive: false });
  }
  draw() {
    drawWorld(false); g.globalAlpha = 0.55; fillAll('#05030a'); g.globalAlpha = 1;
    panel(6, 6, 216, H - 12, 'dark'); text(this.title(), 14, 14, 'Y');
    const s = String(SV.coins); draw(coinIcon(), 196 - textW(s), 13); text(s, 214, 14, 'Y', { align: 'right' });
    rect(12, 24, 204, 1, '#3a2a60');
    const list = this.list || this.items(); listMenu(list, 14, 34, 200, 14, this.st, { lh: 11, passive: true });
    const it = list[this.st.sel];
    panel(228, 6, W - 234, H - 12, 'dark');
    if (it) {
      if (it.pack) { draw(packCanvas(it.pack), 228 + (W - 234) / 2 - PACK_W / 2, 14); }
      else if (it.card) { g.drawImage(cardThumb(it.card), 228 + (W - 234) / 2 - THUMB_W, 14, THUMB_W * 2, THUMB_H * 2); }
      else if (it.shadow) { const x0 = 228 + (W - 234) / 2 - THUMB_W, j = Math.sin(TIME * 13) > 0.85 ? 2 : 0; g.drawImage(cardMissing(it.shadow), x0 + j, 14, THUMB_W * 2, THUMB_H * 2); text('?', x0 + THUMB_W, 40, Math.floor(TIME * 3) % 2 ? '#7dff9a' : '#ff2a55', { align: 'center', scale: 3 }); }
      else if (this.id === 'mo' && ITEMS[Object.keys(ITEMS).find(k => ITEMS[k].name === it.label)]) {
        const k = Object.keys(ITEMS).find(k => ITEMS[k].name === it.label), I = ITEMS[k];
        if (['hat', 'glasses', 'cape'].includes(I.kind)) { const L = Object.assign({}, playerLook()); L[I.kind] = I.colour; const pc = personCanvas(L, 'down', 0); g.drawImage(pc, 228 + (W - 234) / 2 - 36, 18, pc.width * 3, pc.height * 3); }
        else drawItemIcon(k, 228 + (W - 234) / 2 - 16, 30);
      }
      textBox(it.desc || '', 236, 114, W - 250, '#c8c0e0');
    }
    text('A: BUY   B: CLOSE', 236, H - 16, '#8a80a8');
  }
}
function spareValue(x) { let v = 0; for (const c of spareList()) v += RAR[c.r].dup * x * (SV.cards[c.id] - 1); return v; }
function drawItemIcon(k, x, y) {
  const big = (rows, key) => { const c = sprCanvas(rows, key); g.drawImage(c, x, y, c.width * 4, c.height * 4); };
  if (k === 'potion' || k === 'bigpotion') big(['..ww..', '..ss..', '.rRRr.', 'rRRRRr', 'rRRRRr', '.rrrr.'].map(r => k === 'bigpotion' ? r.replace(/r/g, 'v').replace(/R/g, 'V') : r), 'ico' + k);
  else if (k === 'cleanse') big(['..ww..', '..ss..', '.cCCc.', 'cCWCCc', 'cCCWCc', '.cccc.'], 'ico' + k);
  else if (k === 'smoke') big(['...y..', '..kk..', '.kKKk.', 'kKKKKk', 'kKKKKk', '.kkkk.'], 'ico' + k);
  else if (k === 'charm') big(['.g..g.', 'gGggGg', 'gGGGGg', '.gGGg.', '..gg..', '..ww..'], 'ico' + k);
}
// pick one missing card (shown as a dark shape with its rarity and price)
class FinderScene {
  constructor(list, done) { Object.assign(this, { list, done, sel: 0 }); }
  update() {
    const n = this.list.length; if (PRESS.left) { this.sel = (this.sel + n - 1) % n; sfx('move'); } if (PRESS.right) { this.sel = (this.sel + 1) % n; sfx('move'); }
    if (PRESS.up) { this.sel = (this.sel + n - 8) % n; sfx('move'); } if (PRESS.down) { this.sel = (this.sel + 8) % n; sfx('move'); }
    if (PRESS.a || FAST) { sfx('select'); popScene(this); this.done(this.list[this.sel].id); }
    if (PRESS.b) { sfx('close'); popScene(this); this.done(null); }
  }
  draw() {
    fillAll('#0d0a16'); text('CARD FINDER: CHOOSE A MISSING CARD', 8, 6, 'Y');
    this.list.forEach((c, i) => {
      const x = 8 + (i % 8) * 30, y = 18 + Math.floor(i / 8) * 34;
      g.drawImage(cardMissing(c), x, y, 27, 34);
      HITS.push({ x, y, w: 27, h: 34, fn: () => { if (this.sel === i) { popScene(this); this.done(c.id); } else this.sel = i; } });
      if (i === this.sel) frame(x - 1, y - 1, 29, 36, 'Y');
    });
    const c = this.list[this.sel];
    if (c) { panel(254, 18, 124, 80, 'dark'); text('???', 316, 28, 'W', { align: 'center' }); text(RAR[c.r].name.toUpperCase(), 316, 42, RAR[c.r].c, { align: 'center' }); text(rarityStars(c.r), 316, 54, RAR[c.r].c, { align: 'center' });
      text('PRICE', 316, 70, '#c8c0e0', { align: 'center' }); text(String(FINDER_PRICE[c.r]), 316, 82, 'Y', { align: 'center' }); }
    text('A: ORDER   B: BACK', 8, H - 10, '#8a80a8');
  }
}
