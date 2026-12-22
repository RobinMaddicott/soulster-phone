// Side quests: some are given by people (started with questStart), most track themselves (auto: from a chapter on).
// SV.quests[id] = 'active' | 'done'. questTick() checks everything after battles, packs, secrets...
const QUESTS = [
  // given by people
  { id: 'letter', name: 'Special Delivery', desc: 'Postie Pete has a letter for you. Find him on the street.', reward: { coins: 60 }, given: true },
  { id: 'dogcard', name: 'Pudding\'s Treasure', desc: 'Mr. Biscuit\'s dog buried a card in the park. Search near the playground.', reward: { coins: 120 }, given: true },
  { id: 'homework', name: 'Card Homework', desc: 'Ms. Featherby wants cards from 5 different categories.', goal: () => [categoriesOwned(), 5], reward: { coins: 150, pack: 'standard' }, given: true },
  { id: 'tourney', name: 'Oakmere Tournament', desc: 'Win all three rounds of Coach Barrow\'s school tournament.', reward: { coins: 300, pack: 'premium' }, given: true },
  // packs and collecting
  { id: 'p1', name: 'First Rip', desc: 'Open your first pack.', goal: () => [SV.packsOpened, 1], reward: { coins: 30 } },
  { id: 'p10', name: 'Pack Rat', desc: 'Open 10 packs.', goal: () => [SV.packsOpened, 10], reward: { coins: 150 } },
  { id: 'p30', name: 'Pack Mountain', desc: 'Open 30 packs.', goal: () => [SV.packsOpened, 30], reward: { pack: 'premium' } },
  { id: 'p75', name: 'Foil Fever', desc: 'Open 75 packs.', goal: () => [SV.packsOpened, 75], reward: { coins: 800 } },
  { id: 'c25', name: 'Binder Starter', desc: 'Collect 25 different cards.', goal: () => [totalHave(), 25], reward: { coins: 100 } },
  { id: 'c100', name: 'Serious Collector', desc: 'Collect 100 different cards.', goal: () => [totalHave(), 100], reward: { coins: 300 } },
  { id: 'c250', name: 'Half the Universe', desc: 'Collect 250 different cards.', goal: () => [totalHave(), 250], reward: { coins: 1000, pack: 'premium' } },
  { id: 'c500', name: 'SOULSTER MASTER', desc: 'Collect ALL 500 cards.', goal: () => [totalHave(), 500], reward: { coins: 10000 } },
  { id: 'cats10', name: 'A Bit of Everything', desc: 'Own a card from all 10 categories.', goal: () => [categoriesOwned(), 10], reward: { coins: 200 } },
  { id: 'rare', name: 'Blue Glow', desc: 'Own a Rare card.', goal: () => [ownRarity('R'), 1], reward: { coins: 50 } },
  { id: 'epic', name: 'Purple Shine', desc: 'Own an Epic card.', goal: () => [ownRarity('E'), 1], reward: { coins: 120 } },
  { id: 'leg', name: 'Golden Moment', desc: 'Own a Legendary card.', goal: () => [ownRarity('L'), 1], reward: { coins: 300 } },
  { id: 'myth', name: 'Rainbow Miracle', desc: 'Own a Mythical card.', goal: () => [ownRarity('M'), 1], reward: { coins: 800 } },
  { id: 'spares', name: 'Spare Parts', desc: 'Have 10 spare cards at once.', goal: () => [countDuplicates(), 10], reward: { coins: 60 } },
  // battles
  { id: 'w1', name: 'First Victory', desc: 'Win a battle.', goal: () => [SV.wins, 1], reward: { coins: 40 } },
  { id: 'w10', name: 'Battle Ready', desc: 'Win 10 battles.', goal: () => [SV.wins, 10], reward: { coins: 200 } },
  { id: 'w30', name: 'Champion of the Street', desc: 'Win 30 battles.', goal: () => [SV.wins, 30], reward: { pack: 'premium' } },
  { id: 'students', name: 'Class Clash', desc: 'Beat all 10 classmates once.', goal: () => [STUDENTS.filter(s => SV.beaten[s[0]]).length, 10], reward: { coins: 400 } },
  { id: 'barry', name: 'Pavement Tax', desc: 'Beat Big Barry.', goal: () => [SV.beaten.barry ? 1 : 0, 1], reward: { coins: 100 } },
  { id: 'lv5', name: 'Getting Stronger', desc: 'Reach level 5.', goal: () => [SV.level, 5], reward: { coins: 100 } },
  { id: 'lv10', name: 'Double Digits', desc: 'Reach level 10.', goal: () => [SV.level, 10], reward: { coins: 300 } },
  { id: 'lv20', name: 'Soul Veteran', desc: 'Reach level 20.', goal: () => [SV.level, 20], reward: { coins: 1000 } },
  // secrets and exploring
  { id: 's3', name: 'Treasure Nose', desc: 'Find 3 secret spots.', goal: () => [secretsFound(), 3], reward: { coins: 80 } },
  { id: 's10', name: 'Nothing Stays Hidden', desc: 'Find 10 secret spots.', goal: () => [secretsFound(), 10], reward: { coins: 300 } },
  { id: 'garden', name: 'The Secret Garden', desc: 'Find the hidden garden behind the hedge.', goal: () => [SV.found.garden ? 1 : 0, 1], reward: { coins: 100 } },
  { id: 'clues', name: 'Detective', desc: 'Find the stone in the garden and the box in the shed.', goal: () => [(F('clue_garden') ? 1 : 0) + (F('clue_shed') ? 1 : 0), 2], reward: { coins: 150 } },
  { id: 'hat', name: 'Fashion Kid', desc: 'Buy something to wear at Mo\'s.', goal: () => [SV.owned.length, 1], reward: { coins: 40 } },
  { id: 'drip', name: 'Total Drip', desc: 'Wear a hat, glasses AND a cape at the same time.', goal: () => [['hat', 'glasses', 'cape'].filter(k => SV.wear[k]).length, 3], reward: { coins: 200 } },
  // gods and souls
  { id: 'soul1', name: 'Soul Merge', desc: 'Merge your soul with a creature.', goal: () => [SV.souls.length, 1], reward: { coins: 500 } },
  { id: 'soul3', name: 'Three Souls', desc: 'Merge with creatures from 3 categories.', goal: () => [SV.souls.length, 3], reward: { coins: 1500 } },
  { id: 'soul10', name: 'Eleventh God?', desc: 'Merge with a creature from all 10 categories.', goal: () => [SV.souls.length, 10], reward: { coins: 9999 } },
  { id: 'guard1', name: 'Guardian Breaker', desc: 'Defeat a god\'s guardian.', goal: () => [CATS.filter(c => SV.beaten['guard-' + c.id]).length, 1], reward: { coins: 300 } },
  { id: 'guard5', name: 'Five Guardians', desc: 'Defeat 5 guardians.', goal: () => [CATS.filter(c => SV.beaten['guard-' + c.id]).length, 5], reward: { coins: 2000 } },
  { id: 'spirits', name: 'Listener', desc: 'Talk to the little spirit in 3 god worlds.', goal: () => [CATS.filter(c => F('spirit_' + c.id)).length, 3], reward: { coins: 250 } },
  { id: 'lore', name: 'Lorekeeper', desc: 'Find the hidden lore stone in 3 god worlds.', goal: () => [CATS.filter(c => F('lore_' + c.id)).length, 3], reward: { coins: 400 } },
];
const QUEST = {}; QUESTS.forEach(q => QUEST[q.id] = q);
function ownRarity(r) { return CARDS.filter(c => c.r === r && have(c.id)).length; }
function secretsFound() { let n = 0; for (const id in MAPS) for (const s of MAPS[id].spots) if (SV.found[s.id]) n++; return n; }
function questActive(id) { return SV.quests[id] === 'active'; }
function questIsDone(id) { return SV.quests[id] === 'done'; }
function questStart(id) { if (SV.quests[id]) return; SV.quests[id] = 'active'; sfx('open'); toast('New quest: ' + QUEST[id].name, 'Y'); saveGame(); }
function questDone(id) {
  if (questIsDone(id)) return; const q = QUEST[id]; SV.quests[id] = 'done'; sfx('quest');
  toast('Quest complete: ' + q.name, 'g');
  if (q.reward.coins) { SV.coins += q.reward.coins; toast('+' + q.reward.coins + ' Soul Coins', 'Y', coinIcon()); }
  if (q.reward.pack) givePackNow(q.reward.pack);
  saveGame();
}
function questTick() {
  if (typeof sideTick === 'function') sideTick();
  for (const q of QUESTS) {
    if (questIsDone(q.id) || !q.goal) continue;
    if (q.given && !questActive(q.id)) continue;
    const [cur, max] = q.goal(); if (cur >= max) questDone(q.id);
  }
}
function questList() { return QUESTS.filter(q => (!q.given || SV.quests[q.id])); }
// coins for collecting 10 / 25 / 50 cards of one category
function milestoneCheck(cat) {
  const n = haveCount(cat);
  for (const [m, coins] of [[10, 50], [25, 150], [50, 500]]) {
    const k = 'ms_' + cat + m; if (n >= m && !SV.flags[k]) { setFlag(k); SV.coins += coins; toast(CAT[cat].name + ' ' + m + '/50! +' + coins + ' coins', 'Y'); }
  }
}
