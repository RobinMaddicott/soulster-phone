// Turn-based battles. You fight AS your soul form (or, before your first transformation, as "Spark":
// you and your favourite card fighting together). Data-driven: a fighter is plain data, so online battles
// could be added later by sending the chosen actions over the internet.
const STATUS = {
  burn: { name: 'BURN', c: '#ff7a20', turns: 3, dot: 0.06, info: 'loses health every turn' },
  soak: { name: 'SOAK', c: '#3aa0ff', turns: 3, atk: 0.75, info: 'hits weaker' },
  poison: { name: 'POISON', c: '#9be05a', turns: 4, dot: 0.08, info: 'loses health every turn' },
  curse: { name: 'CURSE', c: '#b26bff', turns: 4, def: 0.65, dot: 0.03, info: 'lower defence' },
  sleep: { name: 'SLEEP', c: '#c8d8ff', turns: 2, skip: 1, info: 'cannot move' },
  charm: { name: 'CHARM', c: '#ff8ab8', turns: 2, skip: 0.5, info: 'may skip a turn' },
  stun: { name: 'STUN', c: '#fee761', turns: 1, skip: 0.6, info: 'may skip a turn' },
};
// each category's signature move (for soul forms after a transformation)
const SIGNATURE = {
  water: { n: 'Tidal Crash', fx: 'soak', p: 1.4 }, fire: { n: 'Inferno', fx: 'burn', p: 1.35 }, nature: { n: 'Regrowth', fx: 'heal', p: 0, heal: 0.3, cure: true },
  cursed: { n: 'Black Hex', fx: 'curse', p: 1.1 }, magic: { n: 'Arcane Burst', fx: 'pierce', p: 1.4 }, universal: { n: 'Gravity Well', fx: 'stun', p: 1.2 },
  cute: { n: 'Adorable Gaze', fx: 'charm', p: 0.9 }, heavenly: { n: 'Holy Light', fx: 'drain', p: 1.25 }, demonic: { n: 'Pact Strike', fx: 'strike', p: 1.9, self: 0.1 },
  spirits: { n: 'Haunting', fx: 'sleep', p: 1.0 },
  glitch: { n: 'Rewrite', fx: 'pierce', p: 1.5 },
};
// passive abilities of soul forms, from the category
const PASSIVE = {
  water: ['Flowing Body', 'Heals a little every turn.'], fire: ['Hot Blood', 'Attacks hit 10% harder.'], nature: ['Deep Roots', 'Cannot be poisoned.'],
  cursed: ['Grudge', 'Hits harder when low on health.'], magic: ['Spell Memory', 'Abilities cool down faster.'], universal: ['Starlight', 'More critical hits.'],
  cute: ['Too Cute', 'Foes sometimes refuse to attack.'], heavenly: ['Blessed', 'Cannot be cursed.'], demonic: ['Infernal Pact', 'Steals a little health with every hit.'],
  spirits: ['Intangible', 'Sometimes dodges attacks.'],
  glitch: ['Flicker', 'Sometimes dodges. More critical hits.'],
};
const ITEMS = {
  potion: { name: 'Potion', price: 40, kind: 'use', heal: 0.5, desc: 'Heals half your health.' },
  bigpotion: { name: 'Mega Potion', price: 110, kind: 'use', heal: 1, desc: 'Heals all your health.' },
  cleanse: { name: 'Fizzy Cleanse', price: 50, kind: 'use', cure: true, desc: 'Cures burn, poison, curse...' },
  smoke: { name: 'Smoke Bomb', price: 60, kind: 'use', flee: true, desc: 'Escape any normal battle.' },
  charm: { name: 'Lucky Charm', price: 150, kind: 'lucky', desc: 'Your next pack has double rare odds.' },
  cap: { name: 'Red Cap', price: 80, kind: 'hat', colour: '#e43b44', desc: 'A cool red cap.' },
  beanie: { name: 'Blue Beanie', price: 80, kind: 'hat', colour: '#3b5dc9', desc: 'Warm and stylish.' },
  goldhat: { name: 'Golden Crown Hat', price: 500, kind: 'hat', colour: '#ffcf40', desc: 'For card royalty.' },
  shades: { name: 'Shades', price: 90, kind: 'glasses', colour: '#1a1020', desc: 'Very cool sunglasses.' },
  starglasses: { name: 'Star Glasses', price: 160, kind: 'glasses', colour: '#ff5ad2', desc: 'Pink star-shaped glasses.' },
  cape: { name: 'Hero Cape', price: 200, kind: 'cape', colour: '#e43b44', desc: 'A red cape that flaps when you walk.' },
  nightcape: { name: 'Night Cape', price: 260, kind: 'cape', colour: '#29366f', desc: 'Dark blue, with mystery.' },
  goldcape: { name: 'Golden Cape', price: 600, kind: 'cape', colour: '#ffcf40', desc: 'Shiny! Very shiny.' },
};

// ---------- your strength ----------
function formCard() { return CARD[SV.soul] || CARD[SV.spark] || CARDS[0]; }
function playerStats() {
  const c = formCard(), soul = !!SV.soul, k = soul ? 1 : 0.55, L = SV.level;
  return { maxHp: Math.round(40 + L * 9 + c.def * 1.1 * k), atk: Math.round(7 + L * 2.2 + c.atk * 0.55 * k), def: Math.round(5 + L * 1.6 + c.def * 0.45 * k) };
}
function playerHp() { const m = playerStats().maxHp; if (SV.hp === null || SV.hp === undefined || SV.hp > m) SV.hp = m; return SV.hp; }
function playerHpLow() { return playerHp() < playerStats().maxHp; }
function healPlayer() { SV.hp = playerStats().maxHp; }
function xpNeed(L) { return 20 + L * 25; }
function playerFighter() {
  const s = playerStats(), c = formCard(), soul = !!SV.soul;
  const moves = [{ n: 'Attack', fx: 'strike', p: 1, basic: true }, { n: c.ab, fx: c.fx, p: abilityPower(c.fx), cd: soul ? 2 : 3 }];
  if (soul) moves.push(Object.assign({ cd: 3, sig: true }, SIGNATURE[c.cat]));
  return { side: 'you', name: SV.name, look: playerLook(), card: c, cat: c.cat, level: SV.level, maxHp: s.maxHp, hp: playerHp(), atk: s.atk, def: s.def, moves, cool: {}, status: {}, stage: { atk: 0, def: 0 }, guard: 0,
    passive: soul ? c.cat : null, soul };
}
function abilityPower(fx) { return { strike: 1.6, multi: 0.6, pierce: 1.3, drain: 1.1, burn: 0.9, soak: 0.9, poison: 0.5, curse: 0.6, sleep: 0, charm: 0.5, stun: 0.9, heal: 0, shield: 0, boost: 0, guard: 0 }[fx] ?? 1; }
function enemyFighter(o) {
  const list = cardsOf(o.form.cat).filter(c => c.r === o.form.r), c = o.card ? CARD[o.card] : list[(o.form.k || 0) % list.length];
  const L = o.level, boss = o.boss ? 1.35 : 1;
  const moves = [{ n: 'Attack', fx: 'strike', p: 1, basic: true }, { n: c.ab, fx: c.fx, p: abilityPower(c.fx), cd: 3 }];
  if (L >= 6 || o.boss) moves.push(Object.assign({ cd: 4, sig: true }, SIGNATURE[c.cat]));
  const maxHp = Math.round((36 + L * 8.5 + c.def * 0.9) * boss);
  return { side: 'foe', name: o.name, look: o.look, creature: o.creatureOnly, card: c, cat: c.cat, level: L, maxHp, hp: maxHp, atk: Math.round((6 + L * 2 + c.atk * 0.45) * (o.boss ? 1.12 : 1)),
    def: Math.round(5 + L * 1.5 + c.def * 0.4), moves, cool: {}, status: {}, stage: { atk: 0, def: 0 }, guard: 0, style: o.style || 'aggressive', passive: o.boss ? c.cat : null, boss: o.boss };
}
const stageMult = s => (s >= 0 ? 1 + s * 0.25 : 1 / (1 - s * 0.25));

// start a battle: o = { id, name, look, form, level, style, coins, boss, noRun, music }. Returns 'win' | 'lose' | 'run'
function startBattle(o) {
  return new Promise(res => { pushScene(new BattleScene(o, res)); });
}

class BattleScene {
  constructor(o, done) {
    this.o = o; this.done = done; this.me = playerFighter(); this.foe = enemyFighter(o); this.overlay = false;
    this.msg = ''; this.menu = null; this.sel = 0; this.fx = []; this.nums = []; this.t = 0; this.intro = 0; this.shake = 0; this.flash = 0;
    this.anim = { you: { dx: 0, hit: 0, alpha: 1 }, foe: { dx: 0, hit: 0, alpha: 1 } }; this.result = null; this.turn = 0;
    this.charge = 0; this.qte = null; this.shots = []; this.banner = null; this.cine = 0; this.taunted = false; this.confetti = [];
    this.me.shown = this.me.hp; this.foe.shown = this.foe.hp;
  }
  enter() { this.prevMusic = CUR_TRACK || WANT_TRACK; playMusic(this.o.music || (this.o.boss ? 'boss' : 'battle')); sfx('select'); this.run(); }
  async run() {
    const me = this.me, foe = this.foe;
    await this.say(this.o.intro || (foe.name + ' wants to battle!'));
    await this.say(foe.name + ' calls ' + foe.card.n + '!');
    await this.say(me.soul ? 'Your soul burns as ' + me.card.n + '!' : 'Go, ' + me.card.n + '! (SPARK bond)');
    while (!this.result) {
      this.turn++;
      const act = await this.choose();
      if (act.run) {
        if (this.o.boss || this.o.noRun) { await this.say('You can\'t run from this battle!'); continue; }
        sfx('run'); await this.say('You got away safely!'); this.result = 'run'; break;
      }
      if (act.item) { await this.useItem(act.item); if (this.result) break; }
      // who moves first: you, unless the foe is a boss with higher level (then 50/50)
      const foeAct = this.aiChoose();
      const order = this.o.boss && rnd() < 0.4 ? [[foe, foeAct, me], [me, act, foe]] : [[me, act, foe], [foe, foeAct, me]];
      for (const [a, m, d] of order) { if (this.result) break; if (m.item) continue; await this.doMove(a, m.move, d); this.checkEnd(); }
      if (this.result) break;
      for (const f of [me, foe]) { await this.endTurn(f); this.checkEnd(); if (this.result) break; }
    }
    await this.finish();
  }
  checkEnd() { if (this.foe.hp <= 0) this.result = 'win'; else if (this.me.hp <= 0) this.result = 'lose'; }
  say(t, secs = 1.1) {
    this.msg = t; this.menu = null; BATTLE_LOG.push(t + ' [' + this.me.hp + '/' + this.foe.hp + ']'); if (BATTLE_LOG.length > 60) BATTLE_LOG.shift(); if (FAST) return Promise.resolve();
    return new Promise(res => { this.msgWait = { res, until: TIME + secs, min: TIME + 0.25 }; });
  }
  choose() {
    if (FAST || GAME_AUTO) { const m = this.me.moves.filter(m => !(this.me.cool[m.n] > 0)); return Promise.resolve({ move: m[m.length - 1] }); }
    this.msg = ''; return new Promise(res => { this.menu = { res }; this.sel = 0; });
  }
  menuItems() {
    const me = this.me, its = me.moves.map(m => ({ label: m.n, cd: me.cool[m.n] || 0, m }));
    if (this.charge >= 100) its.unshift({ label: 'SOUL BURST', m: { n: 'SOUL BURST', fx: 'pierce', p: 2.4, burst: true } });
    return [...its, { label: 'Defend', guard: true }, { label: 'Item', itemMenu: true }, { label: 'Run', run: true }];
  }
  update(dt) {
    this.t += dt; this.intro = Math.min(1, this.intro + dt * 2);
    for (const k of ['you', 'foe']) { const a = this.anim[k]; a.dx *= Math.pow(0.001, dt); a.hit = Math.max(0, a.hit - dt * 3); }
    this.shake = Math.max(0, this.shake - dt * 3); this.flash = Math.max(0, this.flash - dt * 3);
    this.fx = this.fx.filter(p => (p.t += dt) < p.life); this.nums = this.nums.filter(n => (n.t += dt) < 1.2);
    this.shots = this.shots.filter(s => (s.t += dt) < s.life); this.confetti = this.confetti.filter(p => (p.t += dt) < 3);
    if (this.banner) this.banner.t += dt; if (this.cine > 0) this.cine = Math.max(0, this.cine - dt);
    for (const f of [this.me, this.foe]) f.shown += (f.hp - f.shown) * Math.min(1, dt * 6);
    if (this.qte) { this.updateQte(dt); return; }
    if (this.msgWait) { const w = this.msgWait; if (TIME >= w.until || ((PRESS.a || PTR.click) && TIME > w.min)) { this.msgWait = null; w.res(); } return; }
    if (this.itemPick) { this.updateItems(); return; }
    if (!this.menu) return;
    const items = this.menuItems(), n = items.length;
    if (PRESS.left) { this.sel = (this.sel + n - 1) % n; sfx('move'); } if (PRESS.right) { this.sel = (this.sel + 1) % n; sfx('move'); }
    if (PRESS.up) { this.sel = (this.sel + n - 3) % n; sfx('move'); } if (PRESS.down) { this.sel = (this.sel + 3) % n; sfx('move'); }
    if (PRESS.a) this.pickMenu(items[this.sel]);
  }
  pickMenu(it) {
    if (!it || !this.menu) return;
    if (it.cd > 0) { sfx('error'); return; }
    sfx('select');
    const res = this.menu.res;
    if (it.run) { this.menu = null; res({ run: true }); }
    else if (it.guard) { this.menu = null; res({ move: { n: 'Defend', fx: 'defend', p: 0 } }); }
    else if (it.itemMenu) { const list = Object.keys(ITEMS).filter(k => ITEMS[k].kind === 'use' && SV.items[k] > 0); if (!list.length) { sfx('error'); this.msg = 'You have no items to use!'; return; } this.itemPick = { list, sel: 0, res }; this.menu = null; }
    else { this.menu = null; res({ move: it.m }); }
  }
  updateItems() {
    const ip = this.itemPick, n = ip.list.length;
    if (PRESS.up) { ip.sel = (ip.sel + n - 1) % n; sfx('move'); } if (PRESS.down) { ip.sel = (ip.sel + 1) % n; sfx('move'); }
    if (PRESS.b) { this.itemPick = null; this.menu = { res: ip.res }; sfx('close'); return; }
    if (PRESS.a) { const k = ip.list[ip.sel]; this.itemPick = null; sfx('select'); ip.res({ item: k }); }
  }
  async useItem(k) {
    const it = ITEMS[k], me = this.me; SV.items[k]--;
    if (it.flee) { if (this.o.boss || this.o.noRun) { await this.say('The smoke clears... you can\'t escape this one!'); return; } sfx('run'); await this.say('POOF! You vanish in smoke!'); this.result = 'run'; return; }
    if (it.heal) { const h = Math.round(me.maxHp * it.heal * (me.status.curse ? 0.5 : 1)); me.hp = Math.min(me.maxHp, me.hp + h); sfx('heal'); this.num(me, '+' + h, '#63c74d'); await this.say('You used a ' + it.name + '! +' + h + ' health.'); }
    if (it.cure) { me.status = {}; sfx('heal'); await this.say('You feel fresh and fizzy! All bad effects are gone.'); }
  }
  aiChoose() {
    const f = this.foe, me = this.me, ready = f.moves.filter(m => !(f.cool[m.n] > 0));
    const by = fx => ready.find(m => m.fx === fx || (m.heal && fx === 'heal'));
    const statusMove = ready.find(m => STATUS[m.fx] && m.fx !== 'sleep' || m.fx === 'sleep');
    const low = f.hp / f.maxHp;
    if (f.style === 'healer' && low < 0.45 && (by('heal') || by('drain'))) return { move: by('heal') || by('drain') };
    if (f.style === 'defensive' && low < 0.5 && rnd() < 0.35) return { move: by('shield') || by('guard') || { n: 'Defend', fx: 'defend', p: 0 } };
    if (f.style === 'trickster' && statusMove && !Object.keys(me.status).length && rnd() < 0.7) return { move: statusMove };
    const sig = ready.find(m => m.sig); if (sig && (f.style === 'aggressive' || rnd() < 0.5)) return { move: sig };
    const ab = ready.find(m => !m.basic && !m.sig); if (ab && rnd() < 0.55) return { move: ab };
    return { move: f.moves[0] };
  }
  num(f, s, c) { this.nums.push({ side: f.side, s, c, t: 0 }); }
  burst(f, colour, n = 14, kind = 'spark') { const [x, y] = this.pos(f); for (let i = 0; i < n; i++) this.fx.push({ x: x + 32, y: y + 30, vx: (rnd() - 0.5) * 120, vy: (rnd() - 0.7) * 110, c: colour, t: 0, life: 0.5 + rnd() * 0.4, kind }); }
  pos(f) { return f.side === 'you' ? [52, 58] : [262, 22]; }
  async doMove(a, m, d) {
    // can it move at all?
    for (const k of ['sleep', 'stun', 'charm']) if (a.status[k] && rnd() < STATUS[k].skip) {
      sfx(k); await this.say(a.name + (k === 'sleep' ? ' is fast asleep... Zzz' : k === 'stun' ? ' is stunned and can\'t move!' : ' is too charmed to fight!')); return;
    }
    if (d.passive === 'cute' && m.p > 0 && rnd() < 0.12) { sfx('charm'); await this.say(a.name + ' looks at ' + d.name + '... too cute! It refuses to attack.'); return; }
    if (m.fx === 'defend') { a.guard = 1; sfx('shield'); a.hp = Math.min(a.maxHp, a.hp + Math.round(a.maxHp * 0.05)); await this.say(a.name + ' defends!'); return; }
    if (m.cd) a.cool[m.n] = m.cd + (a.passive === 'magic' ? 0 : 1);
    await this.say(a.name + ' uses ' + m.n + '!', 0.7);
    const C = CAT[a.cat];
    // SOUL BURST: a big cinematic first
    if (m.burst) { this.charge = 0; sfx('transform'); this.cine = 1.6; if (!FAST) await wait(1.5); this.shake = 1.5; this.flash = 1; }
    // timing: press A at the right moment (you attack: PERFECT hit; you are attacked: BLOCK)
    let qm = 1;
    const hurts = m.p > 0 && !['heal', 'shield', 'boost', 'guard'].includes(m.fx);
    if (hurts && a.side === 'you') { const q = await this.timing('attack'); qm = q === 'perfect' ? 1.4 : q === 'good' ? 1.15 : 0.9; if (q === 'perfect') { this.charge = Math.min(100, this.charge + 12); sfx('crit'); this.banner = { s: 'PERFECT!', c: '#fee761', t: 0 }; } else if (q === 'good') this.banner = { s: 'GOOD!', c: '#63c74d', t: 0 }; }
    if (hurts && d.side === 'you') { const q = await this.timing('block'); qm = q === 'perfect' ? 0.45 : q === 'good' ? 0.75 : 1; if (q !== 'miss') { sfx('shield'); this.banner = { s: q === 'perfect' ? 'PERFECT BLOCK!' : 'BLOCKED!', c: '#8fd3ff', t: 0 }; } }
    // lunge, and the attack flies across
    this.anim[a.side].dx = a.side === 'you' ? 22 : -22; if (!FAST) await wait(0.15);
    if (hurts) { this.shots.push({ from: a.side, cat: a.cat, t: 0, life: 0.4, big: !!(m.sig || m.burst) }); if (!FAST) await wait(0.35); }
    // moves that don't hit
    if (m.fx === 'heal') { const h = Math.round(a.maxHp * (m.heal || 0.38) * (a.status.curse ? 0.5 : 1)); a.hp = Math.min(a.maxHp, a.hp + h); if (m.cure) a.status = {}; sfx('heal'); this.burst(a, '#63c74d', 16, 'up'); this.num(a, '+' + h, '#63c74d'); await this.say(a.name + ' heals ' + h + ' health!'); return; }
    if (m.fx === 'shield') { a.guard = 2; a.stage.def = Math.min(3, a.stage.def + 1); sfx('shield'); this.burst(a, '#8fd3ff', 12, 'up'); await this.say(a.name + ' raises a shield!'); return; }
    if (m.fx === 'boost') { a.stage.atk = Math.min(4, a.stage.atk + 2); sfx('buff'); this.burst(a, '#ff7a20', 12, 'up'); await this.say(a.name + '\'s attack rose a lot!'); return; }
    if (m.fx === 'guard') { a.stage.def = Math.min(4, a.stage.def + 2); sfx('buff'); this.burst(a, '#3aa0ff', 12, 'up'); await this.say(a.name + '\'s defence rose a lot!'); return; }
    if (m.fx === 'sleep' && m.p === 0) return this.inflict(a, d, 'sleep', 0.75);
    // dodge
    if ((d.passive === 'spirits' || d.passive === 'glitch') && rnd() < 0.12) { sfx('miss'); this.num(d, 'MISS', '#ffffff'); await this.say(d.name + ' fades like a ghost... the attack misses!'); return; }
    const hits = m.fx === 'multi' ? 2 + (rnd() < 0.5 ? 1 : 0) : 1;
    let total = 0;
    for (let h = 0; h < hits; h++) {
      const tm = typeMult(a.cat, d.cat), critChance = 0.07 + (a.passive === 'universal' || a.passive === 'glitch' ? 0.1 : 0), crit = rnd() < critChance;
      let atk = a.atk * stageMult(a.stage.atk) * (a.status.burn ? 0.85 : 1) * (a.status.soak ? STATUS.soak.atk : 1) * (a.passive === 'fire' ? 1.1 : 1) * (a.passive === 'cursed' && a.hp < a.maxHp * 0.35 ? 1.3 : 1);
      let def = d.def * stageMult(d.stage.def) * (d.status.curse ? STATUS.curse.def : 1); if (m.fx === 'pierce') def *= 0.35;
      let dmg = atk * (m.p || 1) * (48 / (48 + def * 1.4)) * tm * (0.88 + rnd() * 0.24) * (crit ? 1.6 : 1) * qm;
      if (d.guard) dmg *= d.guard === 2 ? 0.3 : 0.5;
      dmg = Math.max(1, Math.round(dmg));
      d.hp = Math.max(0, d.hp - dmg); total += dmg;
      this.charge = Math.min(100, this.charge + dmg / d.maxHp * (d.side === 'foe' ? 70 : 55));
      this.anim[d.side].hit = 1; this.shake = crit ? 1 : 0.5; this.flash = crit ? 0.6 : 0; sfx(crit ? 'crit' : 'hit');
      this.burst(d, C.c1, crit ? 24 : 14); this.burst(d, C.c3, 6);
      this.num(d, String(dmg), crit ? '#fee761' : '#ffffff');
      if (crit) await this.say('A critical hit!', 0.6);
      if (!FAST) await wait(0.25);
      if (d.hp <= 0) break;
      if (h === 0 && tm > 1) await this.say('It\'s super effective!', 0.7); else if (h === 0 && tm < 1) await this.say('It\'s not very effective...', 0.7);
    }
    if (hits > 1) await this.say('Hit ' + hits + ' times!', 0.6);
    if (d.status.sleep && rnd() < 0.5) { delete d.status.sleep; await this.say(d.name + ' woke up!', 0.6); }
    if (m.fx === 'drain' || a.passive === 'demonic') { const h = Math.round(total * (m.fx === 'drain' ? 0.5 : 0.1)); if (h > 0) { a.hp = Math.min(a.maxHp, a.hp + h); this.num(a, '+' + h, '#63c74d'); if (m.fx === 'drain') { sfx('heal'); await this.say(a.name + ' drains ' + h + ' health!', 0.7); } } }
    if (m.self) { const s = Math.round(a.maxHp * m.self); a.hp = Math.max(1, a.hp - s); this.num(a, '-' + s, '#ff5a5a'); await this.say(a.name + ' pays a price: -' + s + ' health.', 0.7); }
    if (d.hp > 0 && STATUS[m.fx]) await this.inflict(a, d, m.fx, m.sig ? 0.8 : 0.55);
    if (m.burst && d.hp > 0) await this.say('SOUL BURST! ' + d.name + ' is shaken!', 0.8);
    // the opponent talks back when it is nearly beaten
    if (d.side === 'foe' && d.hp > 0 && d.hp < d.maxHp * 0.3 && !this.taunted) { this.taunted = true; await this.say(d.name + ': ' + pick(TAUNTS[this.foe.style] || TAUNTS.aggressive), 1.2); }
  }
  // timing game: returns 'perfect' | 'good' | 'miss'
  timing(kind) {
    if (FAST || GAME_AUTO) return Promise.resolve('good');
    return new Promise(res => { this.qte = { kind, t: 0, res, speed: kind === 'attack' ? 1.1 + Math.min(0.8, this.turn * 0.04) : 1 }; });
  }
  updateQte(dt) {
    const q = this.qte; q.t += dt;
    const end = r => { this.qte = null; q.res(r); };
    if (q.kind === 'attack') {   // a marker sweeps over the bar; the gold zone is in the middle
      const pos = (q.t * q.speed) % 2, x = pos < 1 ? pos : 2 - pos;
      if ((PRESS.a || PTR.click) && q.t > 0.12) { const dd = Math.abs(x - 0.5); end(dd < 0.07 ? 'perfect' : dd < 0.2 ? 'good' : 'miss'); return; }
      if (q.t > 2.6) end('miss');
    } else {   // a ring shrinks onto you: press when it touches the circle
      const k = q.t / 0.9;
      if ((PRESS.a || PTR.click) && q.t > 0.12) { const dd = Math.abs(k - 1); end(dd < 0.1 ? 'perfect' : dd < 0.25 ? 'good' : 'miss'); return; }
      if (k > 1.35) end('miss');
    }
  }
  async inflict(a, d, k, chance) {
    if (d.status[k]) return;
    if ((k === 'poison' && d.passive === 'nature') || (k === 'curse' && d.passive === 'heavenly')) { await this.say(d.name + ' is protected!', 0.7); return; }
    if (rnd() > chance) { if (STATUS[k].skip && !FAST) await this.say('It didn\'t work!', 0.6); return; }
    d.status[k] = STATUS[k].turns; sfx(k); this.burst(d, STATUS[k].c, 12, 'up');
    await this.say(d.name + ' is ' + { burn: 'BURNED', soak: 'SOAKED', poison: 'POISONED', curse: 'CURSED', sleep: 'ASLEEP', charm: 'CHARMED', stun: 'STUNNED' }[k] + '!', 0.8);
  }
  async endTurn(f) {
    f.guard = 0;
    for (const k in f.cool) if (f.cool[k] > 0) f.cool[k]--;
    if (f.passive === 'water' && f.hp > 0) f.hp = Math.min(f.maxHp, f.hp + Math.round(f.maxHp * 0.04));
    for (const k of Object.keys(f.status)) {
      const S = STATUS[k];
      if (S.dot && f.hp > 0) { const d = Math.max(1, Math.round(f.maxHp * S.dot)); f.hp = Math.max(0, f.hp - d); this.anim[f.side].hit = 0.6; this.num(f, '-' + d, S.c); sfx(k); await this.say(f.name + ' is hurt by ' + S.name + '!', 0.6); }
      if (--f.status[k] <= 0) { delete f.status[k]; if (f.hp > 0) await this.say(f.name + ' is no longer ' + { burn: 'burned', soak: 'soaked', poison: 'poisoned', curse: 'cursed', sleep: 'asleep', charm: 'charmed', stun: 'stunned' }[k] + '.', 0.5); }
    }
  }
  async finish() {
    const me = this.me, foe = this.foe, o = this.o, res = this.result;
    SV.hp = Math.max(0, me.hp);
    SV.history.unshift({ name: foe.name, card: foe.card.n, result: res, level: foe.level, when: Date.now() }); SV.history = SV.history.slice(0, 40);
    if (res === 'win') {
      this.anim.foe.alpha = 0.3; sfx('faint'); stopMusic(); sfx('win');
      this.banner = { s: 'VICTORY!', c: '#fee761', t: 0, stay: true }; for (let i = 0; i < 70 * VW / W; i++) this.confetti.push({ x: rnd() * VW - OX, y: -OY - 10 - rnd() * 60, vx: (rnd() - 0.5) * 30, vy: 40 + rnd() * 50, c: ['#fee761', '#ff5ad2', '#3aa0ff', '#63c74d', '#ff7a20'][i % 5], t: 0 });
      await this.say(foe.name + ' is defeated!');
      SV.wins++; SV.beaten[o.id] = (SV.beaten[o.id] || 0) + 1;
      const first = SV.beaten[o.id] === 1, coins = Math.round((o.coins || 30) * (first ? 1 : 0.6));
      SV.coins += coins; await this.say('You won ' + coins + ' Soul Coins!');
      const xp = foe.level * 10 + (o.boss ? 60 : 0); SV.xp += xp;
      await this.say('+' + xp + ' XP');
      while (SV.xp >= xpNeed(SV.level)) { SV.xp -= xpNeed(SV.level); SV.level++; sfx('levelup'); healPlayer(); await this.say('LEVEL UP! You are now level ' + SV.level + '! Fully healed.'); }
      SV.hp = Math.min(playerStats().maxHp, SV.hp + Math.round(playerStats().maxHp * 0.3));
    } else if (res === 'lose') {
      this.anim.you.alpha = 0.3; sfx('faint'); stopMusic(); sfx('lose'); SV.losses++;
      await this.say('You lost the battle...'); await this.say(o.loseText || 'Everything goes dark. You wake up at home.');
      healPlayer();
    } else SV.hp = Math.max(1, me.hp);
    saveGame();
    await fade(1, 0.3);
    popScene(this);
    if (res === 'lose' && !o.stay) enterMap('home', 7, 4, 'down'); else playMusic(WORLD.map ? WORLD.map.music : this.prevMusic);
    await fade(0, 0.3);
    this.done(res);
  }
  // ---------- drawing ----------
  draw() {
    const mp = WORLD.map, T = THEMES[mp && mp.theme !== 'inside' ? mp.theme : 'town'], foe = this.foe, me = this.me;
    const sx = this.shake ? Math.round((rnd() - 0.5) * 6 * this.shake) : 0, sy = this.shake ? Math.round((rnd() - 0.5) * 4 * this.shake) : 0;
    g.save(); g.translate(sx, sy);
    // background: sky, far hills, two battle platforms
    const grd = g.createLinearGradient(0, -OY, 0, H); const sky = mp && mp.world ? T.sky : '#7ec8f0'; grd.addColorStop(0, col(sky)); grd.addColorStop(1, shade(sky, 0.25)); g.fillStyle = grd; g.fillRect(-OX - 4, -OY - 4, VW + 8, VH + 8);
    if (this.o.boss || (mp && mp.world)) drawRays(W / 2, -40, [CAT[foe.cat].c1, CAT[foe.cat].c3], 12, 400, 0.05, 0.08);
    const more = Math.ceil(OX / 80);   // extra hills for wide screens
    for (let i = -more; i < 6 + more; i++) { g.fillStyle = col(shade(T.ground, -0.25 + ((i % 6 + 6) % 6) * 0.02)); g.beginPath(); g.arc(i * 80 - 20, 118, 60 + (i % 2) * 20, Math.PI, 0); g.fill(); }
    rect(-OX - 4, 110, VW + 8, VH, T.ground); for (let x = -Math.ceil(OX / 16) * 16; x < W + OX; x += 16) rect(x + (x % 32 ? 4 : 0), 112 + (x % 48 ? 3 : 9), 6, 1, shade(T.ground, -0.15));
    for (let y = 134; y < H + OY; y += 14) for (let x = -Math.ceil(OX / 40) * 40; x < W + OX; x += 40) rect(x + hash(x, y) * 36, y + hash(y, x) * 9, 6, 1, shade(T.ground, -0.12));
    const plat = (x, y, w) => { g.fillStyle = col(shade(T.ground, -0.3)); g.beginPath(); g.ellipse(x, y, w, w * 0.25, 0, 0, 7); g.fill(); g.fillStyle = col(shade(T.ground, 0.15)); g.beginPath(); g.ellipse(x, y - 2, w - 4, w * 0.22, 0, 0, 7); g.fill(); };
    plat(294, 86, 52); plat(84, 150, 60);
    // fighters
    const intro = 1 - Math.pow(1 - this.intro, 3);
    this.drawFighter(foe, 262 + (1 - intro) * (140 + OX), 22);
    this.drawFighter(me, 52 - (1 - intro) * (140 + OX), 58);
    // particles and damage numbers
    for (const p of this.fx) { const k = p.t / p.life; g.globalAlpha = 1 - k; const x = p.x + p.vx * p.t, y = p.y + p.vy * p.t + (p.kind === 'up' ? -30 * p.t : 90 * p.t * p.t); rect(x, y, 2, 2, p.c); }
    g.globalAlpha = 1;
    for (const s of this.shots) { const k = s.t / s.life, [x0, y0] = this.pos(s.from === 'you' ? me : foe), [x1, y1] = this.pos(s.from === 'you' ? foe : me), C = CAT[s.cat];
      const x = x0 + 32 + (x1 - x0) * k, y = y0 + 30 + (y1 - y0) * k - Math.sin(k * Math.PI) * 18, sc = s.big ? 4 : 2, sym = catSymbol(s.cat);
      for (let i = 1; i < 6; i++) { g.globalAlpha = 0.5 - i * 0.08; const kk = Math.max(0, k - i * 0.05); rect(x0 + 32 + (x1 - x0) * kk, y0 + 30 + (y1 - y0) * kk - Math.sin(kk * Math.PI) * 18, 3, 3, i % 2 ? C.c1 : C.c3); }
      g.globalAlpha = 1; g.drawImage(sym, Math.round(x - sym.width * sc / 2), Math.round(y - sym.height * sc / 2), sym.width * sc, sym.height * sc); }
    for (const n of this.nums) { const [x, y] = this.pos(n.side === 'you' ? me : foe), up = Math.min(1, n.t / 0.15); text(n.s, x + 32, y + 6 - n.t * 22 - Math.sin(up * Math.PI) * 6, n.c, { align: 'center', outline: '#000', scale: n.s.length < 4 ? 2 : 1 }); }
    g.restore();
    for (const p of this.confetti) rect(p.x + p.vx * p.t + Math.sin(p.t * 6 + p.x) * 4, p.y + p.vy * p.t, 3, 2, p.c);
    if (this.banner) { const b = this.banner, k = Math.min(1, b.t * 5), a = b.stay ? 1 : Math.max(0, 1 - Math.max(0, b.t - 0.8) * 3); if (a > 0) { g.globalAlpha = a; text(b.s, W / 2, 52 - (1 - k) * 12, b.c, { align: 'center', scale: b.stay ? 3 : 2, outline: '#1a0e30' }); g.globalAlpha = 1; } else if (!b.stay) this.banner = null; }
    if (this.flash) { g.globalAlpha = this.flash; fillAll('#ffffff'); g.globalAlpha = 1; }
    // health boxes
    this.drawBox(foe, 10, 10); this.drawBox(me, W - 150, 100);
    // soul burst meter under your box
    { const x = W - 150, y = 136, full = this.charge >= 100, C = CAT[me.cat]; panel(x, y, 140, 12, full ? 'gold' : 'dark'); text('SOUL', x + 5, y + 3, full ? 'Y' : '#c8c0e0'); rect(x + 30, y + 4, 104, 4, '#0d0a16'); rect(x + 30, y + 4, Math.round(104 * this.charge / 100), 4, full ? (Math.floor(TIME * 6) % 2 ? C.c3 : 'Y') : C.c1); }
    // bottom: message or menu
    panel(4, H - 56, W - 8, 52, 'dark');
    if (this.itemPick) {
      const ip = this.itemPick;
      ip.list.forEach((k, i) => { const y = H - 48 + i * 10; if (i === ip.sel) text('►', 12, y, 'Y'); text(ITEMS[k].name + ' x' + SV.items[k], 22, y, i === ip.sel ? 'Y' : 'W');
        HITS.push({ x: 10, y: y - 2, w: 160, h: 10, fn: () => { if (ip.sel === i) { this.itemPick = null; ip.res({ item: k }); } else ip.sel = i; } }); });
      const k = ip.list[ip.sel]; if (k) textBox(ITEMS[k].desc, 190, H - 48, 180, '#c8c0e0'); text('B: BACK', W - 12, H - 14, '#8a80a8', { align: 'right' });
    } else if (this.qte) {
      const q = this.qte;
      if (q.kind === 'attack') { const bx = 40, by = H - 34, bw = W - 80, pos = (q.t * q.speed) % 2, x = pos < 1 ? pos : 2 - pos;
        text('PRESS A IN THE GOLD ZONE!', W / 2, H - 50, 'Y', { align: 'center' }); rect(bx, by, bw, 10, '#0d0a16'); rect(bx + bw * 0.3, by, bw * 0.4, 10, '#3e8948'); rect(bx + bw * 0.43, by, bw * 0.14, 10, '#ffcf40');
        rect(bx + Math.round(bw * x) - 1, by - 4, 3, 18, '#ffffff'); }
      else { const [px, py] = this.pos(me), k = q.t / 0.9, r = 22 + Math.max(0, 1 - k) * 60; text('BLOCK! PRESS A WHEN THE RING TOUCHES THE CIRCLE', W / 2, H - 44, '#8fd3ff', { align: 'center' });
        g.strokeStyle = '#8fd3ff'; g.lineWidth = 2; g.beginPath(); g.arc(px + 40, py + 40, 22, 0, 7); g.stroke(); g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(px + 40, py + 40, r, 0, 7); g.stroke(); }
    } else if (this.menu) {
      const items = this.menuItems();
      items.forEach((it, i) => {
        const bx = 10 + (i % 3) * 82, by = H - 50 + Math.floor(i / 3) * 22, bw = 78, bh = 19, sel = i === this.sel;
        HITS.push({ x: bx, y: by, w: bw, h: bh, fn: () => { this.sel = i; this.pickMenu(it); } });
        if (hovering(bx, by, bw, bh)) this.sel = i;
        panel(bx, by, bw, bh, sel ? 'gold' : 'dark');
        const label = it.label.length > 12 ? it.label.slice(0, 11) + '.' : it.label;
        text(label, bx + bw / 2, by + 7, it.cd ? '#6a6080' : it.m && it.m.burst ? (Math.floor(TIME * 6) % 2 ? 'Y' : '#ff9ad0') : sel ? 'Y' : it.m && it.m.sig ? '#ff9ad0' : 'W', { align: 'center' });
        if (it.cd) text(String(it.cd), bx + bw - 6, by + 7, '#ff5a5a', { align: 'right' });
      });
      const it = items[this.sel]; let info = '';
      if (it.m && it.m.burst) info = 'Your SOUL is full! A huge attack that ignores defence.'; else if (it.m) info = it.m.basic ? 'A normal attack. ' + CAT[me.cat].name + ' type.' : (it.m.sig ? 'SIGNATURE MOVE. ' : '') + (FX_INFO[it.m.fx] || '') + (it.m.heal ? ' Heals ' + Math.round(it.m.heal * 100) + '%.' : '') + (it.cd ? ' Ready in ' + it.cd + ' turns.' : '');
      else if (it.guard) info = 'Take half damage this turn and recover a little.'; else if (it.itemMenu) info = 'Use a potion or other item.'; else info = this.o.boss || this.o.noRun ? 'You cannot run from this battle!' : 'Try to escape.';
      textBox(info, 260, H - 50, 116, '#c8c0e0');
    } else {
      const lines = wrap(this.msg, W - 30); lines.slice(0, 4).forEach((l, i) => text(l, 14, H - 46 + i * 10, 'W'));
      if (this.msgWait && Math.floor(TIME * 3) % 2) text('▼', W - 16, H - 14, 'Y');
    }
    if (this.cine > 0) { const k = 1 - this.cine / 1.6, C = CAT[me.cat]; g.globalAlpha = Math.min(1, this.cine * 2, k * 4) * 0.92; fillAll('#05030a'); drawRays(W / 2, H / 2 - 20, [C.c1, C.c3, 'W'], 18, 320, 0.9, 0.35); const art = cardArt(me.card), sz = 60 + k * 60; g.drawImage(art, W / 2 - sz / 2, H / 2 - 20 - sz / 2, sz, sz); text('SOUL BURST!', W / 2, H / 2 + 36, 'Y', { align: 'center', scale: 2, outline: '#5c1048' }); g.globalAlpha = 1; }
  }
  drawFighter(f, x, y) {
    const a = this.anim[f.side], C = CAT[f.cat], art = cardArt(f.card);
    const hitX = a.hit ? Math.round(Math.sin(a.hit * 40) * 3) : 0, bob = Math.round(Math.sin(TIME * 2.2 + (f.side === 'you' ? 0 : 1.5)) * 2);
    g.globalAlpha = a.alpha;
    // the creature: floats behind (Spark bond), or IS you (soul form)
    const flip = f.side === 'you';
    g.save();
    if (f.side === 'foe' || !f.soul) {
      const cx = x + (f.side === 'you' ? 6 : 24) + a.dx + hitX, cy = y + bob - 4;
      g.globalAlpha = a.alpha * (f.side === 'you' ? 0.9 : 1);
      if (flip) { g.translate(cx + 64, cy); g.scale(-1, 1); g.drawImage(art, 0, 0, 64, 64); } else g.drawImage(art, cx, cy, 64, 64);
    }
    g.restore();
    if (a.hit > 0.5) { g.globalAlpha = 0.5; g.drawImage(silhouette(art, '#ffffff'), x + (f.side === 'you' ? 6 : 24) + a.dx + hitX, y + bob - 4, 64, 64); }
    g.globalAlpha = a.alpha;
    // the person in front, bigger
    if (f.look && !f.creature) {
      const pc = personCanvas(f.look, f.side === 'you' ? 'up' : 'down', 0), sc = f.side === 'you' && f.soul ? 3 : 2;
      const px = f.side === 'you' ? x + (f.soul ? 6 : -10) + a.dx + hitX : x - 18 + a.dx + hitX, py = y + (f.side === 'you' ? (f.soul ? 2 : 22) : 14) + (f.soul && f.side === 'you' ? bob : 0);
      if (f.soul && f.side === 'you') { for (let i = 0; i < 10; i++) { const an = TIME * 2 + i * 0.63, r = 30 + Math.sin(TIME * 3 + i) * 4; g.globalAlpha = 0.6 * a.alpha; rect(px + 36 + Math.cos(an) * r, py + 40 + Math.sin(an) * r * 0.5, 2, 2, i % 2 ? C.c1 : C.c3); } g.globalAlpha = a.alpha; }
      g.drawImage(pc, px, py, pc.width * sc, pc.height * sc);
      if (a.hit > 0.5) { g.globalAlpha = 0.5; g.drawImage(silhouette(pc, '#ffffff'), px, py, pc.width * sc, pc.height * sc); }
    }
    g.globalAlpha = 1;
  }
  drawBox(f, x, y) {
    panel(x, y, 140, 34, 'dark');
    text(f.name, x + 7, y + 6, 'W'); text('LV' + f.level, x + 133, y + 6, 'Y', { align: 'right' });
    draw(catSymbol(f.cat), x + 6, y + 14);
    const k = Math.max(0, f.shown) / f.maxHp, bw = 100; rect(x + 16, y + 15, bw + 2, 7, '#0d0a16');
    if (k > f.hp / f.maxHp) rect(x + 17, y + 16, Math.round(bw * k), 5, '#ffffff');   // the white part drains away after a hit
    rect(x + 17, y + 16, Math.round(bw * Math.min(k, f.hp / f.maxHp)), 5, k > 0.5 ? '#63c74d' : k > 0.2 ? '#fee761' : '#e43b44'); rect(x + 17, y + 16, Math.round(bw * Math.min(k, f.hp / f.maxHp)), 1, '#ffffff40');
    text(f.hp + '/' + f.maxHp, x + 133, y + 25, '#c8c0e0', { align: 'right' });
    let sx = x + 7; for (const s in f.status) { const S = STATUS[s]; rect(sx, y + 24, textW(S.name) + 4, 7, S.c); text(S.name, sx + 2, y + 25, '#0d0a16'); sx += textW(S.name) + 6; }
    if (f.stage.atk) { text((f.stage.atk > 0 ? '▲' : '▼') + 'ATK', sx, y + 25, f.stage.atk > 0 ? '#ff7a20' : '#8a80a8'); sx += 26; }
    if (f.stage.def) text((f.stage.def > 0 ? '▲' : '▼') + 'DEF', sx, y + 25, f.stage.def > 0 ? '#3aa0ff' : '#8a80a8');
    if (f.side === 'you') { const xk = SV.xp / xpNeed(SV.level); rect(x + 7, y + 31, 126, 1, '#2a2140'); rect(x + 7, y + 31, Math.round(126 * xk), 1, '#41a6f6'); }
  }
}
let GAME_AUTO = false;
// what an opponent shouts when nearly beaten, by fighting style
const TAUNTS = {
  aggressive: ['No way! I am NOT losing to you!', 'Okay, NOW I am angry!', 'That tickled! ...a lot.'],
  defensive: ['My defence... it is cracking!', 'Hold on, hold on, I need a second!', 'You are tougher than you look.'],
  trickster: ['Hehe... that was all part of my plan. Probably.', 'Wait, that was not supposed to happen!', 'You saw through my tricks?!'],
  healer: ['I just need to heal a tiny bit more...', 'Ow! Ow! Okay, that one hurt.', 'You are not giving me any time!'],
};
const BATTLE_LOG = [];   // the last battle messages (for the test robot)   // the test robot lets the game pick moves
