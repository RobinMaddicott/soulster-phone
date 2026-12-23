// TRADING CARDS with classmates and other people (Isaac, 2026-12-22).
// Each trader has a binder of 6 cards (mostly ones YOU are missing; new every day). You offer up to 3 of yours;
// a deal meter shows what they think. They trade at most 3 times a day. SV.trades counts all trades (for quests).
const TRADE_VALUE = { C: 1, U: 2, R: 4, E: 8, L: 16, M: 32 };
const TRADE_MAX_DAY = 3;
// people who trade, and the category they love (they pay more for it and keep more of it)
const TRADER_FAV = { jules: 'fire', milo: 'universal', bea: 'cute', gran: 'heavenly', ned: 'nature', jen: 'water', pete: 'magic', biscuit: 'cute',
  vince: 'demonic', okafor: 'cute', lindqvist: 'cursed', barry: 'demonic', dealer: 'glitch' };
function traderFav(id) { const n = NPCS[id]; return (n && n.fav) || TRADER_FAV[id] || 'water'; }
function isTrader(id) { return !!TRADER_FAV[id] || STUDENTS.some(s => s[0] === id); }
function tradeValue(c, fav) { return TRADE_VALUE[c.r] * (c.cat === fav ? 1.5 : 1) * (c.secret ? 2 : 1); }
function tradeDay(id) { SV.tradeDay = SV.tradeDay || {}; let d = SV.tradeDay[id]; if (!d || d.day !== dateKey()) d = SV.tradeDay[id] = { day: dateKey(), gone: [], n: 0 }; return d; }
// their binder: 6 cards, the same all day (seeded), from their favourite category and others
function traderBinder(id) {
  const fav = traderFav(id), out = [], w = { C: 40, U: 30, R: 18, E: 8, L: 3, M: 1 };
  for (let i = 0; out.length < 6 && i < 60; i++) {
    const h = k => hash('binder', id, SV.name, dateKey(), i, k);
    let v = h('r') * 100, r = 'C'; for (const k in w) { v -= w[k]; if (v < 0) { r = k; break; } }
    const cat = fav === 'glitch' ? 'glitch' : h('c') < 0.6 ? fav : CATS[Math.floor(h('o') * 10)].id;
    let pool = cardsOf(cat).filter(c => c.r === r); const miss = pool.filter(c => !have(c.id)); if (miss.length && h('m') < 0.8) pool = miss;
    const c = pool[Math.floor(h('p') * pool.length)]; if (c && !out.includes(c)) out.push(c);
  }
  return out;
}
// your cards you may trade: never your Spark or a card your soul is merged with
function tradeable() {
  const blocked = new Set([SV.spark].concat(SV.souls || []));
  return CARDS.concat(SECRET_CARDS).filter(c => (SV.cards[c.id] || 0) > 0 && !blocked.has(c.id))
    .sort((a, b) => ((SV.cards[b.id] > 1) - (SV.cards[a.id] > 1)) || RAR[a.r].i - RAR[b.r].i || a.no - b.no);
}
function openTrade(id) { return new Promise(res => pushScene(new TradeScene(id, res))); }

class TradeScene {
  constructor(id, done) { Object.assign(this, { id, done, sel: 0, focus: 'binder', st: { sel: 0, top: 0 }, offer: [], t: 0, busy: false, cool: 0.3 }); this.aboveFade = false; }
  enter() { sfx('open'); }
  binder() { const d = tradeDay(this.id); return traderBinder(this.id).map((c, i) => d.gone.includes(i) ? null : c); }
  want() { return this.binder()[this.sel]; }
  verdict() {
    const w = this.want(); if (!w || !this.offer.length) return null;
    const fav = traderFav(this.id), give = this.offer.reduce((s, c) => s + tradeValue(c, fav), 0), take = tradeValue(w, fav);
    const r = give / take; return r >= 1 ? 'deal' : r >= 0.7 ? 'hmm' : 'no';
  }
  toggle(c) {
    const i = this.offer.indexOf(c);
    if (i >= 0) this.offer.splice(i, 1); else if (this.offer.length < 3) this.offer.push(c); else { sfx('error'); toast('You can offer 3 cards at most', '#ff5a5a'); return; }
    sfx('select');
  }
  close() { if (this.busy) return; sfx('close'); popScene(this); this.done(); }
  async propose() {
    if (this.busy) return; const w = this.want(), v = this.verdict(), d = tradeDay(this.id), who = this.id;
    if (!w) { sfx('error'); toast('Pick a card from their binder first', '#ff5a5a'); return; }
    if (!this.offer.length) { sfx('error'); toast('Choose cards to offer (on the right)', '#ff5a5a'); return; }
    if (d.n >= TRADE_MAX_DAY) { sfx('error'); runScript(() => say(who, 'That is enough swapping for today! Come back tomorrow.')); return; }
    this.busy = true;
    try {
      if (v !== 'deal') { sfx('error'); await say(who, v === 'hmm' ? pick(['Hmmm... nearly. Add a little bit more?', 'Close! But not quite.']) : pick(['No way! That card is worth WAY more.', 'Ha! Nice try.', 'Are you joking? No.'])); return; }
      const last = this.offer.filter(c => SV.cards[c.id] === 1);
      if (last.length) { const k = await ask(null, 'That is your LAST ' + last[0].n + (last.length > 1 ? ' (and ' + (last.length - 1) + ' more)' : '') + '. Trade anyway?', ['Yes, trade', 'No, keep it'], { cancel: 1 }); if (k) return; }
      const k = await ask(who, 'Your ' + this.offer.map(c => c.n).join(', ') + ' for my ' + w.n + '?', ['Deal!', 'Cancel'], { cancel: 1 }); if (k) return;
      for (const c of this.offer) { SV.cards[c.id]--; if (SV.cards[c.id] <= 0) delete SV.cards[c.id]; }
      d.gone.push(this.sel); d.n++; SV.trades = (SV.trades || 0) + 1; this.offer = []; sfx('buy');
      await say(who, pick(['Pleasure doing business!', 'Deal! Shake on it.', 'Yesss! Okay, it is yours.']));
      await revealSingle(w); questTick(); saveGame();
    } finally { this.busy = false; this.cool = 0.4; }
  }
  update(dt) {
    this.t += dt; if (this.cool > 0) { this.cool -= dt; return; } if (this.busy || topScene() !== this) return;
    if (PRESS.b) { if (this.focus === 'list') { this.focus = 'binder'; sfx('move'); } else this.close(); return; }
    if (this.focus === 'binder') {
      if (PRESS.left) { this.sel = (this.sel + 5) % 6; sfx('move'); } if (PRESS.right) { if (this.sel % 3 === 2) this.focus = 'list'; else this.sel++; sfx('move'); }
      if (PRESS.up || PRESS.down) { this.sel = (this.sel + 3) % 6; sfx('move'); }
      if (PRESS.a) { if (this.want()) { this.focus = 'list'; sfx('select'); } else sfx('error'); }
    } else {
      const L = this.items();
      if (PRESS.left) { this.focus = 'binder'; sfx('move'); return; }
      if (PRESS.up) { this.st.sel = (this.st.sel + L.length - 1) % L.length; sfx('move'); }
      if (PRESS.down) { this.st.sel = (this.st.sel + 1) % L.length; sfx('move'); }
      if (PRESS.a && L[this.st.sel]) L[this.st.sel].fn();
    }
  }
  items() {
    const L = [{ label: 'OFFER TRADE!', c: 'Y', fn: () => runScript(() => this.propose()) }, { label: 'Leave', fn: () => this.close() }];
    for (const c of tradeable()) { const on = this.offer.includes(c);
      L.push({ label: (on ? '+ ' : '') + c.n + (SV.cards[c.id] > 1 ? ' x' + SV.cards[c.id] : ''), right: RAR[c.r].name.slice(0, 1), rc: RAR[c.r].c, c: on ? 'g' : (SV.cards[c.id] > 1 ? 'W' : '#c8c0e0'), card: c, fn: () => this.toggle(c) }); }
    return L;
  }
  draw() {
    drawWorld(false); g.globalAlpha = 0.6; fillAll('#05030a'); g.globalAlpha = 1;
    const n = NPCS[this.id], fav = traderFav(this.id), d = tradeDay(this.id);
    // left: their binder
    panel(6, 6, 158, H - 12, this.focus === 'binder' ? 'gold' : 'dark');
    text((n ? n.name : '').toUpperCase() + "'S BINDER", 14, 13, 'Y');
    text('LOVES ' + CAT[fav].name.toUpperCase() + ' CARDS', 14, 23, '#8a80a8');
    this.binder().forEach((c, i) => {
      const x = 16 + (i % 3) * 48, y = 34 + Math.floor(i / 3) * 56, sel = i === this.sel;
      if (sel) rect(x - 3, y - 3, THUMB_W + 6, THUMB_H + 6, this.focus === 'binder' ? 'Y' : '#8a80a8');
      if (c) { drawThumb(c, x, y, true); if (!have(c.id)) text('NEW', x + THUMB_W / 2, y + THUMB_H + 2, 'g', { align: 'center' }); }
      else { rect(x, y, THUMB_W, THUMB_H, '#1a1428'); text('GONE', x + THUMB_W / 2, y + 20, '#5a5070', { align: 'center' }); }
      HITS.push({ x: x - 3, y: y - 3, w: THUMB_W + 6, h: THUMB_H + 12, fn: () => { this.sel = i; this.focus = 'list'; sfx('select'); } });
    });
    const w = this.want();
    if (w) { text(w.n, 14, 150, RAR[w.r].c); text(RAR[w.r].name + ' ' + CAT[w.cat].name + (have(w.id) ? ' (you have it)' : ''), 14, 160, '#c8c0e0'); }
    textBox('Pick a card. Then choose up to 3 of yours on the right.', 14, 176, 144, '#6a6080');
    // right: your offer
    panel(170, 6, W - 176, H - 12, this.focus === 'list' ? 'gold' : 'dark');
    text('YOUR OFFER (' + this.offer.length + '/3)', 178, 13, 'Y'); text('TRADES LEFT TODAY: ' + Math.max(0, TRADE_MAX_DAY - d.n), W - 14, 13, '#8a80a8', { align: 'right' });
    const L = this.items(); listMenu(L, 176, 26, W - 188, 11, this.st, { lh: 11, passive: true });
    // the deal meter
    const v = this.verdict(), mx = 178, my = H - 40, mw = W - 192;
    rect(mx, my, mw, 8, '#1a1428'); const f = v === 'deal' ? 1 : v === 'hmm' ? 0.65 : v === 'no' ? 0.25 : 0;
    rect(mx + 1, my + 1, (mw - 2) * f, 6, v === 'deal' ? '#63c74d' : v === 'hmm' ? '#feae34' : '#e43b44');
    text(v === 'deal' ? 'DEAL!' : v === 'hmm' ? 'HMM...' : v === 'no' ? 'NO WAY!' : 'WHAT WILL THEY SAY?', mx + mw / 2, my + 12, v === 'deal' ? 'g' : v === 'hmm' ? 'y' : v === 'no' ? '#ff5a5a' : '#6a6080', { align: 'center' });
    text('A: CHOOSE   B: BACK', mx + mw / 2, H - 16, '#6a6080', { align: 'center' });
  }
}
// talking to a trader: first a choice to chat or trade, then their normal talk
for (const n of Object.values(NPCS)) {
  if (n.creature) continue; const orig = n.talk;
  n.talk = async function () {
    if (isTrader(n.id) && !n.battle && F('gotStarter')) {
      const k = await ask(n.id, n.name + ':', ['Chat', 'Trade cards', 'Bye'], { cancel: 2 });
      if (k === 2) return; if (k === 1) { await openTrade(n.id); return; }
    }
    if (orig) return orig.call(this);
    return say(n.id, '...');
  };
}
