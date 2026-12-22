// The pixel font (drawn in code, no internet needed): capitals, numbers, signs and a few game symbols.
// Each letter is 5 rows; '#' = a pixel. Text is shown in capitals.
const FONT_ROWS = {
  A: '.##.|#..#|####|#..#|#..#', B: '###.|#..#|###.|#..#|###.', C: '.###|#...|#...|#...|.###', D: '###.|#..#|#..#|#..#|###.',
  E: '####|#...|###.|#...|####', F: '####|#...|###.|#...|#...', G: '.###|#...|#.##|#..#|.###', H: '#..#|#..#|####|#..#|#..#',
  I: '###|.#.|.#.|.#.|###', J: '..##|...#|...#|#..#|.##.', K: '#..#|#.#.|##..|#.#.|#..#', L: '#...|#...|#...|#...|####',
  M: '#...#|##.##|#.#.#|#...#|#...#', N: '#..#|##.#|#.##|#..#|#..#', O: '.##.|#..#|#..#|#..#|.##.', P: '###.|#..#|###.|#...|#...',
  Q: '.##.|#..#|#..#|#.#.|.#.#', R: '###.|#..#|###.|#.#.|#..#', S: '.###|#...|.##.|...#|###.', T: '#####|..#..|..#..|..#..|..#..',
  U: '#..#|#..#|#..#|#..#|.##.', V: '#...#|#...#|.#.#.|.#.#.|..#..', W: '#...#|#...#|#.#.#|##.##|#...#', X: '#..#|#..#|.##.|#..#|#..#',
  Y: '#...#|.#.#.|..#..|..#..|..#..', Z: '####|...#|.##.|#...|####',
  0: '.##.|#.##|#..#|##.#|.##.', 1: '.#.|##.|.#.|.#.|###', 2: '###.|...#|.##.|#...|####', 3: '###.|...#|.##.|...#|###.',
  4: '#..#|#..#|####|...#|...#', 5: '####|#...|###.|...#|###.', 6: '.##.|#...|###.|#..#|.##.', 7: '####|...#|..#.|.#..|.#..',
  8: '.##.|#..#|.##.|#..#|.##.', 9: '.##.|#..#|.###|...#|.##.',
  '.': '.|.|.|.|#', ',': '..|..|..|.#|#.', '!': '#|#|#|.|#', '?': '###.|...#|.##.|....|.#..', "'": '#|#|.|.|.',
  '"': '#.#|#.#|...|...|...', '-': '...|...|###|...|...', '+': '...|.#.|###|.#.|...', ':': '.|#|.|#|.', ';': '..|.#|..|.#|#.',
  '/': '...#|..#.|.#..|#...|....', '(': '.#|#.|#.|#.|.#', ')': '#.|.#|.#|.#|#.', '%': '#..#|...#|.##.|#...|#..#',
  '*': '...|#.#|.#.|#.#|...', '=': '...|###|...|###|...', '<': '..#|.#.|#..|.#.|..#', '>': '#..|.#.|..#|.#.|#..',
  '&': '.#..|#.#.|.#..|#.#.|.#.#', '#': '.#.#.|#####|.#.#.|#####|.#.#.', '_': '....|....|....|....|####', '$': '.###|##..|.##.|..##|###.',
  // game symbols: heart, star, coin, arrow, dot, card, up, down, sword, shield
  '♥': '.#.#.|#####|#####|.###.|..#..', '★': '..#..|#####|.###.|.#.#.|#...#', '©': '.###.|#.#.#|#.#.#|#.#.#|.###.',
  '►': '#..|##.|###|##.|#..', '•': '...|.#.|###|.#.|...', '▲': '..#..|.###.|#####|.....|.....', '▼': '.....|.....|#####|.###.|..#..',
  '†': '..#..|.###.|..#..|..#..|..#..', '¤': '#####|#...#|#.#.#|#...#|#####',
};
const FONT = {};
for (const ch in FONT_ROWS) {
  const rows = FONT_ROWS[ch].split('|');
  FONT[ch] = { w: rows[0].length, px: [] };
  rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') FONT[ch].px.push(x, y); });
}
const FONT_H = 5, LINE_H = 8;
function charW(ch) { if (ch === ' ') return 3; const f = FONT[ch] || FONT['?']; return f.w + 1; }
function textW(s, scale = 1) { s = String(s).toUpperCase(); let w = 0; for (const ch of s) w += charW(ch); return Math.max(0, w - 1) * scale; }
// draw text. o: { align: 'left'|'center'|'right', scale, shadow: colour, outline: colour }
function text(s, x, y, c = 'W', o = {}) {
  s = String(s).toUpperCase(); const sc = o.scale || 1;
  if (o.align === 'center') x -= textW(s, sc) / 2; else if (o.align === 'right') x -= textW(s, sc);
  x = Math.round(x); y = Math.round(y);
  if (o.outline) { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]]) textRaw(s, x + dx * sc, y + dy * sc, o.outline, sc); }
  if (o.shadow) textRaw(s, x + sc, y + sc, o.shadow, sc);
  textRaw(s, x, y, c, sc);
}
function textRaw(s, x, y, c, sc) {
  g.fillStyle = col(c);
  for (const ch of s) {
    if (ch === ' ') { x += 3 * sc; continue; }
    const f = FONT[ch] || FONT['?'];
    for (let i = 0; i < f.px.length; i += 2) g.fillRect(x + f.px[i] * sc, y + f.px[i + 1] * sc, sc, sc);
    x += (f.w + 1) * sc;
  }
}
// split text into lines that fit a width
function wrap(s, width, scale = 1) {
  const out = [];
  for (const para of String(s).toUpperCase().split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const t = line ? line + ' ' + word : word;
      if (textW(t, scale) > width && line) { out.push(line); line = word; } else line = t;
    }
    out.push(line);
  }
  return out;
}
function textBox(s, x, y, width, c = 'W', o = {}) {   // wrapped text; returns the height used
  const lines = wrap(s, width, o.scale || 1), lh = (o.lh || LINE_H) * (o.scale || 1);
  lines.forEach((l, i) => text(l, o.align === 'center' ? x + width / 2 : x, y + i * lh, c, o));
  return lines.length * lh;
}
