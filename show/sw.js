// Keeps the demos working with poor reception: network first, cached copy as fallback.
const C = 'ssot-show-v15';
const FILES = ['./', './paid-365/', './paid-google/', './reviews-365/', './reviews-google/', './winback-365/', './winback-google/', './newsletter-law/', './sample/', './intake-law/', './try-it.js', './why.js', './intake/', './manifest.webmanifest', './app-icon-192.png', './helpers/', './helpers/paid.html', './helpers/reviews.html', './helpers/winback.html', '../ssot-logo-reversed.svg', '../ssot-logo-reversed-compact.svg', '../favicon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request)));
});
