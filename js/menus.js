// Menus: title screen, name entry, and the main menu (CARDS, PACKS, BAG, SOUL, QUESTS, MAP, HISTORY, SETTINGS).
const MENU_TABS = ['CARDS', 'PACKS', 'BAG', 'SOUL', 'QUESTS', 'MAP', 'HISTORY', 'SETTINGS'];
function openMenu(tab = 0) { pushScene(new MenuScene(tab)); }

class MenuScene {
  constructor(tab) { Object.assign(this, { tab, cat: 0, csel: 0, st: { sel: 0, top: 0 }, t: 0, focusTabs: false }); }
  close() { sfx('close'); popScene(this); saveGame(); }
  setTab(i) { this.tab = (i + MENU_TABS.length) % MENU_TABS.length; this.st = { sel: 0, top: 0 }; sfx('move'); }
  update(dt) {
    this.t += dt; if (topScene() !== this) return;
    if (PRESS.menu || PRESS.b) { this.close(); return; }
    const T = MENU_TABS[this.tab];
    if (T === 'CARDS') {
      const nc = colCats().length;
      if (PRESS.left) { if (this.csel % 10 === 0) { this.cat = (this.cat + nc - 1) % nc; } else this.csel--; sfx('move'); }
      else if (PRESS.right) { if (this.csel % 10 === 9) { this.cat = (this.cat + 1) % nc; } else this.csel++; sfx('move'); }
      if (PRESS.up) { if (this.csel < 10) this.setTab(this.tab - 1); else { this.csel -= 10; sfx('move'); } }
      if (PRESS.down) { if (this.csel >= 40) this.setTab(this.tab + 1); else { this.csel += 10; sfx('move'); } }
      return;
    }
    const items = this.items();
    if (PRESS.left) this.setTab(this.tab - 1); else if (PRESS.right) this.setTab(this.tab + 1);
    else if (items.length) listMenu(items, 16, 40, 170, 13, this.st, { lh: 12 });
  }
  items() {
    const T = MENU_TABS[this.tab], L = [];
    if (T === 'PACKS') {
      for (const k in SV.packs || {}) if (SV.packs[k] > 0) L.push({ label: PACKS[k].name, right: 'x' + SV.packs[k], pack: k, desc: PACKS[k].desc + ' Press A to open!', fn: () => this.openSaved(k) });
      if (!L.length) L.push({ label: 'No packs', disabled: true, desc: 'Packs you win or find are kept here. Buy packs at Shuffle Shack.' });
    }
    if (T === 'BAG') {
      for (const k in ITEMS) { const it = ITEMS[k];
        if (it.kind === 'use' && SV.items[k] > 0) L.push({ label: it.name, right: 'x' + SV.items[k], desc: it.desc + (it.heal ? ' Press A to use now.' : ''), item: k, fn: () => this.useItem(k) });
        if (['hat', 'glasses', 'cape'].includes(it.kind) && SV.owned.includes(k)) { const on = SV.wear[it.kind] === k; L.push({ label: it.name, right: on ? 'WEARING' : 'WEAR', rc: on ? 'g' : 'W', desc: it.desc + ' Press A to ' + (on ? 'take it off.' : 'put it on.'), item: k, fn: () => { SV.wear[it.kind] = on ? null : k; sfx('select'); questTick(); } }); }
      }
      if (SV.lucky) L.push({ label: 'Lucky Charm', right: 'x' + SV.lucky, desc: 'Works by itself on your next pack.', item: 'charm' });
      if (!L.length) L.push({ label: 'Empty bag', disabled: true, desc: 'Buy potions and clothes at Mo\'s corner shop.' });
    }
    if (T === 'SOUL') {
      L.push({ label: 'Spark: ' + (CARD[SV.spark] ? CARD[SV.spark].n : '-'), right: SV.soul ? '' : 'ACTIVE', rc: 'g', desc: 'Your partner card. Before your first soul merge you battle together with it.', fn: () => { SV.soul = null; healPlayer(); sfx('select'); } });
      for (const id of SV.souls) { const c = CARD[id]; L.push({ label: 'Soul: ' + c.n, right: SV.soul === id ? 'ACTIVE' : 'SWITCH', rc: SV.soul === id ? 'g' : 'W', c: CAT[c.cat].fg, desc: PASSIVE[c.cat][0] + ': ' + PASSIVE[c.cat][1] + ' Signature: ' + SIGNATURE[c.cat].n + '.', card: c, fn: () => { SV.soul = id; healPlayer(); sfx('transform'); } }); }
      if (!SV.souls.length) L.push({ label: 'No soul forms yet', disabled: true, desc: 'Collect ' + GOD_NEED + ' of the 50 cards of a category and its god will let you merge with one creature.' });
    }
    if (T === 'QUESTS') {
      L.push({ label: 'STORY: ' + CHAPTERS[SV.chapter], c: 'Y', desc: currentGoal() || 'Explore!' });
      for (const q of questList()) { const done = questIsDone(q.id), gl = q.goal ? q.goal() : null;
        L.push({ label: q.name, right: done ? 'DONE' : gl ? Math.min(gl[0], gl[1]) + '/' + gl[1] : '...', rc: done ? 'g' : 'W', c: done ? '#8a80a8' : 'W', desc: q.desc + ' Reward: ' + rewardText(q.reward) }); }
    }
    if (T === 'HISTORY') {
      L.push({ label: 'Wins ' + SV.wins + '   Losses ' + SV.losses, c: 'Y', desc: 'Packs opened: ' + SV.packsOpened + '. Cards: ' + totalHave() + '/500. Play time: ' + Math.floor(SV.playTime / 60) + ' min.' });
      for (const h of SV.history) L.push({ label: h.name + ' (' + h.card + ')', right: h.result.toUpperCase(), rc: h.result === 'win' ? 'g' : h.result === 'lose' ? '#ff5a5a' : '#c8c0e0', desc: 'Level ' + h.level + ' opponent. ' + new Date(h.when).toLocaleDateString() });
      if (!SV.history.length) L.push({ label: 'No battles yet', disabled: true, desc: 'Talk to kids around town to battle them.' });
    }
    if (T === 'SETTINGS') {
      const pct = v => Math.round(v * 10) * 10 + '%';
      L.push({ label: 'Music', right: pct(SV.opts.music), desc: 'Press A to change the music volume.', fn: () => { SV.opts.music = SV.opts.music >= 1 ? 0 : Math.round((SV.opts.music + 0.2) * 10) / 10; setVolumes(); } });
      L.push({ label: 'Sound effects', right: pct(SV.opts.sfx), desc: 'Press A to change the sound volume.', fn: () => { SV.opts.sfx = SV.opts.sfx >= 1 ? 0 : Math.round((SV.opts.sfx + 0.2) * 10) / 10; setVolumes(); sfx('coin'); } });
      L.push({ label: 'Text speed', right: ['SLOW', 'NORMAL', 'FAST'][SV.opts.textSpeed], desc: 'How fast people talk.', fn: () => { SV.opts.textSpeed = (SV.opts.textSpeed + 1) % 3; } });
      L.push({ label: 'Full screen', right: isFull() ? 'ON' : 'OFF', desc: 'Fill the whole screen. Key: F', fn: () => { if (!toggleFull()) alertFull(); } });
      L.push({ label: 'Save game', desc: 'The game also saves by itself.', fn: () => { toast(saveGame() ? 'Game saved!' : 'Could not save (browser storage is off)', 'g'); } });
      L.push({ label: 'Title screen', desc: 'Go back to the title screen (your game is saved).', fn: () => { saveGame(); goScene(new TitleScene()); } });
    }
    return L;
  }
  async openSaved(k) { SV.packs[k]--; await openPack(k, true); questTick(); }
  useItem(k) { const it = ITEMS[k]; if (!it.heal && !it.cure) return; const m = playerStats().maxHp; if (it.heal && playerHp() >= m) { sfx('error'); toast('You are already healthy!', '#ff5a5a'); return; }
    SV.items[k]--; if (it.heal) SV.hp = Math.min(m, playerHp() + Math.round(m * it.heal)); sfx('heal'); toast('Health: ' + SV.hp + '/' + m, 'g'); }
  draw() {
    drawWorld(false); g.globalAlpha = 0.6; fillAll('#05030a'); g.globalAlpha = 1;
    // tabs
    let x = 4; MENU_TABS.forEach((t, i) => { const w = textW(t) + 10; const sel = i === this.tab; panel(x, 3, w, 14, sel ? 'gold' : 'dark'); text(t, x + 5, 8, sel ? 'Y' : '#c8c0e0');
      HITS.push({ x, y: 3, w, h: 14, fn: () => this.setTab(i) }); x += w + 2; });
    const T = MENU_TABS[this.tab];
    if (T === 'CARDS') return this.drawCards();
    if (T === 'MAP') return this.drawMap();
    panel(6, 22, 190, H - 28, 'dark'); panel(200, 22, W - 206, H - 28, 'dark');
    const items = this.items(); listMenu(items, 16, 40, 170, 13, this.st, { lh: 12, passive: true });
    text(T, 14, 28, 'Y');
    const it = items[this.st.sel];
    if (T === 'SOUL') this.drawSoulInfo(it);
    else if (it) {
      if (it.pack) draw(packCanvas(it.pack), 200 + (W - 206) / 2 - PACK_W / 2, 30);
      else if (it.item && ITEMS[it.item] && ['hat', 'glasses', 'cape'].includes(ITEMS[it.item].kind)) { const pc = personCanvas(playerLook(), 'down', 0); g.drawImage(pc, 262, 30, pc.width * 3, pc.height * 3); }
      else if (it.item) drawItemIcon(it.item, 270, 40);
      textBox(it.desc || '', 210, 128, W - 224, '#c8c0e0');
    }
    text('◄ ► TABS   A: CHOOSE   B: CLOSE', W - 10, H - 14, '#8a80a8', { align: 'right' });
  }
  drawSoulInfo(it) {
    const s = playerStats(), look = playerLook(), pc = personCanvas(look, 'down', 0);
    g.drawImage(pc, 212, 30, pc.width * 3, pc.height * 3);
    text(SV.name, 300, 32, 'Y'); text('LEVEL ' + SV.level, 300, 44, 'W');
    text('HEALTH ' + playerHp() + '/' + s.maxHp, 300, 56, '#63c74d'); text('ATTACK ' + s.atk, 300, 66, '#ff7a20'); text('DEFENCE ' + s.def, 300, 76, '#3aa0ff');
    text('XP ' + SV.xp + '/' + xpNeed(SV.level), 300, 86, '#41a6f6');
    const fc = formCard(); text(SV.soul ? 'SOUL FORM:' : 'SPARK BOND:', 212, 118, '#c8c0e0'); text(fc.n, 212, 128, CAT[fc.cat].fg);
    if (it && it.desc) textBox(it.desc, 212, 142, W - 226, '#c8c0e0');
  }
  drawCards() {
    const CC = colCats(); this.cat = Math.min(this.cat, CC.length - 1); const C = CC[this.cat], tabW = CC.length > 10 ? 21 : 24;
    panel(6, 20, 248, H - 24, 'dark');
    // category tabs (symbols)
    CC.forEach((c, i) => { const x = 12 + i * tabW, y = 25, sel = i === this.cat; rect(x, y, tabW - 2, 14, sel ? (c.secret ? '#1a3a20' : c.c1) : '#1a1428'); if (sel) frame(x, y, tabW - 2, 14, 'Y'); draw(catSymbol(c.id), x + Math.floor(tabW / 2) - 4, y + 4);
      HITS.push({ x, y, w: tabW - 2, h: 14, fn: () => { this.cat = i; sfx('move'); } }); });
    { const s = C.name.toUpperCase() + '  ' + haveCount(C.id) + '/50', ok2 = haveCount(C.id) >= GOD_NEED; text(s, 12, 44, C.fg); text(ok2 ? '★ GOD AWAKE!' : 'GOD AT ' + GOD_NEED, 20 + textW(s), 44, ok2 ? 'Y' : '#8a80a8'); }
    text(C.god.name.toUpperCase(), 248, 44, '#8a80a8', { align: 'right' });
    // the 50 slots
    const list = cardsOf(C.id), tw = 22, th = 28;
    list.forEach((c, i) => { const x = 13 + (i % 10) * (tw + 2), y = 54 + Math.floor(i / 10) * (th + 3), h = have(c.id);
      g.drawImage(h ? cardThumb(c) : cardMissing(c), x, y, tw, th);
      if (h && SV.cards[c.id] > 1) text('x' + SV.cards[c.id], x + tw, y + th - 5, 'Y', { align: 'right', outline: '#000' });
      HITS.push({ x, y, w: tw, h: th, fn: () => { this.csel = i; sfx('move'); } });
      if (i === this.csel) { frame(x - 1, y - 1, tw + 2, th + 2, 'Y'); } });
    // the chosen card, big
    const c = list[this.csel];
    if (have(c.id)) { drawCard(c, W - CARD_W - 12, 22); text(RAR[c.r].name.toUpperCase() + ' #' + String(c.ci + 1).padStart(2, '0'), W - CARD_W / 2 - 12, 160, RAR[c.r].c, { align: 'center' }); if (SV.cards[c.id] > 1) text('SPARES: ' + (SV.cards[c.id] - 1), W - CARD_W / 2 - 12, 170, '#c8c0e0', { align: 'center' }); }
    else { g.drawImage(cardBack(), W - CARD_W - 12, 22); text('NOT FOUND YET', W - CARD_W / 2 - 12, 160, '#8a80a8', { align: 'center' }); text(RAR[c.r].name.toUpperCase(), W - CARD_W / 2 - 12, 170, RAR[c.r].c, { align: 'center' }); }
    text('TOTAL: ' + totalHave() + '/500', W - CARD_W / 2 - 12, 184, 'Y', { align: 'center' });
    text('◄ ► ▲ ▼ BROWSE   B: CLOSE', W - 10, H - 12, '#8a80a8', { align: 'right' });
  }
  drawMap() {
    panel(6, 22, W - 12, H - 28, 'dark');
    const mp = MAPS.town, s = 3, ox = 14, oy = 30;
    const colours = { '.': '#4c8c34', ',': '#3f7a2c', f: '#5a9e3a', ':': '#c7a070', '=': '#4a4a58', '_': '#4a4a58', '-': '#a8a49c', '~': '#3d8fd6', '#': '#245a22', s: '#e0cc8f', O: '#c8c4b8', T: '#2d6e2c' };
    for (let y = 0; y < mp.h; y++) for (let x = 0; x < mp.w; x++) rect(ox + x * s, oy + y * s, s, s, colours[mp.rows[y][x]] || '#4c8c34');
    for (const b of mp.buildings) { rect(ox + b.x * s, oy + b.y * s, b.w * s, b.h * s, b.roof); }
    const labels = [['HOME', 6, 2], ['JULES', 14, 2], ['CARDS', 31, 2], ["MO'S", 38, 2], ['SHED', 47, 3], ['SCHOOL', 38, 16], ['PARK', 10, 22], ['GARDEN?', 8, 37]];
    for (const [l, x, y] of labels) text(l, ox + x * s, oy + y * s, '#ffffff', { align: 'center', outline: '#000' });
    const here = SV.map === 'town' ? [SV.x, SV.y] : (MAPS.town.buildings.find(b => b.to === SV.map) || {}).door !== undefined ? [MAPS.town.buildings.find(b => b.to === SV.map).door, MAPS.town.buildings.find(b => b.to === SV.map).y + 4] : null;
    if (here && Math.floor(TIME * 3) % 2) { rect(ox + here[0] * s - 1, oy + here[1] * s - 1, 5, 5, '#ff2a55'); }
    const rx = 180; text('YOU ARE IN:', rx, 34, '#c8c0e0'); text(WORLD.map ? WORLD.map.name : '', rx, 44, 'Y');
    text('GOD WORLDS:', rx, 62, '#c8c0e0');
    ALL_CATS.filter(c => !c.secret || isOpenWorld(c.id)).forEach((c, i) => { const open = isOpenWorld(c.id); draw(catSymbol(c.id), rx, 74 + i * 11); text(open ? c.world.name : '? ? ?', rx + 12, 75 + i * 11, open ? c.fg : '#5a5070'); });
    text('THE SOUL GATE IS IN THE OLD SHED', rx, H - 24, '#8a80a8');
  }
}
function rewardText(r) { const p = []; if (r.coins) p.push(r.coins + ' coins'); if (r.pack) p.push('a ' + PACKS[r.pack].name); if (r.card) p.push('a ' + RAR[r.card].name + ' card'); if (r.glitch) p.push('a ??? card'); return p.join(' + ') || '-'; }

// ---------- title screen ----------
class TitleScene {
  constructor() { this.t = 0; this.st = { sel: 0, top: 0 }; this.cards = shuffle(CARDS.filter(c => RAR[c.r].i >= 3)).slice(0, 7); }
  enter() { playMusic('title'); }
  items() {
    const L = [];
    if (hasSave()) L.push({ label: 'CONTINUE', fn: () => continueGame() });
    L.push({ label: 'NEW GAME', fn: async () => { if (hasSave()) { const k = await ask(null, 'Start a NEW game? Your old save will be replaced!', ['Yes, start new', 'No, go back'], { cancel: 1 }); if (k) return; } newGame(); } });
    L.push({ label: 'SOUND: ' + (SV.opts.music > 0 ? 'ON' : 'OFF'), fn: () => { const on = SV.opts.music > 0; SV.opts.music = on ? 0 : 0.6; SV.opts.sfx = on ? 0 : 0.8; setVolumes(); } });
    L.push({ label: 'FULL SCREEN: ' + (isFull() ? 'ON' : 'OFF'), fn: () => { if (!toggleFull()) alertFull(); } });
    return L;
  }
  update(dt) { this.t += dt; if (topScene() !== this) return; listMenu(this.items(), W / 2 - 58, 142, 116, 4, this.st, { lh: 13 }); }
  draw() {
    const grd = g.createLinearGradient(0, -OY, 0, VH - OY); grd.addColorStop(0, '#05030a'); grd.addColorStop(1, '#2a1650'); g.fillStyle = grd; g.fillRect(-OX, -OY, VW, VH);
    fullView(() => drawParticles('stars', this.t * 10, 0, THEMES.universal));
    drawRays(W / 2, 70, RAINBOW, 21, 300, 0.08, 0.06);
    // a fan of glowing cards, spread over the whole width
    const gap = Math.min(90, Math.round(50 * VW / W)), up = Math.min(OY, 30);
    [0, 6, 1, 5, 2, 4, 3].forEach(i => { const c = this.cards[i], d = Math.abs(i - 3); drawCard(c, Math.round(W / 2 - CARD_W / 2 + (i - 3) * gap), Math.round(-14 - up + d * 6 + Math.sin(this.t * 1.2 + i) * 2), this.t); });
    const fd = g.createLinearGradient(0, 34, 0, 68); fd.addColorStop(0, 'rgba(5,3,10,0)'); fd.addColorStop(1, 'rgba(5,3,10,1)'); g.fillStyle = fd; g.fillRect(-OX, 34, VW, 34); rect(-OX, 68, VW, VH, '#05030a');
    drawRays(W / 2, 92, RAINBOW, 21, 260, 0.08, 0.05);
    // the logo
    const bob = Math.round(Math.sin(this.t * 1.5) * 2);
    text('SOULSTER', W / 2 + 2, 82 + bob + 2, '#5c1048', { align: 'center', scale: 4 });
    text('SOULSTER', W / 2, 82 + bob, 'Y', { align: 'center', scale: 4 });
    text('COLLECT THE CARDS. MERGE YOUR SOUL.', W / 2, 112, '#ff9ad0', { align: 'center' });
    panel(W / 2 - 64, 134, 128, 60, 'dark');
    listMenu(this.items(), W / 2 - 58, 142, 116, 4, this.st, { lh: 13, passive: true });
    text('AN IDEA BY ISAAC', W / 2, H - 12, '#8a80a8', { align: 'center' });
  }
}
// the collection's category tabs: the ??? tab only appears once you own a ??? card
function colCats() { return SECRET_CARDS.some(c => have(c.id)) ? ALL_CATS : CATS; }
function newGame() { const opts = SV.opts; SV = newSave(); SV.opts = opts; SV.started = true; pushScene(new NameScene()); }
function continueGame() { loadGame(); goScene(new WorldScene()); enterMap(SV.map, SV.x, SV.y, SV.dir); godCheck(); }
// every category with enough cards whose god has not called yet: call now
function godCheck() {
  for (const c of ALL_CATS) if (haveCount(c.id) >= GOD_NEED && !SV.flags['complete_' + c.id]) { setFlag('complete_' + c.id); SV.godQueue = (SV.godQueue || []).concat(c.id); }
  if (SV.godQueue && SV.godQueue.length) afterCards();
}
// ---------- typing your name ----------
let TYPING_HOOK = null;
class NameScene {
  // o: { title, start, onDone(name) } to type another name (your friend's); without onDone it is YOUR name at a new game
  constructor(o = {}) { this.o = o; this.name = o.start || ''; this.sel = 0; this.keys = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat(['DEL', 'OK']); this.look = 0; }
  enter() { TYPING_HOOK = e => { if (/^Key[A-Z]$/.test(e.code) && this.name.length < 10) { this.name += e.code[3]; sfx('blip'); return true; } if (e.code === 'Backspace') { this.name = this.name.slice(0, -1); return true; } if (e.code === 'Enter') { this.done(); return true; } return e.code.startsWith('Key'); }; }
  exit() { TYPING_HOOK = null; }
  press(k) { if (k === 'DEL') this.name = this.name.slice(0, -1); else if (k === 'OK') this.done(); else if (this.name.length < 10) this.name += k; sfx('blip'); }
  async done() {
    if (this.finished) return; this.finished = true;   // pressing OK twice must not start the game twice
    if (this.o.onDone) { sfx('select'); popScene(this); TYPING_HOOK = null; this.o.onDone(this.name); return; }
    if (!this.name) this.name = 'KID'; SV.name = this.name; sfx('select'); TYPING_HOOK = null;
    goScene(new CreatorScene('new'));   // then you make yourself, your friend, your mum and your home
  }
  update() {
    const n = this.keys.length, cols = 7;
    if (PRESS.left) { this.sel = (this.sel + n - 1) % n; sfx('move'); } if (PRESS.right) { this.sel = (this.sel + 1) % n; sfx('move'); }
    if (PRESS.up) { this.sel = (this.sel + n - cols) % n; sfx('move'); } if (PRESS.down) { this.sel = (this.sel + cols) % n; sfx('move'); }
    if (PRESS.a) this.press(this.keys[this.sel]);
    if (PRESS.b) { this.name = this.name.slice(0, -1); }
  }
  draw() {
    fillAll('#0d0a16'); fullView(() => drawParticles('stars', 0, 0, THEMES.universal));
    text(this.o.title || 'WHAT IS YOUR NAME?', W / 2, 20, 'Y', { align: 'center', scale: 2 });
    panel(W / 2 - 70, 40, 140, 20, 'gold'); text(this.name + (Math.floor(TIME * 3) % 2 ? '_' : ''), W / 2, 47, 'W', { align: 'center' });
    this.keys.forEach((k, i) => { const x = W / 2 - 98 + (i % 7) * 28, y = 72 + Math.floor(i / 7) * 22, w = 24, sel = i === this.sel;
      panel(x, y, w, 18, sel ? 'gold' : 'dark'); text(k, x + w / 2, y + 7, sel ? 'Y' : 'W', { align: 'center' });
      HITS.push({ x, y, w, h: 18, fn: () => { this.sel = i; this.press(k); } }); });
    text('TYPE ON THE KEYBOARD OR PICK LETTERS', W / 2, H - 14, '#8a80a8', { align: 'center' });
  }
}
