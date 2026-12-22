// Interface pieces: panels, talking (say/ask), little pop-up messages (toast), screen fades and menu lists.
// Talking and fades return Promises, so story scripts can be written as: await say('Jules', 'Hi!')
function panel(x, y, w, h, style = 'dark') {
  const S = { dark: ['#0d0a16', '#f4e9d8', '#2a2140', '#1a1428'], light: ['#2a1a10', '#fff6e0', '#f4e9d8', '#e8d8c0'], gold: ['#3a2a00', '#ffe070', '#2a1d00', '#1a1200'] }[style] || style;
  rect(x + 1, y, w - 2, h, S[0]); rect(x, y + 1, w, h - 2, S[0]);
  rect(x + 1, y + 1, w - 2, h - 2, S[1]); rect(x + 2, y + 2, w - 4, h - 4, S[2]);
  rect(x + 3, y + 3, w - 6, 1, S[3]);
}
// a button you can press with the mouse/finger; returns true when the pointer is over it
function button(label, x, y, w, h, fn, o = {}) {
  const over = hovering(x, y, w, h); HITS.push({ x, y, w, h, fn });
  const sel = o.selected || over;
  panel(x, y, w, h, sel ? 'gold' : 'dark');
  text(label, x + w / 2, y + Math.floor(h / 2) - 2, o.disabled ? '#6a6080' : sel ? 'Y' : 'W', { align: 'center' });
  return over;
}

// ---------- talking ----------
// say(who, text or [texts], opts) -> Promise. who = an NPC id, 'you', a name, or null (narrator)
function say(who, lines, o = {}) {
  return new Promise(res => pushScene(new TalkScene(who, Array.isArray(lines) ? lines : [lines], null, res, o)));
}
// ask(who, text, ['Yes', 'No']) -> Promise of the chosen index
function ask(who, line, options, o = {}) {
  return new Promise(res => pushScene(new TalkScene(who, [line], options, res, o)));
}
function speakerInfo(who) {
  if (!who) return { name: '', look: null };
  if (who === 'you') return { name: SV.name, look: playerLook() };
  const n = typeof NPCS !== 'undefined' && NPCS[who]; if (n) return { name: n.name, look: n.look, god: n.god };
  if (CAT[who]) return { name: CAT[who].god.name, look: null, god: who };
  return { name: who, look: null };
}
class TalkScene {
  constructor(who, lines, options, done, o) { Object.assign(this, { who, lines, options, done, o, i: 0, shown: 0, sel: 0, t: 0 }); this.info = speakerInfo(who); this.overlay = true; this.aboveFade = true; }
  get full() { return String(this.lines[this.i]); }
  get cool() { return this.options && !(this.optT >= 0.4) ? 1 : 0; }   // taps are ignored while cool (see frameStep)
  update(dt) {
    this.t += dt; const speed = [30, 55, 90][SV.opts.textSpeed || 1] || 55;
    if (this.shown < this.full.length) { const before = Math.floor(this.shown); this.shown = Math.min(this.full.length, this.shown + dt * speed); if (Math.floor(this.shown) !== before && Math.floor(this.shown) % 3 === 0) sfx('blip'); }
    const last = this.i === this.lines.length - 1;
    if (this.options && last && this.shown >= this.full.length) {
      this.optT = (this.optT || 0) + dt; if (this.optT < 0.4) return;   // a question ignores presses for a moment (no accidental answers)
      if (PRESS.up) { this.sel = (this.sel + this.options.length - 1) % this.options.length; sfx('move'); }
      if (PRESS.down) { this.sel = (this.sel + 1) % this.options.length; sfx('move'); }
      if (PRESS.a) { sfx('select'); this.close(this.sel); }
      if (PRESS.b && this.o.cancel !== undefined) { this.close(this.o.cancel); }
      return;
    }
    if (PRESS.a || PRESS.b || (PTR.click && !this.options)) {
      if (this.shown < this.full.length) this.shown = this.full.length;
      else if (!last) { this.i++; this.shown = 0; }
      else this.close(0);
    }
  }
  close(v) { popScene(this); this.done(v); }
  draw() {
    const bh = 56, by = H - bh - 4, bx = 8, bw = W - 16;
    panel(bx, by, bw, bh, 'dark');
    let tx = bx + 10;
    const info = this.info;
    if (info.look) { panel(bx + 6, by - 30, 44, 44, 'light'); draw(portrait(info.look), bx + 12, by - 24); tx = bx + 56; }
    else if (info.god) { panel(bx + 6, by - 30, 44, 44, 'gold'); drawGodHead(info.god, bx + 12, by - 24); tx = bx + 56; }
    if (info.name) { const nw = textW(info.name) + 12; panel(tx - 4, by - 9, nw, 13, 'gold'); text(info.name, tx + 2, by - 5, 'Y'); }
    const lines = wrap(this.full.slice(0, Math.floor(this.shown)), bx + bw - tx - 10);
    lines.slice(0, 5).forEach((l, i) => text(l, tx, by + 10 + i * 9, 'W'));
    if (this.options && this.i === this.lines.length - 1 && this.shown >= this.full.length) {
      const ow = Math.max(...this.options.map(s => textW(s))) + 26, oh = this.options.length * 12 + 10, ox = W - ow - 12, oy = by - oh - 2;
      panel(ox, oy, ow, oh, 'dark');
      this.options.forEach((s, i) => {
        const yy = oy + 7 + i * 12; HITS.push({ x: ox, y: yy - 3, w: ow, h: 12, fn: () => { sfx('select'); this.close(i); } });
        if (hovering(ox, yy - 3, ow, 12)) this.sel = i;
        if (i === this.sel) text('►', ox + 7, yy, 'Y');
        text(s, ox + 15, yy, i === this.sel ? 'Y' : 'W');
      });
    } else if (this.shown >= this.full.length && Math.floor(this.t * 3) % 2) text('▼', bx + bw - 14, by + bh - 12, 'Y');
  }
}

// ---------- pop-up messages ----------
const TOASTS = [];
function toast(msg, c = 'Y', icon = null) { TOASTS.push({ msg, c, t: 0, icon }); }
function drawToasts(dt) {
  const t0 = topScene(); let y = t0 instanceof MenuScene || t0 instanceof ShopScene ? 24 : 6;
  for (const t of TOASTS) {
    t.t += dt; const a = t.t < 0.25 ? t.t / 0.25 : t.t > 2.6 ? Math.max(0, (3 - t.t) / 0.4) : 1;
    const w = textW(t.msg) + 16 + (t.icon ? 12 : 0), x = W / 2 - w / 2;
    g.globalAlpha = a; panel(x, y, w, 15, 'dark');
    if (t.icon) draw(t.icon, x + 6, y + 4);
    text(t.msg, x + 8 + (t.icon ? 11 : 0), y + 5, t.c); g.globalAlpha = 1; y += 17;
  }
  while (TOASTS.length && TOASTS[0].t > 3) TOASTS.shift();
}

// ---------- fades ----------
let FADE = 0, FADE_TO = 0, FADE_COL = '#000';
function fade(to, secs = 0.35, colour = '#000') {
  FADE_TO = to; FADE_COL = colour; const from = FADE;
  return new Promise(res => { const start = TIME; const step = () => { const t = Math.min(1, (TIME - start) / secs); FADE = lerp(from, to, t); if (t >= 1 || FAST) { FADE = to; res(); } else setTimeout(step, 16); }; step(); });
}
function drawFade() { if (FADE > 0.001) { g.globalAlpha = FADE; rect(0, 0, W, H, FADE_COL); g.globalAlpha = 1; } }
let FAST = false;   // the test robot skips waiting
function wait(secs) { return new Promise(res => { if (FAST) return res(); const end = TIME + secs; const step = () => (TIME >= end || FAST ? res() : setTimeout(step, 16)); step(); }); }

// ---------- a scrolling list for menus ----------
// items: [{ label, right, disabled, fn }] ; state: { sel, top }
function listMenu(items, x, y, w, rows, state, o = {}) {
  const lh = o.lh || 12;
  if (!o.passive) {
    if (PRESS.up) { state.sel = (state.sel + items.length - 1) % items.length; sfx('move'); }
    if (PRESS.down) { state.sel = (state.sel + 1) % items.length; sfx('move'); }
    if (PRESS.a && items[state.sel] && !items[state.sel].disabled) { sfx('select'); items[state.sel].fn && items[state.sel].fn(); }
  }
  state.sel = clamp(state.sel, 0, Math.max(0, items.length - 1));
  if (state.sel < state.top) state.top = state.sel; if (state.sel >= state.top + rows) state.top = state.sel - rows + 1;
  for (let i = state.top; i < Math.min(items.length, state.top + rows); i++) {
    const it = items[i], yy = y + (i - state.top) * lh;
    HITS.push({ x, y: yy - 2, w, h: lh, fn: () => { if (state.sel === i && !it.disabled) { sfx('select'); it.fn && it.fn(); } else { state.sel = i; sfx('move'); } } });
    if (i === state.sel) { rect(x, yy - 2, w, lh - 1, '#3a2a60'); text('►', x + 2, yy, 'Y'); }
    if (it.icon) draw(it.icon, x + 9, yy - 1);
    text(it.label, x + (it.icon ? 19 : 10), yy, it.disabled ? '#6a6080' : i === state.sel ? 'Y' : (it.c || 'W'));
    if (it.right !== undefined) text(it.right, x + w - 4, yy, it.disabled ? '#6a6080' : (it.rc || 'W'), { align: 'right' });
  }
  if (state.top > 0) text('▲', x + w - 8, y - 9, 'Y'); if (state.top + rows < items.length) text('▼', x + w - 8, y + rows * lh - 2, 'Y');
}
function coinIcon() { return sprCanvas(['.aaa.', 'aYYAa', 'aYAAa', 'aAAAA'.replace('A', 'Y'), '.AAA.'], 'coin'); }
