// Keeps a copy of the app's files on the phone. Notes are not handled here.
const store = "app-journal-files";
const files = ["./"];

// First visit: save the files
self.addEventListener("install", event => {
  event.waitUntil(caches.open(store).then(cache => cache.addAll(files)));
});

// Every opening: use the saved copy at once, and fetch a newer one for next time
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(caches.open(store).then(async cache => {
    const saved = await cache.match(event.request, { ignoreSearch: true });
    const newer = fetch(event.request).then(answer => {
      if (answer.ok) return cache.put(event.request, answer.clone()).then(() => answer);
      return answer;
    });
    event.waitUntil(newer.catch(() => {})); // no internet: ignore
    return saved || newer;
  }));
});
