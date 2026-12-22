// New side quests for SOULSTER (data only; the engine is in js/sidequests.js).
const SIDE_QUESTS = [
  { id: 'nedcat', name: 'Where Is Whiskers?', giver: 'ned', chapter: 2,
    offer: ['Have you seen my cat Whiskers? She ran off through the bush at the east end of town.', 'Nobody goes in there. Too foggy. Too... whispery. Would you have a look?'],
    desc: 'Find Old Ned\'s cat Whiskers in Whisperwood.',
    steps: [
      { do: 'find', map: 'forest', item: 'Whiskers the cat', found: 'Whiskers is asleep on a mossy stump, purring at the fireflies. You pick her up.', text: 'Look for Whiskers in Whisperwood.' },
      { do: 'talk', npc: 'ned', lines: ['WHISKERS! Oh, you silly old thing. Look at all the moss on you!', 'She went chasing fireflies again, didn\'t she? Every summer. Every single summer.'], text: 'Bring Whiskers back to Old Ned.' },
    ],
    end: ['Thank you, {name}. Here, take this. I found it in my rose bed. Hehe.'],
    reward: { coins: 150, pack: 'nature' } },

  { id: 'bday', name: 'Birthday Surprise', giver: 'mum', chapter: 2,
    offer: ['Psst. Did you know it\'s {friend}\'s birthday on Monday?', 'I bet {friend} would LOVE a really shiny card. Rare or better. Go on, be a good friend.'],
    desc: 'Give {friend} a Rare (or better) card for their birthday.',
    steps: [
      { do: 'visit', map: 'cardshop', text: 'Look for a present at Shuffle Shack.' },
      { do: 'give', npc: 'jules', r: 'R', lines: ['For ME? A RARE card?! Is it my birthday?! Oh wait. It IS my birthday!', 'I\'m going to keep it in a sleeve. Then in another sleeve. Then in a box.'], text: 'Give {friend} a Rare card (or better).' },
    ],
    end: ['Best. Birthday. EVER. You\'re the best, {name}!', 'Mum made me promise to give you some of my cake money. Here!'],
    reward: { coins: 200 } },

  { id: 'shopping', name: 'Mum\'s Shopping List', giver: 'mum', chapter: 1,
    offer: ['Could you pop to Mo\'s for me? Milk, bread and... oh, I lost the list.', 'I think it fell out of my pocket in the garden. Or the street. Somewhere outside!'],
    desc: 'Find Mum\'s list and do her shopping at Mo\'s.',
    steps: [
      { do: 'find', map: 'town', item: 'Mum\'s shopping list', found: 'A crumpled list! Milk, bread, and... "ONE (1) GIANT MARROW". Hmm.', text: 'Find Mum\'s lost shopping list outside.' },
      { do: 'talk', npc: 'mo', lines: ['Milk, bread, one giant marrow? Mo\'s got it ALL. Even giant marrows.', 'Careful, it\'s heavier than it looks. It\'s heavier than YOU look.'], text: 'Get the shopping at Mo\'s.' },
      { do: 'talk', npc: 'mum', lines: ['My marrow! Wonderful. Don\'t ask what it\'s for. It\'s a surprise.'], text: 'Bring the shopping home to Mum.' },
    ],
    end: ['Thank you, love. Here, pocket money. Don\'t spend it ALL on packs. ...You will, won\'t you.'],
    reward: { coins: 80 } },

  { id: 'granglitch', name: 'Gran\'s Odd Card', giver: 'gran', chapter: 3,
    offer: ['I found this old card in my attic, dear. It has no picture. Just three question marks.', 'It hums when the moon is out. Could you ask someone who knows strange cards?'],
    desc: 'Find out what Gran Gwen\'s ??? card is.',
    steps: [
      { do: 'talk', npc: 'penhallow', lines: ['Three question marks? Oh dear. Oh dear, dear, dear.', 'I don\'t sell those. Nobody SHOULD sell those. ...But somebody does. In the woods.'], text: 'Ask Mr. Penhallow about Gran\'s card.' },
      { do: 'talk', npc: 'dealer', lines: ['Psst... a granny with a ??? card? Respect. Old stock, that one.', 'Tell her to keep it warm and never shuffle it. And here... one for you. On the house.'], text: 'Ask the Hooded Dealer in Whisperwood.' },
      { do: 'talk', npc: 'gran', lines: ['Never shuffle it? Well I never! Good thing I only play bingo.'], text: 'Tell Gran Gwen what you found out.' },
    ],
    end: ['You are a clever one, {name}. Your grandad would have liked you. Take this.'],
    reward: { coins: 250, glitch: 1 } },

  { id: 'parcel', name: 'The Soggy Parcel', giver: 'pete', chapter: 1,
    offer: ['Disaster! A dog chased me round the pond and I dropped a parcel. SPLOSH.', 'It\'s for the new lady, Mrs. Okafor. Find it and take it to her? My legs need a sit.'],
    desc: 'Find Postie Pete\'s lost parcel and deliver it.',
    steps: [
      { do: 'find', map: 'town', item: 'a soggy parcel', found: 'A damp parcel in the reeds by the pond. It says: FRAGILE. DO NOT DROP IN POND.', text: 'Find the lost parcel near the pond.' },
      { do: 'talk', npc: 'okafor', lines: ['My cake tins! Oh, how lovely! A bit damp, but cake tins don\'t mind.', 'Now I can bake even MORE. Isn\'t that wonderful? Say yes.'], text: 'Deliver the parcel to Mrs. Okafor.' },
      { do: 'talk', npc: 'pete', lines: ['Delivered? You\'re a hero! A soggy hero, but a hero.'], text: 'Tell Postie Pete the good news.' },
    ],
    end: ['Here, a little tip from the Royal Pete Post. Don\'t tell my boss.'],
    reward: { coins: 100 } },

  { id: 'coachtrade', name: 'Coach\'s Swap Drill', giver: 'coach', chapter: 2,
    offer: ['Listen up! A real champion doesn\'t just battle. A real champion SWAPS.', 'Three trades. Any person. Go go go! Knees up!'],
    desc: 'Make 3 trades for Coach Barrow\'s swap drill.',
    steps: [
      { do: 'trade', n: 3, text: 'Make 3 trades with anyone.' },
      { do: 'talk', npc: 'coach', lines: ['Three trades! Excellent footwork! Well, handwork. Cardwork.'], text: 'Report back to Coach Barrow in the gym.' },
    ],
    end: ['Now give me twenty push-ups. ...Joking. Mostly. Here\'s your prize.'],
    reward: { coins: 180, pack: 'standard' } },

  { id: 'priyafire', name: 'Priya\'s Secret Wish', giver: 'priya', chapter: 2,
    offer: ['Okay, don\'t laugh. I play Water. Everyone knows I play Water.', 'But I REALLY want one Fire card. Just one. For my bedroom wall. Can you get me one? Shh!'],
    desc: 'Give Priya a Fire card. Keep it a secret!',
    steps: [
      { do: 'give', npc: 'priya', cat: 'fire', lines: ['A FIRE card! It\'s so... warm. And orange. And NOT wet.', 'If anyone asks, you never saw me smile at a Fire card. Got it?'], text: 'Give Priya any Fire card.' },
    ],
    end: ['You\'re a good friend, {name}. Here. Water cards. Obviously.'],
    reward: { coins: 120, pack: 'water' } },

  { id: 'riddle', name: 'The Dealer\'s Riddle', giver: 'dealer', chapter: 3,
    offer: ['Psst... you. Yes, you. Fancy a riddle? Solve it, and I\'ve got something special.', 'I have roots but I am not a plant. I have a mouth but I do not eat. Look inside me.'],
    desc: 'Solve the Hooded Dealer\'s riddle in Whisperwood.',
    steps: [
      { do: 'find', map: 'forest', item: 'a glowing coin', found: 'Inside a hollow old tree, the "mouth", you find a coin that glows green. It hums.', text: 'Solve the riddle somewhere in Whisperwood.' },
      { do: 'talk', npc: 'dealer', lines: ['A hollow tree! Roots, and a mouth. Very good. Very, VERY good.', 'Keep the coin. Coins like that don\'t like being spent.'], text: 'Bring the glowing coin to the Hooded Dealer.' },
    ],
    end: ['Sharp mind. I like that. Here\'s a card nobody else on your street has. Psst... don\'t tell.'],
    reward: { coins: 200, glitch: 1 } },

  { id: 'housewarm', name: 'Housewarming Party', giver: 'okafor', chapter: 2,
    offer: ['Hello, neighbour! I\'m having a housewarming party and I made... oh, about nine cakes.', 'Could you invite Mr. Lindqvist and {friend}? And maybe bring a cute card for my fridge?'],
    desc: 'Help Mrs. Okafor with her housewarming party.',
    steps: [
      { do: 'talk', npc: 'lindqvist', lines: ['A party? Hmph. I don\'t DO parties.', '...Is there cake? Fine. I\'ll come. For five minutes. Maybe ten.'], text: 'Invite Mr. Lindqvist to the party.' },
      { do: 'talk', npc: 'jules', lines: ['Nine cakes?! I\'m there. I\'m already there. I\'m running there now.'], text: 'Invite {friend} to the party.' },
      { do: 'give', npc: 'okafor', cat: 'cute', lines: ['Oh, it\'s ADORABLE! It\'s going right on the fridge. Next to the eighth cake.'], text: 'Give Mrs. Okafor a Cute card.' },
    ],
    end: ['Best party ever! Even Mr. Lindqvist smiled. Twice! Here, coins and a slice of cake.'],
    reward: { coins: 200, pack: 'cute' } },

  { id: 'fireflies', name: 'Firefly Night', giver: 'wren', chapter: 2,
    offer: ['Did you know there are fireflies in Whisperwood? Real ones! Glowing ones!', 'I want to draw one. Could you catch a jar of them? Let them go after, promise?'],
    desc: 'Catch a jar of fireflies in Whisperwood for Wren.',
    steps: [
      { do: 'find', map: 'forest', item: 'a jar of fireflies', found: 'You hold out a jar and the fireflies just... fly in. Like they wanted to come.', text: 'Catch fireflies in Whisperwood.' },
      { do: 'talk', npc: 'wren', lines: ['Look at them glow! Hold still, little ones... got it! Best drawing EVER.', 'Now open the jar. Go on, fly home, friends!'], text: 'Bring the fireflies to Wren.' },
    ],
    end: ['Nature always wins, {name}. And so do you, today. Here!'],
    reward: { coins: 150, pack: 'nature' } },

  { id: 'binder', name: 'The Secret Binder', giver: 'lindqvist', chapter: 2,
    offer: ['Hmph. You. Can you keep a secret? I... collect SOULSTER cards. Since 1972.', 'A page fell out of my binder years ago. In that old shed. Fetch it, and don\'t tell a soul.'],
    desc: 'Find the lost page of Mr. Lindqvist\'s binder.',
    steps: [
      { do: 'find', map: 'shed', item: 'an old binder page', found: 'Under a dusty crate: a binder page with old cards. One is signed "To Sven, from Mum".', text: 'Search the old shed for the binder page.' },
      { do: 'talk', npc: 'lindqvist', lines: ['My page! My mother gave me that card when I was your age.', 'Hmph. Something in my eye. Dust. It\'s dust.'], text: 'Bring the page back to Mr. Lindqvist.' },
    ],
    end: ['You\'re alright, {name}. Take this. I\'ve had two of it since 1985.'],
    reward: { coins: 150, card: 'E' } },

  { id: 'lindwins', name: 'Show Me Your Moves', giver: 'lindqvist', chapter: 3,
    offer: ['Back in my day, we battled in the rain. Uphill. Both ways.', 'Win five battles and beat that loud Barry boy. Then I\'ll believe you\'re a real collector.'],
    desc: 'Win 5 battles and beat Big Barry for Mr. Lindqvist.',
    steps: [
      { do: 'wins', n: 5, text: 'Win 5 battles.' },
      { do: 'beat', npc: 'barry', text: 'Beat Big Barry on his bit of pavement.' },
      { do: 'talk', npc: 'lindqvist', lines: ['You beat Barry? Ha! HA! I haven\'t laughed like that since 1979.'], text: 'Tell Mr. Lindqvist about your wins.' },
    ],
    end: ['Fine. You\'re a real collector. Here, from my spare box. Don\'t get sticky fingers on it.'],
    reward: { coins: 300, card: 'R' } },

  { id: 'milocap', name: 'Milo\'s Lucky Cap', giver: 'milo', chapter: 1,
    offer: ['My LUCKY CAP is gone! Without it I can\'t win! I can\'t even scoot!', 'I think I left it at school. Find it and I\'ll battle you. For real this time!'],
    desc: 'Find Milo\'s lucky cap at school.',
    steps: [
      { do: 'find', map: 'school', item: 'Milo\'s lucky cap', found: 'A blue cap behind a radiator. It smells of crisps. Must be Milo\'s.', text: 'Look for Milo\'s cap in Oakmere School.' },
      { do: 'beat', npc: 'milo', text: 'Give Milo his cap, then beat him in battle.' },
    ],
    end: ['I lost even WITH the cap?! Okay, the cap isn\'t lucky. YOU are. Here, have this.'],
    reward: { coins: 90 } },

  { id: 'barrynice', name: 'Barry Being Nice', giver: 'barry', chapter: 1,
    offer: ['Oi. Don\'t laugh. I want to be... nice. For one day. Just to see what it\'s like.', 'I dented Milo\'s scooter. Tell him sorry. And tell Gran I\'ll carry her shopping.'],
    desc: 'Help Big Barry say sorry and be nice for once.',
    steps: [
      { do: 'talk', npc: 'milo', lines: ['Barry said SORRY? Barry? BIG Barry? Is he ill?', 'Tell him... it\'s okay. The dent makes it look faster anyway.'], text: 'Give Barry\'s sorry to Milo.' },
      { do: 'talk', npc: 'gran', lines: ['Barry wants to carry my shopping? Oh, that sweet boy. He used to be such a little angel.', 'Tell him Tuesday. And he can have a biscuit.'], text: 'Tell Gran Gwen about Barry\'s offer.' },
      { do: 'talk', npc: 'barry', lines: ['A biscuit? For being nice? ...Being nice is BRILLIANT.'], text: 'Report back to Big Barry.' },
    ],
    end: ['Don\'t tell anyone I was nice. I\'ve got a reputation. Here, pavement tax refund.'],
    reward: { coins: 120 } },

  { id: 'vincehunt', name: 'Vince\'s Epic Hunt', giver: 'vince', chapter: 3,
    offer: ['I am Vince. I collect. But my collection has a HOLE. An Epic-shaped hole.', 'Bring me an Epic card, any kind, and I will pay more than any shop. Much more.'],
    desc: 'Give Vince the Collector an Epic card.',
    steps: [
      { do: 'have', r: 'E', n: 2, text: 'Own 2 different Epic cards (or better).' },
      { do: 'give', npc: 'vince', r: 'E', lines: ['Ahhh. Look at that shine. Purple. Perfect. Mine.', 'The hole in my collection is... smaller now. Thank you.'], text: 'Give Vince an Epic card.' },
    ],
    end: ['As promised: a very fair price. For once.'],
    reward: { coins: 600 } },

  { id: 'pudding', name: 'Pudding Digs Again', giver: 'biscuit', chapter: 2,
    offer: ['Pudding has done it AGAIN! He took my best slipper and ran into the dark woods!', 'Behind the bush at the east end. I\'m too scared of the fog. And the... hooded fellow.'],
    desc: 'Find Mr. Biscuit\'s slipper in Whisperwood.',
    steps: [
      { do: 'find', map: 'forest', item: 'a chewed slipper', found: 'A big hole under a tree. In it: one very chewed slipper and three old bones.', text: 'Find Pudding\'s hole in Whisperwood.' },
      { do: 'talk', npc: 'biscuit', lines: ['My slipper! Only a little bit chewed. Well. Mostly chewed.', 'Pudding! Say thank you! ...He\'s eating the flowers again.'], text: 'Bring the slipper back to Mr. Biscuit.' },
    ],
    end: ['You\'re a star, {name}. Here, before Pudding buries this too.'],
    reward: { coins: 140 } },

  { id: 'glasses', name: 'Glasses, Anyone?', giver: 'featherby', chapter: 1,
    offer: ['Is that you, {name}? Or a coat stand? I lost my glasses somewhere in school.', 'I\'ve been marking homework without them. I gave a sandwich an A plus.'],
    desc: 'Find Ms. Featherby\'s glasses in the school.',
    steps: [
      { do: 'find', map: 'school', item: 'Ms. Featherby\'s glasses', found: 'Glasses on the piano! Wait, are they a drawing? No, they\'re real!', text: 'Find Ms. Featherby\'s glasses in the school.' },
      { do: 'talk', npc: 'featherby', lines: ['I can SEE! Oh. That wasn\'t a coat stand. That was Coach Barrow.', 'Thank you, {name}. Gold star. Two gold stars.'], text: 'Give the glasses back to Ms. Featherby.' },
    ],
    end: ['Here, a little prize. Don\'t tell the head teacher. She\'d want one too.'],
    reward: { coins: 100, pack: 'magic' } },

  { id: 'swapstreak', name: 'Swap Streak', giver: 'bea', chapter: 2,
    offer: ['Swapping is the BEST part of SOULSTER. Better than battles. Don\'t tell Coach.', 'Can you do five trades? Five! A real swap streak. Then come and tell me all about it.'],
    desc: 'Make 5 trades for Bea.',
    steps: [
      { do: 'trade', n: 5, text: 'Make 5 trades with anyone.' },
      { do: 'talk', npc: 'bea', lines: ['FIVE trades! You\'re a natural swapper! A swap-star! A swapster!', 'Wait. SWAPSTER. I should sell that name. Hmm.'], text: 'Tell Bea about your swap streak.' },
    ],
    end: ['Pleasure doing business! This one\'s a gift, though. No swap needed.'],
    reward: { coins: 200, pack: 'premium' } },

  { id: 'shednoise', name: 'Noises in the Shed', giver: 'jen', chapter: 2,
    offer: ['Can\'t stop! Running! But last night the old shed went BEEP BOOP BEEP!', 'Sheds shouldn\'t beep! Can you check? I would but I\'m on lap forty!'],
    desc: 'Find out what is beeping in the old shed.',
    steps: [
      { do: 'visit', map: 'shed', text: 'Go to the old shed.' },
      { do: 'find', map: 'shed', item: 'a beeping toy robot', found: 'A tiny toy robot with a flat battery. BEEP... boop... beeeep. It walks into the wall.', text: 'Find what is beeping in the shed.' },
      { do: 'talk', npc: 'jen', lines: ['A ROBOT?! I thought it was a ghost! Or a ghost robot! Phew!', 'Can\'t stop! Lap forty-one!'], text: 'Tell Jogger Jen what you found.' },
    ],
    end: ['Here, for being brave! I\'ll keep running. Very fast. Away from that shed.'],
    reward: { coins: 110 } },

  { id: 'midnight', name: 'Midnight Delivery', giver: 'dealer', chapter: 3,
    offer: ['Psst... I\'ve got a special order. A very... grumpy customer on your street.', 'Take him this envelope. Don\'t open it. And make a trade, so it looks normal.'],
    desc: 'Deliver the Hooded Dealer\'s secret envelope.',
    steps: [
      { do: 'trade', n: 1, text: 'Make a trade, so it all looks normal.' },
      { do: 'talk', npc: 'lindqvist', lines: ['Hmph! Who told you about my... order? The hooded one, was it.', 'Fine. Yes. I buy from the woods. Don\'t tell Mrs. Okafor. She\'d ask questions.'], text: 'Bring the envelope to Mr. Lindqvist.' },
      { do: 'talk', npc: 'dealer', lines: ['Delivered? And you didn\'t peek? Psst... a true professional.'], text: 'Go back to the Hooded Dealer in Whisperwood.' },
    ],
    end: ['Here\'s your cut. Come back any time, partner. The woods remember who\'s useful.'],
    reward: { coins: 350, pack: 'cursed' } },

  { id: 'muffins', name: 'Too Many Muffins', giver: 'okafor', chapter: 1,
    offer: ['Oh, I did it again! I baked forty muffins. I only meant to bake four.', 'Could you share some out? Postie Pete, Mo, and that shouty coach at the school.'],
    desc: 'Share out Mrs. Okafor\'s muffins.',
    steps: [
      { do: 'talk', npc: 'pete', lines: ['A muffin? For ME? Nobody ever gives the postman anything but dogs!'], text: 'Give a muffin to Postie Pete.' },
      { do: 'talk', npc: 'mo', lines: ['A muffin! Mo\'s has got everything... except muffins THIS good.', 'Tell her I\'ll sell them! Fifty-fifty!'], text: 'Give a muffin to Mo at his shop.' },
      { do: 'talk', npc: 'coach', lines: ['A muffin? I don\'t eat sugar. I eat PROTEIN. ...Mmm. Okay one bite.', 'This is the best thing that has ever happened to me.'], text: 'Give a muffin to Coach Barrow at school.' },
    ],
    end: ['They liked them? Wonderful! I\'ll bake eighty tomorrow! Here, for helping.'],
    reward: { coins: 120 } },

  { id: 'inspect', name: 'Pack Inspector', giver: 'penhallow', chapter: 1,
    offer: ['A new box of packs arrived and I simply MUST know if the shine is right.', 'Open five packs for me and tell me what you think. Purely for research, of course.'],
    desc: 'Open 5 packs and report to Mr. Penhallow.',
    steps: [
      { do: 'packs', n: 5, text: 'Open 5 packs.' },
      { do: 'talk', npc: 'penhallow', lines: ['Shiny? Crinkly? A nice smell of new card? Wonderful. Wonderful!', 'Five packs. And what LOVELY cards you found. Lovely indeed.'], text: 'Tell Mr. Penhallow about the packs.' },
    ],
    end: ['Thank you, my dear. A little something for my best inspector.'],
    reward: { coins: 100, pack: 'standard' } },

  { id: 'ghostlamp', name: 'The Ghost Lantern', giver: 'hazel', chapter: 2,
    offer: ['Shh... my ghost friend says she lost her lantern in Whisperwood.', 'She is too shy to look. Find it? And bring her a Spirits card. Ghosts like those.'],
    desc: 'Find a ghost\'s lantern and give Hazel a Spirits card.',
    steps: [
      { do: 'find', map: 'forest', item: 'a ghostly lantern', found: 'A tiny lantern hangs on a branch. Its light is blue and cold. Something says: "thank you".', text: 'Find the ghost\'s lantern in Whisperwood.' },
      { do: 'give', npc: 'hazel', cat: 'spirits', lines: ['Her lantern! And a Spirits card! Oh, she\'s twirling. Can you see her twirl?', '...No? That\'s okay. She can see you.'], text: 'Give Hazel the lantern and a Spirits card.' },
    ],
    end: ['The ghosts are clapping for you. Here, she wants you to have this.'],
    reward: { coins: 180, pack: 'spirits' } },
];

// ================= THE SIDE QUEST ENGINE (Isaac, 2026-12-22) =================
// A side quest is offered by its giver (a "!" floats above their head). Steps happen in order:
// talk / give (to a person), beat (win a battle), find (a sparkling item in a map), visit, trade, have, packs, wins.
// SV.side[id] = { step, base } while active; SV.quests['sq-' + id] = 'active' | 'done' (so it shows in the quest list).
const SIDE = {}; SIDE_QUESTS.forEach(q => { SIDE[q.id] = q;
  QUESTS.push({ id: 'sq-' + q.id, name: q.name, given: true, side: q, reward: q.reward,
    get desc() { const s = SV.side && SV.side[q.id], st = s && q.steps[s.step]; return sideFmt(st && !questIsDone('sq-' + q.id) ? st.text : q.desc); },
    goal: null }); QUEST['sq-' + q.id] = QUESTS[QUESTS.length - 1]; });
function sideFmt(s) { return String(s).replace(/\{friend\}/g, friendName()).replace(/\{name\}/g, SV.name); }
function sideLines(L) { return (Array.isArray(L) ? L : [L]).map(sideFmt); }
function sideState(id) { SV.side = SV.side || {}; return SV.side[id]; }
function sideActive(id) { return questActive('sq-' + id) && !!sideState(id); }
function sideStep(id) { const s = sideState(id); return s && SIDE[id].steps[s.step]; }
// counters, so "make 3 trades" counts only trades made AFTER the step started
function sideCounter(st) { return st.do === 'trade' ? (SV.trades || 0) : st.do === 'packs' ? SV.packsOpened : st.do === 'wins' ? SV.wins : st.do === 'beat' ? (SV.beaten[st.npc] || 0) : 0; }
function sideBegin(id, step) { const st = SIDE[id].steps[step]; SV.side = SV.side || {}; SV.side[id] = { step, base: st ? sideCounter(st) : 0 }; }
function sideCan(q) { return F('gotStarter') && !SV.quests['sq-' + q.id] && SV.chapter >= (q.chapter || 1) && !(q.steps.some(s => s.map === 'forest' || s.npc === 'dealer') && !F('visit_forest') && q.giver !== 'dealer'); }
// quests you said 'Not now' to are not offered again until you go somewhere else
const SIDE_NO = new Set();
const SIDE_SHOPS = ['penhallow', 'mo', 'vince', 'dealer'];   // after an offer, these still open their shop
function sideOffer(npcId) { return SIDE_QUESTS.find(q => q.giver === npcId && sideCan(q) && !SIDE_NO.has(q.id) && !SIDE_QUESTS.some(o => o.giver === npcId && questActive('sq-' + o.id))); }
// cards that count for a give/have step
function sideMatches(st) { return CARDS.concat(SECRET_CARDS).filter(c => have(c.id) && (!st.cat || c.cat === st.cat) && (!st.r || RAR[c.r].i >= RAR[st.r].i)); }
// is this step done on its own? (not talk/give/find: those happen when you do them)
function sideAuto(id) {
  const st = sideStep(id), s = sideState(id); if (!st) return false;
  if (st.do === 'visit') return SV.map === st.map;
  if (st.do === 'trade' || st.do === 'packs' || st.do === 'wins') return sideCounter(st) - s.base >= st.n;
  if (st.do === 'beat') return sideCounter(st) > s.base;
  if (st.do === 'have') return sideMatches(st).length >= st.n;
  return false;
}
async function sideAdvance(id, who) {
  const q = SIDE[id], s = sideState(id);
  if (s.step + 1 < q.steps.length) { sideBegin(id, s.step + 1); sfx('open'); toast(sideFmt(q.steps[s.step + 1].text), 'Y'); saveGame(); sideTick(); return; }
  // finished!
  delete SV.side[id];
  await say(who || q.giver, sideLines(q.end));
  questDone('sq-' + id);
  if (q.reward.card) await revealSingle(randomCard({ rarity: q.reward.card }));
  if (q.reward.glitch) await revealSingle(randomGlitch());
  saveGame();
}
let SIDE_BUSY = false;
function sideTick() {
  if (SIDE_BUSY || typeof WORLD === 'undefined' || !SV.side) return;
  for (const id in SV.side) if (sideActive(id) && sideAuto(id)) { SIDE_BUSY = true; runScript(async () => { try { await sideAdvance(id, SIDE[id].steps[SV.side[id].step].npc || SIDE[id].giver); } finally { SIDE_BUSY = false; } }); return; }
}
// talking to someone: a side quest step or offer comes first. Returns true when it handled the talk.
async function sideTalk(npcId) {
  for (const id in (SV.side || {})) {
    if (!sideActive(id)) continue; const st = sideStep(id);
    if (!st || st.npc !== npcId || (st.do !== 'talk' && st.do !== 'give')) continue;
    if (st.do === 'talk') { await say(npcId, sideLines(st.lines)); await sideAdvance(id, npcId); return true; }
    const blocked = new Set([SV.spark].concat(SV.souls || [])), list = sideMatches(st).filter(c => !blocked.has(c.id)).sort((a, b) => (SV.cards[b.id] - SV.cards[a.id]) || RAR[a.r].i - RAR[b.r].i).slice(0, 3);
    const what = (st.r ? RAR[st.r].name + ' or better ' : '') + (st.cat ? CAT[st.cat].name + ' ' : '') + 'card';
    if (!list.length) { await say(npcId, sideFmt('Have you got a ' + what + ' for me yet? No? I will wait!')); return true; }
    const k = await ask(null, 'Which card do you give? (' + what + ')', list.map(c => c.n + (SV.cards[c.id] > 1 ? ' (x' + SV.cards[c.id] + ')' : ' (LAST ONE)')).concat(['Not now']), { cancel: list.length });
    if (k >= list.length) return true;
    const c = list[k]; SV.cards[c.id]--; if (SV.cards[c.id] <= 0) delete SV.cards[c.id]; sfx('buy'); toast('Gave away ' + c.n, '#ff9ad0');
    await say(npcId, sideLines(st.lines)); await sideAdvance(id, npcId); return true;
  }
  const q = sideOffer(npcId); if (!q) return false;
  await say(npcId, sideLines(q.offer));
  const k = await ask(npcId, sideFmt(q.name) + '?', ['I will help!', 'Not now'], { cancel: 1 });
  if (k) { SIDE_NO.add(q.id); return false; }
  questStart('sq-' + q.id); sideBegin(q.id, 0); toast(sideFmt(q.steps[0].text), 'Y'); saveGame(); sideTick(); return !SIDE_SHOPS.includes(npcId);
}
// where a "find" item lies: a reachable, free tile of that map (the same every time for that quest)
function sideItemTile(id, mapId) {
  const mp = MAPS[mapId], st = mp.start || (mp.exit ? [mp.exit.x, mp.exit.y - 1] : [1, 1]), seen = new Set([st.join()]), q = [st], ok = [];
  const walk = (x, y) => !solidAt(mp, x, y) && mapTile(mp, x, y) !== 'X' && !mp.warps.some(w => w.x === x && w.y === y);
  while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (!seen.has(k) && walk(a, b)) { seen.add(k); q.push([a, b]); } } }
  for (const k of seen) { const [x, y] = k.split(',').map(Number); if (Math.abs(x - st[0]) + Math.abs(y - st[1]) > 6 && !mp.spots.some(s => s.x === x && s.y === y) && !npcsOn(mapId).some(n => n.x === x && n.y === y)) ok.push([x, y]); }
  ok.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return ok.length ? ok[Math.floor(hash('sideitem', id) * ok.length)] : st;
}
function sideFinds(mapId) { const out = []; for (const id in (SV.side || {})) { const st = sideActive(id) && sideStep(id); if (st && st.do === 'find' && st.map === mapId) out.push([id, st, sideItemTile(id, mapId)]); } return out; }
// pressing A next to (or on) a quest item
function sideFind(mp, fx, fy, p) {
  const f = sideFinds(mp.id).find(([, , [x, y]]) => (x === fx && y === fy) || (x === p.tx && y === p.ty)); if (!f) return false;
  const [id, st] = f; sfx('secret');
  runScript(async () => { await say(null, sideFmt(st.found)); toast('Found: ' + sideFmt(st.item), 'g'); await sideAdvance(id); });
  return true;
}
// drawing: a big golden sparkle on quest items and a "!" above people with a quest for you
function sideDraw(mp, cx, cy) {
  for (const [, , [x, y]] of sideFinds(mp.id)) { const sx = x * TS - cx + 8, sy = y * TS - cy + 6, a = 0.5 + Math.sin(TIME * 6) * 0.5, r = 2 + Math.round(a * 2);
    g.globalAlpha = 0.6 + a * 0.4; rect(sx - r, sy, r * 2 + 1, 1, '#fee761'); rect(sx, sy - r, 1, r * 2 + 1, '#fee761'); rect(sx - 1, sy - 1, 3, 3, '#ffffff'); g.globalAlpha = 1; }
  for (const n of npcsOn(mp.id)) { const s = WORLD.npcs[n.id]; if (!s || n.creature) continue;
    const has = sideOffer(n.id) || Object.keys(SV.side || {}).some(id => { const st = sideActive(id) && sideStep(id); return st && st.npc === n.id && (st.do === 'talk' || st.do === 'give'); });
    if (!has) continue; const bx = s.x - cx + 7, by = s.y - cy - 14 + Math.round(Math.sin(TIME * 4) * 1.5);
    rect(bx - 2, by - 1, 6, 10, '#1a1020'); rect(bx - 1, by, 4, 8, '#fee761'); rect(bx, by + 1, 2, 4, '#1a1020'); rect(bx, by + 6, 2, 1, '#1a1020'); }
}
// every person: side quests first, then (for traders) a choice to trade, then their normal talk
for (const n of Object.values(NPCS)) {
  const orig = n.talk; if (n.creature) continue;
  n.talk = async function () {
    if (await sideTalk(n.id)) return;
    if (isTrader(n.id) && !n.battle && F('gotStarter')) {
      const k = await ask(n.id, n.name + ':', ['Chat', 'Trade cards', 'Bye'], { cancel: 2 });
      if (k === 2) return; if (k === 1) { await openTrade(n.id); return; }
    }
    if (orig) return orig.call(this);
    return say(n.id, '...');
  };
}
