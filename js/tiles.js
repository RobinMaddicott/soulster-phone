// Tiles (16 x 16) and world objects, all painted in code. A THEME gives the colours and shapes of a place:
// the neighbourhood, inside buildings, and the ten god worlds each look completely different.
const TS = 16;
const THEMES = {
  forest: { ground: '#1f3a24', ground2: '#1a3220', path: '#5a4a32', liquid: '#14283a', liquid2: '#5ab0c0', wall: '#0e1e12', wallTop: '#24442a', trunk: '#3a2416', leaf: '#1d4a26', leaf2: '#143a1c',
    deco: '#c8f060', sand: '#3a3424', tree: 'giant', tint: 'rgba(10,20,40,0.32)', parts: 'fireflies', sky: '#050c08' },
  glitch: { ground: '#101014', ground2: '#16161c', path: '#2a2a36', liquid: '#000000', liquid2: '#7dff9a', wall: '#050505', wallTop: '#ff2a55', trunk: '#2ce8f5', leaf: '#7dff9a', leaf2: '#ff2a55',
    deco: '#7dff9a', sand: '#202028', tree: 'crystal', tint: 'rgba(0,40,10,0.18)', parts: 'runes', sky: '#000000' },
  town: { ground: '#5a9e3a', ground2: '#4c8c34', path: '#c7a070', liquid: '#3d8fd6', liquid2: '#8fd3ff', wall: '#2f6b2a', wallTop: '#4c9a3c',
    trunk: '#6b4226', leaf: '#3f8f3a', leaf2: '#2d6e2c', deco: '#e8e05a', sand: '#e0cc8f', tree: 'round', light: null },
  inside: { ground: '#b07a4a', ground2: '#9c6a3e', path: '#c8b8a0', liquid: '#3d8fd6', liquid2: '#8fd3ff', wall: '#e8d8c0', wallTop: '#6b5040', trunk: '#6b4226', leaf: '#3f8f3a', leaf2: '#2d6e2c', deco: '#e43b44', sand: '#d0c0a0', tree: 'round' },
  water: { ground: '#1f6f8b', ground2: '#2a85a0', path: '#e8dcb0', liquid: '#0b2e5c', liquid2: '#3aa0ff', wall: '#e0607a', wallTop: '#ff9ab0', trunk: '#f6757a', leaf: '#2ce8f5', leaf2: '#0099db',
    deco: '#ffb8d0', sand: '#d8c890', tree: 'coral', tint: 'rgba(40,120,220,0.16)', parts: 'bubbles', sky: '#06243f' },
  fire: { ground: '#4a2420', ground2: '#5e2a1c', path: '#8a5a3a', liquid: '#ff5a10', liquid2: '#ffd040', wall: '#2a1414', wallTop: '#5a2a20', trunk: '#1a0e0e', leaf: '#ff7a20', leaf2: '#c43010',
    deco: '#ffcf40', sand: '#6a3a28', tree: 'spire', tint: 'rgba(255,80,20,0.12)', parts: 'embers', sky: '#1a0606' },
  nature: { ground: '#3e8a2c', ground2: '#2f7424', path: '#9a7a4a', liquid: '#2a8aa0', liquid2: '#a0f0e0', wall: '#1d4a1a', wallTop: '#3a7a2a', trunk: '#5a3a1e', leaf: '#2e9a3a', leaf2: '#1d6a28',
    deco: '#f6e060', sand: '#8a7040', tree: 'giant', tint: 'rgba(80,200,60,0.08)', parts: 'fireflies', sky: '#0e2a10' },
  cursed: { ground: '#2a1a30', ground2: '#34203c', path: '#4a3a50', liquid: '#5a0a2a', liquid2: '#ff2a55', wall: '#120a18', wallTop: '#3a2448', trunk: '#1a1020', leaf: '#4a2a5a', leaf2: '#2a1638',
    deco: '#ff2a55', sand: '#3a2a3a', tree: 'dead', tint: 'rgba(80,0,60,0.22)', parts: 'eyes', sky: '#0a050e' },
  magic: { ground: '#4a3a8a', ground2: '#56449c', path: '#d8c8ff', liquid: '#1a0a3a', liquid2: '#ff8ae8', wall: '#2a1a5a', wallTop: '#6a4ab0', trunk: '#3a2a6a', leaf: '#c080ff', leaf2: '#8050d0',
    deco: '#7af8ff', sand: '#8070c0', tree: 'tower', tint: 'rgba(160,80,255,0.12)', parts: 'runes', sky: '#140a30' },
  universal: { ground: '#1a1e40', ground2: '#22285a', path: '#8a94c8', liquid: '#05060f', liquid2: '#c0e4ff', wall: '#0a0c20', wallTop: '#3a4280', trunk: '#c0c8e8', leaf: '#9e6ae8', leaf2: '#5a3aa0',
    deco: '#fee761', sand: '#2a3060', tree: 'crystal', tint: 'rgba(30,20,90,0.2)', parts: 'stars', sky: '#02030a' },
  cute: { ground: '#ffc8dc', ground2: '#ffb0cc', path: '#fff2a0', liquid: '#c0e8ff', liquid2: '#ffffff', wall: '#ff8ab8', wallTop: '#ffd0e4', trunk: '#c08060', leaf: '#ff9ad0', leaf2: '#b0e0ff',
    deco: '#fee761', sand: '#fff0d0', tree: 'candy', tint: 'rgba(255,160,200,0.08)', parts: 'hearts', sky: '#ffd8ec' },
  heavenly: { ground: '#f4f0e0', ground2: '#e8e0c8', path: '#ffd870', liquid: '#bfe8ff', liquid2: '#ffffff', wall: '#d8c070', wallTop: '#fff0b0', trunk: '#e8d090', leaf: '#ffffff', leaf2: '#d8e8ff',
    deco: '#ffcf40', sand: '#fff6d8', tree: 'pillar', tint: 'rgba(255,230,140,0.12)', parts: 'feathers', sky: '#cfe8ff' },
  demonic: { ground: '#2a0a10', ground2: '#3a0e16', path: '#5a1a20', liquid: '#ff2030', liquid2: '#ffa020', wall: '#0e0406', wallTop: '#3a1018', trunk: '#120408', leaf: '#6b0f1a', leaf2: '#3a0810',
    deco: '#ff4040', sand: '#4a1018', tree: 'spike', tint: 'rgba(160,0,20,0.18)', parts: 'ash', sky: '#0a0204' },
  spirits: { ground: '#3a4a6a', ground2: '#44567a', path: '#a8b8d8', liquid: '#1a2238', liquid2: '#c8d8ff', wall: '#20283e', wallTop: '#5a6a90', trunk: '#8a94b0', leaf: '#c8d8ff', leaf2: '#8a9ad0',
    deco: '#e8dcff', sand: '#5a6a8a', tree: 'willow', tint: 'rgba(120,140,220,0.16)', parts: 'wisps', sky: '#0e1424' },
};
// which tiles you cannot walk on
const SOLID = new Set(['#', 'G', '~', 'T', 'b', 'e', 'F', 'B', 'L', 'R', 'M', 'X', 'w', 'k', 'S', 'd', 'K', 'C', 'p', 'v', 't', 'g', 'x', 'l', 'P', 'Z', 'Q', 'A', 'n', 'u']);

const TILE_CACHE = new Map();
function tileCanvas(themeId, ch, v = 0) {
  const key = themeId + ch + v; if (TILE_CACHE.has(key)) return TILE_CACHE.get(key);
  const T = THEMES[themeId], c = newCanvas(TS, TS);
  withCtx(c.getContext('2d'), () => paintTile(T, ch, v, themeId));
  TILE_CACHE.set(key, c); return c;
}
function speckle(base, n, colour, seed, size = 1) { for (let i = 0; i < n; i++) rect(Math.floor(hash(seed, i) * TS), Math.floor(hash(seed, 'y', i) * TS), size, size, colour); }
function paintTile(T, ch, v, themeId) {
  const seed = themeId + ch + v;
  const ground = () => { rect(0, 0, TS, TS, T.ground); speckle(T.ground, 6, shade(T.ground, -0.12), seed); speckle(T.ground, 4, shade(T.ground, 0.12), seed + 'b');
    if (themeId === 'town' || themeId === 'nature') for (let i = 0; i < 3; i++) { const x = Math.floor(hash(seed, 'g', i) * 14), y = Math.floor(hash(seed, 'gy', i) * 13) + 2; rect(x, y, 1, 2, shade(T.ground, -0.2)); rect(x + 1, y - 1, 1, 2, shade(T.ground, 0.15)); } };
  switch (ch) {
    case '.': case 'T': case 'b': case 'L': case 'B': case 'R': case 'M': case 'F': case 'P': case 'Z': case 'Q': case 'A': case 'n': case 'u': ground(); break;
    case ',': ground(); for (let i = 0; i < 5; i++) { const x = 1 + Math.floor(hash(seed, 'f', i) * 13), y = 2 + Math.floor(hash(seed, 'fy', i) * 12);
      rect(x, y, 1, 3, shade(T.ground, -0.25)); rect(x - 1, y - 1, 3, 1, i % 2 ? T.ground2 : shade(T.ground, 0.25)); } rect(0, 0, TS, TS, 'rgba(0,0,0,0)'); break;
    case 'f': ground(); for (let i = 0; i < 4; i++) { const x = 2 + Math.floor(hash(seed, 'q', i) * 11), y = 2 + Math.floor(hash(seed, 'qy', i) * 11), fc = ['#ffffff', T.deco, '#ff7aa0', '#b0d0ff'][i % 4];
      rect(x, y + 2, 1, 2, shade(T.ground, -0.3)); rect(x - 1, y, 3, 1, fc); rect(x, y - 1, 1, 3, fc); rect(x, y, 1, 1, '#ffe060'); } break;
    case ':': rect(0, 0, TS, TS, T.path); speckle(T.path, 8, shade(T.path, -0.15), seed, 2); speckle(T.path, 5, shade(T.path, 0.15), seed + 'p'); break;
    case 's': rect(0, 0, TS, TS, T.sand); speckle(T.sand, 10, shade(T.sand, -0.1), seed); speckle(T.sand, 4, shade(T.sand, 0.2), seed + 's'); break;
    case '=': case '_': rect(0, 0, TS, TS, '#4a4a58'); speckle('#4a4a58', 10, '#545464', seed); speckle('#4a4a58', 6, '#3e3e4a', seed + 'r');
      if (ch === '_') { rect(1, 7, 6, 2, '#e8e0b0'); rect(9, 7, 6, 2, '#e8e0b0'); } break;
    case '-': rect(0, 0, TS, TS, '#b8b4ac'); rect(0, 0, TS, 1, '#d0ccc4'); rect(0, 0, 1, TS, '#d0ccc4'); rect(0, 15, TS, 1, '#9a968e'); rect(15, 0, 1, TS, '#9a968e');
      speckle('#b8b4ac', 3, '#a8a49c', seed); break;
    case '~': rect(0, 0, TS, TS, T.liquid); for (let i = 0; i < 3; i++) rect(Math.floor(hash(seed, 'w', i) * 10), 3 + i * 5, 5, 1, shade(T.liquid, 0.18)); break;
    case '#': rect(0, 0, TS, TS, T.wall); rect(0, 0, TS, 4, T.wallTop); rect(0, 4, TS, 1, shade(T.wall, 0.15)); speckle(T.wall, 6, shade(T.wall, -0.2), seed, 2);
      if (themeId === 'town') { rect(0, 0, TS, TS, '#2f6b2a'); for (let i = 0; i < 6; i++) { const x = hash(seed, 'h', i) * 14, y = hash(seed, 'hy', i) * 14; rect(x, y, 3, 2, i % 2 ? '#3d8a36' : '#245a22'); } rect(0, 0, TS, 2, '#4c9a3c'); } break;
    // ---- inside ----
    case 'o': rect(0, 0, TS, TS, '#b07a4a'); for (let y = 0; y < TS; y += 4) { rect(0, y, TS, 1, '#8f5f38'); rect((v * 5 + y * 3) % 16, y + 1, 1, 3, '#8f5f38'); } speckle('#b07a4a', 4, '#c08a5a', seed); break;
    case 'O': rect(0, 0, TS, TS, '#d8d4c8'); rect(0, 0, 8, 8, '#c8c4b8'); rect(8, 8, 8, 8, '#c8c4b8'); rect(0, 15, TS, 1, '#b0aca0'); rect(15, 0, 1, TS, '#b0aca0'); break;
    case 'r': rect(0, 0, TS, TS, '#a23040'); rect(1, 1, 14, 14, '#c23a4a'); rect(3, 3, 10, 10, '#a23040'); rect(5, 5, 6, 6, '#e8c050'); break;
    case 'D': rect(0, 0, TS, TS, '#b07a4a'); rect(2, 4, 12, 9, '#6a4a3a'); rect(3, 5, 10, 7, '#8a6a4a'); for (let x = 4; x < 12; x += 2) rect(x, 6, 1, 5, '#6a4a3a'); break;
    case 'X': rect(0, 0, TS, TS, '#4a3038');   // the brick walls around a room
      for (let r = 0; r < 4; r++) for (let i = -1; i < 2; i++) { const x = i * 8 + (r % 2 ? 4 : 0); rect(x, r * 4, 7, 3, (r + i) % 3 ? '#7a4a48' : '#6c403f'); rect(x, r * 4, 7, 1, '#8e5a54'); if (x + 16 < 20 && x < 0) { rect(x + 16, r * 4, 7, 3, (r + i) % 3 ? '#7a4a48' : '#6c403f'); rect(x + 16, r * 4, 7, 1, '#8e5a54'); } } break;
    case 'w': rect(0, 0, TS, TS, T.wall); for (let x = 2; x < TS; x += 6) rect(x, 0, 2, 12, shade(T.wall, -0.06)); rect(0, 12, TS, 4, T.wallTop); rect(0, 12, TS, 1, shade(T.wallTop, 0.2)); break;
    case 'G': rect(0, 0, TS, TS, T.wall); rect(0, 12, TS, 4, T.wallTop); rect(4, 0, 8, 12, '#c8a040'); rect(5, 1, 6, 10, '#bfe8ff'); rect(6, 2, 2, 3, '#ffffff'); rect(9, 6, 1, 3, '#e8f8ff'); break;   // the mirror
    case 'x': rect(0, 0, TS, TS, T.wall); rect(0, 12, TS, 4, T.wallTop); rect(1, 1, 14, 10, '#6a4a2a'); rect(2, 2, 12, 8, '#2a4a3a'); rect(3, 4, 5, 1, '#e8e8e8'); rect(4, 6, 7, 1, '#c8c8c8'); break;
    case 'l': rect(0, 0, TS, TS, '#d8d4c8'); rect(1, 0, 14, 15, '#5a7ab0'); rect(1, 0, 14, 1, '#7a9ad0'); rect(7, 0, 1, 15, '#3a5a90'); rect(4, 6, 2, 1, '#c0c0c0'); rect(10, 6, 2, 1, '#c0c0c0'); for (let y = 2; y < 5; y++) rect(3, y, 3, 1, '#4a6aa0'); break;
    default: rect(0, 0, TS, TS, T.ground);
  }
  // furniture on a floor
  const floor = () => { rect(0, 0, TS, TS, '#b07a4a'); for (let y = 0; y < TS; y += 4) rect(0, y, TS, 1, '#8f5f38'); };
  if ('kSdKCpvtgbh'.includes(ch) && themeId === 'inside') {
    floor();
    if (ch === 'k') { rect(0, 2, TS, 14, '#8a5a3a'); rect(0, 2, TS, 3, '#c09060'); rect(0, 15, TS, 1, '#5a3a20'); }
    if (ch === 'S') { rect(1, 0, 14, 16, '#6a4226'); for (let y = 2; y < 15; y += 5) { rect(2, y, 12, 4, '#2a1a10'); for (let x = 2; x < 14; x += 2) rect(x, y + 1, 1, 3, ['#e43b44', '#3b5dc9', '#38b764', '#ffcd75', '#b55088'][(x + y + v) % 5]); } }
    if (ch === 'd') { rect(1, 4, 14, 8, '#c09060'); rect(1, 4, 14, 2, '#d8a870'); rect(2, 12, 2, 4, '#6a4226'); rect(12, 12, 2, 4, '#6a4226'); rect(4, 5, 5, 3, '#f4f0e0'); }
    if (ch === 'K') { rect(0, 1, TS, 15, '#d8d8d8'); rect(0, 1, TS, 3, '#f0f0f0'); rect(3, 6, 10, 6, '#a0a0a8'); rect(4, 7, 3, 2, '#303038'); rect(9, 7, 3, 2, '#303038'); }
    if (ch === 'C') { rect(1, 0, 14, 16, '#a0703a'); rect(2, 1, 5, 14, '#b8804a'); rect(9, 1, 5, 14, '#b8804a'); rect(7, 7, 1, 2, '#ffd040'); rect(8, 7, 1, 2, '#ffd040'); }
    if (ch === 'p') { rect(5, 10, 6, 6, '#c06030'); rect(5, 10, 6, 1, '#e08050'); rect(3, 2, 10, 9, '#3f8f3a'); rect(5, 0, 6, 4, '#4caf44'); rect(4, 4, 2, 2, '#2d6e2c'); }
    if (ch === 'v') { rect(1, 3, 14, 10, '#202028'); rect(2, 4, 12, 7, '#3a8ad0'); rect(3, 5, 4, 2, '#8ad0ff'); rect(6, 13, 4, 3, '#303038'); }
    if (ch === 't') { rect(1, 4, 14, 8, '#a87040'); rect(1, 4, 14, 2, '#c89060'); rect(2, 12, 2, 4, '#6a4226'); rect(12, 12, 2, 4, '#6a4226'); rect(6, 6, 4, 3, '#f4e9d8'); }
    if (ch === 'g') { rect(0, 3, TS, 13, '#5a3a20'); rect(1, 4, 14, 8, '#a8d8f0'); rect(1, 4, 14, 1, '#ffffff'); for (let i = 0; i < 3; i++) { rect(2 + i * 5, 6, 3, 5, ['#ffcf40', '#b26bff', '#3aa0ff'][(i + v) % 3]); rect(3 + i * 5, 7, 1, 1, '#fff'); } }
    if (ch === 'b') { rect(1, 1, 14, 15, '#6a4226'); rect(1, 1, 14, 2, '#8a5a36'); rect(2, 3, 12, 6, '#f4f0e0'); rect(3, 4, 10, 4, '#ffffff'); rect(2, 10, 12, 6, '#3b5dc9'); rect(2, 10, 12, 1, '#5a7de9'); }   // bed: head end (pillow)
    if (ch === 'e') { rect(1, 0, 14, 15, '#6a4226'); rect(2, 0, 12, 13, '#3b5dc9'); rect(2, 12, 12, 1, '#2a4aa0'); rect(1, 14, 14, 2, '#8a5a36'); for (let i = 0; i < 3; i++) rect(4 + i * 4, 3 + i * 3, 2, 2, '#5a7de9'); }   // bed: foot end (duvet)
    if (ch === 'h') { rect(4, 3, 8, 3, '#8a5a3a'); rect(4, 6, 8, 6, '#a87040'); rect(4, 12, 2, 4, '#6a4226'); rect(10, 12, 2, 4, '#6a4226'); }
  }
  if (themeId !== 'town' && themeId !== 'inside' && (ch === '.' || ch === ',')) {
    // god-world ground details
    if (themeId === 'universal') speckle(T.ground, 3, '#ffffff', seed + 'st');
    if (themeId === 'cute') { rect(Math.floor(hash(seed, 'cd') * 12), Math.floor(hash(seed, 'ce') * 12), 2, 2, '#ffffff'); }
    if (themeId === 'heavenly') { rect(0, 15, TS, 1, shade(T.ground, -0.08)); rect(15, 0, 1, TS, shade(T.ground, -0.08)); }
    if (themeId === 'cursed') if (hash(seed, 'cr') < 0.4) { rect(3, 8, 6, 1, '#1a0e20'); rect(8, 9, 4, 1, '#1a0e20'); }
    if (themeId === 'fire') if (hash(seed, 'fc') < 0.5) { rect(4, 6, 5, 1, '#ff7a20'); rect(8, 7, 3, 1, '#c43010'); }
  }
}

// ---------- objects that stand up out of the ground (drawn sorted by their feet, so you can walk behind them) ----------
const OBJ_CACHE = new Map();
function objCanvas(key, w, h, fn) { if (OBJ_CACHE.has(key)) return OBJ_CACHE.get(key); const c = newCanvas(w, h); withCtx(c.getContext('2d'), fn); OBJ_CACHE.set(key, c); return c; }
// a tree / big decoration for a theme; drawn with its foot on the tile (x, y)
function treeCanvas(themeId, v) {
  const T = THEMES[themeId];
  return objCanvas('tree' + themeId + v, 32, 40, () => {
    const cx = 16, b = 38;
    const blob = (x, y, r, c) => { g.fillStyle = col(c); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
    const kind = T.tree;
    if (kind === 'round' || kind === 'giant' || kind === 'candy' || kind === 'willow') {
      rect(cx - 3, b - 14, 6, 14, T.trunk); rect(cx - 3, b - 14, 2, 14, shade(T.trunk, 0.15)); rect(cx + 1, b - 14, 2, 14, shade(T.trunk, -0.2));
      const r = kind === 'giant' ? 15 : 12, cy = kind === 'giant' ? 16 : 18;
      blob(cx, cy + 2, r, T.leaf2); blob(cx - 4, cy, r - 3, T.leaf); blob(cx + 5, cy - 2, r - 4, T.leaf); blob(cx - 1, cy - 5, r - 5, shade(T.leaf, 0.15));
      if (kind === 'candy') for (let i = 0; i < 6; i++) blob(cx - 9 + hash(v, i) * 18, cy - 8 + hash(v, 'c', i) * 16, 2, ['#fee761', '#ffffff', '#c0e8ff'][i % 3]);
      if (kind === 'willow') for (let i = 0; i < 7; i++) rect(cx - 12 + i * 4, cy, 1, 12 + (i % 3) * 3, T.leaf2);
      if (kind === 'giant') for (let i = 0; i < 4; i++) blob(cx - 8 + hash(v, 'g', i) * 16, cy - 6 + hash(v, 'gy', i) * 14, 1, '#f6e060');
      if (kind === 'round') for (let i = 0; i < 3; i++) blob(cx - 7 + hash(v, 'a', i) * 14, cy - 4 + hash(v, 'ay', i) * 10, 1.2, i === 0 && v % 3 === 0 ? '#e43b44' : shade(T.leaf, 0.25));
    } else if (kind === 'coral') {
      for (let i = 0; i < 5; i++) { const x = 6 + i * 5, h = 16 + hash(v, i) * 18; rect(x, b - h, 3, h, i % 2 ? T.trunk : T.wall); rect(x - 2, b - h, 7, 3, i % 2 ? T.leaf : T.deco); }
    } else if (kind === 'spire') {
      g.fillStyle = col(T.trunk); g.beginPath(); g.moveTo(cx - 9, b); g.lineTo(cx, 4); g.lineTo(cx + 9, b); g.fill();
      rect(cx - 1, 12, 2, 20, T.leaf); rect(cx - 4, 24, 2, 10, T.leaf2); rect(cx + 3, 20, 2, 12, T.leaf2);
    } else if (kind === 'dead') {
      rect(cx - 2, b - 20, 4, 20, T.trunk); for (const [x1, y1, x2, y2] of [[cx, b - 18, cx - 10, b - 30], [cx, b - 16, cx + 11, b - 28], [cx - 6, b - 25, cx - 4, b - 36], [cx + 6, b - 23, cx + 9, b - 35]]) { g.strokeStyle = col(T.trunk); g.lineWidth = 2; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
      rect(cx - 1, b - 14, 2, 2, T.deco);
    } else if (kind === 'tower') {
      rect(cx - 6, 10, 12, 28, T.trunk); rect(cx - 6, 10, 3, 28, shade(T.trunk, 0.2)); g.fillStyle = col(T.leaf); g.beginPath(); g.moveTo(cx - 9, 12); g.lineTo(cx, 0); g.lineTo(cx + 9, 12); g.fill();
      rect(cx - 2, 18, 4, 5, T.deco); rect(cx - 2, 28, 4, 5, T.deco);
    } else if (kind === 'crystal') {
      for (const [x, h, c] of [[cx - 6, 22, T.leaf2], [cx + 4, 18, T.leaf], [cx - 1, 34, T.trunk]]) { g.fillStyle = col(c); g.beginPath(); g.moveTo(x - 4, b); g.lineTo(x, b - h); g.lineTo(x + 4, b); g.fill(); rect(x - 1, b - h + 6, 1, h - 8, '#ffffff'); }
    } else if (kind === 'pillar') {
      rect(cx - 5, 6, 10, 32, T.trunk); rect(cx - 5, 6, 3, 32, '#fffaf0'); rect(cx - 7, 4, 14, 4, T.wall); rect(cx - 7, 34, 14, 4, T.wall); rect(cx - 7, 4, 14, 1, '#fff6c8');
      blob(cx + 6, 8, 5, '#ffffff'); blob(cx - 7, 10, 4, '#f4f8ff');
    } else if (kind === 'spike') {
      for (const [x, h] of [[cx - 7, 24], [cx, 36], [cx + 7, 20]]) { g.fillStyle = col(T.trunk); g.beginPath(); g.moveTo(x - 4, b); g.lineTo(x, b - h); g.lineTo(x + 4, b); g.fill(); rect(x - 1, b - h + 8, 1, 3, T.deco); }
    }
  });
}
function bushCanvas(themeId, v) {
  const T = THEMES[themeId];
  return objCanvas('bush' + themeId + v, 16, 16, () => {
    if (themeId === 'town' || themeId === 'nature' || themeId === 'cute' || themeId === 'spirits') {
      g.fillStyle = col(T.leaf2); g.beginPath(); g.arc(8, 10, 7, 0, 7); g.fill(); g.fillStyle = col(T.leaf); g.beginPath(); g.arc(6, 8, 5, 0, 7); g.fill(); g.beginPath(); g.arc(11, 9, 4, 0, 7); g.fill();
      if (v % 2) { rect(5, 6, 2, 2, T.deco); rect(10, 10, 2, 2, T.deco); }
    } else { // a rock / crystal / bone pile in its theme colours
      g.fillStyle = col(T.wall); g.beginPath(); g.moveTo(2, 15); g.lineTo(5, 5); g.lineTo(11, 3); g.lineTo(14, 15); g.fill();
      rect(5, 6, 3, 2, T.wallTop); rect(9, 9, 2, 5, shade(T.wall, -0.2)); if (v % 2) rect(7, 4, 2, 2, T.deco);
    }
  });
}
// small town objects
function propCanvas(ch, themeId) {
  return objCanvas('prop' + ch + themeId, 16, 32, () => {
    if (ch === 'L') { rect(7, 6, 2, 26, '#3a3a48'); rect(5, 2, 6, 5, '#3a3a48'); rect(6, 3, 4, 3, '#fff0a0'); rect(5, 30, 6, 2, '#2a2a38'); }
    if (ch === 'B') { rect(1, 22, 14, 3, '#a0703a'); rect(1, 19, 14, 2, '#b8804a'); rect(2, 25, 2, 5, '#5a3a20'); rect(12, 25, 2, 5, '#5a3a20'); }
    if (ch === 'F') { rect(0, 22, 16, 2, '#c8a070'); rect(0, 27, 16, 2, '#c8a070'); rect(2, 19, 3, 12, '#e0b888'); rect(11, 19, 3, 12, '#e0b888'); rect(2, 19, 3, 1, '#f8d8a8'); rect(11, 19, 3, 1, '#f8d8a8'); }
    if (ch === 'M') { rect(7, 22, 2, 10, '#5a3a20'); rect(3, 16, 10, 7, '#3b5dc9'); rect(3, 16, 10, 2, '#5a7de9'); rect(12, 14, 2, 4, '#e43b44'); }
    if (ch === 'R') { g.fillStyle = '#7a7a88'; g.beginPath(); g.ellipse(8, 26, 7, 5, 0, 0, 7); g.fill(); rect(4, 22, 5, 2, '#9a9aa8'); }
    if (ch === 'P') { rect(1, 14, 2, 18, '#e43b44'); rect(13, 14, 2, 18, '#e43b44'); rect(1, 14, 14, 2, '#ffcd75'); rect(5, 16, 1, 10, '#8a8a8a'); rect(10, 16, 1, 10, '#8a8a8a'); rect(4, 26, 3, 2, '#3b5dc9'); rect(9, 26, 3, 2, '#3b5dc9'); }
    if (ch === 'Z') { rect(1, 18, 14, 14, '#8a8a98'); rect(2, 19, 12, 11, '#3d8fd6'); rect(3, 20, 6, 1, '#8fd3ff'); rect(7, 12, 2, 8, '#8a8a98'); rect(6, 10, 4, 3, '#a8a8b8'); }
    if (ch === 'Q') { rect(3, 8, 10, 24, '#d0c8b8'); rect(3, 8, 10, 2, '#f0e8d8'); rect(5, 12, 6, 5, '#7a7068'); rect(6, 20, 4, 1, '#7a7068'); rect(6, 23, 4, 1, '#7a7068'); }
    if (ch === 'A') { const T = THEMES[themeId]; rect(2, 18, 12, 14, T.wall); rect(1, 16, 14, 3, T.wallTop); rect(4, 20, 8, 1, T.deco); rect(7, 8, 2, 8, T.deco); g.fillStyle = col(T.deco); g.beginPath(); g.arc(8, 8, 4, 0, 7); g.fill(); rect(7, 6, 2, 2, '#ffffff'); }
    if (ch === 'n') { rect(2, 12, 12, 20, '#6a4226'); rect(3, 13, 10, 8, '#f4e9d8'); rect(4, 15, 8, 1, '#4a3a30'); rect(4, 17, 6, 1, '#4a3a30'); rect(7, 21, 2, 11, '#5a3a20'); }
    if (ch === 'u') { rect(3, 20, 10, 12, '#5a5a68'); rect(2, 18, 12, 3, '#7a7a88'); rect(4, 22, 8, 1, '#3a3a48'); rect(4, 25, 8, 1, '#3a3a48'); rect(4, 28, 8, 1, '#3a3a48'); }
  });
}
// a building seen from the front: roof on top, wall with windows and a door at the bottom
function buildingCanvas(b) {
  return objCanvas('bld' + JSON.stringify(b), b.w * TS, b.h * TS + 8, () => {
    const W2 = b.w * TS, H2 = b.h * TS + 8, wallH = (b.wallRows || 2) * TS, roofH = H2 - wallH;
    const wallC = b.wall || '#e8d8c0', roofC = b.roof || '#a23633';
    // wall
    rect(0, roofH, W2, wallH, wallC); rect(0, roofH, W2, 2, shade(wallC, -0.25)); rect(0, H2 - 2, W2, 2, shade(wallC, -0.3));
    if (b.kind === 'cabin') for (let y = roofH + 4; y < H2 - 2; y += 4) { rect(0, y, W2, 1, shade(wallC, -0.3)); for (let x = 3 + (y % 8); x < W2; x += 13) rect(x, y - 2, 1, 1, shade(wallC, -0.2)); }
    if (b.bricks) for (let y = roofH + 3; y < H2 - 2; y += 4) for (let x = (y / 4) % 2 ? 0 : 4; x < W2; x += 8) rect(x, y, 7, 3, shade(wallC, -0.08 + hash(x, y) * 0.08));
    // roof (a sloped shape with tiles)
    if (b.kind === 'modern') { rect(0, roofH - 10, W2, 10, roofC); rect(0, roofH - 10, W2, 2, shade(roofC, 0.25)); rect(0, roofH - 3, W2, 3, shade(roofC, -0.4)); rect(W2 - 20, roofH - 15, 12, 5, '#8b9bb4'); rect(W2 - 19, roofH - 14, 10, 1, '#c0e4ff'); }
    else for (let y = 0; y < roofH; y++) { const inset = Math.max(0, 6 - y * 0.6); rect(inset, y, W2 - inset * 2, 1, y % 4 === 3 ? shade(roofC, -0.25) : shade(roofC, -0.1 + (y / roofH) * 0.2)); }
    if (b.kind !== 'modern') { for (let x = 4; x < W2; x += 8) for (let y = 2; y < roofH; y += 8) rect(x + (y % 16 ? 4 : 0), y, 1, 3, shade(roofC, -0.3));
    rect(0, roofH - 3, W2, 3, shade(roofC, -0.4)); }
    if (b.chimney) { rect(W2 - 24, -0, 8, 12, '#8a4b38'); rect(W2 - 25, 0, 10, 3, '#5a2a20'); }
    // windows
    const doorX = (b.door - b.x) * TS;
    for (let x = 6; x < W2 - 10; x += 22) {
      if (Math.abs(x + 5 - doorX - 8) < 14) continue;
      if (b.kind === 'modern') { const wy = roofH + 5; rect(x - 2, wy, 16, 14, '#2a2a3a'); rect(x - 1, wy + 1, 14, 12, '#8ad0f0'); rect(x - 1, wy + 1, 6, 4, '#d8f4ff'); rect(x + 6, wy + 1, 1, 12, '#2a2a3a'); continue; }
      const wy = roofH + 6; rect(x, wy, 12, 12, '#5a3a20'); rect(x + 1, wy + 1, 10, 10, b.night ? '#ffe08a' : '#8ad0f0'); rect(x + 1, wy + 1, 4, 3, '#d8f4ff'); rect(x + 5, wy + 1, 1, 10, '#5a3a20'); rect(x + 1, wy + 6, 10, 1, '#5a3a20');
      rect(x - 1, wy + 12, 14, 2, shade(wallC, -0.2));
      if (b.kind === 'cottage') { rect(x, wy + 13, 12, 3, '#6b4226'); for (let k = 0; k < 4; k++) rect(x + 1 + k * 3, wy + 12, 2, 2, k % 2 ? '#f6757a' : '#fee761'); }
    }
    // door
    rect(doorX + 2, H2 - 22, 12, 22, '#4a2a1a'); rect(doorX + 3, H2 - 21, 10, 21, b.doorC || '#8a4b38'); rect(doorX + 3, H2 - 21, 10, 2, shade(b.doorC || '#8a4b38', 0.2)); rect(doorX + 10, H2 - 11, 2, 2, '#ffd040');
    // shop awning and sign
    if (b.awning) { for (let x = 0; x < W2; x += 8) rect(x, roofH - 2, 8, 7, (x / 8) % 2 ? '#ffffff' : b.awning); for (let x = 0; x < W2; x += 8) rect(x + 2, roofH + 5, 4, 2, (x / 8) % 2 ? '#ffffff' : b.awning); }
    if (b.sign) { const tw = textW(b.sign) + 8, sx = Math.round(W2 / 2 - tw / 2), sy = b.awning ? roofH - 14 : roofH - 11; rect(sx, sy, tw, 10, '#2a1a10'); rect(sx + 1, sy + 1, tw - 2, 8, b.signC || '#f4e9d8'); text(b.sign, W2 / 2, sy + 3, b.signT || '#2a1a10', { align: 'center' }); }
    if (b.clock) { g.fillStyle = '#f4f0e0'; g.beginPath(); g.arc(W2 / 2, 10, 7, 0, 7); g.fill(); rect(W2 / 2, 5, 1, 5, '#1a1020'); rect(W2 / 2, 10, 4, 1, '#1a1020'); }
  });
}
