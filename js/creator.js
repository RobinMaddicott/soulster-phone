// THE CHARACTER MAKER (Isaac, 2026-12-22): after typing your name you choose how YOU look, your best FRIEND
// (name and look), your MUM, and your HOME (type, colours and where in town it stands).
// The mirror in your bedroom opens the YOU tab again later (mode 'mirror').
const CR_SKIN_NAMES = ['Very light', 'Light', 'Tan', 'Brown', 'Dark brown', 'Very dark'];
const CR_GLASSES = [null, '#1a1020', '#e43b44', '#ffcf40', '#3b5dc9'];
const CR_STYLE_NAME = s => s === 'one' ? 'Number 1' : s.charAt(0).toUpperCase() + s.slice(1);

// a draft = indexes into the choice lists
function crDefaults() {
  return {
    you: { skin: 1, style: 0, hair: 1, shirt: 0, pic: 0, pants: 0, shoes: 0, glasses: 0 },
    friend: { name: 'JULES', skin: 3, style: HAIR_STYLES.indexOf('curly'), hair: 0, shirt: 4, pic: 0, pants: 1, shoes: 0, glasses: 0 },
    mum: { skin: 1, style: HAIR_STYLES.indexOf('bob'), hair: 2, shirt: 2, pic: 0, pants: 0, shoes: 1, glasses: 0 },
    home: { type: 0, scheme: 0, plot: 0 },
  };
}
// draft person -> look object (the same kind personCanvas draws)
function crLook(d) {
  const L = { skin: SKINS[d.skin], style: HAIR_STYLES[d.style], hair: HAIR_COLOURS[d.hair], shirt: SHIRT_COLOURS[d.shirt],
    pic: Object.keys(SHIRT_PICS)[d.pic], pants: PANTS_COLOURS[d.pants], shoes: SHOE_COLOURS[d.shoes] };
  if (L.pic === 'none') delete L.pic;
  if (CR_GLASSES[d.glasses]) L.glasses = CR_GLASSES[d.glasses];
  return L;
}
// a saved look -> draft indexes (for the mirror)
function crFromLook(L, base) {
  const d = Object.assign({}, base), ix = (list, v) => Math.max(0, list.indexOf(v));
  if (!L) return d;
  if (L.skin) d.skin = ix(SKINS, L.skin); if (L.style) d.style = ix(HAIR_STYLES, L.style); if (L.hair) d.hair = ix(HAIR_COLOURS, L.hair);
  if (L.shirt) d.shirt = ix(SHIRT_COLOURS, L.shirt); d.pic = L.pic ? ix(Object.keys(SHIRT_PICS), L.pic) : 0;
  if (L.pants) d.pants = ix(PANTS_COLOURS, L.pants); if (L.shoes) d.shoes = ix(SHOE_COLOURS, L.shoes); d.glasses = L.glasses ? ix(CR_GLASSES, L.glasses) : 0;
  return d;
}

class CreatorScene {
  constructor(mode = 'new') {
    this.mode = mode; this.tab = 0; this.row = 0; this.t = 0; this.d = crDefaults();
    if (mode === 'mirror') this.d.you = crFromLook(SV.lookBase, this.d.you);
    this.tabs = mode === 'mirror' ? ['YOU'] : ['YOU', 'FRIEND', 'MUM', 'HOME'];
  }
  // the rows of the open tab: { label, n (how many choices), key, show(i) }
  rows() {
    const T = this.tabs[this.tab], person = T === 'YOU' ? this.d.you : T === 'FRIEND' ? this.d.friend : this.d.mum;
    const sw = list => i => ({ swatch: list[i] });
    if (T === 'HOME') return [
      { label: 'House', key: 'type', n: HOUSE_TYPES.length, show: i => ({ t: HOUSE_TYPES[i][1] }) },
      { label: 'Colours', key: 'scheme', n: HOME_SCHEMES.length, show: i => ({ t: HOME_SCHEMES[i][2], swatch: HOME_SCHEMES[i][0], swatch2: HOME_SCHEMES[i][1] }) },
      { label: 'Where', key: 'plot', n: HOME_PLOTS.length, show: i => ({ t: HOME_PLOTS[i].name }) },
    ].map(r => Object.assign(r, { obj: this.d.home }));
    const L = [];
    if (T === 'FRIEND') L.push({ label: 'Name', name: true, show: () => ({ t: friendNameOf(this.d.friend.name) }) });
    L.push({ label: 'Skin', key: 'skin', n: SKINS.length, show: i => ({ t: CR_SKIN_NAMES[i], swatch: SKINS[i] }) },
      { label: 'Hairstyle', key: 'style', n: HAIR_STYLES.length, show: i => ({ t: CR_STYLE_NAME(HAIR_STYLES[i]) }) },
      { label: 'Hair colour', key: 'hair', n: HAIR_COLOURS.length, show: sw(HAIR_COLOURS) },
      { label: 'Shirt', key: 'shirt', n: SHIRT_COLOURS.length, show: sw(SHIRT_COLOURS) });
    if (T !== 'MUM') L.push({ label: 'T-shirt picture', key: 'pic', n: Object.keys(SHIRT_PICS).length, show: i => ({ t: SHIRT_PIC_NAMES[Object.keys(SHIRT_PICS)[i]] }) });
    L.push({ label: 'Trousers', key: 'pants', n: PANTS_COLOURS.length, show: sw(PANTS_COLOURS) });
    if (T !== 'MUM') L.push({ label: 'Shoes', key: 'shoes', n: SHOE_COLOURS.length, show: sw(SHOE_COLOURS) });
    L.push({ label: 'Glasses', key: 'glasses', n: CR_GLASSES.length, show: i => i ? { t: 'Yes', swatch: CR_GLASSES[i] } : { t: 'None' } });
    return L.map(r => Object.assign(r, { obj: person }));
  }
  change(r, step) { if (r.name) return; r.obj[r.key] = (r.obj[r.key] + step + r.n) % r.n; sfx('move'); }
  randomTab() {
    for (const r of this.rows()) if (!r.name) r.obj[r.key] = Math.floor(rnd() * r.n);
    const p = this.tabs[this.tab]; if (p !== 'HOME') { const o = this.rows()[0].obj; if (rnd() < 0.6) o.pic = rnd() < 0.3 ? 0 : o.pic; if (rnd() < 0.7) o.glasses = 0; }
    sfx('select');
  }
  editName() {
    pushScene(new NameScene({ title: "YOUR FRIEND'S NAME?", start: this.d.friend.name, onDone: n => { this.d.friend.name = n || 'JULES'; } }));
  }
  next() {
    if (this.busy) return;
    if (this.tab < this.tabs.length - 1) { this.tab++; this.row = 0; sfx('select'); return; }
    this.busy = true; sfx('select'); this.finish();
  }
  finish() {
    SV.lookBase = crLook(this.d.you);
    if (this.mode === 'mirror') { saveGame(); popScene(this); toast('Looking good!', 'g'); return; }
    SV.friend = { name: this.d.friend.name, look: crLook(this.d.friend) };
    SV.mum = { look: crLook(this.d.mum) };
    SV.home = Object.assign({}, this.d.home);
    PERSON_CACHE.clear(); applyHome();
    goScene(new WorldScene()); runScript(() => storyStart());
  }
  update(dt) {
    this.t += dt; const rows = this.rows(), n = rows.length;   // row n = the NEXT button
    if (PRESS.up) { this.row = (this.row + n) % (n + 1); sfx('move'); }
    if (PRESS.down) { this.row = (this.row + 1) % (n + 1); sfx('move'); }
    const r = rows[this.row];
    if (r && PRESS.left) this.change(r, -1);
    if (r && PRESS.right) this.change(r, 1);
    if (PRESS.a) { if (!r) this.next(); else if (r.name) this.editName(); else this.change(r, 1); }
    if (PRESS.b) { if (this.tab > 0) { this.tab--; this.row = 0; sfx('move'); } else if (this.mode === 'mirror') popScene(this); }
  }
  draw() {
    fillAll('#0d0a16'); fullView(() => drawParticles('stars', 0, 0, THEMES.universal));
    // tabs
    const tw = this.mode === 'mirror' ? 100 : 56;
    this.tabs.forEach((name, i) => {
      const x = 6 + i * (tw + 2), on = i === this.tab;
      panel(x, 3, tw, 17, on ? 'gold' : 'dark'); text(name, x + tw / 2, 9, on ? 'Y' : '#8a80a8', { align: 'center' });
      HITS.push({ x, y: 3, w: tw, h: 17, fn: () => { this.tab = i; this.row = 0; sfx('move'); } });
    });
    text(this.mode === 'mirror' ? 'THE MIRROR' : 'MAKE YOUR WORLD', W - 8, 9, '#ff9ad0', { align: 'right' });
    // the rows
    panel(6, 23, 226, 168, 'dark');
    const rows = this.rows(), lh = 20, y0 = 31;
    rows.forEach((r, i) => {
      const y = y0 + i * lh, sel = i === this.row;
      if (sel) rect(10, y - 3, 218, lh - 2, '#3a2a60');
      text(r.label, 14, y + 3, sel ? 'Y' : 'W');
      HITS.push({ x: 10, y: y - 3, w: 92, h: lh - 2, fn: () => { this.row = i; if (r.name) this.editName(); } });
      const v = r.show(r.name ? 0 : r.obj[r.key]);
      if (r.name) { button('CHANGE', 170, y - 3, 56, 15, () => { this.row = i; this.editName(); }, { selected: sel }); text(v.t, 104, y + 3, 'Y'); return; }
      button('<', 104, y - 3, 15, 15, () => { this.row = i; this.change(r, -1); });
      button('>', 211, y - 3, 15, 15, () => { this.row = i; this.change(r, 1); });
      const cx = 165;
      if (v.swatch && !v.t) { rect(cx - 16, y, 32, 8, '#1a1020'); rect(cx - 15, y + 1, 30, 6, v.swatch); text((r.obj[r.key] + 1) + '/' + r.n, cx + 22, y + 1, '#6a6080'); }
      else {
        let tx = cx; if (v.swatch) { rect(122, y, 9, 8, '#1a1020'); rect(123, y + 1, 7, 6, v.swatch); if (v.swatch2) { rect(132, y, 9, 8, '#1a1020'); rect(133, y + 1, 7, 6, v.swatch2); } tx = cx + (v.swatch2 ? 10 : 5); }
        const s = textW(v.t) > (v.swatch ? 66 : 84) ? v.t.slice(0, v.swatch ? 11 : 15) + '.' : v.t;
        text(s, tx, y + 2, sel ? 'Y' : 'W', { align: 'center' });
      }
    });
    if (this.tabs[this.tab] === 'HOME') textBox('Your house stands on Larkspur Lane. The two other houses belong to your new neighbours: Mrs. Okafor and Mr. Lindqvist. Willow End is right next to the woods...', 16, 100, 206, '#8a80a8');
    // NEXT / START and RANDOM
    const last = this.tab === this.tabs.length - 1, lbl = last ? (this.mode === 'mirror' ? 'DONE' : 'START!') : 'NEXT >';
    button('RANDOM', 6, 196, 70, 16, () => this.randomTab());
    button(lbl, 162, 196, 70, 16, () => this.next(), { selected: this.row === rows.length });
    if (this.tab > 0) button('< BACK', 84, 196, 70, 16, () => { this.tab--; this.row = 0; });
    // the preview
    panel(238, 23, 140, 189, 'dark');
    const T = this.tabs[this.tab];
    if (T === 'HOME') this.drawHome(); else {
      const d = T === 'YOU' ? this.d.you : T === 'FRIEND' ? this.d.friend : this.d.mum, look = crLook(d);
      const k = Math.floor(this.t / 1.6) % 4, dir = ['down', 'side', 'up', 'side'][k], fr = Math.floor(this.t * 4) % 2 ? 1 : 2;
      rect(262, 156, 92, 6, '#1a1428');
      if (k === 3) { g.save(); g.translate(356, 46); g.scale(-1, 1); g.drawImage(personCanvas(look, dir, fr), 0, 0, 96, 112); g.restore(); }
      else draw(personCanvas(look, dir, fr), 260, 46, { scale: 4 });
      const who = T === 'YOU' ? SV.name : T === 'FRIEND' ? friendNameOf(this.d.friend.name) : 'MUM';
      text(who, 308, 32, 'Y', { align: 'center' });
      text(T === 'YOU' ? 'THAT IS YOU!' : T === 'FRIEND' ? 'YOUR BEST FRIEND' : 'YOUR MUM', 308, 172, '#8a80a8', { align: 'center' });
      text('CHANGE IT LATER IN', 308, 186, '#6a6080', { align: 'center' }); text(T === 'YOU' ? 'THE MIRROR AT HOME' : 'A NEW GAME', 308, 195, '#6a6080', { align: 'center' });
    }
  }
  drawHome() {
    const h = this.d.home, [roof, wall] = HOME_SCHEMES[h.scheme], kind = HOUSE_TYPES[h.type][0];
    const b = { x: 0, y: 0, w: 7, h: 5, door: 3, roof, wall, kind, chimney: kind === 'cottage' || kind === 'cabin', bricks: kind === 'brick' };
    draw(buildingCanvas(b), 252, 26);
    // little map of Larkspur Lane: the blinking square is where you live
    const T = MAPS.town, s = 2, ox = 308 - T.w, oy = 128;
    text('WHERE YOU LIVE', 308, oy - 9, '#8a80a8', { align: 'center' });
    rect(ox - 1, oy - 1, T.w * s + 2, T.h * s + 2, '#1a1020');
    for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) {
      const ch = T.rows[y][x];
      rect(ox + x * s, oy + y * s, s, s, '#T'.includes(ch) ? '#2d6e2c' : '-=_'.includes(ch) ? '#6a6a7a' : ch === ':' ? '#c7a070' : ch === '~' ? '#3d8fd6' : ch === 'O' ? '#c0603a' : ch === 'F' ? '#8a6a4a' : '#5a9e3a');
    }
    for (const bb of T.buildings) if (!bb.plot) rect(ox + bb.x * s, oy + bb.y * s, bb.w * s, bb.h * s, bb.roof);
    HOME_PLOTS.forEach((pl, i) => { const on = i === h.plot; rect(ox + pl.x * s, oy + 3 * s, 7 * s, 5 * s, on ? (Math.floor(this.t * 3) % 2 ? '#fee761' : roof) : '#8b9bb4'); });
  }
}
function friendNameOf(n) { return n ? n.charAt(0) + n.slice(1).toLowerCase() : 'Jules'; }
