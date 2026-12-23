// SOULSTER phone version: keeps a copy of every file on the phone, so the game works offline as a home screen app.
// tools/phone.js fills in VERSION and FILES; a new version replaces the old copy.
const VERSION = 'mxzvbjxm', FILES = ["index.html","style.css","phone.css","js/audio.js","js/battle.js","js/cards-cursed.js","js/cards-cute.js","js/cards-demonic.js","js/cards-fire.js","js/cards-glitch.js","js/cards-heavenly.js","js/cards-magic.js","js/cards-nature.js","js/cards-spirits.js","js/cards-universal.js","js/cards-water.js","js/cards.js","js/categories.js","js/core.js","js/creator.js","js/creatures.js","js/font.js","js/main.js","js/maps.js","js/menus.js","js/npcs.js","js/packs.js","js/quests.js","js/shop.js","js/souls.js","js/sprites.js","js/story.js","js/tapwalk.js","js/tiles.js","js/trade.js","js/ui.js","js/world.js","icon2-192.png","icon2-512.png","icon2-mask-512.png","apple-touch-icon2.png","manifest.webmanifest","./"], CACHE = 'soulster-' + VERSION;
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// network first (a new version shows up at once), the saved copy when there is no internet
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
