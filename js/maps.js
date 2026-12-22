// Every place you can walk around. A map = rows of tile letters (see tiles.js) + buildings, doors (warps),
// secret spots and the theme that paints it. The neighbourhood is built in code, rooms are typed out, god worlds
// are grown from a seed (same every time).
const MAPS = {};

function blankMap(w, h, ch) { return Array.from({ length: h }, () => new Array(w).fill(ch)); }
function fillMap(m, x, y, w, h, ch) { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (m[yy] && m[yy][xx] !== undefined) m[yy][xx] = ch; }
function putMap(m, x, y, ch) { if (m[y] && m[y][x] !== undefined) m[y][x] = ch; }

// ---------- THE NEIGHBOURHOOD (Larkspur Lane) ----------
(function buildTown() {
  const W2 = 64, H2 = 40, m = blankMap(W2, H2, '.');   // 52..63 = Willow End (Isaac, 2026-12-22)
  // edges: hedges and trees
  fillMap(m, 0, 0, W2, 1, '#'); fillMap(m, 0, H2 - 1, W2, 1, '#'); fillMap(m, 0, 0, 1, H2, '#'); fillMap(m, W2 - 1, 0, 1, H2, '#');
  for (let x = 2; x < W2 - 2; x += 3) { putMap(m, x, 1, 'T'); }
  // main street (east-west) and Pebble Road (north-south)
  fillMap(m, 1, 10, W2 - 2, 1, '-'); fillMap(m, 1, 11, W2 - 2, 1, '='); fillMap(m, 1, 12, W2 - 2, 1, '_'); fillMap(m, 1, 13, W2 - 2, 1, '='); fillMap(m, 1, 14, W2 - 2, 1, '-');
  fillMap(m, 23, 14, 1, H2 - 15, '-'); fillMap(m, 24, 14, 2, H2 - 15, '='); fillMap(m, 26, 14, 1, H2 - 15, '-');
  // garden paths to the front doors
  for (const dx of [6, 14, 22, 30, 38, 57]) fillMap(m, dx, 8, 1, 2, ':');
  fillMap(m, 46, 7, 1, 3, ':');
  // front garden fences and flowers
  // the three house plots (you choose which one is yours): fences with a gap at the garden path
  for (const [x1, x2, dx] of [[2, 10, 6], [11, 18, 14], [19, 25, 22], [53, 61, 57]]) { for (let x = x1; x <= x2; x++) if (x !== dx) putMap(m, x, 9, 'F'); }
  fillMap(m, 3, 8, 2, 1, 'f'); fillMap(m, 8, 8, 2, 1, 'f'); fillMap(m, 12, 8, 2, 1, 'f'); fillMap(m, 16, 8, 2, 1, 'f'); fillMap(m, 20, 8, 1, 1, 'f'); fillMap(m, 24, 8, 1, 1, 'f'); fillMap(m, 54, 8, 2, 1, 'f'); fillMap(m, 59, 8, 2, 1, 'f');
  putMap(m, 5, 8, 'M'); putMap(m, 15, 8, 'M'); putMap(m, 23, 8, 'M'); putMap(m, 58, 8, 'M');
  // street lamps and benches
  for (const x of [4, 13, 18, 31, 40, 48, 55, 61]) putMap(m, x, 10, 'L');
  putMap(m, 27, 15, 'L'); putMap(m, 27, 25, 'L'); putMap(m, 22, 20, 'L'); putMap(m, 22, 32, 'L');
  // THE PARK (south-west): pond, trees, flowers, playground
  fillMap(m, 2, 16, 20, 22, '.');
  fillMap(m, 5, 24, 9, 6, '~'); fillMap(m, 4, 25, 11, 4, '~'); fillMap(m, 6, 23, 6, 1, '~'); fillMap(m, 7, 30, 5, 1, '~');
  fillMap(m, 3, 23, 1, 7, 's'); fillMap(m, 15, 24, 1, 6, 's');
  fillMap(m, 2, 18, 20, 1, ':'); fillMap(m, 17, 18, 1, 18, ':'); fillMap(m, 17, 35, 6, 1, ':'); fillMap(m, 18, 21, 5, 1, ':');
  for (const [x, y] of [[3, 16], [7, 16], [11, 16], [15, 16], [20, 16], [2, 21], [20, 23], [2, 32], [5, 35], [12, 33], [20, 28], [19, 36], [9, 36], [14, 21]]) putMap(m, x, y, 'T');
  for (const [x, y] of [[9, 20], [10, 20], [11, 21], [5, 21], [13, 31], [14, 32], [4, 31], [19, 31], [19, 32]]) putMap(m, x, y, ',');
  for (const [x, y] of [[6, 20], [7, 21], [12, 20], [16, 30], [3, 34], [10, 34], [11, 34]]) putMap(m, x, y, 'f');
  putMap(m, 9, 19, 'B'); putMap(m, 13, 19, 'B'); putMap(m, 16, 26, 'B'); putMap(m, 8, 32, 'Z'); putMap(m, 18, 25, 'P'); putMap(m, 20, 25, 'P');
  putMap(m, 4, 19, 'n');                                  // park notice board
  // the SECRET GARDEN (bottom-left corner): behind a hedge, the bush at (7, 35) is not really a bush
  fillMap(m, 1, 36, 15, 1, '#'); fillMap(m, 1, 37, 15, 2, '.'); putMap(m, 7, 36, 'y');
  for (const [x, y] of [[2, 37], [4, 38], [10, 37], [13, 38]]) putMap(m, x, y, 'f'); putMap(m, 6, 37, 'Q'); putMap(m, 12, 37, 'R');
  // THE SCHOOL grounds (south-east), fenced, with a playground and a court
  fillMap(m, 28, 16, 22, 22, '.'); fillMap(m, 28, 16, 22, 1, 'F'); fillMap(m, 28, 16, 1, 22, 'F'); putMap(m, 28, 19, '.'); putMap(m, 28, 20, '.');
  fillMap(m, 29, 19, 5, 2, ':'); fillMap(m, 33, 26, 14, 2, '-');
  fillMap(m, 30, 29, 18, 8, '-'); fillMap(m, 31, 30, 16, 6, 'O');                  // the court
  putMap(m, 30, 30, 'u'); putMap(m, 47, 30, 'u');
  for (const [x, y] of [[29, 37], [48, 37], [48, 26], [29, 26]]) putMap(m, x, y, 'T');
  putMap(m, 32, 27, 'B'); putMap(m, 44, 27, 'B'); putMap(m, 45, 22, 'n');
  // the OLD SHED (north-east, behind the trees)
  for (const [x, y] of [[44, 2], [45, 2], [49, 3], [43, 4], [50, 6]]) putMap(m, x, y, 'T');
  // a few more trees and flowers on the shop side
  for (const [x, y] of [[42, 6], [33, 8], [41, 8]]) putMap(m, x, y, 'T');
  // WILLOW END (east): a quiet corner with willows; at the far end the old hedge has a gap nobody talks about
  fillMap(m, 51, 15, 12, 24, '.');
  for (let y = 16; y < 39; y++) for (let x = 51; x < 63; x++) if (hash('willow', x, y) < 0.2) putMap(m, x, y, 'T');
  fillMap(m, 56, 14, 1, 17, ':'); fillMap(m, 56, 30, 7, 1, ':'); fillMap(m, 55, 16, 3, 1, '.'); putMap(m, 63, 30, 'y');
  for (let x = 51; x < 63; x++) for (const y of [29, 31]) if (m[y][x] === ':') {} 
  for (let y = 15; y < 32; y++) { putMap(m, 56, y, ':'); if (m[y][55] === 'T') putMap(m, 55, y, ','); if (m[y][57] === 'T') putMap(m, 57, y, ','); }
  for (let x = 56; x < 63; x++) { putMap(m, x, 30, ':'); for (const y of [29, 31]) if (m[y][x] === 'T') putMap(m, x, y, ','); }
  for (const [x, y] of [[52, 3], [62, 4], [51, 7], [62, 7]]) putMap(m, x, y, 'T');
  putMap(m, 55, 15, 'n'); for (const [x, y] of [[53, 20], [59, 26], [61, 33], [54, 36]]) putMap(m, x, y, 'f');
  for (const [x, y] of [[26, 8], [27, 8], [35, 8], [36, 8], [43, 8], [44, 8]]) putMap(m, x, y, 'f');
  putMap(m, 31, 9, 'n'); putMap(m, 39, 9, 'R');

  MAPS.town = {
    name: 'Larkspur Lane', theme: 'town', music: 'town', rows: m.map(r => r.join('')),
    buildings: [
      { x: 11, y: 3, w: 7, h: 5, door: 14, to: 'jules', roof: '#4a6ab0', wall: '#e8e8d8', bricks: false, chimney: true },
      { x: 27, y: 3, w: 8, h: 5, door: 30, to: 'cardshop', roof: '#5a3a8a', wall: '#f4e9d8', awning: '#8a3ab0', sign: 'SHUFFLE SHACK', signC: '#ffcf40' },
      { x: 35, y: 3, w: 7, h: 5, door: 38, to: 'cornershop', roof: '#3a7a3a', wall: '#e8dcc8', awning: '#e43b44', sign: "MO'S" },
      { x: 45, y: 4, w: 4, h: 3, door: 46, to: 'shed', roof: '#6a5a4a', wall: '#8a6a4a', wallRows: 1 },
      { x: 30, y: 17, w: 17, h: 8, door: 38, to: 'school', roof: '#8a4040', wall: '#d8b088', bricks: true, sign: 'OAKMERE SCHOOL', clock: true, wallRows: 3 },
    ],
    warps: [], spots: [
      { x: 7, y: 37, kind: 'card', id: 'garden', hidden: false, give: { pack: 'nature' }, text: 'A SECRET GARDEN! Someone hid a Nature pack under the roses.' },
      { x: 12, y: 37, kind: 'clue', id: 'gardenstone', hidden: true, flag: 'clue_garden', text: 'Words carved in the stone: "TEN DOORS. ONE KEY. THE KEY IS A HEART."' },
      { x: 21, y: 38, kind: 'coins', id: 'parkcorner', hidden: true, give: { coins: 40 } },
      { x: 10, y: 22, kind: 'coins', id: 'pondcoin', hidden: true, give: { coins: 25 }, text: 'Someone dropped coins near the pond.' },
      { x: 49, y: 38, kind: 'item', id: 'courtball', hidden: true, give: { item: 'potion' } },
      { x: 50, y: 2, kind: 'card', id: 'shedcorner', hidden: true, give: { pack: 'standard' }, text: 'A dusty pack behind the shed!' },
      { x: 19, y: 26, kind: 'card', id: 'dogspot', hidden: true, give: { card: 'U' }, text: 'Pudding\'s hiding place! A slightly chewed card.' },
      { x: 2, y: 13, kind: 'coins', id: 'drain', hidden: true, give: { coins: 30 }, text: 'Coins in the drain! Yuck. But coins!' },
    ],
    signs: [
      { x: 55, y: 15, text: 'WILLOW END. Please keep away from the old hedge at the end of the path. (Signed: everybody.)' },
      { x: 4, y: 19, text: 'LARKSPUR PARK. Please do not feed the ducks your cards.' },
      { x: 31, y: 9, text: 'SHUFFLE SHACK: SOULSTER packs, trades and the famous Friday tournaments!' },
      { x: 45, y: 22, text: 'OAKMERE SCHOOL NOTICE: SOULSTER cards are NOT allowed in class. (Everyone ignores this.)' },
    ],
    start: [6, 9],
  };
})();

// ---------- ROOMS ----------
function room(name, rows, opts) { return Object.assign({ name, theme: 'inside', music: opts.music || 'home', rows, buildings: [], warps: [], spots: [], signs: [] }, opts); }
MAPS.home = room('Home', [
  'XXXXXXXXXXXXXX',
  'XwwwwxwGwwwwwX',
  'XbooooooovoCKX',
  'XeooooooooooKX',
  'XhdoorrrroootX',
  'XoooorrrrooopX',
  'XpoooooooooooX',
  'XXXXXXDXXXXXXX',
], { music: 'home', exit: { x: 6, y: 7, to: 'town', tx: 6, ty: 8 },
  spots: [{ x: 2, y: 4, kind: 'card', id: 'desk', hidden: true, give: { coins: 20 }, text: 'Your pocket money jar! +20 Soul Coins.' }] });
MAPS.jules = room("Your friend's house", [
  'XXXXXXXXXXXX',
  'XwwwwwwwwwwX',
  'XSSoovoooCKX',
  'XoooooooooKX',
  'XtoorrrroopX',
  'XooorrrroobX',
  'XXXXXDXXXXXX',
], { music: 'home', exit: { x: 5, y: 6, to: 'town', tx: 14, ty: 8 } });
MAPS.cardshop = room('Shuffle Shack', [
  'XXXXXXXXXXXXXXXX',
  'XwwwwwwwwwwwwwwX',
  'XSSSggggggggSSSX',
  'XoooooooooooooOX',
  'XgooOOOOOOOOoogX',
  'XgooOkkkkkkOoogX',
  'XoooOOOOOOOOoooX',
  'XpttoooooooootpX',
  'XXXXXXXDXXXXXXXX',
], { music: 'shop', exit: { x: 7, y: 8, to: 'town', tx: 30, ty: 8 } });
MAPS.cornershop = room("Mo's Corner Shop", [
  'XXXXXXXXXXXXXX',
  'XwwwwwwwwwwwwX',
  'XSSSSooSSSSKKX',
  'XoooooooooooOX',
  'XSSooOOOOooSSX',
  'XooookkkkooooX',
  'XpoooOOOOooopX',
  'XXXXXXDXXXXXXX',
], { music: 'shop', exit: { x: 6, y: 7, to: 'town', tx: 38, ty: 8 } });
MAPS.shed = room('The Old Shed', [
  'XXXXXXXXXX',
  'XwwwwwwwwX',
  'XCooSooRRX',
  'XoooooooOX',
  'XpooooooCX',
  'XXXXDXXXXX',
], { music: 'mystery', exit: { x: 4, y: 5, to: 'town', tx: 46, ty: 7 },
  spots: [{ x: 8, y: 3, kind: 'clue', id: 'shedbox', hidden: false, flag: 'clue_shed', text: 'An old box of cards. A note inside: "They are not just cards. Do not let him have all of them. -G."' }] });
MAPS.school = room('Oakmere School', [
  'XXXXXXXXXXXXXXXXXXXXXXXXXXXX',
  'XwwwwxwwwwwwwXwwwwwwwwwwwwwX',
  'XooooooooooooXOOOOOOOOOOOOOX',
  'XohdohdohdoooXOOOOOOOOOOOOOX',
  'XoooooooooooooOOOOrrrrOOOOOX',
  'XohdohdohdoooXOOOOrrrrOOOOOX',
  'XoooooooooooOXOOOOOOOOOOOOOX',
  'XXXXXXoXXXXXXXOOOOOOOOOOOOOX',
  'XllllloolllllXOOOOOOOOOOOOOX',
  'XOOOOOOOOOOOOOOOOOOOOOOOOOOX',
  'XOOOOOOOOOOOOOOOOOOOOOOOOOpX',
  'XllllOOOOOOOOOOOOOOOOOOOOOOX',
  'XpOOOOOOOOOOOOOOOOOOOOOOOOOX',
  'XXXXXXXXXXXXXDXXXXXXXXXXXXXX',
], { music: 'school', exit: { x: 13, y: 13, to: 'town', tx: 38, ty: 25 },
  spots: [{ x: 1, y: 2, kind: 'coins', id: 'classroom', hidden: true, give: { coins: 35 }, text: 'Coins behind the radiator!' },
    { x: 26, y: 2, kind: 'card', id: 'gym', hidden: true, give: { pack: 'cute' }, text: 'A forgotten Cute pack under the gym mats!' }] });

// ---------- THE TEN GOD WORLDS (grown from a seed: same every time) ----------
function buildWorld(catId) {
  const W2 = 40, H2 = 30, m = blankMap(W2, H2, '.'), r = (k, i = 0) => hash('world', catId, k, i);
  fillMap(m, 0, 0, W2, 1, '#'); fillMap(m, 0, H2 - 1, W2, 1, '#'); fillMap(m, 0, 0, 1, H2, '#'); fillMap(m, W2 - 1, 0, 1, H2, '#');
  // pools / rivers of the world's liquid
  for (let k = 0; k < 6; k++) {
    const cx = 3 + r('px', k) * 34, cy = 4 + r('py', k) * 22, rx = 2 + r('pr', k) * 4, ry = 1.5 + r('pq', k) * 2.5;
    for (let y = 1; y < H2 - 1; y++) for (let x = 1; x < W2 - 1; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1) m[y][x] = '~';
  }
  // cliffs
  for (let k = 0; k < 4; k++) { const x = 2 + Math.floor(r('cx', k) * 34), y = 3 + Math.floor(r('cy', k) * 22); fillMap(m, x, y, 2 + Math.floor(r('cw', k) * 4), 1 + Math.floor(r('ch', k) * 2), '#'); }
  // decoration
  for (let y = 1; y < H2 - 1; y++) for (let x = 1; x < W2 - 1; x++) {
    if (m[y][x] !== '.') continue; const v = r('d' + x, y);
    if (v < 0.07) m[y][x] = 'T'; else if (v < 0.11) m[y][x] = 'b'; else if (v < 0.17) m[y][x] = ','; else if (v < 0.2) m[y][x] = 'f';
  }
  // the main path: from the portal (bottom) up to the god's altar (top), with a plaza
  const px = 20;
  for (let y = 3; y < H2 - 1; y++) { const wob = Math.round(Math.sin(y * 0.45 + r('wob') * 6) * 3); fillMap(m, px + wob - 1, y, 3, 1, ':'); }
  fillMap(m, px - 4, 2, 9, 5, ':'); fillMap(m, px - 3, H2 - 5, 7, 4, ':');
  putMap(m, px, 3, 'A');                     // altar
  for (const [x, y] of [[px - 4, 2], [px + 4, 2], [px - 4, 6], [px + 4, 6]]) putMap(m, x, y, 'T');
  // side paths to two shrines (secrets)
  fillMap(m, 5, 15, px - 2, 1, ':'); fillMap(m, px - 3, 12, 37 - px, 1, ':');   // both reach the main path
  putMap(m, 4, 15, 'Q'); putMap(m, 34, 12, 'Q');
  const cat = CAT[catId];
  MAPS['world-' + catId] = {
    name: cat.world.name, theme: catId, music: 'world-' + catId, rows: m.map(row => row.join('')), buildings: [], warps: [], signs: [],
    exit: { x: px, y: H2 - 2, to: 'town', tx: 46, ty: 7, portal: true }, start: [px, H2 - 3], altar: [px, 3], world: catId,
    spots: [
      { x: 4, y: 15, kind: 'coins', id: catId + '-shrineA', hidden: false, give: { coins: 120 }, text: 'An offering at the shrine of ' + cat.god.name + ': 120 Soul Coins!' },
      { x: 34, y: 12, kind: 'card', id: catId + '-shrineB', hidden: false, give: { pack: catId }, text: 'A ' + cat.name + ' pack, glowing on the shrine!' },
      { x: 2 + Math.floor(r('hx') * 6), y: 2 + Math.floor(r('hy') * 4), kind: 'clue', id: catId + '-secret', hidden: true, flag: 'lore_' + catId, text: '' },
    ],
  };
}
for (const c of ALL_CATS) buildWorld(c.id);   // the 10 god worlds + the secret 11th

// ---------- WHISPERWOOD: the secret forest behind the old hedge at Willow End (Isaac, 2026-12-22) ----------
(function buildForest() {
  const W2 = 40, H2 = 28, m = blankMap(W2, H2, '.'), r = (k, i = 0) => hash('whisper', k, i);
  fillMap(m, 0, 0, W2, 1, '#'); fillMap(m, 0, H2 - 1, W2, 1, '#'); fillMap(m, 0, 0, 1, H2, '#'); fillMap(m, W2 - 1, 0, 1, H2, '#');
  for (let y = 1; y < H2 - 1; y++) for (let x = 1; x < W2 - 1; x++) { const v = r('t' + x, y); m[y][x] = v < 0.34 ? 'T' : v < 0.42 ? ',' : v < 0.45 ? 'f' : '.'; }
  // the winding path from the hedge (bottom) to the dealer's clearing (middle)
  for (let y = 9; y < H2 - 1; y++) { const wob = Math.round(Math.sin(y * 0.5) * 3); fillMap(m, 19 + wob, y, 3, 1, ':'); }
  fillMap(m, 13, 6, 15, 7, '.'); fillMap(m, 15, 7, 11, 5, ':');           // the clearing
  for (const [x, y] of [[13, 6], [27, 6], [13, 12], [27, 12]]) putMap(m, x, y, 'T');
  putMap(m, 16, 7, 'L'); putMap(m, 24, 7, 'L');                           // two lanterns
  fillMap(m, 4, 15, 8, 5, '~'); fillMap(m, 5, 14, 6, 1, '~'); fillMap(m, 3, 16, 1, 3, '~');   // the black pond
  fillMap(m, 12, 17, 8, 1, ':'); fillMap(m, 3, 14, 1, 1, '.'); fillMap(m, 12, 13, 1, 5, '.');
  fillMap(m, 28, 9, 9, 1, ':'); fillMap(m, 33, 3, 1, 7, ':'); fillMap(m, 31, 2, 5, 3, '.');   // to the old stump (north-east)
  for (const [x, y] of [[31, 2], [35, 2], [32, 4], [34, 4]]) putMap(m, x, y, 'f');           // a ring of mushrooms
  fillMap(m, 2, 22, 10, 1, ':'); fillMap(m, 2, 20, 1, 3, '.'); fillMap(m, 12, 22, 7, 1, ':');  // to the hollow tree (south-west)
  putMap(m, 20, 5, 'n');
  MAPS.forest = { name: 'Whisperwood', theme: 'forest', music: 'forest', rows: m.map(row => row.join('')), buildings: [], warps: [], secret: true,
    exit: { x: 20, y: H2 - 1, to: 'town', tx: 62, ty: 30 }, start: [20, H2 - 2],
    signs: [{ x: 20, y: 5, text: 'A board nailed to a tree: "??? CARDS. NO REFUNDS. NO QUESTIONS. ESPECIALLY NO QUESTIONS."' }],
    spots: [
      { x: 2, y: 20, kind: 'coins', id: 'hollowtree', hidden: true, give: { coins: 90 }, text: 'Inside a hollow tree: a jar of Soul Coins! Somebody was saving up.' },
      { x: 33, y: 2, kind: 'card', id: 'mushring', hidden: false, give: { glitch: 'C' }, text: 'In the middle of the mushroom ring, a card is floating. It flickers.' },
      { x: 12, y: 14, kind: 'clue', id: 'pondstone', hidden: true, flag: 'clue_forest', text: 'Scratched on a stone by the pond: "THE ELEVENTH DOOR IS NOT A DOOR. IT IS A CARD."' },
      { x: 36, y: 9, kind: 'item', id: 'forestpotion', hidden: true, give: { item: 'bigpotion' } },
    ] };
  MAPS.town.warps.push({ x: 63, y: 30, to: 'forest' });   // the gap in the old hedge
})();

// ---------- YOUR HOUSE: you choose its type, colours and where in town it stands (Isaac, 2026-12-22) ----------
const HOUSE_TYPES = [['cottage', 'Cottage'], ['brick', 'Brick house'], ['modern', 'Modern house'], ['cabin', 'Wooden cabin']];
const HOME_SCHEMES = [['#c0503a', '#f0e0c8', 'Red/cream'], ['#4a6ab0', '#f4f4ec', 'Blue/white'], ['#3a7a3a', '#c8c0b0', 'Green/stone'], ['#8a3ab0', '#ffd0e4', 'Purple/pink'],
  ['#333c57', '#8b9bb4', 'Black/grey'], ['#f77622', '#e8d4a0', 'Orange/sand'], ['#1a8a8a', '#e8fff8', 'Teal/white'], ['#6a4226', '#d9a066', 'Brown/wood']];
const HOME_PLOTS = [{ x: 3, door: 6, name: 'Next to friend' }, { x: 19, door: 22, name: 'Middle of street' }, { x: 54, door: 57, name: 'Willow End' }];
// the neighbours who live in the two plots you did not choose
const NEIGHBOURS = [{ id: 'okafor', kind: 'cottage', roof: '#feae34', wall: '#fff6e0', locked: 'Knock knock... Mrs. Okafor is baking. The whole street smells of cake.' },
  { id: 'lindqvist', kind: 'cabin', roof: '#5a3a2a', wall: '#a8784a', locked: 'A sign on the door: GO AWAY. (Underneath, in tiny letters: unless you have cards.)' }];
function homeChoice() { return Object.assign({ type: 0, scheme: 0, plot: 0 }, SV.home || {}); }
function neighbourPlot(id) { const h = homeChoice(), others = [0, 1, 2].filter(i => i !== h.plot); return HOME_PLOTS[others[NEIGHBOURS.findIndex(n => n.id === id)]]; }
function applyHome() {
  const h = homeChoice(), T = MAPS.town, [roof, wall] = HOME_SCHEMES[h.scheme] || HOME_SCHEMES[0], kind = (HOUSE_TYPES[h.type] || HOUSE_TYPES[0])[0];
  T.buildings = T.buildings.filter(b => !b.plot);
  const others = [0, 1, 2].filter(i => i !== h.plot);
  HOME_PLOTS.forEach((pl, i) => {
    const b = { x: pl.x, y: 3, w: 7, h: 5, door: pl.door, plot: true };
    if (i === h.plot) Object.assign(b, { to: 'home', roof, wall, kind, chimney: kind === 'cottage' || kind === 'cabin', bricks: kind === 'brick' });
    else { const n = NEIGHBOURS[others.indexOf(i)]; Object.assign(b, { to: 'house-' + n.id, roof: n.roof, wall: n.wall, kind: n.kind, chimney: true, locked: n.locked }); }
    T.buildings.unshift(b);
  });
  T.warps = T.warps.filter(w => !w.door).concat(T.buildings.map(b => ({ x: b.door, y: b.y + b.h - 1, to: b.to, door: true, locked: b.locked })));
  const pl = HOME_PLOTS[h.plot], ex = MAPS.home.warps.find(w => w.to === 'town'); MAPS.home.exit.tx = pl.door; if (ex) ex.tx = pl.door;
  T.start = [pl.door, 9];
}
// make sure every map row has the same width (pad with the map's border)
for (const id in MAPS) { const mp = MAPS[id], w = Math.max(...mp.rows.map(r => r.length)); mp.rows = mp.rows.map(r => r.padEnd(w, mp.theme === 'inside' ? 'X' : '#')); mp.w = w; mp.h = mp.rows.length; mp.id = id; }
// doors of buildings become warps
for (const id in MAPS) {
  const mp = MAPS[id];
  for (const b of mp.buildings) mp.warps.push({ x: b.door, y: b.y + b.h - 1, to: b.to, door: true });
  if (mp.exit) mp.warps.push({ x: mp.exit.x, y: mp.exit.y, to: mp.exit.to, tx: mp.exit.tx, ty: mp.exit.ty, portal: mp.exit.portal });
}
applyHome();
function mapTile(mp, x, y) { if (x < 0 || y < 0 || x >= mp.w || y >= mp.h) return 'X'; return mp.rows[y][x]; }
// where you arrive when you walk into a map through a door
function arrivalOf(to, from) {
  const mp = MAPS[to];
  if (to === 'town') { const b = MAPS.town.buildings.find(b => b.to === from); if (b) return [b.door, b.y + b.h]; return MAPS.town.start; }
  if (mp.exit) return [mp.exit.x, mp.exit.y - 1];
  return mp.start || [1, 1];
}
