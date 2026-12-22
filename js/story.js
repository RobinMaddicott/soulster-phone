// The story: 6 chapters. An ordinary kid, a card that speaks, the first god, the awakening, the Collector, the eleventh door.
// SV.chapter = the chapter you are in; SV.flags remember what has happened.
const CHAPTERS = ['', 'An Ordinary Kid', 'The Card That Spoke', 'The First God', 'Awakening', 'The Collector', 'The Eleventh Door', 'Free Play'];

function chapterStart(n) { SV.chapter = n; saveGame(); return new Promise(res => pushScene(new ChapterScene(n, res))); }
class ChapterScene {
  constructor(n, done) { Object.assign(this, { n, done, t: 0 }); }
  enter() { sfx('quest'); }
  update(dt) { this.t += FAST ? 9 : dt; if (this.t > 3.2 || (this.t > 1 && (PRESS.a || PTR.click))) { popScene(this); this.done(); } }
  draw() {
    const a = Math.min(1, this.t / 0.6, (3.2 - this.t) / 0.6);
    g.globalAlpha = Math.min(0.85, a); rect(0, 0, W, H, '#05030a'); g.globalAlpha = Math.max(0, a);
    text(this.n === 7 ? 'THE END?' : 'CHAPTER ' + this.n, W / 2, 84, '#c8c0e0', { align: 'center' });
    text(CHAPTERS[this.n].toUpperCase(), W / 2, 98, 'Y', { align: 'center', scale: 2, outline: '#000' });
    g.globalAlpha = 1;
  }
}

// what you should do next (shown at the bottom of the screen and in the Quests menu)
function bestCategory() { let best = CATS[0]; for (const c of CATS) if (haveCount(c.id) > haveCount(best.id)) best = c; return best; }
function currentGoal() {
  const ch = SV.chapter;
  if (ch === 1) { if (!F('woke')) return ''; if (!F('metJules')) return 'Go outside and find ' + friendName(); if (!F('gotStarter')) return 'Go to Shuffle Shack (the purple shop)'; return 'Battle ' + friendName() + ' outside Shuffle Shack'; }
  if (ch === 2) { if (!F('cardSpoke')) return 'Go home and rest'; if (!F('shedkey')) return 'Find Gran Gwen in the park'; return 'Explore the old shed (north-east)'; }
  if (ch === 3) { const b = bestCategory(); return 'Collect ' + GOD_NEED + ' cards of one category (best: ' + b.name + ' ' + haveCount(b.id) + '/' + GOD_NEED + ')'; }
  if (ch === 4) { const cat = SV.flags.firstGod; if (!cat) return ''; if (!SV.beaten['guard-' + cat]) return 'Defeat the guardian of ' + CAT[cat].world.name; return 'Speak to ' + CAT[cat].god.name + ' at the altar'; }
  if (ch === 5) return SV.level < 10 ? 'Get stronger (level ' + SV.level + '/10), then win the school tournament' : 'Win the Oakmere Tournament (Coach Barrow, school gym)';
  if (ch === 6) return 'Stop the Collector at the old shed';
  return 'Collect all 500 cards (' + totalHave() + '/500)';
}

// ---------- the start ----------
async function storyStart() {
  WORLD.busy = true;
  await fade(1, 0.01);
  enterMap('home', 2, 3, 'left'); WORLD.p.sleep = true;
  await wait(0.4); await fade(0, 1.2);
  await say(null, ['Saturday morning.', 'The sun is shining on Larkspur Lane. Birds are singing.', 'Somewhere out there, a pack of cards is waiting for you.']);
  await getUp();
  await say('mum', [SV.name + '! You\'re awake! Finally!', friendName() + ' is outside bouncing around like a kangaroo. Something about new cards?', 'Go on. And take a coat. Actually, don\'t, it\'s sunny.']);
  setFlag('woke'); await chapterStart(1); saveGame(); WORLD.busy = false;
}
// a door you may not open yet
function storyCanEnter(to) {
  if (to === 'shed' && !F('shedkey')) return 'The old shed is locked with a rusty padlock.';
  return null;
}
async function storyOnEnter(id) {
  const mp = MAPS[id]; if (typeof sideTick === 'function') { SIDE_NO.clear(); setTimeout(sideTick, 0); }
  if (mp.world && !F('visit_' + id)) { setFlag('visit_' + id); await wait(0.6); await say(null, [mp.name + '.', CAT[mp.world].world.desc]); }
  if (id === 'forest' && !F('visit_forest')) { setFlag('visit_forest'); await wait(0.5); await say(null, ['WHISPERWOOD.', 'The trees are so tall the sky disappears. Fireflies blink in the dark.', 'Somewhere ahead, a lantern. And someone humming.']); }
  if (id === 'school' && !F('visit_school')) { setFlag('visit_school'); await say(null, 'Oakmere School. Even on a Saturday, kids come here to battle in the gym.'); }
  if (id === 'home' && SV.chapter === 2 && !F('cardSpoke')) await storyCardSpeaks();
  if (id === 'shed' && SV.chapter === 2 && F('shedkey') && !F('sawGate')) await storyGate();
}
function storyOnStep() { return null; }

async function storyJules() {
  if (!F('metJules')) {
    setFlag('metJules');
    await say('jules', ['THERE you are! Did you hear?! Shuffle Shack got the NEW SOULSTER packs!', 'Mr. Penhallow says new collectors get a FREE partner card today!', 'The purple shop, top of the street. GO GO GO!']);
    return;
  }
  if (!F('gotStarter')) { await say('jules', 'Shuffle Shack! Purple roof! Top of the street! Why are you still here?!'); return; }
  if (!F('julesBattle')) {
    await say('jules', ['You got your Spark card! Let me see... ooh, nice.', 'Okay. First battle. You and me. Right now. I\'ve been practising for WEEKS.']);
    const n = NPCS.jules, res = await startBattle(Object.assign({ id: 'jules', look: n.look, noRun: true, stay: true, intro: friendName() + ' challenges you to your first battle!' }, n.battle));
    setFlag('julesBattle');
    await say('jules', res === 'win' ? ['WHAT. You won your FIRST battle?!', 'Okay okay, beginner\'s luck.'] : ['Ha! I win! Don\'t worry, everyone loses their first one.']);
    await say('jules', ['Wait... did your card just... GLOW?', 'Cards don\'t glow. Do they? ...Do they?!']);
    await say(null, 'Your Spark card is warm in your pocket. Warmer than it should be.');
    await chapterStart(2); return;
  }
  await duelTalk('jules', [pick(['Rematch? Rematch! REMATCH!', 'I traded my lunch for a Fire card. Worth it.', 'My mum says I spend too much on packs. She is right. I will not stop.'])], ['Okay you are actually good.'], ['Ha! Jules wins again!']);
}
async function storyPenhallow() {
  if (!F('gotStarter')) {
    await say('penhallow', ['Ah! A new face! Welcome, welcome to Shuffle Shack.', 'I am Mr. Penhallow. I have sold SOULSTER cards on this street for... oh, a very long time.']);
    await say('penhallow', ['Every collector needs a partner. A SPARK card. It stays with you and fights beside you.', 'Which category calls to you?']);
    const k = await ask('penhallow', 'Choose your Spark category:', CATS.map(c => c.name));
    const cat = CATS[k], card = cardsOf(cat.id)[0];
    SV.spark = card.id; await revealSingle(card);
    await say('penhallow', [card.n + '! A fine choice. ' + cat.god.name + ' would be proud.', 'And here: one Standard pack. On the house. Every collector deserves a first pack.']);
    await openPack('standard', true);
    await say('penhallow', ['Lovely! Come back any time. Packs, singles, I have it all.', 'Oh, and your friend is waiting outside. He looks like he wants to battle!']);
    setFlag('gotStarter'); questTick(); saveGame(); return;
  }
  if (SV.chapter >= 4 && !F('pennyHint')) { setFlag('pennyHint'); await say('penhallow', ['You look... different. Your eyes. Have you completed a set, perhaps?', 'How wonderful. How VERY wonderful. Do come back soon.']); }
  await say('penhallow', pick(['What can I get you today?', 'Packs fresh from the box. Well, fresh-ish.', 'Ten categories. Five hundred cards. Imagine owning them all...']));
  openShop('penhallow');
}
// get out of bed: you appear next to it
async function getUp() { sfx('blip'); WORLD.p.sleep = false; Object.assign(WORLD.p, { tx: 2, ty: 3, x: 2 * TS, y: 3 * TS, nx: 2, ny: 3, dir: 'down', moving: false }); await wait(0.3); }
async function storyCardSpeaks() {
  WORLD.busy = true; await wait(0.3);
  await fade(1, 1, '#05030a');
  Object.assign(WORLD.p, { sleep: true, moving: false }); await wait(0.3);
  await fade(0.6, 1, '#05030a');
  await say(null, ['That night...', 'You can\'t sleep. Your Spark card is glowing on the desk.']);
  const sp = CARD[SV.spark];
  sfx('secret');
  await say(sp.n, ['...can you... hear me?', 'Good. Listen. We are not just cards. We are pieces. Pieces of worlds.', 'Sixty years ago, ten worlds were broken. The gods hid us in paper to keep us safe.', 'Collect us. All of us. Before HE does.']);
  await say(sp.n, 'Find the old woman who feeds the ducks in the park. She remembers.');
  await fade(1, 0.8, '#05030a'); await say(null, 'The next morning...'); await getUp(); await fade(0, 1);
  setFlag('cardSpoke'); questStart('letter'); healPlayer(); saveGame(); WORLD.busy = false;
}
async function storyGran() {
  if (SV.chapter === 2 && F('cardSpoke') && !F('shedkey')) {
    await say('gran', ['Oh! Your card... it spoke to you, didn\'t it? I can see it in your face.', 'When I was your age, we had SOULSTER cards too. The very same ones.']);
    await say('gran', ['One boy wanted ALL of them. Every card. Every god. He almost did it.', 'The worlds cracked like eggs. We called it the Shattering. After that, the cards went quiet.', 'Until now.']);
    await say('gran', ['Here. The key to my old shed. North-east, behind the trees.', 'There is something there you should see. I left a note in the box for whoever came next.']);
    setFlag('shedkey'); sfx('secret'); toast('Got: Old Shed Key', 'Y'); saveGame(); return;
  }
  if (F('collectorRevealed') && !F('ending')) { await say('gran', ['Penhallow. Of course it was him. He never aged a day, that man.', 'Stop him, dear. The old shed. Go!']); return; }
  if (F('ending')) { await say('gran', ['You did it. Sixty years, and you fixed it in one summer.', 'The ducks seem happier too.']); return; }
  await say('gran', pick(['The ducks like it when you sit with them.', 'Ten gods, ten worlds. My favourite was Mochimi. She sneezed once and made a cloud of cotton candy.', 'Collect carefully, dear. Cards remember who loves them.']));
}
async function storyGate() {
  WORLD.busy = true;
  await say(null, ['Inside the shed: dust, cobwebs... and a stone arch with ten glowing symbols.', 'Your Spark card burns hot in your pocket!']);
  sfx('gate');
  await say(CARD[SV.spark].n, ['The Soul Gate! The doors to the ten worlds.', 'The gods locked them from the inside. Only someone with a BIG set can wake a god.', 'Forty-five cards of one category. Then a god will hear you.']);
  setFlag('sawGate'); await chapterStart(3); questTick(); saveGame(); WORLD.busy = false;
}
async function storyOnSoul(cat) {
  if (!SV.flags.firstGod) setFlag('firstGod', cat);
  if (SV.chapter <= 3) await chapterStart(4);
}
async function storyOnBlessing(cat) {
  if (SV.chapter === 4) {
    const god = CAT[cat].god;
    await say(cat, ['One more thing, little Soulster.', 'The one who caused the Shattering still lives in your world. He calls himself the Collector.', 'He spreads our children in little paper packets... and waits for someone to complete a set.', 'Because a merged soul is the one thing he cannot make himself. He wants YOURS.']);
    await say(cat, 'Be careful who you trust. ' + god.name + ' has spoken.');
    await chapterStart(5);
  }
}
// ---------- the school tournament ----------
const TOURNEY = [['sera', 12], ['nova', 13], ['ravi', 14]];
async function storyTournament() {
  if (!questActive('tourney') && !questIsDone('tourney')) {
    await say('coach', ['The Oakmere SOULSTER Tournament! Three rounds, no breaks, no crying.', 'Win all three and you get the trophy, coins and a Premium pack.']);
    questStart('tourney');
  }
  if (questIsDone('tourney') && !(SV.chapter === 5)) { await say('coach', pick(['Champion! Keep training. Fifty push-ups. Every day.', 'The trophy looks good on you. Metaphorically.'])); return; }
  const k = await ask('coach', 'Ready to start the tournament?', ['Let\'s go!', 'Not yet']); if (k) return;
  for (let i = 0; i < TOURNEY.length; i++) {
    const [id, lvl] = TOURNEY[i], n = NPCS[id];
    await say('coach', 'ROUND ' + (i + 1) + '! ' + n.name + ' versus ' + SV.name + '! FIGHT!');
    const res = await startBattle(Object.assign({ look: n.look }, n.battle, { id: 'tourney-' + id, name: n.name, level: lvl, noRun: true, stay: true, coins: 80 }));
    if (res !== 'win') { await say('coach', ['Out in round ' + (i + 1) + '! Shake it off. Come back stronger.']); return; }
  }
  await say('coach', ['THREE WINS! We have a CHAMPION!']);
  questDone('tourney');
  if (SV.chapter === 5) await storyReveal();
}
async function storyReveal() {
  await say('coach', ['But wait! For the first time ever... a SPECIAL GUEST for the champion\'s match!', 'Please welcome... the owner of Shuffle Shack!']);
  const pen = NPCS.penhallow;
  await say('penhallow', ['Thank you, thank you. Hello again, ' + SV.name + '.', 'A complete set. A merged soul. Do you know how long I have waited for someone like you?']);
  await say('penhallow', ['Sixty years. Sixty years of selling packets of gods to children, waiting.', 'They called me the COLLECTOR. I almost had all ten. And then the gods hid in paper.', 'But a soul that has merged with a god\'s child... THAT is the key. And you brought it to me.']);
  const res = await startBattle({ id: 'collector1', name: 'The Collector', look: collectorLook(), form: { cat: 'cursed', r: 'E', k: 3 }, level: 14, style: 'trickster', coins: 300, boss: true, noRun: true, stay: true, intro: 'Mr. Penhallow... is THE COLLECTOR!' });
  await say('penhallow', res === 'win' ? ['Strong. Stronger than I thought. No matter.', 'I will be waiting where it all began. The Soul Gate. Bring your soul, little Soulster.'] : ['Ha! Not strong enough yet.', 'I will be waiting at the Soul Gate. Come and lose properly.']);
  await say(null, 'He vanishes in a swirl of cards!');
  setFlag('collectorRevealed'); await chapterStart(6); saveGame();
}
function collectorLook() { return Object.assign({}, NPCS.penhallow.look, { cape: '#1a1020', soul: { c1: 'v', c2: 'V', c3: 'R', horns: 'crown', eyes: '#ff2a55', wings: 1 } }); }
async function storyFinal() {
  await say('collector', ['You came. Of course you did. Heroes always come.', 'Behind me, the Soul Gate. Ten doors. Ten gods. With your soul, I can open ALL of them at once.', 'Hand it over... or I will take it.']);
  const res = await startBattle({ id: 'collector2', name: 'The Collector', look: collectorLook(), form: { cat: 'cursed', r: 'M', k: 0 }, level: 18, style: 'aggressive', coins: 1000, boss: true, noRun: true, stay: true, music: 'boss', intro: 'THE COLLECTOR - final battle!' });
  if (res !== 'win') { await say('collector', 'Ha! Come back when you are ready to lose again.'); return; }
  await storyEnding();
}
async function storyEnding() {
  WORLD.busy = true;
  await say('collector', ['No... NO! Sixty years...', 'My cards... they are... leaving me!']);
  sfx('rumble'); await fade(1, 1, '#ffffff');
  const cine = new CineScene(t => {
    rect(0, 0, W, H, '#0a0820'); drawRays(W / 2, H / 2, RAINBOW, 20, 320, 0.2, 0.15);
    CATS.forEach((c, i) => { const a = i / 10 * Math.PI * 2 + t * 0.2; drawGodHead(c.id, W / 2 - 16 + Math.cos(a) * 130, H / 2 - 30 + Math.sin(a) * 70); });
  });
  pushScene(cine); playMusic('transform'); await fade(0, 1.5);
  await say(null, ['Sixty years of stolen cards burst into light and fly home, through the Soul Gate, to ten worlds.', 'The Collector is just an old man now. He sits down on the dusty floor and, for the first time in a long time, he cries.']);
  for (const c of CATS) { await say(c.id, c.god.lines[2]); if (FAST) break; }
  await say('universal', ['Tonight I counted the stars, ' + SV.name + '.', 'For the first time in sixty years... none are missing.']);
  await say(null, ['But far away, behind the tenth door...', '...an ELEVENTH door creaks open.']);
  popScene(cine);
  setFlag('ending'); SV.chapter = 7; SV.coins += 2000; saveGame();
  await new Promise(res => pushScene(new CreditsScene(res)));
  enterMap('home', 7, 4, 'down'); await fade(0, 1);
  await say('mum', ['There you are! Where have you BEEN? ...You know what, don\'t tell me.', 'Dinner\'s ready.']);
  await say(null, ['THANK YOU FOR PLAYING!', 'You can keep playing: collect all 500 cards and merge with all ten gods. Who knows what the eleventh door hides...']);
  WORLD.busy = false;
}
class CreditsScene {
  constructor(done) { this.done = done; this.t = 0; }
  enter() { playMusic('title'); }
  update(dt) { this.t += FAST ? 100 : dt; if (this.t > 30 || (this.t > 3 && PRESS.a)) { popScene(this); this.done(); } }
  draw() {
    rect(0, 0, W, H, '#05030a'); drawParticles('stars', 0, 0, THEMES.universal);
    const lines = ['SOULSTER', '', 'AN IDEA BY ISAAC', '', 'STORY, WORLD AND CREATURES', 'ISAAC', '', 'MADE WITH CLAUDE', '', '500 CARDS', '10 GODS', '10 WORLDS', '1 KID', '', 'THE GODS', ...CATS.map(c => c.god.name.toUpperCase() + ', ' + c.god.title.toUpperCase()), '', 'THANK YOU FOR PLAYING!'];
    lines.forEach((l, i) => { const y = H + 10 + i * 14 - this.t * 22; if (y > -10 && y < H + 10) text(l, W / 2, y, i === 0 ? 'Y' : l === 'ISAAC' ? '#ff9ad0' : 'W', { align: 'center', scale: i === 0 ? 2 : 1 }); });
  }
}
// the Collector waits at the Soul Gate in chapter 6
npc('collector', { name: 'The Collector', map: 'shed', x: 6, y: 3, dir: 'down', look: { skin: SKINS[0], hair: '#c2c3c7', style: 'bald', shirt: '#1a1020', pants: '#1a1020', glasses: '#ffcf40', cape: '#5d275d', soul: { c1: 'v', c3: 'R', horns: 'crown', eyes: '#ff2a55' } },
  hideIf: () => !(SV.chapter === 6 && !F('ending')), async talk() { await storyFinal(); } });
npc('pip', { name: 'Pip', map: 'cardshop', x: 8, y: 4, dir: 'down', look: { skin: SKINS[2], hair: '#38b764', style: 'ponytail', shirt: '#8a3ab0', pants: '#29366f', glasses: '#1a1020' },
  hideIf: () => !F('collectorRevealed'), async talk() { await say('pip', pick(['Mr. Penhallow left me the shop! In a note! Written in very spooky handwriting!', 'Packs? Singles? I am still learning the till.'])); openShop('penhallow'); } });
NPCS.penhallow.hideIf = () => F('collectorRevealed');
