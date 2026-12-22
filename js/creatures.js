// The creature drawing machine: every card's picture (32 x 32 pixels) is built from a LOOK recipe, a text like
//   'quad c1:b c2:u c3:W eyes:big mouth:smile ears:round tail:fluffy pat:spots x:bubbles size:m'
// The first word is the BODY; then any of these (leave one out = none):
const LOOK_PARTS = {
  body: ['blob', 'quad', 'cat', 'bird', 'serpent', 'fish', 'biped', 'insect', 'dragon', 'plant', 'ghost', 'orb', 'jelly',
    'golem', 'mushroom', 'crab', 'robed', 'eye', 'snail', 'beast'],
  eyes: ['dot', 'big', 'angry', 'sleepy', 'glow', 'many', 'one', 'cute', 'hollow'],
  mouth: ['none', 'smile', 'open', 'fang', 'grin', 'beak', 'tusk', 'zigzag'],
  ears: ['none', 'cat', 'round', 'long', 'fin', 'pointy', 'floppy'],
  horns: ['none', 'small', 'curl', 'antler', 'crown', 'unicorn', 'spikes', 'halo-horns'],
  wings: ['none', 'bat', 'bird', 'fairy', 'fin', 'flame', 'four'],
  tail: ['none', 'thin', 'fluffy', 'fish', 'flame', 'spike', 'curl', 'leaf'],
  pat: ['none', 'spots', 'stripes', 'belly', 'scales', 'cracks', 'stars', 'patches', 'rings', 'glitch'],
  x: ['flames', 'drips', 'sparkles', 'halo', 'bubbles', 'leaves', 'chains', 'runes', 'mist', 'crystals', 'stars', 'hearts',
    'orbit', 'wisps', 'snow', 'bolts', 'notes', 'shadow', 'static', 'pixels', 'split'],   // the last 3 are for ??? creatures
  size: ['s', 'm', 'l'],
};
// c1 c2 c3 = main, second and accent colour (letters from PAL in core.js). Leave them out to use the category colours.

function parseLook(s) {
  const parts = String(s).trim().split(/\s+/), o = { body: parts[0], x: [] };
  for (const p of parts.slice(1)) {
    const [k, v] = p.split(':');
    if (k === 'x') o.x = v.split(',').filter(Boolean); else o[k] = v;
  }
  return o;
}
// returns a list of problems with a look (empty = fine); used by the test
function checkLook(s) {
  const o = parseLook(s), bad = [];
  if (!LOOK_PARTS.body.includes(o.body)) bad.push('body ' + o.body);
  for (const k of ['eyes', 'mouth', 'ears', 'horns', 'wings', 'tail', 'pat', 'size']) if (o[k] && !LOOK_PARTS[k].includes(o[k])) bad.push(k + ':' + o[k]);
  for (const e of o.x) if (!LOOK_PARTS.x.includes(e)) bad.push('x:' + e);
  for (const k of ['c1', 'c2', 'c3']) if (o[k] && !PAL[o[k]]) bad.push(k + ':' + o[k]);
  for (const k of Object.keys(o)) if (!['body', 'x', 'eyes', 'mouth', 'ears', 'horns', 'wings', 'tail', 'pat', 'size', 'c1', 'c2', 'c3'].includes(k)) bad.push('unknown ' + k);
  return bad;
}

// ---------- a 32 x 32 grid of materials ----------
const CRW = 32;
// materials: 1 main, 2 second, 3 accent, 4 eye white, 5 pupil, 6 mouth, 7 glow, 8 horn, 9 belly, 10 wing, 11 line, 12 gold, 13 light wing
const MAT_FLAT = new Set([4, 5, 6, 7, 11, 13]);   // not shaded
function creatureGrid() { return { m: new Uint8Array(CRW * CRW), part: new Uint8Array(CRW * CRW), K: 1, flip: false }; }
function gset(G, x, y, m, part = 0) { x = Math.round(x); y = Math.round(y); if (x < 1 || y < 1 || x >= CRW - 1 || y >= CRW - 1) return; G.m[y * CRW + x] = m; if (part) G.part[y * CRW + x] = part; }
function gget(G, x, y) { if (x < 0 || y < 0 || x >= CRW || y >= CRW) return 0; return G.m[y * CRW + x]; }
// coordinates are designed at full size; K shrinks small creatures towards their feet (16, 30)
function TX(G, x) { const v = 16 + (x - 16) * G.K; return G.flip ? 31 - v : v; }
function TY(G, y) { return 30 + (y - 30) * G.K; }
function gEllipse(G, cx, cy, rx, ry, m, part = 0, sep = false) {
  const X = TX(G, cx), Y = TY(G, cy), RX = Math.max(0.8, rx * G.K), RY = Math.max(0.8, ry * G.K);
  if (sep) for (let y = Math.floor(Y - RY - 2); y <= Y + RY + 2; y++) for (let x = Math.floor(X - RX - 2); x <= X + RX + 2; x++) {
    const d = ((x + 0.5 - X) / (RX + 1)) ** 2 + ((y + 0.5 - Y) / (RY + 1)) ** 2;
    if (d <= 1 && gget(G, x, y) && gget(G, x, y) !== 11) gset(G, x, y, 11);
  }
  for (let y = Math.floor(Y - RY - 1); y <= Y + RY + 1; y++) for (let x = Math.floor(X - RX - 1); x <= X + RX + 1; x++)
    if (((x + 0.5 - X) / RX) ** 2 + ((y + 0.5 - Y) / RY) ** 2 <= 1) gset(G, x, y, m, part);
}
function gRect(G, x1, y1, w, h, m, part = 0) {
  const a = TX(G, x1), b = TX(G, x1 + w), X1 = Math.min(a, b), X2 = Math.max(a, b), Y1 = TY(G, y1), Y2 = TY(G, y1 + h);
  for (let y = Math.floor(Y1); y < Math.ceil(Y2); y++) for (let x = Math.floor(X1); x < Math.ceil(X2); x++) gset(G, x, y, m, part);
}
function gTri(G, x1, y1, x2, y2, x3, y3, m, part = 0) {
  const P = [[TX(G, x1), TY(G, y1)], [TX(G, x2), TY(G, y2)], [TX(G, x3), TY(G, y3)]];
  const minX = Math.floor(Math.min(...P.map(p => p[0]))), maxX = Math.ceil(Math.max(...P.map(p => p[0])));
  const minY = Math.floor(Math.min(...P.map(p => p[1]))), maxY = Math.ceil(Math.max(...P.map(p => p[1])));
  const s = (a, b, c) => (a[0] - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (a[1] - c[1]);
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    const p = [x + 0.5, y + 0.5], d1 = s(p, P[0], P[1]), d2 = s(p, P[1], P[2]), d3 = s(p, P[2], P[0]);
    if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) gset(G, x, y, m, part);
  }
}
function gLine(G, x1, y1, x2, y2, w, m, part = 0) {
  const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 2) + 1;
  for (let i = 0; i <= n; i++) { const t = i / n; gEllipse(G, lerp(x1, x2, t), lerp(y1, y2, t), w / 2, w / 2, m, part); }
}
// a curve through points (thick tube)
function gCurve(G, pts, w1, w2, m, part = 0) {
  for (let i = 0; i < pts.length - 1; i++) {
    const n = 8; for (let j = 0; j <= n; j++) {
      const t = j / n, x = lerp(pts[i][0], pts[i + 1][0], t), y = lerp(pts[i][1], pts[i + 1][1], t), f = (i + t) / (pts.length - 1);
      const r = lerp(w1, w2, f) / 2; gEllipse(G, x, y, r, r, m, part);
    }
  }
}

// ---------- bodies: each draws itself and says where the face, ears, wings and tail go ----------
// part ids: 1 body, 2 head, 3 limbs
const BODIES = {
  blob(G) { gEllipse(G, 16, 22, 11, 8.5, 1, 1); gEllipse(G, 16, 18, 9, 7, 1, 2);
    return { eyes: [[12, 19], [20, 19]], mouth: [16, 23], ears: [[10, 13], [22, 13]], top: [16, 11], wing: [9, 19], tail: [26, 25, 1], belly: [16, 24, 6, 4], head: [16, 18, 9] }; },
  quad(G) { for (const lx of [9, 13, 20, 24]) gRect(G, lx - 1.5, 22, 3, 8, 1, 3);
    gEllipse(G, 17, 20, 10, 6, 1, 1); gEllipse(G, 8, 14, 6, 5.5, 1, 2, true);
    return { eyes: [[6, 13], [10, 13]], mouth: [7, 17], ears: [[4, 9], [11, 9]], top: [8, 9], wing: [17, 15], tail: [26, 18, 1], belly: [17, 23, 6, 2.5], head: [8, 14, 6] }; },
  cat(G) { gEllipse(G, 16, 24, 8, 6.5, 1, 1); gRect(G, 11, 26, 3, 4, 1, 3); gRect(G, 18, 26, 3, 4, 1, 3);
    gEllipse(G, 16, 13, 7.5, 6.5, 1, 2, true);
    return { eyes: [[13, 13], [19, 13]], mouth: [16, 16], ears: [[11, 7], [21, 7]], top: [16, 6], wing: [10, 21], tail: [23, 27, 1], belly: [16, 25, 4.5, 4], head: [16, 13, 7] }; },
  bird(G) { gRect(G, 13, 25, 1.5, 5, 8, 3); gRect(G, 18, 25, 1.5, 5, 8, 3);
    gEllipse(G, 16, 20, 8, 7, 1, 1); gEllipse(G, 16, 11, 6, 5.5, 1, 2, true);
    return { eyes: [[13.5, 10], [18.5, 10]], mouth: [16, 13], beak: true, ears: [[12, 6], [20, 6]], top: [16, 5], wing: [9, 18], wing2: [23, 18], tail: [16, 27, 0], belly: [16, 22, 5, 4], head: [16, 11, 6] }; },
  serpent(G) { gCurve(G, [[25, 28], [10, 26], [8, 20], [22, 18], [24, 12], [17, 9]], 5, 7, 1, 1); gEllipse(G, 14, 9, 6, 5, 1, 2, true);
    return { eyes: [[12, 8], [16, 8]], mouth: [12, 12], ears: [[11, 4], [17, 4]], top: [14, 4], wing: [22, 16], tail: [26, 28, 1], belly: null, head: [14, 9, 5] }; },
  fish(G) { gTri(G, 25, 17, 31, 10, 31, 24, 2, 3); gTri(G, 14, 11, 22, 11, 16, 5, 2, 3); gTri(G, 14, 22, 20, 22, 15, 27, 2, 3);
    gEllipse(G, 15, 17, 11, 7, 1, 1);
    return { eyes: [[9, 15]], one: true, mouth: [5, 18], ears: [[11, 10], [16, 10]], top: [14, 10], wing: [17, 12], tail: null, belly: [15, 20, 8, 3], head: [10, 16, 6] }; },
  biped(G) { gRect(G, 12, 24, 3, 6, 1, 3); gRect(G, 17, 24, 3, 6, 1, 3); gEllipse(G, 16, 19, 6.5, 7, 1, 1);
    gLine(G, 10, 16, 7, 23, 3, 1, 3); gLine(G, 22, 16, 25, 23, 3, 1, 3); gEllipse(G, 16, 9, 6, 5.5, 1, 2, true);
    return { eyes: [[13.5, 9], [18.5, 9]], mouth: [16, 12], ears: [[11, 4], [21, 4]], top: [16, 3.5], wing: [10, 15], wing2: [22, 15], tail: [21, 25, 1], belly: [16, 21, 4, 4], head: [16, 9, 6] }; },
  insect(G) { for (const lx of [11, 16, 21]) { gLine(G, lx, 20, lx - 3, 28, 1.5, 2, 3); gLine(G, lx, 20, lx + 2, 28, 1.5, 2, 3); }
    gEllipse(G, 23, 19, 7, 5.5, 1, 1); gEllipse(G, 15, 18, 4.5, 4, 1, 1, true); gEllipse(G, 8, 16, 5, 4.5, 1, 2, true);
    gLine(G, 7, 12, 4, 5, 1, 2, 3); gLine(G, 10, 12, 12, 5, 1, 2, 3);
    return { eyes: [[6, 15], [10, 15]], mouth: [7, 19], ears: [[5, 12], [10, 12]], top: [8, 11], wing: [17, 12], tail: [29, 19, 1], belly: [23, 21, 4, 2], head: [8, 16, 5] }; },
  dragon(G) { for (const lx of [13, 17, 22, 26]) gRect(G, lx - 1.5, 23, 3, 7, 1, 3);
    gCurve(G, [[22, 22], [28, 24], [31, 18]], 5, 2, 1, 1); gEllipse(G, 19, 21, 8.5, 5.5, 1, 1);
    gCurve(G, [[14, 19], [10, 14], [9, 11]], 6, 5, 1, 1); gEllipse(G, 8, 10, 5.5, 4.5, 1, 2, true); gEllipse(G, 4, 12, 3, 2.2, 1, 2);
    return { eyes: [[7, 9], [10.5, 9]], mouth: [4, 13], ears: [[6, 5], [11, 6]], top: [9, 5], wing: [18, 15], tail: null, belly: [19, 24, 6, 2], head: [8, 10, 5] }; },
  plant(G) { gEllipse(G, 16, 27, 8, 3.5, 2, 1); gRect(G, 15, 17, 3, 10, 2, 3);
    gEllipse(G, 10, 22, 4, 2, 2, 3); gEllipse(G, 22, 21, 4, 2, 2, 3);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; gEllipse(G, 16 + Math.cos(a) * 7, 11 + Math.sin(a) * 6, 4, 4, 3, 3); }
    gEllipse(G, 16, 11, 5.5, 5, 1, 2, true);
    return { eyes: [[14, 10], [18, 10]], mouth: [16, 13.5], ears: [[11, 4], [21, 4]], top: [16, 3], wing: [10, 20], tail: null, belly: null, head: [16, 11, 5] }; },
  ghost(G) { gEllipse(G, 16, 14, 9, 9.5, 1, 1); gRect(G, 7, 14, 18, 10, 1, 1);
    for (let i = 0; i < 4; i++) gEllipse(G, 9 + i * 4.7, 24, 2.6, 3, 1, 1);
    gEllipse(G, 6, 17, 2.5, 2, 1, 3); gEllipse(G, 26, 17, 2.5, 2, 1, 3);
    return { eyes: [[12.5, 13], [19.5, 13]], mouth: [16, 18], ears: [[10, 6], [22, 6]], top: [16, 5], wing: [8, 12], wing2: [24, 12], tail: null, belly: null, head: [16, 13, 8], float: 1 }; },
  orb(G) { gEllipse(G, 16, 15, 10, 10, 1, 1);
    return { eyes: [[12.5, 14], [19.5, 14]], mouth: [16, 19], ears: [[9, 7], [23, 7]], top: [16, 5], wing: [7, 14], wing2: [25, 14], tail: [16, 25, 0], belly: [16, 18, 6, 4], head: [16, 15, 10], float: 1 }; },
  jelly(G) { for (let i = 0; i < 5; i++) gCurve(G, [[9 + i * 3.5, 15], [8 + i * 3.5 + (i % 2), 22], [10 + i * 3.5, 29]], 2, 1.2, 2, 3);
    gEllipse(G, 16, 12, 10, 8, 1, 1); gRect(G, 6, 12, 20, 4, 1, 1);
    return { eyes: [[12, 11], [20, 11]], mouth: [16, 14], ears: [[9, 5], [23, 5]], top: [16, 4], wing: [7, 10], wing2: [25, 10], tail: null, belly: null, head: [16, 11, 9], float: 1 }; },
  golem(G) { gRect(G, 10, 23, 5, 7, 2, 3); gRect(G, 17, 23, 5, 7, 2, 3); gRect(G, 8, 11, 16, 13, 1, 1);
    gRect(G, 3, 12, 5, 12, 2, 3); gRect(G, 24, 12, 5, 12, 2, 3); gRect(G, 11, 4, 10, 8, 1, 2);
    return { eyes: [[13.5, 7.5], [18.5, 7.5]], mouth: [16, 10], ears: [[11, 4], [21, 4]], top: [16, 3], wing: [9, 12], wing2: [23, 12], tail: null, belly: [16, 17, 4, 4], head: [16, 8, 5] }; },
  mushroom(G) { gRect(G, 11, 15, 10, 14, 9, 1); gEllipse(G, 16, 13, 13, 8, 1, 2); gRect(G, 3, 13, 26, 3, 1, 2);
    return { eyes: [[13.5, 20], [18.5, 20]], mouth: [16, 24], ears: [[9, 7], [23, 7]], top: [16, 5], wing: [10, 18], tail: null, belly: null, head: [16, 21, 5], cap: true }; },
  crab(G) { for (const lx of [9, 13, 19, 23]) gLine(G, lx, 22, lx + (lx < 16 ? -3 : 3), 29, 2, 1, 3);
    gLine(G, 10, 18, 6, 12, 2.5, 1, 3); gLine(G, 22, 18, 26, 12, 2.5, 1, 3);
    gEllipse(G, 5, 10, 4, 3.5, 2, 3); gEllipse(G, 27, 10, 4, 3.5, 2, 3); gEllipse(G, 16, 20, 10, 6, 1, 1);
    gLine(G, 13, 16, 13, 11, 1.5, 1, 3); gLine(G, 19, 16, 19, 11, 1.5, 1, 3);
    return { eyes: [[13, 10], [19, 10]], mouth: [16, 22], ears: [[12, 14], [20, 14]], top: [16, 13], wing: [16, 16], tail: null, belly: [16, 22, 6, 2.5], head: [16, 19, 6], stalks: true }; },
  robed(G) { gTri(G, 16, 8, 5, 30, 27, 30, 1, 1); gEllipse(G, 16, 29, 11, 2, 1, 1);
    gEllipse(G, 7, 22, 2.5, 2, 9, 3); gEllipse(G, 25, 22, 2.5, 2, 9, 3); gEllipse(G, 16, 10, 6, 6, 2, 2, true); gEllipse(G, 16, 11, 4, 4, 9, 2);
    return { eyes: [[14.5, 11], [17.5, 11]], mouth: [16, 13], ears: [[11, 5], [21, 5]], top: [16, 3], wing: [10, 16], wing2: [22, 16], tail: null, belly: null, head: [16, 11, 4] }; },
  eye(G) { gEllipse(G, 16, 15, 10, 9, 1, 1); gEllipse(G, 16, 15, 7, 5.5, 4, 2);
    return { eyes: [[16, 15]], bigEye: true, mouth: [16, 23], ears: [[8, 8], [24, 8]], top: [16, 5], wing: [6, 14], wing2: [26, 14], tail: [16, 25, 0], belly: null, head: [16, 15, 9], float: 1 }; },
  snail(G) { gCurve(G, [[4, 27], [14, 28], [26, 27]], 5, 4, 9, 1); gEllipse(G, 18, 18, 9, 9, 2, 1);
    for (let r = 7; r > 1; r -= 2.5) gEllipse(G, 18 + (7 - r) * 0.3, 18, r, r, r % 5 < 2.5 ? 1 : 2, 1);
    gCurve(G, [[6, 26], [5, 18]], 4, 3.5, 9, 2); gLine(G, 4, 16, 2, 11, 1, 9, 3); gLine(G, 7, 16, 8, 11, 1, 9, 3);
    return { eyes: [[2.5, 11], [8, 11]], mouth: [5, 20], ears: [[3, 14], [8, 14]], top: [18, 9], wing: [18, 10], tail: [27, 27, 1], belly: null, head: [5, 18, 3], stalks: true }; },
  beast(G) { gRect(G, 8, 23, 4, 7, 1, 3); gRect(G, 20, 23, 4, 7, 1, 3); gEllipse(G, 16, 19, 11, 8, 1, 1);
    gLine(G, 7, 17, 4, 26, 4, 1, 3); gLine(G, 25, 17, 28, 26, 4, 1, 3); gEllipse(G, 16, 10, 7, 6, 1, 2, true);
    return { eyes: [[13, 9.5], [19, 9.5]], mouth: [16, 13.5], ears: [[10, 4], [22, 4]], top: [16, 4], wing: [9, 14], wing2: [23, 14], tail: [26, 23, 1], belly: [16, 21, 6, 5], head: [16, 10, 7] }; },
};

// ---------- features ----------
function drawEars(G, A, kind) {
  for (const [i, [x, y]] of A.ears.entries()) {
    const s = i === 0 ? -1 : 1;
    if (kind === 'cat') gTri(G, x - 2.5, y + 3, x + 2.5, y + 3, x + s * 1, y - 3, 1, 2);
    if (kind === 'round') gEllipse(G, x, y + 1, 2.8, 2.8, 1, 2);
    if (kind === 'long') gEllipse(G, x + s, y - 3, 1.8, 5, 1, 2);
    if (kind === 'fin') gTri(G, x, y + 3, x + s * 5, y - 2, x + s * 1, y - 1, 2, 2);
    if (kind === 'pointy') gTri(G, x - 1, y + 3, x + 1.5, y + 3, x + s * 5, y - 4, 1, 2);
    if (kind === 'floppy') gEllipse(G, x + s * 2.5, y + 5, 2, 4, 2, 2);
  }
}
function drawHorns(G, A, kind) {
  const [tx, ty] = A.top;
  if (kind === 'unicorn') { gTri(G, tx - 1.5, ty + 2, tx + 1.5, ty + 2, tx, ty - 7, 8, 2); return; }
  if (kind === 'crown') { gRect(G, tx - 4, ty - 1, 8, 2.5, 12, 2); for (const d of [-3.5, 0, 3.5]) gTri(G, tx + d - 1.5, ty, tx + d + 1.5, ty, tx + d, ty - 3.5, 12, 2); return; }
  if (kind === 'spikes') { for (let i = 0; i < 4; i++) { const x = tx + 6 + i * 3.5, y = ty + 6 + i * 0.5; gTri(G, x - 1.5, y + 2, x + 1.5, y + 2, x, y - 3, 8, 1); } return; }
  for (const [i, [x, y]] of A.ears.entries()) {
    const s = i === 0 ? -1 : 1, hx = lerp(x, tx, 0.45);
    if (kind === 'small') gTri(G, hx - 1.3, y + 2, hx + 1.3, y + 2, hx + s * 0.5, y - 2.5, 8, 2);
    if (kind === 'curl') gCurve(G, [[hx, y + 2], [hx + s * 3, y - 2], [hx + s * 6, y], [hx + s * 5, y + 3]], 3, 1.2, 8, 2);
    if (kind === 'antler') { gLine(G, hx, y + 2, hx + s * 3, y - 5, 1.4, 8, 2); gLine(G, hx + s * 1.5, y - 1.5, hx + s * 5, y - 2, 1.2, 8, 2); gLine(G, hx + s * 3, y - 5, hx + s * 1.5, y - 7, 1.2, 8, 2); }
    if (kind === 'halo-horns') gCurve(G, [[hx, y + 2], [hx + s * 2, y - 3], [hx + s * 1, y - 6]], 2.5, 1, 12, 2);
  }
}
function drawWings(G, A, kind) {
  const spots = A.wing2 ? [A.wing, A.wing2] : [A.wing];
  spots.forEach(([x, y], i) => {
    const s = A.wing2 ? (i === 0 ? -1 : 1) : -1;
    if (kind === 'bat' || kind === 'four') {
      gTri(G, x, y, x + s * 13, y - 9, x + s * 4, y + 4, 10, 3); gTri(G, x + s * 13, y - 9, x + s * 9, y + 3, x + s * 4, y + 4, 10, 3);
      gLine(G, x, y, x + s * 13, y - 9, 1.5, 2, 3);
      if (kind === 'four') { gTri(G, x, y + 2, x + s * 10, y + 1, x + s * 4, y + 7, 10, 3); }
    }
    if (kind === 'bird') { for (let f = 0; f < 4; f++) gEllipse(G, x + s * (3 + f * 2), y - 4 + f * 1.5, 3.5, 2, f % 2 ? 2 : 1, 3); }
    if (kind === 'fairy') { gEllipse(G, x + s * 6, y - 6, 5, 3.5, 13, 3); gEllipse(G, x + s * 5, y + 1, 3.5, 2.5, 13, 3); }
    if (kind === 'fin') gTri(G, x - 4, y + 2, x + 4, y + 2, x + s * 3, y - 7, 2, 3);
    if (kind === 'flame') { gTri(G, x, y, x + s * 11, y - 10, x + s * 6, y + 3, 7, 3); gTri(G, x, y, x + s * 8, y - 13, x + s * 3, y + 2, 7, 3); }
  });
}
function drawTail(G, A, kind) {
  if (!A.tail) return;
  const [x, y, d] = A.tail, s = d === 0 ? 0 : 1;
  const end = d === 0 ? [x, y + 3] : [x + 4, y - 6];
  if (kind === 'thin') gCurve(G, [[x, y], [x + 3 * s, y - 2], end], 2.2, 1.2, 1, 3);
  if (kind === 'fluffy') { gCurve(G, [[x, y], [x + 2 * s, y - 2]], 3, 3, 1, 3); gEllipse(G, end[0], end[1], 3.5, 3.5, 2, 3); }
  if (kind === 'fish') { gCurve(G, [[x, y], [x + 2 * s, y - 2]], 3, 2, 1, 3); gTri(G, end[0], end[1], end[0] + 4, end[1] - 4, end[0] + 3, end[1] + 4, 2, 3); }
  if (kind === 'flame') { gCurve(G, [[x, y], end], 2.5, 1.5, 1, 3); gEllipse(G, end[0], end[1] - 1, 2.5, 3.5, 7, 3); }
  if (kind === 'spike') { gCurve(G, [[x, y], end], 3, 1.6, 1, 3); gTri(G, end[0] - 2, end[1] + 1, end[0] + 2, end[1] + 1, end[0] + 1, end[1] - 4, 8, 3); }
  if (kind === 'curl') gCurve(G, [[x, y], [x + 4 * s, y - 2], end, [end[0] - 2, end[1] - 1], [end[0] - 1, end[1] + 1]], 2.4, 1.4, 1, 3);
  if (kind === 'leaf') { gCurve(G, [[x, y], end], 1.6, 1.2, 2, 3); gEllipse(G, end[0] + 1, end[1] - 2, 2, 3.5, 2, 3); }
}
function applyPattern(G, kind, seed, A) {
  if (!kind || kind === 'none') return;
  if (kind === 'belly') { if (A.belly) { const [x, y, rx, ry] = A.belly; gEllipse(G, x, y, rx, ry, 9, 0); } return; }
  for (let y = 0; y < CRW; y++) for (let x = 0; x < CRW; x++) {
    const i = y * CRW + x; if (G.m[i] !== 1) continue; const r = hash(seed, x, y);
    if (kind === 'stripes' && (x + Math.floor(y / 3)) % 5 === 0) G.m[i] = 2;
    if (kind === 'scales' && (x + y) % 3 === 0 && (y % 2 === 0)) G.m[i] = 9;
    if (kind === 'stars' && r < 0.05) G.m[i] = 7;
    if (kind === 'rings' && Math.round(Math.hypot(x - 16, y - 16)) % 4 === 0) G.m[i] = 2;
  }
  if (kind === 'spots' || kind === 'patches') {
    const n = kind === 'spots' ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const cx = 4 + hash(seed, 'sx', k) * 24, cy = 6 + hash(seed, 'sy', k) * 22, r = kind === 'spots' ? 1.4 : 3;
      for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r && gget(G, x, y) === 1) G.m[y * CRW + x] = 2;
    }
  }
  if (kind === 'glitch') for (let k = 0; k < 4; k++) {   // ??? creatures: bands of the body slide sideways and change colour
    const y0 = 5 + Math.floor(hash(seed, 'gy', k) * 22), sh = hash(seed, 'gs', k) < 0.5 ? -2 : 2, h = 1 + Math.floor(hash(seed, 'gh', k) * 2);
    for (let y = y0; y < y0 + h && y < CRW; y++) { const row = Array.from(G.m.slice(y * CRW, y * CRW + CRW)); for (let x = 0; x < CRW; x++) { const v = row[x - sh] || 0; G.m[y * CRW + x] = v === 1 ? 3 : v; } }
  }
  if (kind === 'cracks') for (let k = 0; k < 4; k++) {
    let x = 6 + hash(seed, 'cx', k) * 20, y = 8 + hash(seed, 'cy', k) * 16;
    for (let s = 0; s < 6; s++) { if (gget(G, Math.round(x), Math.round(y)) === 1) G.m[Math.round(y) * CRW + Math.round(x)] = 7; x += hash(seed, k, s) < 0.5 ? 1 : 0; y += 1; }
  }
}
function drawFace(G, A, o, seed) {
  const eyeKind = o.eyes || 'big';
  const px = (x, y, m) => gset(G, x, y, m);
  if (A.bigEye) { // one huge eye body
    const X = Math.round(TX(G, A.eyes[0][0])), Y = Math.round(TY(G, A.eyes[0][1]));
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 5) px(X + x, Y + y, 3);
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) px(X + x, Y + y, 5);
    px(X - 1, Y - 1, 4); return;
  }
  let eyes = A.eyes.map(([x, y]) => [Math.round(TX(G, x)), Math.round(TY(G, y))]);
  if (eyeKind === 'one' && eyes.length > 1) eyes = [[Math.round((eyes[0][0] + eyes[1][0]) / 2), eyes[0][1]]];
  for (const [X, Y] of eyes) {
    if (eyeKind === 'dot') { px(X, Y, 5); px(X, Y + 1, 5); }
    else if (eyeKind === 'sleepy') { px(X - 1, Y + 1, 5); px(X, Y + 1, 5); px(X + 1, Y + 1, 5); }
    else if (eyeKind === 'glow') { px(X, Y, 7); px(X + 1, Y, 7); px(X, Y + 1, 7); px(X + 1, Y + 1, 7); px(X, Y, 4); }
    else if (eyeKind === 'hollow') { for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [0, -1], [1, -1]]) px(X + dx, Y + dy, 5); }
    else if (eyeKind === 'one') {
      for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 5) px(X + x, Y + y, 4);
      for (let y = -1; y <= 1; y++) for (let x = -1; x <= 0; x++) px(X + x, Y + y, 5); px(X - 1, Y - 1, 4);
    } else if (eyeKind === 'cute') {
      for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) px(X + x, Y + y, 5); px(X - 1, Y - 1, 4); px(X, Y + 1, 4);
    } else { // big, angry, many
      for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) px(X + x, Y + y, 4);
      px(X, Y, 5); px(X, Y + 1, 5); px(X + (X < 16 ? -1 : 1) * 0, Y + 1, 5);
      if (eyeKind === 'angry') { px(X - 1, Y - 2, 11); px(X, Y - 2, 11); px(X + (X < 16 ? 1 : -1), Y - 1, 11); }
    }
  }
  if (eyeKind === 'many') for (const [dx, dy] of [[-3, -3], [3, -3], [0, -4]]) { const X = eyes[0][0] + (eyes[1] ? (eyes[1][0] - eyes[0][0]) / 2 : 0) + dx, Y = eyes[0][1] + dy; px(X, Y, 4); px(X, Y + 1, 5); }
  // mouth
  const mk = o.mouth || (A.beak ? 'beak' : 'smile'); if (mk === 'none' || !A.mouth) return;
  const X = Math.round(TX(G, A.mouth[0])), Y = Math.round(TY(G, A.mouth[1]));
  if (mk === 'smile') { px(X - 1, Y, 5); px(X, Y + 1, 5); px(X + 1, Y, 5); }
  if (mk === 'open') { px(X - 1, Y, 6); px(X, Y, 6); px(X + 1, Y, 6); px(X, Y + 1, 6); px(X - 1, Y + 1, 6); px(X + 1, Y + 1, 6); px(X, Y + 1, 3); }
  if (mk === 'fang') { px(X - 1, Y, 5); px(X, Y, 5); px(X + 1, Y, 5); px(X - 1, Y + 1, 4); px(X + 1, Y + 1, 4); }
  if (mk === 'grin') { for (let d = -2; d <= 2; d++) px(X + d, Y, 5); for (let d = -1; d <= 1; d++) px(X + d, Y + 1, d === 0 ? 4 : 5); px(X - 2, Y - 1, 5); px(X + 2, Y - 1, 5); }
  if (mk === 'beak') { const s = G.flip ? 1 : (X < 12 ? -1 : 0); gset(G, X - 1, Y, 3); gset(G, X, Y, 3); gset(G, X + 1, Y, 3); gset(G, X, Y + 1, 3); if (s) gset(G, X + s * 2, Y, 3); }
  if (mk === 'tusk') { px(X - 1, Y, 5); px(X + 1, Y, 5); px(X - 2, Y - 1, 4); px(X + 2, Y - 1, 4); px(X - 2, Y, 4); px(X + 2, Y, 4); }
  if (mk === 'zigzag') { for (let d = -2; d <= 2; d++) px(X + d, Y + (d % 2 ? 1 : 0), 5); }
}

// ---------- colour the grid: shading, outline, then effects on top ----------
function paintCreature(G, colours, outlineC) {
  const c = newCanvas(CRW, CRW), x = c.getContext('2d'), img = x.createImageData(CRW, CRW);
  const rgb = h => { h = col(h).replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const cache = {};
  const tone = (m, t) => { const k = m + ':' + t; if (cache[k]) return cache[k]; const base = colours[m]; return (cache[k] = rgb(t === 0 ? base : shade(base, t))); };
  const empty = (xx, yy) => gget(G, xx, yy) === 0;
  for (let yy = 0; yy < CRW; yy++) for (let xx = 0; xx < CRW; xx++) {
    const m = gget(G, xx, yy); let px = null;
    if (m) {
      let t = 0;
      if (!MAT_FLAT.has(m)) {
        const br = empty(xx + 1, yy) || empty(xx, yy + 1) || empty(xx + 1, yy + 1);
        const tl = empty(xx - 1, yy) || empty(xx, yy - 1);
        const br2 = empty(xx + 2, yy) || empty(xx, yy + 2) || empty(xx + 2, yy + 1);
        if (br) t = -0.32; else if (br2) t = -0.14; else if (tl) t = 0.28;
      }
      px = tone(m, t);
    } else if (!empty(xx + 1, yy) || !empty(xx - 1, yy) || !empty(xx, yy + 1) || !empty(xx, yy - 1)) px = rgb(outlineC);
    if (px) { const i = (yy * CRW + xx) * 4; img.data[i] = px[0]; img.data[i + 1] = px[1]; img.data[i + 2] = px[2]; img.data[i + 3] = 255; }
  }
  x.putImageData(img, 0, 0); return c;
}
// effects painted on top (not outlined): flames, sparkles, bubbles...
function drawExtras(c, extras, o, seed, A, G) {
  const x = c.getContext('2d');
  const P = (xx, yy, cc) => { xx = Math.round(xx); yy = Math.round(yy); if (xx < 0 || yy < 0 || xx >= CRW || yy >= CRW) return; x.fillStyle = col(cc); x.fillRect(xx, yy, 1, 1); };
  const r = (k, i) => hash(seed, k, i);
  const top = A.top ? [TX(G, A.top[0]), TY(G, A.top[1])] : [16, 6];
  for (const e of extras) {
    if (e === 'flames') for (let i = 0; i < 4; i++) { const fx = 6 + r('f', i) * 20, fy = 4 + r('fy', i) * 10; P(fx, fy, 'Y'); P(fx, fy + 1, 'y'); P(fx - 1, fy + 1, 'o'); P(fx + 1, fy + 1, 'o'); P(fx, fy + 2, 'r'); P(fx, fy - 1, 'y'); }
    if (e === 'drips') for (let i = 0; i < 4; i++) { const dx = 7 + r('d', i) * 18, dy = 16 + r('dy', i) * 8; P(dx, dy, o.c3 || 'c'); P(dx, dy + 1, o.c3 || 'c'); P(dx, dy + 3, o.c2 || 'b'); }
    if (e === 'sparkles') for (let i = 0; i < 4; i++) { const sx = 2 + r('s', i) * 28, sy = 2 + r('sy', i) * 20; P(sx, sy, 'w'); P(sx - 1, sy, 'Y'); P(sx + 1, sy, 'Y'); P(sx, sy - 1, 'Y'); P(sx, sy + 1, 'Y'); }
    if (e === 'halo') { const [hx, hy] = top; for (let d = -4; d <= 4; d++) P(hx + d, hy - 3 + (Math.abs(d) > 3 ? 1 : 0), Math.abs(d) === 4 ? 'A' : 'a'); P(hx - 2, hy - 4, 'Y'); P(hx + 2, hy - 4, 'Y'); }
    if (e === 'bubbles') for (let i = 0; i < 4; i++) { const bx = 3 + r('b', i) * 26, by = 2 + r('by', i) * 14, rr = i % 2 ? 1 : 2; for (let a = 0; a < 8; a++) P(bx + Math.round(Math.cos(a / 8 * 6.28) * rr), by + Math.round(Math.sin(a / 8 * 6.28) * rr), 'C'); P(bx - (rr - 1), by - (rr - 1), 'w'); }
    if (e === 'leaves') for (let i = 0; i < 4; i++) { const lx = 3 + r('l', i) * 26, ly = 3 + r('ly', i) * 22; P(lx, ly, 'g'); P(lx + 1, ly, 'g'); P(lx + 1, ly - 1, 'e'); P(lx, ly + 1, 'G'); }
    if (e === 'chains') for (let i = 0; i < 9; i++) { const cx = 4 + i * 3, cy = 18 + Math.round(Math.sin(i * 0.8) * 2); P(cx, cy, 'l'); P(cx + 1, cy, 's'); P(cx, cy + 1, 's'); }
    if (e === 'runes') for (let i = 0; i < 5; i++) { const rx = 5 + r('r', i) * 22, ry = 10 + r('ry', i) * 16; P(rx, ry, o.c3 || 'c'); P(rx + 1, ry + 1, o.c3 || 'c'); P(rx - 1, ry + 1, o.c3 || 'c'); P(rx, ry + 2, 'w'); }
    if (e === 'mist') { x.globalAlpha = 0.45; for (let i = 0; i < 26; i++) P(2 + r('m', i) * 28, 25 + r('my', i) * 6, i % 2 ? 'i' : 'l'); x.globalAlpha = 1; }
    if (e === 'crystals') for (let i = 0; i < 3; i++) { const kx = 6 + r('k', i) * 20, ky = 6 + r('ky', i) * 12; P(kx, ky - 2, 'w'); P(kx, ky - 1, 'C'); P(kx - 1, ky, 'c'); P(kx, ky, 'C'); P(kx + 1, ky, 'b'); P(kx, ky + 1, 'b'); }
    if (e === 'stars') for (let i = 0; i < 6; i++) { const sx = 1 + r('st', i) * 30, sy = 1 + r('sty', i) * 26; P(sx, sy, i % 3 ? 'Y' : 'w'); if (i % 2) { P(sx - 1, sy, 'a'); P(sx + 1, sy, 'a'); } }
    if (e === 'hearts') for (let i = 0; i < 3; i++) { const hx = 3 + r('h', i) * 24, hy = 2 + r('hy', i) * 14; for (const [dx, dy] of [[0, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [1, 3]]) P(hx + dx - 1, hy + dy, dy === 0 ? 'M' : 'm'); }
    if (e === 'orbit') for (let a = 0; a < 40; a++) { const t = a / 40 * 6.28; P(16 + Math.cos(t) * 14, 16 + Math.sin(t) * 4, a % 5 === 0 ? 'w' : (o.c3 || 'Y')); }
    if (e === 'wisps') for (let i = 0; i < 3; i++) { const wx = 4 + r('w', i) * 24, wy = 4 + r('wy', i) * 18; P(wx, wy, 'i'); P(wx + 1, wy - 1, 'u'); P(wx + 2, wy - 1, 'C'); P(wx + 3, wy - 2, 'w'); }
    if (e === 'snow') for (let i = 0; i < 7; i++) { const sx = 1 + r('sn', i) * 30, sy = 1 + r('sny', i) * 28; P(sx, sy, 'w'); }
    if (e === 'bolts') for (let i = 0; i < 2; i++) { let bx = 6 + r('z', i) * 20, by = 2 + r('zy', i) * 6; for (let s = 0; s < 6; s++) { P(bx, by, s % 2 ? 'Y' : 'w'); bx += s % 2 ? 1 : -1; by += 1; } }
    if (e === 'notes') for (let i = 0; i < 3; i++) { const nx = 3 + r('n', i) * 24, ny = 3 + r('ny', i) * 12; P(nx, ny + 2, 'k'); P(nx + 1, ny + 2, 'k'); P(nx + 1, ny, 'k'); P(nx + 1, ny + 1, 'k'); P(nx + 2, ny, 'k'); }
    if (e === 'static') { for (let i = 0; i < 30; i++) P(r('ns', i) * 32, r('nsy', i) * 32, i % 3 ? 'l' : 'w'); }
    if (e === 'pixels') for (let i = 0; i < 6; i++) { const qx = 1 + r('q', i) * 28, qy = 1 + r('qy', i) * 26, qc = i % 3 === 0 ? 'x' : i % 3 === 1 ? 'c' : (o.c3 || 'g'); P(qx, qy, qc); P(qx + 1, qy, qc); P(qx, qy + 1, qc); P(qx + 1, qy + 1, qc); }
    if (e === 'split') { const im = x.getImageData(0, 0, CRW, CRW), d = im.data, solid = (xx, yy) => xx >= 0 && xx < CRW && d[(yy * CRW + xx) * 4 + 3] > 0;
      const add = []; for (let yy = 0; yy < CRW; yy++) for (let xx = 0; xx < CRW; xx++) if (!solid(xx, yy)) { if (solid(xx + 2, yy) && !solid(xx + 1, yy)) add.push([xx, yy, 'x']); else if (solid(xx - 2, yy) && !solid(xx - 1, yy)) add.push([xx, yy, 'c']); }
      x.globalAlpha = 0.8; for (const [xx, yy, cc] of add) P(xx, yy, cc); x.globalAlpha = 1; }
    if (e === 'shadow') { x.globalAlpha = 0.55; for (let i = 0; i < 18; i++) P(4 + r('sh', i) * 24, 6 + r('shy', i) * 24, i % 2 ? 'V' : 'k'); x.globalAlpha = 1; }
  }
}

// build the picture for a look (cached by the look text)
const CREATURE_CACHE = new Map();
function makeCreature(look, catId, seedName) {
  const key = look + '|' + catId + '|' + seedName;
  if (CREATURE_CACHE.has(key)) return CREATURE_CACHE.get(key);
  const o = parseLook(look), cat = CAT[catId] || CATS[0], seed = seedName || look;
  const G = creatureGrid();
  G.K = { s: 0.72, m: 0.86, l: 1 }[o.size || 'm'];
  const side = ['quad', 'serpent', 'fish', 'insect', 'dragon', 'snail'].includes(o.body);
  G.flip = side && hash(seed, 'flip') < 0.5;
  const body = BODIES[o.body] || BODIES.blob;
  // the body tells us where things go; draw wings and tail BEHIND it first, so draw the body twice (once to get anchors)
  const probe = creatureGrid(); probe.K = G.K; probe.flip = G.flip; const A = body(probe);
  if (o.wings && o.wings !== 'none') drawWings(G, A, o.wings);
  if (o.tail && o.tail !== 'none') drawTail(G, A, o.tail);
  body(G);
  applyPattern(G, o.pat, seed, A);
  if (o.ears && o.ears !== 'none') drawEars(G, A, o.ears);
  if (o.horns && o.horns !== 'none') drawHorns(G, A, o.horns);
  drawFace(G, A, o, seed);
  const c1 = o.c1 || cat.c1, c2 = o.c2 || cat.c2, c3 = o.c3 || cat.c3;
  const colours = { 1: c1, 2: c2, 3: c3, 4: 'w', 5: 'k', 6: 'X', 7: shade(c3, 0.35), 8: o.c2 === 'W' ? 'q' : shade(c2, 0.45), 9: shade(c1, 0.4),
    10: shade(c2, -0.15), 11: shade(c1, -0.65), 12: 'a', 13: shade(c3, 0.55) };
  if (colours[5] === col(c1)) colours[5] = 'w';
  const outline = mix(shade(c1, -0.7), '#140c1c', 0.55);
  const c = paintCreature(G, colours, outline);
  drawExtras(c, o.x, o, seed, A, G);
  CREATURE_CACHE.set(key, c); return c;
}
// a hand-drawn picture (rows of colour letters) for special cards
function makeArt(rows, key) { return sprCanvas(rows, 'art:' + key); }
