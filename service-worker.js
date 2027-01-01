// Версия кэша приложения
const CACHE_NAME = "finance-assistant-v1";

// Файлы, необходимые для запуска
const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./manifest.json"
];

// Установка Service Worker
self.addEventListener("install", function(event) {

    event.waitUntil(
        caches.open(CACHE_NAME).then(function(cache) {
            return cache.addAll(FILES_TO_CACHE);
        })
    );

});

// Активация Service Worker
self.addEventListener("activate", function(event) {

    event.waitUntil(
        caches.keys().then(function(keys) {
            return Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            );
        })
    );

});

// Обработка запросов
self.addEventListener("fetch", function(event) {

    event.respondWith(
        caches.match(event.request).then(function(response) {

            return response || fetch(event.request);

        })
    );

});