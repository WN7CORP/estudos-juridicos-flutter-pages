'use strict';

// Service worker proprio e pequeno do Estudos Juridicos.
// Navegacao sempre pela rede primeiro, para nao prender versao velha.
// Arquivo com hash de conteudo fica em cache imutavel.
// API, login e qualquer metodo diferente de GET nunca entram em cache.
const VERSAO = 'estudos-v1-20261219';
const CACHE = VERSAO + '-estatico';
const CASCA = [
  './',
  './index.html',
  './manifest.json',
  './robots.txt',
  './icons/Icon-192.png'
];
const CACHES_ANTIGOS_FLUTTER = [
  'flutter-app-cache',
  'flutter-temp-cache',
  'flutter-app-manifest'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(CASCA))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const nomes = await caches.keys();
    await Promise.all(nomes.map((nome) => {
      const nossoAntigo = nome.startsWith('estudos-') && nome !== CACHE;
      const flutterAntigo = CACHES_ANTIGOS_FLUTTER.includes(nome);
      return nossoAntigo || flutterAntigo ? caches.delete(nome) : Promise.resolve(false);
    }));
    if (self.registration.navigationPreload) {
      await self.registration.navigationPreload.enable();
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

function ehImutavel(url) {
  return url.pathname.includes('/assets/') ||
    /\/main\.dart\.[a-f0-9]{8}\.(js|mjs|wasm)$/.test(url.pathname);
}

function ehRedePrimeiro(url) {
  return /\/(index\.html|flutter_bootstrap\.js|flutter\.js|manifest\.json|version\.json|precache_manifest\.json|service_worker\.js|robots\.txt)$/.test(url.pathname);
}

function ehEstatico(url) {
  return /\.(js|mjs|wasm|css|json|png|jpg|jpeg|webp|svg|ico|woff2?|ttf|otf)$/.test(url.pathname) ||
    url.pathname.includes('/canvaskit/') ||
    url.pathname.includes('/icons/');
}

async function guardar(request, response) {
  if (!response || !response.ok || response.type === 'opaque') return response;
  const cache = await caches.open(CACHE);
  await cache.put(request, response.clone());
  return response;
}

async function cachePrimeiro(event) {
  const cache = await caches.open(CACHE);
  const guardado = await cache.match(event.request);
  if (guardado) return guardado;
  return guardar(event.request, await fetch(event.request));
}

async function redePrimeiro(event, reserva) {
  try {
    const preload = await event.preloadResponse;
    const response = preload || await fetch(event.request);
    return guardar(event.request, response);
  } catch (_) {
    const cache = await caches.open(CACHE);
    const guardado = await cache.match(event.request) ||
      (reserva ? await cache.match(reserva) : null);
    if (guardado) return guardado;
    throw _;
  }
}

async function staleWhileRevalidate(event) {
  const cache = await caches.open(CACHE);
  const guardado = await cache.match(event.request);
  const rede = fetch(event.request)
    .then((response) => guardar(event.request, response))
    .catch(() => guardado);
  event.waitUntil(rede.catch(() => {}));
  return guardado || rede;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (/\/(auth|rest|functions|storage|realtime)\//.test(url.pathname)) return;

  if (request.mode === 'navigate') {
    event.respondWith(redePrimeiro(event, './index.html'));
    return;
  }
  if (ehImutavel(url)) {
    event.respondWith(cachePrimeiro(event));
    return;
  }
  if (ehRedePrimeiro(url)) {
    event.respondWith(redePrimeiro(event));
    return;
  }
  if (ehEstatico(url)) {
    event.respondWith(staleWhileRevalidate(event));
  }
});
