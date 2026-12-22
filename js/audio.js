// Music and sound effects, all made in code with WebAudio (no sound files).
// Each place has a TRACK: speed, scale, chords and instruments; the tune itself is grown from the track's name,
// so every god world has its own melody. Sound starts after the first key/click (a browser rule).
let AC = null, MASTER = null, MUS = null, FXB = null;
audioWake = function () {
  if (!AC) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    MASTER = AC.createGain(); MASTER.connect(AC.destination);
    const comp = AC.createDynamicsCompressor(); comp.connect(MASTER);
    MUS = AC.createGain(); MUS.connect(comp); FXB = AC.createGain(); FXB.connect(comp);
    setVolumes();
  }
  if (AC.state === 'suspended') AC.resume();
  if (WANT_TRACK && !CUR_TRACK) playMusic(WANT_TRACK);
};
function setVolumes() { if (!AC) return; MUS.gain.value = (SV.opts.music ?? 0.6) * 0.5; FXB.gain.value = (SV.opts.sfx ?? 0.8) * 0.7; }

function note(freq, start, dur, o = {}) {
  if (!AC) return;
  const osc = AC.createOscillator(), gn = AC.createGain();
  osc.type = o.wave || 'square'; osc.frequency.setValueAtTime(freq, start);
  if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slide), start + dur);
  if (o.vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = 5.5; lg.gain.value = freq * 0.012; l.connect(lg); lg.connect(osc.frequency); l.start(start); l.stop(start + dur + 0.1); }
  const v = o.vol ?? 0.2, a = o.attack ?? 0.005, rel = o.release ?? 0.08;
  gn.gain.setValueAtTime(0, start); gn.gain.linearRampToValueAtTime(v, start + a);
  gn.gain.setValueAtTime(v, start + Math.max(a, dur - rel)); gn.gain.linearRampToValueAtTime(0, start + dur);
  let out = gn;
  if (o.filter) { const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.filter; gn.connect(f); out = f; }
  osc.connect(gn); out.connect(o.bus || FXB); osc.start(start); osc.stop(start + dur + 0.02);
}
let NOISE_BUF = null;
function noiseHit(start, dur, o = {}) {
  if (!AC) return;
  if (!NOISE_BUF) { NOISE_BUF = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NOISE_BUF.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = AC.createBufferSource(), gn = AC.createGain(), f = AC.createBiquadFilter();
  s.buffer = NOISE_BUF; f.type = o.type || 'highpass'; f.frequency.value = o.freq || 4000;
  gn.gain.setValueAtTime(o.vol ?? 0.15, start); gn.gain.exponentialRampToValueAtTime(0.001, start + dur);
  s.connect(f); f.connect(gn); gn.connect(o.bus || FXB); s.start(start); s.stop(start + dur + 0.02);
}
const hz = n => 440 * Math.pow(2, (n - 69) / 12);   // MIDI note number -> frequency

// ---------- sound effects ----------
const SFX = {
  blip: t => note(880, t, 0.03, { vol: 0.05 }),
  move: t => note(660, t, 0.04, { vol: 0.08 }),
  select: t => { note(880, t, 0.05, { vol: 0.1 }); note(1320, t + 0.05, 0.07, { vol: 0.1 }); },
  open: t => { note(520, t, 0.05, { vol: 0.1 }); note(780, t + 0.04, 0.06, { vol: 0.1 }); },
  close: t => { note(780, t, 0.05, { vol: 0.1 }); note(520, t + 0.04, 0.06, { vol: 0.1 }); },
  talk: t => note(600, t, 0.04, { vol: 0.08, wave: 'triangle' }),
  error: t => { note(180, t, 0.12, { vol: 0.15, wave: 'sawtooth' }); note(150, t + 0.12, 0.15, { vol: 0.15, wave: 'sawtooth' }); },
  door: t => { noiseHit(t, 0.12, { type: 'lowpass', freq: 900, vol: 0.2 }); note(140, t, 0.1, { vol: 0.12, wave: 'triangle' }); },
  portal: t => { for (let i = 0; i < 12; i++) note(hz(60 + i * 2), t + i * 0.05, 0.25, { vol: 0.07, wave: 'sine' }); noiseHit(t, 0.9, { type: 'bandpass', freq: 2000, vol: 0.08 }); },
  coin: t => { note(988, t, 0.06, { vol: 0.1 }); note(1319, t + 0.06, 0.18, { vol: 0.1 }); },
  buy: t => { note(784, t, 0.06, { vol: 0.1 }); note(988, t + 0.06, 0.06, { vol: 0.1 }); note(1319, t + 0.12, 0.2, { vol: 0.1 }); },
  secret: t => [72, 76, 79, 84, 88].forEach((n, i) => note(hz(n), t + i * 0.07, 0.25, { vol: 0.09, wave: 'triangle' })),
  quest: t => [67, 72, 76, 79, 84].forEach((n, i) => note(hz(n), t + i * 0.09, i === 4 ? 0.6 : 0.15, { vol: 0.11, wave: 'square', filter: 3000 })),
  levelup: t => [60, 64, 67, 72, 67, 72, 76].forEach((n, i) => note(hz(n), t + i * 0.08, 0.2, { vol: 0.1 })),
  // packs
  shake: t => noiseHit(t, 0.08, { type: 'bandpass', freq: 1800, vol: 0.12 }),
  tear: t => { noiseHit(t, 0.35, { type: 'highpass', freq: 2500, vol: 0.25 }); note(300, t, 0.3, { slide: 1200, vol: 0.05, wave: 'sawtooth' }); },
  flip: t => { noiseHit(t, 0.06, { type: 'highpass', freq: 5000, vol: 0.12 }); note(700, t, 0.06, { vol: 0.06, wave: 'triangle' }); },
  newcard: t => { note(1047, t, 0.08, { vol: 0.1 }); note(1568, t + 0.08, 0.16, { vol: 0.1 }); },
  dup: t => note(392, t, 0.12, { vol: 0.08, wave: 'triangle' }),
  rare: t => [72, 76, 79].forEach((n, i) => note(hz(n), t + i * 0.08, 0.4, { vol: 0.1, wave: 'triangle' })),
  epic: t => [69, 73, 76, 81, 85].forEach((n, i) => note(hz(n), t + i * 0.07, 0.5, { vol: 0.1, wave: 'square', filter: 2500 })),
  legendary: t => { [60, 67, 72, 76, 79, 84].forEach((n, i) => note(hz(n), t + i * 0.1, 0.9, { vol: 0.09, wave: 'sawtooth', filter: 2200, vib: true })); noiseHit(t, 1.4, { type: 'bandpass', freq: 6000, vol: 0.06 }); },
  mythical: t => { [48, 55, 60, 64, 67, 72, 76, 79, 84, 88].forEach((n, i) => note(hz(n), t + i * 0.09, 1.4, { vol: 0.08, wave: i % 2 ? 'sawtooth' : 'triangle', filter: 2600, vib: true })); noiseHit(t, 2, { type: 'bandpass', freq: 7000, vol: 0.07 }); note(hz(36), t, 2, { vol: 0.2, wave: 'sine' }); },
  // battle
  hit: t => { noiseHit(t, 0.12, { type: 'lowpass', freq: 1800, vol: 0.3 }); note(160, t, 0.1, { slide: 60, vol: 0.2, wave: 'square' }); },
  crit: t => { noiseHit(t, 0.25, { type: 'lowpass', freq: 3000, vol: 0.35 }); note(400, t, 0.2, { slide: 50, vol: 0.2, wave: 'sawtooth' }); note(1200, t, 0.08, { vol: 0.1 }); },
  miss: t => note(600, t, 0.15, { slide: 300, vol: 0.08, wave: 'sine' }),
  heal: t => [72, 76, 79, 84].forEach((n, i) => note(hz(n), t + i * 0.06, 0.2, { vol: 0.08, wave: 'sine' })),
  buff: t => note(400, t, 0.3, { slide: 900, vol: 0.1, wave: 'triangle' }),
  debuff: t => note(700, t, 0.3, { slide: 200, vol: 0.1, wave: 'triangle' }),
  shield: t => { note(300, t, 0.25, { vol: 0.1, wave: 'triangle', vib: true }); note(450, t, 0.25, { vol: 0.08, wave: 'triangle' }); },
  burn: t => noiseHit(t, 0.4, { type: 'bandpass', freq: 900, vol: 0.2 }),
  soak: t => { for (let i = 0; i < 4; i++) note(hz(80 - i * 3), t + i * 0.05, 0.08, { vol: 0.06, wave: 'sine' }); },
  poison: t => { note(220, t, 0.3, { vol: 0.1, wave: 'sawtooth', vib: true, filter: 800 }); },
  curse: t => { note(hz(50), t, 0.6, { vol: 0.12, wave: 'sawtooth', filter: 600, vib: true }); note(hz(51), t, 0.6, { vol: 0.1, wave: 'sawtooth', filter: 600 }); },
  sleep: t => [79, 76, 72].forEach((n, i) => note(hz(n), t + i * 0.15, 0.2, { vol: 0.07, wave: 'sine' })),
  charm: t => [84, 88, 91].forEach((n, i) => note(hz(n), t + i * 0.06, 0.2, { vol: 0.07, wave: 'sine' })),
  stun: t => { for (let i = 0; i < 5; i++) note(1200 - i * 100, t + i * 0.04, 0.04, { vol: 0.06 }); },
  faint: t => note(400, t, 0.8, { slide: 60, vol: 0.15, wave: 'triangle' }),
  win: t => [72, 72, 72, 76, 79, 76, 79, 84].forEach((n, i) => note(hz(n), t + i * 0.11, i === 7 ? 0.7 : 0.1, { vol: 0.11, wave: 'square', filter: 3000 })),
  lose: t => [67, 66, 65, 64].forEach((n, i) => note(hz(n - 12), t + i * 0.25, i === 3 ? 0.8 : 0.24, { vol: 0.12, wave: 'triangle' })),
  run: t => { for (let i = 0; i < 4; i++) note(500 + i * 120, t + i * 0.05, 0.05, { vol: 0.06 }); },
  // big moments
  transform: t => { for (let i = 0; i < 24; i++) note(hz(48 + i * 2), t + i * 0.08, 0.6, { vol: 0.05, wave: i % 3 ? 'sine' : 'sawtooth', filter: 3000 }); noiseHit(t + 1.6, 1.5, { type: 'bandpass', freq: 3000, vol: 0.15 }); note(hz(36), t + 1.9, 2.5, { vol: 0.25, wave: 'sine' }); },
  rumble: t => { note(hz(30), t, 1.5, { vol: 0.25, wave: 'sawtooth', filter: 200 }); noiseHit(t, 1.5, { type: 'lowpass', freq: 300, vol: 0.2 }); },
  godvoice: t => { note(hz(41), t, 1.2, { vol: 0.12, wave: 'sawtooth', filter: 500, vib: true }); note(hz(48), t, 1.2, { vol: 0.08, wave: 'triangle', vib: true }); },
  gate: t => [60, 63, 67, 70, 74].forEach((n, i) => note(hz(n), t + i * 0.1, 0.8, { vol: 0.08, wave: 'sine', vib: true })),
};
let LAST_SFX = {};
function sfx(name) {
  if (!AC || !SFX[name]) return;
  if (LAST_SFX[name] && AC.currentTime - LAST_SFX[name] < 0.03) return; LAST_SFX[name] = AC.currentTime;
  try { SFX[name](AC.currentTime + 0.01); } catch (e) {}
}

// ---------- music ----------
// scales (steps above the root), chord progressions are scale degrees
const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11],
  phrygian: [0, 1, 3, 5, 7, 8, 10], harm: [0, 2, 3, 5, 7, 8, 11], penta: [0, 2, 4, 7, 9, 12, 14], whole: [0, 2, 4, 6, 8, 10, 12], mixo: [0, 2, 4, 5, 7, 9, 10] };
const TRACKS = {
  title: { bpm: 84, root: 57, scale: 'minor', prog: [0, 5, 2, 6], lead: 'triangle', pad: 'sawtooth', drums: 'soft', dens: 0.4 },
  home: { bpm: 92, root: 60, scale: 'major', prog: [0, 3, 4, 0], lead: 'triangle', pad: 'sine', drums: 'soft', dens: 0.55 },
  town: { bpm: 112, root: 62, scale: 'major', prog: [0, 4, 5, 3], lead: 'square', pad: 'triangle', drums: 'pop', dens: 0.7 },
  school: { bpm: 124, root: 65, scale: 'mixo', prog: [0, 6, 3, 4], lead: 'square', pad: 'triangle', drums: 'pop', dens: 0.75 },
  shop: { bpm: 100, root: 63, scale: 'dorian', prog: [0, 3, 0, 4], lead: 'triangle', pad: 'sine', drums: 'swing', dens: 0.6 },
  mystery: { bpm: 70, root: 55, scale: 'phrygian', prog: [0, 1, 0, 6], lead: 'sine', pad: 'sawtooth', drums: 'none', dens: 0.3 },
  battle: { bpm: 150, root: 57, scale: 'harm', prog: [0, 5, 3, 4], lead: 'square', pad: 'sawtooth', drums: 'battle', dens: 0.85 },
  boss: { bpm: 162, root: 52, scale: 'phrygian', prog: [0, 1, 5, 4], lead: 'sawtooth', pad: 'sawtooth', drums: 'battle', dens: 0.9 },
  transform: { bpm: 76, root: 50, scale: 'lydian', prog: [0, 1, 4, 5], lead: 'sine', pad: 'sawtooth', drums: 'none', dens: 0.45 },
  'world-water': { bpm: 88, root: 62, scale: 'lydian', prog: [0, 4, 5, 3], lead: 'sine', pad: 'triangle', drums: 'soft', dens: 0.5 },
  'world-fire': { bpm: 136, root: 52, scale: 'harm', prog: [0, 5, 6, 4], lead: 'sawtooth', pad: 'square', drums: 'battle', dens: 0.8 },
  'world-nature': { bpm: 98, root: 60, scale: 'penta', prog: [0, 3, 4, 0], lead: 'triangle', pad: 'sine', drums: 'soft', dens: 0.6 },
  'world-cursed': { bpm: 64, root: 50, scale: 'harm', prog: [0, 1, 0, 6], lead: 'sawtooth', pad: 'sawtooth', drums: 'none', dens: 0.35 },
  'world-magic': { bpm: 108, root: 64, scale: 'whole', prog: [0, 2, 1, 3], lead: 'triangle', pad: 'sine', drums: 'swing', dens: 0.65 },
  'world-universal': { bpm: 72, root: 53, scale: 'lydian', prog: [0, 6, 4, 1], lead: 'sine', pad: 'sawtooth', drums: 'none', dens: 0.4 },
  'world-cute': { bpm: 128, root: 67, scale: 'major', prog: [0, 3, 4, 3], lead: 'square', pad: 'triangle', drums: 'pop', dens: 0.8 },
  'world-heavenly': { bpm: 80, root: 62, scale: 'major', prog: [0, 4, 3, 4], lead: 'sine', pad: 'triangle', drums: 'none', dens: 0.45 },
  'world-demonic': { bpm: 140, root: 48, scale: 'phrygian', prog: [0, 1, 0, 5], lead: 'sawtooth', pad: 'sawtooth', drums: 'battle', dens: 0.75 },
  'world-glitch': { bpm: 92, root: 49, scale: 'whole', prog: [0, 6, 1, 5], lead: 'square', pad: 'sawtooth', drums: 'swing', dens: 0.55 },
  forest: { bpm: 70, root: 55, scale: 'dorian', prog: [0, 5, 3, 6], lead: 'triangle', pad: 'sine', drums: 'none', dens: 0.35 },
  'world-spirits': { bpm: 76, root: 57, scale: 'dorian', prog: [0, 6, 5, 6], lead: 'sine', pad: 'sine', drums: 'none', dens: 0.4 },
};
let CUR_TRACK = null, WANT_TRACK = null, MUS_NEXT = 0, MUS_STEP = 0, MUS_GAIN = null, MUS_TIMER = null;
function playMusic(name) {
  if (!TRACKS[name]) name = 'town';
  WANT_TRACK = name; if (!AC || CUR_TRACK === name) return;
  if (MUS_GAIN) { const old = MUS_GAIN; old.gain.setValueAtTime(old.gain.value, AC.currentTime); old.gain.linearRampToValueAtTime(0, AC.currentTime + 0.6); setTimeout(() => old.disconnect(), 800); }
  MUS_GAIN = AC.createGain(); MUS_GAIN.gain.setValueAtTime(0, AC.currentTime); MUS_GAIN.gain.linearRampToValueAtTime(1, AC.currentTime + 0.8); MUS_GAIN.connect(MUS);
  CUR_TRACK = name; MUS_NEXT = AC.currentTime + 0.1; MUS_STEP = 0;
  if (!MUS_TIMER) MUS_TIMER = setInterval(musicTick, 60);
}
function musicTick() {
  if (!AC || !CUR_TRACK || document.hidden) return;
  const T = TRACKS[CUR_TRACK], st = 60 / T.bpm / 4, sc = SCALES[T.scale], bus = MUS_GAIN;
  const deg = (d, oct = 0) => T.root + sc[((d % 7) + 7) % 7] + 12 * (Math.floor(d / 7) + oct);
  while (MUS_NEXT < AC.currentTime + 0.25) {
    const s = MUS_STEP, bar = Math.floor(s / 16) % 16, pos = s % 16, ch = T.prog[bar % T.prog.length], t = MUS_NEXT;
    // pad chord at the start of each bar
    if (pos === 0) for (const k of [0, 2, 4]) note(hz(deg(ch + k, -1)), t, st * 16, { wave: T.pad, vol: 0.028, attack: 0.25, release: 0.4, filter: 1200, bus });
    // bass
    if (pos % 4 === 0) note(hz(deg(ch, -2)), t, st * (pos % 8 === 0 ? 3 : 2), { wave: 'triangle', vol: 0.12, bus });
    // melody: grown from the track name (phrase repeats every 2 bars with a twist in the second half)
    const mb = bar % 2, h = hash(CUR_TRACK, mb, pos, bar >= 8 ? 1 : 0);
    if (h < T.dens * (pos % 2 ? 0.45 : 0.9)) {
      const step = Math.floor(hash(CUR_TRACK, 'n', mb, pos, Math.floor(bar / 4)) * 7) - 1;
      const len = pos % 4 === 0 && h < T.dens * 0.4 ? 3 : 1;
      note(hz(deg(ch + step + 2, 1)), t, st * len * 0.95, { wave: T.lead, vol: T.lead === 'square' || T.lead === 'sawtooth' ? 0.035 : 0.06, filter: T.lead === 'sine' ? 0 : 2600, vib: len > 1, bus });
    }
    // sparkle arpeggio on quiet tracks
    if (T.drums === 'none' && pos % 2 === 0 && hash(CUR_TRACK, 'a', s % 32) < 0.5) note(hz(deg(ch + (pos / 2) % 4 * 2, 2)), t, st * 1.5, { wave: 'sine', vol: 0.02, bus });
    // drums
    const D = T.drums;
    if (D === 'pop' || D === 'swing' || D === 'battle' || D === 'soft') {
      if (pos % 8 === 0 || (D === 'battle' && pos % 4 === 0) || (D === 'pop' && pos === 10)) { note(150, t, 0.12, { slide: 45, wave: 'sine', vol: D === 'soft' ? 0.12 : 0.22, bus }); }
      if (pos % 8 === 4 && D !== 'soft') noiseHit(t, 0.12, { type: 'bandpass', freq: 1800, vol: 0.09, bus });
      if (D !== 'soft' && pos % 2 === (D === 'swing' ? 1 : 0)) noiseHit(t, 0.03, { type: 'highpass', freq: 7000, vol: D === 'battle' ? 0.04 : 0.025, bus });
    }
    MUS_STEP++; MUS_NEXT += st * (T.drums === 'swing' && MUS_STEP % 2 ? 1.18 : T.drums === 'swing' ? 0.82 : 1);
  }
}
function stopMusic() { if (MUS_GAIN && AC) { MUS_GAIN.gain.linearRampToValueAtTime(0, AC.currentTime + 0.5); } CUR_TRACK = null; }
