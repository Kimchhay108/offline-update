const CACHE_NAME = 'notes-app-cache-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/styles.css',
    '/script.js',

    // Bootstrap local files
    '/libs/bootstrap/css/bootstrap.min.css',
    '/libs/bootstrap/js/bootstrap.bundle.min.js',

    // Font Awesome local files
    '/libs/fontawesome/css/all.min.css',
    '/libs/fontawesome/webfonts/fa-solid-900.woff2',
    '/libs/fontawesome/webfonts/fa-regular-400.woff2',
    '/libs/fontawesome/webfonts/fa-brands-400.woff2'
];

// Install Service Worker and cache files
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            console.log('Caching app files...');
            return cache.addAll(urlsToCache);
        })
    );
    self.skipWaiting();
});

// Activate Service Worker and remove old caches
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys.map(key => {
                    if (key !== CACHE_NAME) return caches.delete(key);
                })
            )
        )
    );
    self.clients.claim();
});

// Intercept fetch requests
self.addEventListener('fetch', event => {
    // Handle page navigation (refresh / typing URL)
    if (event.request.mode === 'navigate') {
        event.respondWith(
            caches.match('/index.html').then(response => {
                return response || fetch(event.request).catch(() => caches.match('/index.html'));
            })
        );
        return; // Important: exit here
    }

    // Handle other requests (CSS, JS, images)
    event.respondWith(
        caches.match(event.request).then(response => {
            return response || fetch(event.request)
                .then(fetchResponse => {
                    if (event.request.method === 'GET') {
                        caches.open(CACHE_NAME).then(cache => cache.put(event.request, fetchResponse.clone()));
                    }
                    return fetchResponse;
                });
        })
    );
});

