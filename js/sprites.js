// People: the player and every NPC are drawn in code from a LOOK object, in 3 directions x 3 walking frames,
// with an automatic dark outline. Soul forms add creature parts (ears, horns, wings, tail, colours).
//   look = { skin, hair, style, shirt, pants, shoes, hat, glasses, cape, soul: { ears, horns, wings, tail, c1, c2, c3, eyes } }
const PW = 16, PH = 24;
const SKINS = ['#f7d3b5', '#eab68f', '#c98c62', '#a86a45', '#7a4a32', '#5a3424'];
const HAIR_STYLES = ['short', 'spiky', 'long', 'bob', 'ponytail', 'curly', 'bald', 'mohawk', 'buns', 'afro', 'pigtails', 'braids', 'buzz', 'wavy', 'topknot', 'fringe'];
// choices for the character maker (Isaac, 2026-12-22)
const HAIR_COLOURS = ['#1a1020', '#4a2a26', '#8a4b38', '#a23d1e', '#f77622', '#feae34', '#f4e9d8', '#c2c3c7', '#3b5dc9', '#f6757a', '#9e6ae8', '#38b764', '#e43b44', '#2ce8f5'];
const SHIRT_COLOURS = ['#3b5dc9', '#e43b44', '#38b764', '#8a3ab0', '#f77622', '#feae34', '#f6757a', '#2ce8f5', '#333c57', '#f4e9d8', '#8b9bb4', '#8a4b38', '#a7f070', '#29366f'];
const PANTS_COLOURS = ['#29366f', '#1a1020', '#566c86', '#8a4b38', '#3e8948', '#3b5dc9', '#a22633', '#c28569'];
const SHOE_COLOURS = ['#e43b44', '#1a1020', '#f4e9d8', '#3b5dc9', '#feae34', '#38b764', '#8a4b38', '#9e6ae8'];
// pictures on the front of a T-shirt: 4 x 3 pixels ('#' = the picture colour), colour null = light or dark to stand out
const SHIRT_PICS = {
  none: null, star: [['.#..', '###.', '#.#.'], '#fee761'], heart: [['#.#.', '###.', '.#..'], '#e43b44'], bolt: [['..#.', '.##.', '.#..'], '#fee761'],
  flame: [['.#..', '###.', '###.'], '#f77622'], skull: [['###.', '#.#.', '.#..'], null], smiley: [['#.#.', '....', '###.'], null], moon: [['.##.', '#...', '.##.'], '#fee761'],
  drop: [['.#..', '###.', '.#..'], '#2ce8f5'], leaf: [['..##', '.##.', '#...'], '#63c74d'], crown: [['#.#.', '###.', '###.'], '#ffcf40'], ghost: [['.##.', '####', '#.#.'], '#f4e9d8'],
  cat: [['#.#.', '###.', '###.'], null], one: [['.#..', '##..', '.#..'], null], stripes: [['####', '....', '####'], null], logo: [['.###', '.#..', '##..'], '#ff5ad2'],
};
const SHIRT_PIC_NAMES = { none: 'None', star: 'Star', heart: 'Heart', bolt: 'Lightning', flame: 'Flame', skull: 'Skull', smiley: 'Smiley', moon: 'Moon', drop: 'Water drop', leaf: 'Leaf', crown: 'Crown', ghost: 'Ghost', cat: 'Cat', one: 'Number 1', stripes: 'Stripes', logo: 'S logo' };

function pixGrid(w, h) { return { w, h, c: new Array(w * h).fill(null) }; }
function pg(G, x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= G.w || y >= G.h) return; G.c[y * G.w + x] = c; }
function pgRect(G, x, y, w, h, c) { x = Math.round(x); y = Math.round(y); for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) pg(G, xx, yy, c); }
function pgGet(G, x, y) { return x < 0 || y < 0 || x >= G.w || y >= G.h ? null : G.c[y * G.w + x]; }
// grid -> canvas with a dark outline around everything
function pgCanvas(G, outline = '#1a1020') {
  const c = newCanvas(G.w, G.h), x = c.getContext('2d');
  for (let yy = 0; yy < G.h; yy++) for (let xx = 0; xx < G.w; xx++) {
    let cc = pgGet(G, xx, yy);
    if (!cc && (pgGet(G, xx - 1, yy) || pgGet(G, xx + 1, yy) || pgGet(G, xx, yy - 1) || pgGet(G, xx, yy + 1))) cc = outline;
    if (cc) { x.fillStyle = col(cc); x.fillRect(xx, yy, 1, 1); }
  }
  return c;
}

const PERSON_CACHE = new Map();
// dir: 'down' | 'up' | 'side' (side faces left; draw flipped for right). frame 0 stand, 1 and 2 walking
function personCanvas(look, dir = 'down', frame = 0) {
  const key = JSON.stringify(look) + dir + frame;
  if (PERSON_CACHE.has(key)) return PERSON_CACHE.get(key);
  const G = pixGrid(PW + 8, PH + 4), O = 4;   // a bit of room around for wings and tails
  const P = (x, y, c) => pg(G, x + O, y + 4, c), R = (x, y, w, h, c) => pgRect(G, x + O, y + 4, w, h, c);
  const skin = look.skin || SKINS[1], hair = look.hair || '#4a2a26', shirt = look.shirt || '#e43b44', pants = look.pants || '#3b5dc9', shoes = look.shoes || '#2a2030';
  const soul = look.soul, hairC = soul && soul.c1 ? mix(hair, col(soul.c1), 0.65) : hair;
  const sh = c => shade(c, -0.25), hl = c => shade(c, 0.2);
  const step = frame === 0 ? 0 : frame === 1 ? 1 : -1;
  // wings and tail behind the body
  if (soul && soul.wings) {
    const wc = col(soul.c2 || soul.c1 || 'W');
    if (dir !== 'side') for (const s of [-1, 1]) { const bx = s < 0 ? 2 : 12; for (let i = 0; i < 5; i++) R(bx + s * i, 12 - i, 2, 4, i % 2 ? sh(wc) : wc); }
    else for (let i = 0; i < 5; i++) R(10 + i, 10 - i, 2, 4, i % 2 ? sh(wc) : wc);
  }
  if (soul && soul.tail && dir !== 'down') {
    const tc = col(soul.c1 || 'n');
    if (dir === 'up') { R(7, 17, 2, 3, tc); R(8, 20, 2, 2, tc); R(9, 21, 2, 1, hl(tc)); }
    else { R(12, 16, 2, 2, tc); R(13, 14, 2, 2, tc); R(14, 12, 2, 2, hl(tc)); }
  }
  if (look.cape) { const cc = col(look.cape); if (dir === 'up') R(3, 11, 10, 9, cc); else if (dir === 'side') R(9, 11, 4, 9, sh(cc)); }
  // legs and shoes
  if (dir === 'side') {
    R(6 + step, 17, 3, 4, pants); R(7 - step, 17, 3, 4, sh(pants)); R(5 + step, 21, 4, 2, shoes); R(7 - step, 21, 3, 2, shoes);
  } else {
    R(5, 17, 3, 4 - (step === 1 ? 1 : 0), pants); R(8, 17, 3, 4 - (step === -1 ? 1 : 0), pants);
    R(5, 21 - (step === 1 ? 1 : 0), 3, 2, shoes); R(8, 21 - (step === -1 ? 1 : 0), 3, 2, shoes); R(8, 17, 1, 3, sh(pants));
  }
  // body and arms
  if (dir === 'side') {
    R(5, 11, 6, 6, shirt); R(5, 16, 6, 1, sh(shirt)); R(7 - step, 12, 3, 4, sh(shirt)); R(7 - step, 16, 2, 1, skin);
  } else {
    R(4, 11, 8, 6, shirt); R(4, 16, 8, 1, sh(shirt)); R(5, 11, 6, 1, hl(shirt));
    R(3, 11 + (step === 1 ? 1 : 0), 1, 5, shirt); R(12, 11 + (step === -1 ? 1 : 0), 1, 5, shirt);
    P(3, 16 + (step === 1 ? 1 : 0), skin); P(12, 16 + (step === -1 ? 1 : 0), skin);
    if (look.cape && dir === 'down') { R(4, 11, 1, 6, col(look.cape)); R(11, 11, 1, 6, col(look.cape)); }
    const sp = dir === 'down' && look.pic && SHIRT_PICS[look.pic];
    if (sp) { const light = (parseInt(col(shirt).slice(1, 3), 16) + parseInt(col(shirt).slice(3, 5), 16) + parseInt(col(shirt).slice(5, 7), 16)) > 380;
      const pc = sp[1] || (light ? '#1a1020' : '#f4e9d8'); sp[0].forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch === '#') P(6 + xx, 12 + yy, pc); })); }
  }
  // head
  R(4, 3, 8, 8, skin); R(4, 10, 8, 1, sh(skin)); R(7, 11, 2, 0, skin);
  if (dir === 'down') { P(5, 6, '#1a1020'); P(5, 7, '#1a1020'); P(10, 6, '#1a1020'); P(10, 7, '#1a1020'); P(5, 6, soul && soul.eyes ? col(soul.eyes) : '#1a1020'); P(10, 6, soul && soul.eyes ? col(soul.eyes) : '#1a1020');
    P(7, 9, sh(skin)); P(8, 9, sh(skin)); P(4, 8, shade(skin, -0.08)); P(11, 8, shade(skin, -0.08)); }
  if (dir === 'side') { P(5, 6, '#1a1020'); P(5, 7, '#1a1020'); if (soul && soul.eyes) P(5, 6, col(soul.eyes)); P(4, 8, sh(skin)); P(3, 7, skin); }
  // hair
  const style = look.style || 'short';
  if (style === 'buzz') { R(4, 2, 8, 2, shade(hairC, 0.1)); R(5, 1, 6, 1, hairC); if (dir === 'up') R(4, 3, 8, 5, shade(hairC, 0.1)); if (dir === 'side') R(8, 3, 4, 3, shade(hairC, 0.1)); }
  else if (style !== 'bald') {
    R(4, 2, 8, 2, hairC); R(3, 3, 1, 3, hairC); R(12, 3, 1, 3, hairC); R(5, 1, 6, 1, hairC);
    if (dir === 'up') R(3, 3, 10, 7, hairC);
    if (dir === 'side') R(7, 3, 6, 5, hairC);
    if (dir === 'down') { R(4, 4, 2, 1, hairC); R(10, 4, 2, 1, hairC); }
    if (style === 'spiky') { P(5, 0, hairC); P(8, 0, hairC); P(11, 1, hairC); P(3, 2, hairC); P(12, 2, hairC); }
    if (style === 'long') { R(3, 4, 1, 8, hairC); R(12, 4, 1, 8, hairC); if (dir !== 'down') R(4, 9, 8, 3, hairC); }
    if (style === 'bob') { R(3, 4, 1, 5, hairC); R(12, 4, 1, 5, hairC); }
    if (style === 'ponytail') { if (dir === 'down') R(12, 5, 2, 4, hairC); else R(dir === 'side' ? 12 : 7, 9, 2, 5, hairC); }
    if (style === 'curly') { for (const [x, y] of [[3, 2], [12, 2], [2, 4], [13, 4], [6, 0], [9, 0], [3, 7], [12, 7]]) P(x, y, hairC); }
    if (style === 'mohawk') { R(7, -1, 2, 3, hairC); }
    if (style === 'buns') { R(2, 1, 3, 3, hairC); R(11, 1, 3, 3, hairC); }
    if (style === 'afro') { R(2, -1, 12, 5, hairC); R(1, 1, 1, 6, hairC); R(14, 1, 1, 6, hairC); R(2, 4, 1, 4, hairC); R(13, 4, 1, 4, hairC); R(3, -2, 10, 1, hairC); if (dir === 'up') R(1, 3, 14, 7, hairC); }
    if (style === 'pigtails') { R(1, 4, 2, 3, hairC); R(13, 4, 2, 3, hairC); P(1, 7, hairC); P(14, 7, hairC); P(2, 4, shade(hairC, -0.3)); P(13, 4, shade(hairC, -0.3)); }
    if (style === 'braids') { for (let i = 0; i < 9; i++) { const bc = i % 2 ? shade(hairC, -0.25) : hairC; P(3, 4 + i, bc); P(12, 4 + i, bc); } P(3, 13, '#e43b44'); P(12, 13, '#e43b44'); }
    if (style === 'wavy') { R(3, 4, 1, 6, hairC); R(12, 4, 1, 6, hairC); P(2, 6, hairC); P(13, 6, hairC); P(2, 9, hairC); P(13, 9, hairC); P(3, 11, hairC); P(12, 11, hairC); if (dir !== 'down') R(4, 9, 8, 2, hairC); }
    if (style === 'topknot') { R(6, -2, 4, 3, hairC); P(7, -3, hairC); P(8, -3, hairC); R(6, 0, 4, 1, shade(hairC, -0.3)); }
    if (style === 'fringe' && dir === 'down') { R(4, 4, 8, 1, hairC); P(5, 5, hairC); P(8, 5, hairC); P(10, 5, hairC); }
    R(5, 2, 3, 1, hl(hairC));
  } else R(5, 3, 3, 1, hl(skin));
  if (look.hat) { const hc = col(look.hat); R(3, 1, 10, 3, hc); R(4, 0, 8, 1, hc); if (dir === 'down') R(3, 4, 10, 1, sh(hc)); if (dir === 'side') R(1, 3, 4, 1, sh(hc)); P(7, 0, hl(hc)); }
  if (look.glasses && dir !== 'up') { const gc = col(look.glasses); if (dir === 'down') { R(4, 6, 3, 2, gc); R(9, 6, 3, 2, gc); R(7, 6, 2, 1, gc); P(5, 6, '#ffffff'); P(10, 6, '#ffffff'); } else { R(3, 6, 3, 2, gc); P(4, 6, '#ffffff'); } }
  // soul parts on the head
  if (soul) {
    const c1 = col(soul.c1 || 'n'), c3 = col(soul.c3 || soul.c1 || 'W');
    if (soul.ears === 'cat' || soul.ears === 'pointy') { R(3, -1, 2, 3, c1); R(11, -1, 2, 3, c1); P(4, 0, c3); P(11, 0, c3); P(3, -2, c1); P(12, -2, c1); }
    if (soul.ears === 'long') { R(4, -4, 2, 6, c1); R(10, -4, 2, 6, c1); P(5, -3, c3); P(10, -3, c3); }
    if (soul.ears === 'round' || soul.ears === 'floppy') { R(2, 0, 3, 3, c1); R(11, 0, 3, 3, c1); P(3, 1, c3); P(12, 1, c3); }
    if (soul.ears === 'fin') { R(1, 4, 2, 4, c3); R(13, 4, 2, 4, c3); P(0, 3, c3); P(15, 3, c3); }
    const hc2 = col(soul.horn || 'W');
    if (soul.horns === 'small' || soul.horns === 'spikes') { P(4, 0, hc2); P(4, -1, hc2); P(11, 0, hc2); P(11, -1, hc2); }
    if (soul.horns === 'curl') { R(2, -1, 2, 2, hc2); P(1, 1, hc2); R(12, -1, 2, 2, hc2); P(14, 1, hc2); }
    if (soul.horns === 'antler') { P(4, 0, hc2); P(3, -1, hc2); P(2, -2, hc2); P(4, -2, hc2); P(11, 0, hc2); P(12, -1, hc2); P(13, -2, hc2); P(11, -2, hc2); }
    if (soul.horns === 'unicorn') { P(7, 0, hc2); P(7, -1, hc2); P(8, -2, hc2); P(8, -3, hc2); }
    if (soul.horns === 'crown' || soul.horns === 'halo-horns') { R(4, 0, 8, 1, '#ffcf40'); P(4, -1, '#ffcf40'); P(7, -1, '#ffcf40'); P(8, -1, '#ffcf40'); P(11, -1, '#ffcf40'); }
    if (soul.tail && dir === 'down') { /* tail hidden behind */ }
  }
  const c = pgCanvas(G); PERSON_CACHE.set(key, c); return c;
}
// draw a person standing at tile pixel (x, y) = top-left of the tile they stand on
function drawPerson(look, x, y, dir, frame, o = {}) {
  const d = dir === 'left' || dir === 'right' ? 'side' : dir;
  const c = personCanvas(look, d, frame);
  // shadow
  g.globalAlpha = 0.25; rect(x + 3, y + 13, 10, 3, '#000'); g.globalAlpha = 1;
  draw(c, x - 4, y - 12 + (o.bob || 0), { flip: dir === 'right', alpha: o.alpha });
}
// a head-and-shoulders portrait for talking (32 x 32), from the same look
const PORTRAIT_CACHE = new Map();
function portrait(look) {
  const key = JSON.stringify(look); if (PORTRAIT_CACHE.has(key)) return PORTRAIT_CACHE.get(key);
  const src = personCanvas(look, 'down', 0), c = newCanvas(32, 32), x = c.getContext('2d');
  x.imageSmoothingEnabled = false; x.drawImage(src, 4, 0, 16, 16, 0, 0, 32, 32);
  PORTRAIT_CACHE.set(key, c); return c;
}
// a random look for extra people (shoppers, students), fixed by a name
function randomLook(name) {
  const r = k => hash(name, k);
  const shirts = ['#e43b44', '#3b5dc9', '#38b764', '#f77622', '#b55088', '#41a6f6', '#ffcd75', '#5d275d', '#73eff7', '#a7f070', '#ef7d57', '#566c86'];
  const hairs = ['#1a1020', '#4a2a26', '#8a4b38', '#d9a066', '#f4e9d8', '#e43b44', '#f77622', '#5d275d', '#3b5dc9', '#8b9bb4'];
  const pants = ['#3b5dc9', '#29366f', '#333c57', '#5d275d', '#8a4b38', '#566c86', '#38b764'];
  return { skin: SKINS[Math.floor(r('s') * SKINS.length)], hair: hairs[Math.floor(r('h') * hairs.length)], style: HAIR_STYLES[Math.floor(r('st') * HAIR_STYLES.length)],
    shirt: shirts[Math.floor(r('sh') * shirts.length)], pants: pants[Math.floor(r('p') * pants.length)], glasses: r('g') < 0.15 ? '#1a1020' : null, hat: r('ha') < 0.12 ? shirts[Math.floor(r('hc') * shirts.length)] : null };
}
