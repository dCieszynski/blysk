// Zapamiętuje tylko zdjęcia. Nazwa pliku zależy od zawartości, więc nigdy się nie zestarzeją.
// Kod gry zawsze pochodzi z internetu, dzięki czemu nowa wersja działa od razu.
const CACHE = 'blysk-zdjecia-1';
const MAX_PHOTOS = 600;

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith('blysk-') && name !== CACHE)
            .map((name) => caches.delete(name)),
        ),
      ),
  );
});

async function photo(request) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(request);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, response.clone());
    const keys = await cache.keys();
    await Promise.all(
      keys.slice(0, Math.max(0, keys.length - MAX_PHOTOS)).map((key) => cache.delete(key)),
    );
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  const isPhoto =
    url.origin === self.location.origin &&
    url.pathname.includes('/zdjecia/') &&
    url.pathname.endsWith('.webp');
  if (event.request.method === 'GET' && isPhoto) event.respondWith(photo(event.request));
});
