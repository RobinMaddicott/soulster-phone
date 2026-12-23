// The people (and spirits) of SOULSTER. Each NPC: where they stand, how they look, and what happens when you talk.
// talk() is an async story script; helpers like say(), ask(), startBattle(), giveCoins() live in the other files.
// A battle opponent: { form: { cat, r, k } (a card of that category and rarity), level, style, coins }
const NPCS = {};
function npc(id, o) { const t = { id, dir: 'down', move: 'still', look: randomLook(id) }; Object.defineProperties(t, Object.getOwnPropertyDescriptors(o)); NPCS[id] = t; }   // keeps getters (friend, mum)
const F = name => !!SV.flags[name];
// your best friend and your mum: you choose how they look (and your friend's name) at the start (Isaac, 2026-12-22)
const FRIEND_LOOK = { skin: SKINS[3], hair: '#1a1020', style: 'curly', shirt: '#f77622', pants: '#333c57', shoes: '#e43b44' };
const MUM_LOOK = { skin: SKINS[1], hair: '#8a4b38', style: 'bob', shirt: '#38b764', pants: '#29366f' };
function friendName() { const n = SV.friend && SV.friend.name; return n ? n.charAt(0) + n.slice(1).toLowerCase() : 'Jules'; }
function friendLook() { return Object.assign({}, FRIEND_LOOK, (SV.friend && SV.friend.look) || {}); }
function mumLook() { return Object.assign({}, MUM_LOOK, (SV.mum && SV.mum.look) || {}); }
function setFlag(name, v = true) { SV.flags[name] = v; }

// ---------- HOME ----------
npc('mum', { name: 'Mum', map: 'home', x: 10, y: 3, get look() { return mumLook(); }, move: 'wander',
  async talk() {
    if (!F('woke')) return;
    const lines = SV.chapter <= 1 ? ['Morning, sleepyhead! ' + friendName() + ' is waiting outside for you.', 'And no swapping cards for sweets again, okay?']
      : SV.souls.length ? ['You look... different today. Have you been sleeping enough? Your eyes are glowing a bit.', 'Anyway! I made pancakes.']
      : ['Back already? Sit down, eat something. You look exhausted.'];
    await say('mum', lines);
    if (playerHpLow()) { healPlayer(); await say('mum', 'There. A hot chocolate fixes everything.'); toast('Fully healed!', 'g'); }
  } });

// ---------- THE NEIGHBOURHOOD ----------
npc('jules', { get name() { return friendName(); }, map: 'town', x: 8, y: 10, dir: 'left', get look() { return friendLook(); },
  battle: { get name() { return friendName(); }, form: { cat: 'fire', r: 'C', k: 2 }, level: 1, style: 'aggressive', coins: 30 },
  place() { return F('gotStarter') ? freeTile(MAPS.town, 32, 9) : [8, 10]; },   // after the free card Jules waits outside Shuffle Shack
  async talk() { await storyJules(); } });
npc('penhallow', { name: 'Mr. Penhallow', map: 'cardshop', x: 8, y: 4, dir: 'down', look: { skin: SKINS[0], hair: '#c2c3c7', style: 'bald', shirt: '#5d275d', pants: '#1a1020', glasses: '#ffcf40' },
  async talk() { await storyPenhallow(); } });
npc('mo', { name: 'Mo', map: 'cornershop', x: 7, y: 4, dir: 'down', look: { skin: SKINS[4], hair: '#1a1020', style: 'short', shirt: '#e43b44', pants: '#29366f', hat: '#f4e9d8' },
  async talk() {
    await say('mo', pick(['Welcome to Mo\'s! If we haven\'t got it, you don\'t need it.', 'Potions? Hats? Lucky charms? Mo\'s got it all.', 'Fresh today: capes! Very fashionable among card collectors.']));
    openShop('mo');
  } });
npc('gran', { name: 'Gran Gwen', map: 'town', x: 10, y: 19, dir: 'down', look: { skin: SKINS[0], hair: '#f4e9d8', style: 'buns', shirt: '#b55088', pants: '#5d275d', glasses: '#8a4b38' },
  async talk() { await storyGran(); } });
npc('ned', { name: 'Old Ned', map: 'town', x: 13, y: 33, dir: 'left', move: 'wander', look: { skin: SKINS[2], hair: '#c2c3c7', style: 'short', shirt: '#3e8948', pants: '#8a4b38', hat: '#8a4b38' },
  async talk() {
    if (!SV.found.garden) await say('ned', ['Lovely roses this year. Shame nobody visits the old garden anymore.', 'Behind the hedge, south of the pond. The middle bush was never a bush, you know. Hehe.']);
    else await say('ned', 'You found my garden! Shhh. Our secret.');
  } });
npc('pete', { name: 'Postie Pete', map: 'town', x: 26, y: 15, move: 'pace', look: { skin: SKINS[1], hair: '#f77622', style: 'short', shirt: '#e43b44', pants: '#29366f', hat: '#e43b44' },
  async talk() {
    if (questActive('letter')) { await say('pete', ['A letter for you! No stamp. No sender. Just... a glowing seal?', 'Odd one, that.']); questDone('letter'); return; }
    await say('pete', pick(['Every house on this street has SOULSTER packs in the post. Every. Single. One.', 'I delivered a parcel to the old shed once. Nobody signed for it. The door signed for it.', 'Dogs chase me. Cards don\'t. I prefer cards.']));
  } });
npc('jen', { name: 'Jogger Jen', map: 'town', x: 40, y: 12, move: 'pace', look: { skin: SKINS[2], hair: '#ffcd75', style: 'ponytail', shirt: '#73eff7', pants: '#1a1020', shoes: '#f4e9d8' },
  async talk() { await say('jen', pick(['Can\'t stop! Running! Saw a light in the old shed last night though! Weird!', 'Five laps! Then cards! Then five more laps!', 'Have you seen the park pond glow at night? No? Me neither. Definitely not.'])); } });
npc('biscuit', { name: 'Mr. Biscuit', map: 'town', x: 15, y: 22, move: 'wander', look: { skin: SKINS[0], hair: '#8b9bb4', style: 'short', shirt: '#8a4b38', pants: '#566c86', glasses: '#1a1020' },
  async talk() {
    if (!questActive('dogcard') && !questIsDone('dogcard')) { await say('biscuit', ['My dog Pudding buried my rare card somewhere in this park!', 'He likes the corner by the playground. Or the pond. Or... anywhere, really.']); questStart('dogcard'); return; }
    if (questActive('dogcard') && SV.found.dogspot) { await say('biscuit', ['You found it! Pudding, say thank you! ...He won\'t. Here, keep this for your trouble.']); questDone('dogcard'); return; }
    await say('biscuit', 'Pudding! PUDDING! Stop eating the flowers!');
  } });
npc('milo', { name: 'Milo', map: 'town', x: 20, y: 13, dir: 'down', move: 'pace', look: { skin: SKINS[1], hair: '#d9a066', style: 'spiky', shirt: '#a7f070', pants: '#29366f', hat: '#3b5dc9' },
  battle: { name: 'Milo', form: { cat: 'cute', r: 'C', k: 4 }, level: 2, style: 'trickster', coins: 35 },
  async talk() { await duelTalk('milo', ['Bet I can beat you! My scooter is VERY fast. That\'s not related. Battle!'], ['No fair! Rematch next week!'], ['Ha! Scooter power!']); } });
npc('barry', { name: 'Big Barry', map: 'town', x: 34, y: 15, dir: 'down', look: { skin: SKINS[2], hair: '#1a1020', style: 'mohawk', shirt: '#333c57', pants: '#1a1020' },
  battle: { name: 'Big Barry', form: { cat: 'demonic', r: 'U', k: 1 }, level: 5, style: 'aggressive', coins: 90 },
  async talk() { await duelTalk('barry', ['Oi. This is MY bit of pavement. Wanna use it? Beat me.'], ['...You\'re alright, you are. Don\'t tell anyone I said that.'], ['Pavement tax: paid. Off you go.']); } });
npc('vince', { name: 'Vince the Collector', map: 'town', x: 33, y: 9, dir: 'down', look: { skin: SKINS[1], hair: '#5d275d', style: 'long', shirt: '#1a1020', pants: '#1a1020', glasses: '#73eff7', cape: '#5d275d' },
  async talk() { await say('vince', ['Duplicates? I buy duplicates. Better price than the shop. Mostly.']); openShop('vince'); } });
npc('bea', { name: 'Bea', map: 'town', x: 25, y: 10, dir: 'down', look: { skin: SKINS[3], hair: '#e43b44', style: 'buns', shirt: '#ffcd75', pants: '#5d275d' },
  async talk() {
    const dups = countDuplicates();
    if (dups >= 6) { const k = await ask('bea', 'You\'ve got ' + dups + ' spare cards! Swap 6 of them for a fresh Standard pack?', ['Swap!', 'No thanks']);
      if (k === 0) { removeDuplicates(6); await say('bea', 'Pleasure doing business!'); await openPack('standard'); } }
    else await say('bea', 'I swap duplicates! Six spare cards for one fresh pack. Come back when you have six.');
  } });

// ---------- SCHOOL ----------
npc('featherby', { name: 'Ms. Featherby', map: 'school', x: 6, y: 2, dir: 'down', look: { skin: SKINS[0], hair: '#8a4b38', style: 'bob', shirt: '#41a6f6', pants: '#29366f', glasses: '#1a1020' },
  async talk() {
    if (!questActive('homework') && !questIsDone('homework')) { await say('featherby', ['Homework! Bring me cards from FIVE different categories.', 'Yes, I know cards are not allowed in class. This is... research.']); questStart('homework'); return; }
    if (questActive('homework') && categoriesOwned() >= 5) { await say('featherby', ['Five categories! Gold star! Here, a little prize. Don\'t tell the head teacher.']); questDone('homework'); return; }
    await say('featherby', pick(['The Mythical cards? A myth! Ha! That\'s a teacher joke.', 'Did you know there are ten categories? That\'s nearly as many as my cats.', 'Inside voices, please. Even for Demonic cards.']));
  } });
npc('coach', { name: 'Coach Barrow', map: 'school', x: 20, y: 3, dir: 'down', look: { skin: SKINS[4], hair: '#1a1020', style: 'bald', shirt: '#e43b44', pants: '#f4e9d8', shoes: '#f4e9d8' },
  async talk() { await storyTournament(); } });
// classmates: one for each category, each with a favourite card type and a level
const STUDENTS = [
  ['priya', 'Priya', 'water', 'school', 3, 9, 3, 'defensive', 'My Water deck is unbeatable. Probably. Want to find out?', 'Splashed! Okay, you\'re good.'],
  ['tobias', 'Tobias', 'fire', 'school', 9, 9, 4, 'aggressive', 'Feeling the heat? You will be!', 'I... got burned. Literally?'],
  ['wren', 'Wren', 'nature', 'town', 40, 27, 4, 'healer', 'Nature always wins in the end. Shall we?', 'Hmm. Even oak trees fall over sometimes.'],
  ['dex', 'Dex', 'cursed', 'school', 25, 10, 6, 'trickster', '...My cards whisper to me. They say: battle.', 'The whispers say... good game.'],
  ['ollie', 'Ollie', 'magic', 'school', 16, 11, 5, 'trickster', 'Abracadabra! That means "I challenge you"!', 'That was not in my spellbook...'],
  ['nova', 'Nova', 'universal', 'town', 44, 33, 7, 'defensive', 'The stars say I win. The stars are rarely wrong.', 'The stars were rarely wrong. Until now.'],
  ['lulu', 'Lulu', 'cute', 'school', 6, 10, 5, 'healer', 'Don\'t underestimate cute! Let\'s go!', 'Waaah! You were super strong!'],
  ['sera', 'Sera', 'heavenly', 'school', 22, 7, 8, 'defensive', 'Let us have a fair and honourable duel.', 'Well fought. Truly.'],
  ['ravi', 'Ravi', 'demonic', 'town', 34, 34, 8, 'aggressive', 'Mwahaha! Ahem. Sorry. Battle?', 'Curses! That\'s what villains say, right?'],
  ['hazel', 'Hazel', 'spirits', 'school', 12, 10, 7, 'trickster', 'Shh... the ghosts want to watch us battle.', 'The ghosts are clapping. Can you hear them?'],
];
for (const [id, name, cat, map, x, y, lvl, style, hi, lost] of STUDENTS) {
  npc(id, { name, map, x, y, move: 'wander', fav: cat, battle: { name, form: { cat, r: lvl >= 7 ? 'R' : 'U', k: lvl }, level: lvl, style, coins: 40 + lvl * 12 },
    async talk() {
      if (SV.chapter < 2) { await say(id, pick(['Have you got any ' + CAT[cat].name + ' cards? They\'re the best.', 'I opened three packs yesterday. ALL commons. Again.', 'Did you hear? Someone in Year 6 pulled a MYTHICAL. Probably a lie.'])); return; }
      await duelTalk(id, [hi], [lost, 'Here, take this. You earned it.'], ['Better luck next time!'], () => { if (!SV.flags['gift_' + id]) { setFlag('gift_' + id); givePackNow(cat); } });
    } });
}

// ---------- ONE GUARDIAN AND ONE SPIRIT IN EACH GOD WORLD ----------
const GUARDIANS = {
  water: ['Tidewarden Oro', 'A knight of coral and foam.'], fire: ['Ashen Brakka', 'A blacksmith with arms of magma.'], nature: ['Mossback Elder', 'A huge tortoise with a forest on its shell.'],
  cursed: ['The Hollow Butler', 'An empty suit that still polishes silver.'], magic: ['Archivist Quillon', 'A librarian made of flying pages.'],
  universal: ['Comet Sentinel', 'A guard made of falling stars.'], cute: ['Princess Puffcake', 'A tiny princess in a giant cake.'],
  heavenly: ['Seraph Captain Ilen', 'A knight with wings of light.'], demonic: ['Baron Cinderhorn', 'A polite demon who duels with a smile.'], spirits: ['The Ferryman', 'A gentle boatman of lost souls.'],
  glitch: ['The Proofreader', 'A tall figure with a red pen, crossing out things that should not exist.'],
};
const WORLD_SPIRITS = {
  water: ['Little Bubble', ['Maelora sings at night. Have you heard her? It sounds like rain on a window.', 'Long ago, all ten gods were ONE. Then something broke.']],
  fire: ['Ember Imp', ['Ignarok laughs so loud the volcanoes join in!', 'He built the ten gates. He shut them too. Why? He won\'t say.']],
  nature: ['Sprout', ['Verdalith remembers every seed. Even you were a seed once. A small grumpy one.', 'The trees whisper about a Collector. They don\'t like him.']],
  cursed: ['A Talking Shadow', ['Morgrave was not always cursed. He was the god of STORIES.', 'They erased his name... to hide what really caused the Shattering.']],
  magic: ['Page 404', ['Lexarion made the cards! Every world folded into paper. Clever, no?', 'He forgot one thing: paper can be collected.']],
  universal: ['Stardust', ['Astravon counts the stars every night. One is always missing.', 'The missing star... fell into your world. A long time ago.']],
  cute: ['Fluffle', ['Mochimi is the strongest god. Shhh, don\'t tell the others!', 'She put Vharzul in her pocket once. He was very quiet after that.']],
  heavenly: ['Choir Wisp', ['Solenne swore no human would ever reach the heavens.', 'But you did. So either she was wrong, or you are not only human anymore.']],
  demonic: ['Snooze-imp', ['Vharzul says he was framed for the Shattering. ...I believe him. Mostly.', 'Someone wanted all ten worlds. Someone from YOUR side.']],
  spirits: ['Lost Lantern', ['Wisperwyn saw the Shattering. She knows who did it.', 'A man who wanted to be a god. He is still collecting.']],
  glitch: ['Blank Page', ['You came through the eleventh door! Nobody comes through the eleventh door.', 'Errata is not evil. Errata is just... the part they could not explain.']],
};
for (const c of ALL_CATS) {
  const [gname, gdesc] = GUARDIANS[c.id], mp = MAPS['world-' + c.id];
  const glook = { skin: shade(col(c.c1), 0.2), hair: col(c.c2), style: 'spiky', shirt: col(c.dark), pants: col(c.c1), cape: col(c.c3),
    soul: { c1: c.c1, c2: c.c2, c3: c.c3, horns: { water: 'crown', fire: 'curl', nature: 'antler', cursed: 'small', magic: 'unicorn', universal: 'crown', cute: 'crown', heavenly: 'halo-horns', demonic: 'curl', spirits: 'halo-horns', glitch: 'spikes' }[c.id], wings: ['heavenly', 'demonic', 'spirits', 'cute'].includes(c.id) ? 1 : 0, eyes: c.c3 } };
  npc('guard-' + c.id, { name: gname, map: 'world-' + c.id, x: mp.altar[0] + 2, y: mp.altar[1] + 3, dir: 'down', look: glook, world: c.id,
    battle: { name: gname, form: { cat: c.id, r: 'E', k: 1 }, level: 12 + c.i, style: ['aggressive', 'defensive', 'healer', 'trickster'][c.i % 4], coins: 400, boss: true },
    async talk() {
      if (SV.beaten['guard-' + c.id]) { await say('guard-' + c.id, 'You have proven yourself, Soulster. ' + c.god.name + '\'s world is yours to walk.'); return; }
      await say('guard-' + c.id, [gdesc.replace('A ', 'I am ').replace('An ', 'I am an ') , 'I guard the heart of ' + c.world.name + '. Show me your soul.']);
      const k = await ask('guard-' + c.id, 'Will you face me?', ['Battle!', 'Not yet']); if (k) return;
      const res = await startBattle(Object.assign({ id: 'guard-' + c.id, look: glook }, NPCS['guard-' + c.id].battle));
      if (res === 'win') { await say('guard-' + c.id, ['Your soul burns bright. Take this.', 'May ' + c.god.name + ' watch over you.']); givePackNow(c.id); givePackNow('premium'); questTick(); }
    } });
  const [sname, slines] = WORLD_SPIRITS[c.id];
  npc('spirit-' + c.id, { name: sname, map: 'world-' + c.id, x: mp.start[0] - 4, y: mp.start[1] - 3, move: 'wander', world: c.id,
    look: { skin: shade(col(c.c3), 0.3), hair: col(c.c1), style: 'bald', shirt: col(c.c2), pants: col(c.c1), soul: { c1: c.c1, c3: c.c3, ears: 'round', eyes: c.c3 } },
    async talk() { await say('spirit-' + c.id, slines); setFlag('spirit_' + c.id); } });
}
// wild creatures roam every god world: battle them for coins and XP
for (const c of ALL_CATS) {
  const mp = MAPS['world-' + c.id];
  [['C', 3, 8, 10], ['U', 5, 30, 14], ['R', 8, 12, 22], ['U', 10, 31, 6]].forEach(([r, k, x, y], i) => {
    const card = cardsOf(c.id).filter(cd => cd.r === r)[k % cardsOf(c.id).filter(cd => cd.r === r).length];
    npc('wild-' + c.id + '-' + i, { name: 'Wild ' + card.n, map: mp.id, x, y, world: c.id, move: 'wander', creature: card.id,
      battle: { name: 'Wild ' + card.n, card: card.id, form: { cat: c.id, r }, level: 7 + c.i + i * 2, style: ['aggressive', 'trickster', 'defensive', 'healer'][i], coins: 45 + i * 15, creatureOnly: true },
      async talk() { sfx(card.fx === 'burn' ? 'burn' : 'charm'); const k = await ask(null, 'A wild ' + card.n + ' blocks your way!', ['Battle!', 'Back off']); if (k) return;
        await startBattle(Object.assign({ id: 'wild-' + c.id + '-' + i }, this.battle)); questTick(); } });
  });
}
// ---------- WHISPERWOOD: the Hooded Dealer and two wild ??? creatures (Isaac, 2026-12-22) ----------
npc('dealer', { name: 'Hooded Dealer', map: 'forest', x: 20, y: 8, dir: 'down', look: { skin: '#3a3448', hair: '#1a1020', style: 'bald', shirt: '#1a1020', pants: '#1a1020', hat: '#2a1a3a', cape: '#2a1a3a', glasses: '#7dff9a', shoes: '#1a1020' },
  async talk() {
    if (!F('metDealer')) { setFlag('metDealer');
      await say('dealer', ['Psst. Hey. Kid. Over here.', 'You found the woods. Not many do. Wanna see something you have NEVER seen before?', 'Cards. But not THOSE cards. ??? cards. No category. No god. Well... no god that anyone admits to.', 'Buy one shadow at a time... or a whole ??? PACK, if you are feeling brave.']);
      questTick(); }
    else await say('dealer', pick(['Back again? The shadows missed you.', 'Psst. New stock. Fresh from... somewhere.', 'Keep your voice down. The trees gossip.']));
    openShop('dealer');
  } });
[['C', 2, 9, 20], ['U', 4, 30, 15]].forEach(([r, k, x, y], i) => {
  const card = cardsOf('glitch').filter(cd => cd.r === r)[k];
  npc('wild-forest-' + i, { name: 'Wild ' + card.n, map: 'forest', x, y, world: 'glitch', move: 'wander', creature: card.id,
    battle: { name: 'Wild ' + card.n, card: card.id, form: { cat: 'glitch', r }, level: 5 + i * 3, style: ['trickster', 'aggressive'][i], coins: 60 + i * 30, creatureOnly: true },
    async talk() { sfx('charm'); const kk = await ask(null, 'Something flickers in the dark... a wild ' + card.n + '!', ['Battle!', 'Back off']); if (kk) return;
      const res = await startBattle(Object.assign({ id: 'wild-forest-' + i }, this.battle)); if (res === 'win' && !F('forestDrop' + i)) { setFlag('forestDrop' + i); await say(null, 'It flickers away... and leaves a card behind!'); await revealSingle(card); } questTick(); } });
});
// ---------- YOUR NEW NEIGHBOURS (they live in the two house plots you did not choose) ----------
npc('okafor', { name: 'Mrs. Okafor', map: 'town', x: 8, y: 8, dir: 'down', look: { skin: SKINS[4], hair: '#1a1020', style: 'buns', shirt: '#feae34', pants: '#5d275d', glasses: '#8a4b38' },
  place() { const p = neighbourPlot('okafor'); return [p.door + 2, 8]; }, fav: 'cute',
  async talk() { await say('okafor', pick([['Hello, neighbour! I baked too much again. Fourteen cakes. For one person.', 'My nephew plays SOULSTER. He says Cute cards are the strongest. Is that true?'],
    ['Oh, it is YOU! The famous card kid! Everybody on the street talks about you.'], ['If you ever want to swap cards, my nephew left a whole box here. Shall we trade?']])); } });
npc('lindqvist', { name: 'Mr. Lindqvist', map: 'town', x: 22, y: 8, dir: 'down', look: { skin: SKINS[0], hair: '#c2c3c7', style: 'buzz', shirt: '#566c86', pants: '#333c57', glasses: '#1a1020' },
  place() { const p = neighbourPlot('lindqvist'); return [p.door + 2, 8]; }, fav: 'cursed',
  async talk() { await say('lindqvist', pick([['Hmph. Kids. Cards. In my day we collected... cards. Fine.', 'Do not step on my flowers.'], ['You again. ...Got any Cursed cards? Not that I care. I am asking for a friend.'], ['I was a champion, you know. 1987. Nobody remembers.']])); } });

// the nearest tile where someone can stand (for people placed in the grown god worlds)
function freeTile(mp, x, y) {
  for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const ch = mapTile(mp, x + dx, y + dy); if (!SOLID.has(ch) && ch !== 'X' && !(mp.altar && x + dx === mp.altar[0] && y + dy === mp.altar[1])) return [x + dx, y + dy];
  }
  return [x, y];
}
// the nearest tile you can actually WALK to from the portal (not on an island)
function reachTile(mp, x, y) {
  if (!mp._reach) { const st = mp.start, seen = new Set([st.join()]), q = [st];
    while (q.length) { const [a, b] = q.pop(); for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const k = (a + dx) + ',' + (b + dy); if (!seen.has(k) && !SOLID.has(mapTile(mp, a + dx, b + dy)) && mapTile(mp, a + dx, b + dy) !== 'X') { seen.add(k); q.push([a + dx, b + dy]); } } }
    mp._reach = seen; }
  let best = [x, y], bd = 1e9; for (const k of mp._reach) { const [a, b] = k.split(',').map(Number), d = (a - x) ** 2 + (b - y) ** 2; if (d < bd && !(mp.altar && a === mp.altar[0] && b === mp.altar[1]) && !(a === mp.start[0] && b === mp.start[1])) { bd = d; best = [a, b]; } }
  return best;
}
for (const n of Object.values(NPCS)) if (n.world) [n.x, n.y] = reachTile(MAPS[n.map], n.x, n.y);
function npcsOn(mapId) { return Object.values(NPCS).filter(n => n.map === mapId && !(n.hideIf && n.hideIf())); }

// a battle chat: hello lines, then battle, then win or lose lines
async function duelTalk(id, hello, winLines, loseLines, onWin) {
  const n = NPCS[id];
  await say(id, hello);
  const tr = F('gotStarter') && typeof isTrader === 'function' && isTrader(id);
  const k = await ask(id, 'Battle ' + n.name + '?', tr ? ['Battle!', 'Trade cards', 'Maybe later'] : ['Battle!', 'Maybe later']);
  if (tr && k === 1) { await openTrade(id); return; } if (k) return;
  const res = await startBattle(Object.assign({ id, look: n.look }, n.battle));
  if (res === 'win') { await say(id, winLines); onWin && onWin(); } else if (res === 'lose') await say(id, loseLines);
  questTick();
}
