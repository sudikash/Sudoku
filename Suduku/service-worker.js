const CACHE_NAME = 'sudoku-v2';

const ASSETS = [
    '/',
    '/index.html',
    '/style.css',
    '/js/constant.js',
    '/js/sudoku.js',
    '/js/script.js',
    '/sudoku.png'
];

// Install → cache files
self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(ASSETS);
        })
    );
});

// Fetch → serve from cache
self.addEventListener('fetch', (e) => {
    e.respondWith(
        caches.match(e.request).then(response => {
            return response || fetch(e.request);
        })
    );
});