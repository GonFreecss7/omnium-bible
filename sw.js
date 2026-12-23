// Funciona sin conexión. La versión se reemplaza en cada despliegue (ver .github/workflows/deploy.yml),
// así el navegador detecta que hay una app nueva.
const VER = '__VERSION__';
const SHELL = 'ob-app-' + VER, TEXT = 'ob-texto-1';   // cambiar TEXT solo si cambian los archivos de txt/
const FILES = ['./', 'store.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png', 'icons/cruz.svg', 'icons/favicon-48.png',
  'fonts/alegreya-latin-400-normal.woff2', 'fonts/alegreya-latin-700-normal.woff2', 'fonts/alegreya-latin-400-italic.woff2',
  'fonts/alegreya-sans-latin-400-normal.woff2', 'fonts/alegreya-sans-latin-500-normal.woff2', 'fonts/alegreya-sans-latin-700-normal.woff2'];
const TEXTS = ['kjv'].flatMap(v => [1, 2, 3, 4, 5, 6, 7].map(p => `txt/${v}-${p}.json`));

self.addEventListener('install', e => e.waitUntil(
  caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('ob-') && k !== SHELL && k !== TEXT) await caches.delete(k);
  const t = await caches.open(TEXT);   // textos de versiones que ya no están en la app
  for (const r of await t.keys()) if (!TEXTS.some(x => r.url.endsWith('/' + x))) await t.delete(r);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') return e.respondWith(caches.match('./', { cacheName: SHELL }).then(x => x || fetch(r)));
  if (/\/txt\/[\w-]+\.json$/.test(u.pathname)) return e.respondWith(text(r));
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(x => x || fetch(r)));
});

async function text(r) {
  const c = await caches.open(TEXT), x = await c.match(r);
  if (x) return x;
  const n = await fetch(r);
  if (n.ok) await c.put(r, n.clone());
  return n;
}

// la página pide guardar todas las versiones públicas para usarlas sin conexión
self.addEventListener('message', e => {
  if (e.data !== 'guardar-todo') return;
  e.waitUntil((async () => {
    let ok = true;
    for (const t of TEXTS) try { ok = (await text(new Request(new URL(t, self.registration.scope)))).ok && ok; } catch { ok = false; }
    e.source?.postMessage({ sinConexion: ok });
  })());
});
