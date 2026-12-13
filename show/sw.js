// Keeps the demos working with poor reception: network first (always checks for the newest version), cached copy as fallback.
const C = 'ssot-show-v23';
const FILES = ['./', './paid-365/', './paid-google/', './reviews-365/', './reviews-google/', './winback-365/', './winback-google/', './newsletter-law/', './sample/', './intake-law/', './try-it.js', './why.js', './james/wave.svg', './james/point.svg', './james/head.svg', './james/present.svg', './intake/', './manifest.webmanifest', './app-icon-192.png', './helpers/', './helpers/paid.html', './helpers/reviews.html', './helpers/winback.html', '../ssot-logo-reversed.svg', '../ssot-logo-reversed-compact.svg', '../favicon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ssot-show-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // no-cache: ask the server if there's a newer copy (GitHub Pages lets browsers keep pages 10 minutes otherwise)
  const fresh = e.request.mode === 'navigate' ? new Request(e.request.url, { cache: 'no-cache' }) : new Request(e.request, { cache: 'no-cache' });
  e.respondWith(fetch(fresh).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request)));
});
