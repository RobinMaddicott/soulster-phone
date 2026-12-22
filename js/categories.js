// The ten categories of SOULSTER cards, their gods, and which category beats which.
// colours: c1 main, c2 second, c3 accent (letters from PAL); bg/fg: frame and text colours for cards and menus.
const CATS = [
  { id: 'water', name: 'Water', sym: 'drop', c1: 'b', c2: 'c', c3: 'W', dark: 'B', bg: '#0f3a5c', fg: '#a8f4ff',
    god: { name: 'Maelora', title: 'the Tide Mother', look: 'A towering woman of living water, crowned with coral and whale-bone, her hair a crashing wave.',
      personality: 'Patient, ancient and calm as a deep sea, but her anger is a tsunami.',
      myth: 'She sang the first rain. Every river in the world is one of her songs, still running home to her.',
      history: 'When the old world cracked, she held the oceans together with her bare hands for a thousand years.',
      relations: 'Old rivals with Ignarok (they argue every eclipse). Raised Verdalith from a seed. Distrusts Vharzul.',
      power: 'Tidecall: she can stop the sea, or move it.',
      lines: ['Little one. You collected so many drops of me.', 'Forty-five souls of the deep answered your call. Now I answer too.', 'Choose a creature of the water, and let your soul learn to swim.'] },
    world: { name: 'The Drowned Crown', desc: 'An underwater kingdom of coral towers, waterfalls that fall upwards, and whale-sized lanterns.' } },
  { id: 'fire', name: 'Fire', sym: 'flame', c1: 'r', c2: 'o', c3: 'Y', dark: 'R', bg: '#5c1410', fg: '#fee761',
    god: { name: 'Ignarok', title: 'the Forge King', look: 'A giant of cooling magma with glowing cracks, obsidian horns and a beard of living flame.',
      personality: 'Loud, proud and generous. He laughs like a volcano and never forgets a favour.',
      myth: 'He forged the sun\'s first spark in his chest and still keeps a little of it there.',
      history: 'He built the ten gates between the worlds, then hammered them shut when the Shattering came.',
      relations: 'Argues with Maelora, admires Solenne, owes Vharzul a debt he refuses to talk about.',
      power: 'Worldforge: anything he touches can be melted and made again.',
      lines: ['HA! A tiny human with a deck FULL of FIRE!', 'Forty-five flames, kid. Not one of them burned you. That means something.', 'Pick your blaze. I\'ll forge it into your soul myself.'] },
    world: { name: 'The Ember Throne', desc: 'A volcanic kingdom of lava rivers, burning mountains and temples carved into cooling magma.' } },
  { id: 'nature', name: 'Nature', sym: 'leaf', c1: 'g', c2: 'G', c3: 'Y', dark: 'h', bg: '#1d4a24', fg: '#b6e35a',
    god: { name: 'Verdalith', title: 'the Old Root', look: 'A stag as tall as a cathedral, made of bark and moss, flowers blooming where he steps, a forest in his antlers.',
      personality: 'Slow, wise and kind. He speaks in seasons and thinks in centuries.',
      myth: 'Every seed remembers him. When a tree falls, he hears it, wherever it is.',
      history: 'He grew from a seed Maelora watered at the dawn of the world. He planted the first forest to hide the gods.',
      relations: 'Calls Maelora "mother". Friends with Mochimi. Worried about Morgrave.',
      power: 'Rootwake: whole forests rise and walk when he calls.',
      lines: ['Hmmmm... a sapling, with the leaves of my forest in its hands.', 'Forty-five creatures of root and bloom trust you. So shall I.', 'Choose one to grow with. Roots go deep. So will this.'] },
    world: { name: 'The Evergreen Deep', desc: 'A forest of trees taller than mountains, glowing plants and tiny villages hidden in the roots.' } },
  { id: 'cursed', name: 'Cursed', sym: 'eye', c1: 'P', c2: 'k', c3: 'x', dark: 'z', bg: '#2a1030', fg: '#ff2a55',
    god: { name: 'Morgrave', title: 'the Unwritten', look: 'A tall cloak with no one inside, wrapped in rusted chains, one red eye blinking where a face should be.',
      personality: 'Whispers in riddles. Lonely. Not evil, only forgotten, and that is worse.',
      myth: 'Every curse ever spoken is written on the inside of his cloak. He has read them all.',
      history: 'He was once a god of stories, until the other gods erased his name to hide a secret.',
      relations: 'Hated by Solenne, pitied by Wisperwyn, avoided by everyone else. He knows what the gods are hiding.',
      power: 'Unwriting: he can make anything forget it ever existed.',
      lines: ['...you found them. Forty-five of my forgotten things.', 'No one collects the cursed. No one. Except you.', 'Choose. Wear the curse well, and it will protect you.'] },
    world: { name: 'The Crooked Hollow', desc: 'A distorted dimension of abandoned castles, upside-down stairs and a moon that watches.' } },
  { id: 'magic', name: 'Magic', sym: 'star', c1: 'v', c2: 'M', c3: 'c', dark: 'V', bg: '#30205c', fg: '#e8dcff',
    god: { name: 'Lexarion', title: 'the Endless Scholar', look: 'A six-armed wizard in robes of turning pages, with floating books orbiting his hat and ink-blue eyes.',
      personality: 'Curious, forgetful and delighted by everything. Talks very fast.',
      myth: 'He wrote the first spell by accident while sneezing on a star chart.',
      history: 'He invented the cards. He folded each world into a card so the Shattering could not find them.',
      relations: 'Best friends with Astravon. Owes Morgrave an apology (he knows why).',
      power: 'Recast: he can undo any spell, including the world.',
      lines: ['Oh! Oh oh oh! Forty-five of my fifty! Do you know how rare that is?', 'I made these cards, you know. I hoped someone would read them all.', 'Pick one. Any one! Careful, it may sneeze.'] },
    world: { name: 'The Spiral Library', desc: 'A floating kingdom of spell towers, endless libraries and stairs that loop into themselves.' } },
  { id: 'universal', name: 'Universal', sym: 'planet', c1: 'B', c2: 'l', c3: 'v', dark: 'z', bg: '#0d1030', fg: '#c0e4ff',
    god: { name: 'Astravon', title: 'the Star Shepherd', look: 'A vast shape of night sky with galaxies for eyes, herding comets with a crook made of a bent rainbow.',
      personality: 'Gentle, enormous and a little bit sleepy. Sees everything, all at once.',
      myth: 'He counts the stars every night. One is always missing. He is still looking for it.',
      history: 'He hid the gods\' worlds between the stars, where no one would look.',
      relations: 'Best friends with Lexarion. Keeps an eye on Vharzul. Feels sorry for Morgrave.',
      power: 'Starfold: he can fold space like paper.',
      lines: ['I have watched you since your first card, small star.', 'Forty-five lights of the cosmos, gathered in one small hand.', 'Choose a star to carry inside you. It will never go out.'] },
    world: { name: 'The Outer Fold', desc: 'A cosmic dimension of floating planets, glittering galaxies and bridges made of starlight.' } },
  { id: 'cute', name: 'Cute', sym: 'heart', c1: 'm', c2: 'M', c3: 'Y', dark: 'p', bg: '#5c2048', fg: '#ffb8d0',
    god: { name: 'Mochimi', title: 'the Fluffiest', look: 'A small round fluffball with huge sparkling eyes and a tiny crown, sitting on a throne of cushions. Surprisingly scary when angry.',
      personality: 'Cheerful, sweet and terrifyingly powerful. Do NOT wake her from a nap.',
      myth: 'She once defeated an army of shadows by being too cute to attack. Then she sat on them.',
      history: 'The other gods underestimated her once. Once.',
      relations: 'Friends with Verdalith, adores Wisperwyn, keeps Vharzul in her pocket (literally, once).',
      power: 'Squish: anything can be made fluffy. Anything.',
      lines: ['Hiiii!! You got forty-five of my babies!', 'Most people think cute means weak. Most people are wrong. Hee hee.', 'Pick a friend! A forever friend! Pinky promise!'] },
    world: { name: 'Mallowmere', desc: 'A colourful world of candy-coloured forests, floating cushion islands and rivers of milkshake.' } },
  { id: 'heavenly', name: 'Heavenly', sym: 'halo', c1: 'W', c2: 'a', c3: 'u', dark: 'A', bg: '#5c4a14', fg: '#fff6c8',
    god: { name: 'Solenne', title: 'the Dawn Warden', look: 'A knight of white light with six golden wings, a halo like a sunrise and a calm, stern face.',
      personality: 'Just, kind and strict. Keeps every promise and expects you to keep yours.',
      myth: 'Every sunrise is her opening the gates of the morning.',
      history: 'She led the gods into hiding after the Shattering, and swore no human would ever follow.',
      relations: 'Eternal opposite of Vharzul. Distrusts Morgrave. Respected by Ignarok.',
      power: 'Dawnlight: no shadow can stand where she shines.',
      lines: ['I swore no human would reach the heavens. You have made me break an oath.', 'Forty-five holy creatures vouched for your heart. I cannot refuse them.', 'Choose your light. Carry it well.'] },
    world: { name: 'The Gilded Reach', desc: 'A kingdom above the clouds, with golden temples, waterfalls falling into the sky and floating bridges.' } },
  { id: 'demonic', name: 'Demonic', sym: 'horns', c1: 'X', c2: 'k', c3: 'x', dark: 'K', bg: '#3a0810', fg: '#ff8a8a',
    god: { name: 'Vharzul', title: 'the Crimson Throne', look: 'A tall demon king in crimson armour, four curved horns, a cape of smoke and a smile that knows something.',
      personality: 'Proud, clever and polite. He always keeps a deal, but read the small print.',
      myth: 'He made the first bargain: the night agreed to end, if it could come back every day.',
      history: 'He was blamed for the Shattering. He says he was framed. He might be telling the truth.',
      relations: 'Opposite of Solenne. Ignarok owes him. Mochimi once put him in her pocket; he does not talk about it.',
      power: 'The Bargain: any deal made with him becomes a law of the world.',
      lines: ['Well, well. A mortal with forty-five of my darlings. I am... impressed.', 'Do not look so frightened. I keep my deals. Always.', 'Choose one. A gift, no strings attached. This time.'] },
    world: { name: 'The Crimson Keep', desc: 'A dark kingdom of enormous fortresses, glowing red rivers and bridges over endless dark.' } },
  { id: 'spirits', name: 'Spirits', sym: 'lantern', c1: 'u', c2: 'i', c3: 'I', dark: 'U', bg: '#283048', fg: '#e8dcff',
    god: { name: 'Wisperwyn', title: 'the Lantern Keeper', look: 'A pale, floating figure in grey robes, faceless but kind, carrying a lantern full of tiny lost lights.',
      personality: 'Quiet, gentle and a little sad. Remembers everyone who was ever forgotten.',
      myth: 'Every lost soul finds her lantern eventually. She walks them home.',
      history: 'She guards the road between life and death, and saw what really caused the Shattering.',
      relations: 'The only god who still talks to Morgrave. Adored by Mochimi. Respected by all.',
      power: 'Lanternlight: she can find anything that was ever lost.',
      lines: ['Shhh. You came all this way. Forty-five lost souls led you here.', 'They chose you, you know. Spirits do not trust easily.', 'Choose one to walk beside you. Always.'] },
    world: { name: 'The Hush Between', desc: 'An ethereal dimension between life and death: floating islands, misty forests and drifting lights.' } },
];
// THE SECRET 11TH CATEGORY (Isaac, 2026-12-22): ??? cards are only sold by the Hooded Dealer in Whisperwood.
// They are NOT in CATS (so packs, the 500 and the ten gods stay the same); use ALL_CATS where the 11th belongs too.
const SECRET_CAT = { id: 'glitch', name: '???', sym: 'qmark', c1: 'k', c2: 'x', c3: 'c', dark: 'K', bg: '#0a0a0a', fg: '#7dff9a', secret: true,
  god: { name: 'Errata', title: 'the Eleventh',
    look: 'A tall shape made of the gaps between things: a flickering outline, static for a face, and one green eye that never blinks.',
    personality: 'Curious, lonely and a little bit broken. Speaks in pieces. Laughs at the wrong moments.',
    myth: 'When the ten gods wrote the world, they left blank spaces between the words. Errata lives in the blanks.',
    history: 'The ten gods were afraid of what they could not explain, so they locked Errata behind the eleventh door and folded the key into a card.',
    relations: 'The other ten pretend Errata does not exist. Wisperwyn, the Lantern Keeper, still leaves one lantern burning for it.',
    power: 'Rewrite: for one heartbeat, it can make anything not have happened.',
    lines: ['h-hello? You can... see me? Nobody sees me.', 'Forty-five of my lost pieces. You found them in the dark. You KEPT them.', 'Choose one of my broken children. Let your soul learn to flicker.'] },
  world: { name: 'The Static Between', desc: 'A world that is not finished: floating tiles, black sky full of moving numbers, and doors that lead to yesterday.' } };
const ALL_CATS = CATS.concat([SECRET_CAT]);
const CAT = {}; ALL_CATS.forEach((c, i) => { c.i = i; CAT[c.id] = c; });

// who beats whom: attacker category -> categories it is STRONG against (x1.6 damage). The reverse is weak (x0.7).
// Heavenly and Demonic are strong against EACH OTHER (whoever hits first, hits hard).
const STRONG = {
  water: ['fire', 'demonic'], fire: ['nature', 'cursed'], nature: ['water', 'spirits'], cursed: ['heavenly', 'magic'],
  magic: ['universal', 'water'], universal: ['nature', 'cute'], cute: ['demonic', 'magic'], heavenly: ['demonic', 'spirits'],
  demonic: ['heavenly', 'universal'], spirits: ['cursed', 'cute'],
  glitch: [],   // ??? is neutral: nothing is strong or weak against it
};
function typeMult(att, def) {
  if (!att || !def) return 1;
  if ((STRONG[att] || []).includes(def)) return 1.6;
  if ((STRONG[def] || []).includes(att)) return 0.7;
  return 1;
}

// rarities: weight (how often in a normal pack), sell value of a duplicate (Soul Coins), colours
const RARITIES = [
  { id: 'C', name: 'Common', w: 600, dup: 5, c: '#b8b0a0', c2: '#6e6658', per: 18 },
  { id: 'U', name: 'Uncommon', w: 250, dup: 10, c: '#63c74d', c2: '#265c42', per: 12 },
  { id: 'R', name: 'Rare', w: 100, dup: 25, c: '#3aa0ff', c2: '#124e89', per: 9 },
  { id: 'E', name: 'Epic', w: 38, dup: 60, c: '#b26bff', c2: '#45286e', per: 6 },
  { id: 'L', name: 'Legendary', w: 10, dup: 150, c: '#ffcf40', c2: '#8a5a00', per: 3 },
  { id: 'M', name: 'Mythical', w: 2, dup: 400, c: '#ff5ad2', c2: '#5c1048', per: 2 },
];
const RAR = {}; RARITIES.forEach((r, i) => { r.i = i; RAR[r.id] = r; });
// allowed attack/defence per rarity (the test checks every card)
const STAT_RANGE = { C: [8, 16], U: [12, 20], R: [16, 26], E: [22, 32], L: [30, 40], M: [38, 48] };

// how many cards of one category wake its god (Isaac: 45 of the 50)
const GOD_NEED = 45;
// every cards-<category>.js file puts its 50 cards in here: CARD_SETS.water = [ ... ]
const CARD_SETS = {};
